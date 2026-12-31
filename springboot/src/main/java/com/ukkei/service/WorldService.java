package com.ukkei.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ukkei.common.BizException;
import com.ukkei.domain.Block;
import com.ukkei.domain.Follow;
import com.ukkei.domain.Profile;
import com.ukkei.domain.Report;
import com.ukkei.domain.User;
import com.ukkei.domain.WorldPost;
import com.ukkei.domain.WorldPostComment;
import com.ukkei.domain.WorldPostLike;
import com.ukkei.dto.SocialDtos.LikeResult;
import com.ukkei.dto.WorldDtos.CreatePostRequest;
import com.ukkei.dto.WorldDtos.TopicDto;
import com.ukkei.dto.WorldDtos.WorldCommentDto;
import com.ukkei.dto.WorldDtos.WorldPageDto;
import com.ukkei.dto.WorldDtos.WorldPostDto;
import com.ukkei.dto.ProfileDtos.ActivityDto;
import com.ukkei.mapper.BlockMapper;
import com.ukkei.mapper.FollowMapper;
import com.ukkei.mapper.ProfileMapper;
import com.ukkei.mapper.ReportMapper;
import com.ukkei.mapper.UserMapper;
import com.ukkei.mapper.WorldPostCommentMapper;
import com.ukkei.mapper.WorldPostLikeMapper;
import com.ukkei.mapper.WorldPostMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/** 世界广场：公开信息流，业务全在 Java，防诈骗引流词直接拦 */
@Slf4j
@Service
@RequiredArgsConstructor
public class WorldService {

    // 诈骗引流词，命中不让发，这是产品定位不是内容审查
    private static final List<String> SCAM_WORDS = List.of(
            "验证码", "转账", "加微信", "微信号", "银行卡", "刷单",
            "保证回报", "稳赚", "投资群", "点击链接", "私聊赚钱", "兼职日结");

    private final WorldPostMapper postMapper;
    private final WorldPostLikeMapper likeMapper;
    private final WorldPostCommentMapper commentMapper;
    private final UserMapper userMapper;
    private final ProfileMapper profileMapper;
    private final FollowMapper followMapper;
    private final BlockMapper blockMapper;
    private final ReportMapper reportMapper;
    private final SafetyService safetyService;
    private final IpLocationService ipLocation;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public WorldPageDto feed(Long userId, String sort, String topic, String keyword, int page, int size) {
        int p = Math.max(page, 1);
        int s = Math.min(Math.max(size, 1), 50);
        QueryWrapper<WorldPost> q = Wrappers.<WorldPost>query().eq("status", "NORMAL");

        Set<Long> blocked = blockedIds(userId);
        if (!blocked.isEmpty()) q.notIn("user_id", blocked);
        if (topic != null && !topic.isBlank()) q.eq("topic", topic.trim());
        if (keyword != null && !keyword.isBlank()) q.like("content", keyword.trim());

        if ("following".equals(sort) && userId != null) {
            List<Long> followees = followMapper.selectList(Wrappers.<Follow>lambdaQuery()
                            .eq(Follow::getFollowerId, userId))
                    .stream().map(Follow::getFolloweeId).toList();
            if (followees.isEmpty()) return new WorldPageDto(List.of(), p, s, false);
            // 匿名帖不进关注流，不然匿名就白匿了
            q.in("user_id", followees).eq("anonymous", 0).orderByDesc("created_at", "id");
        } else if ("hot".equals(sort)) {
            // 近 7 天热度：点赞 + 评论*2，再按小时衰减
            q.ge("created_at", Instant.now().minus(7, ChronoUnit.DAYS))
                    .orderByDesc("(like_count + comment_count * 2) / (TIMESTAMPDIFF(HOUR, created_at, NOW()) + 2)", "id");
        } else {
            q.orderByDesc("created_at", "id");
        }

        List<WorldPost> rows = postMapper.selectList(q.last("LIMIT " + (s + 1) + " OFFSET " + (p - 1) * s));
        boolean hasMore = rows.size() > s;
        if (hasMore) rows = rows.subList(0, s);
        Set<Long> likedIds = likedPostIds(userId, rows);
        return new WorldPageDto(rows.stream().map(post -> dto(userId, post, likedIds)).toList(), p, s, hasMore);
    }

    @Transactional
    public WorldPostDto create(Long userId, CreatePostRequest req, String clientIp) {
        String content = req.content().trim();
        for (String word : SCAM_WORDS) {
            if (content.contains(word)) {
                throw BizException.badRequest("内容包含疑似诈骗引流词「" + word + "」，世界广场不允许发布");
            }
        }
        Long recent = postMapper.selectCount(Wrappers.<WorldPost>lambdaQuery()
                .eq(WorldPost::getUserId, userId)
                .ge(WorldPost::getCreatedAt, Instant.now().minus(1, ChronoUnit.MINUTES)));
        if (recent != null && recent >= 3) {
            throw BizException.tooManyRequests("发帖太频繁，1 分钟最多 3 帖，歇一歇再发");
        }

        WorldPost post = new WorldPost();
        post.setUserId(userId);
        post.setContent(content);
        post.setTopic(blankToNull(req.topic()));
        post.setMood(blankToNull(req.mood()));
        // 没填城市：先按 IP 定位，定位不到（本地内网）用主页填的城市
        String city = blankToNull(req.city());
        if (city == null) city = ipLocation.cityOf(clientIp);
        if (city == null) {
            Profile profile = profileMapper.selectOne(Wrappers.<Profile>lambdaQuery()
                    .eq(Profile::getUserId, userId));
            if (profile != null) city = blankToNull(profile.getCity());
        }
        log.info("发帖城市 userId={} ip={} city={}", userId, clientIp, city);
        post.setCity(city);
        post.setAnonymous(Boolean.TRUE.equals(req.anonymous()));
        post.setLikeCount(0);
        post.setCommentCount(0);
        post.setStatus("NORMAL");
        postMapper.insert(post);
        return dto(userId, post, Set.of());
    }

    /** 主页动态：发过的帖 + 评论过的帖。隐私关了只有本人能看 */
    @Transactional(readOnly = true)
    public List<ActivityDto> activity(Long viewerId, Long ownerId) {
        Profile profile = profileMapper.selectOne(Wrappers.<Profile>lambdaQuery()
                .eq(Profile::getUserId, ownerId));
        boolean isOwner = ownerId.equals(viewerId);
        boolean show = profile == null || profile.getShowActivity() == null || profile.getShowActivity();
        if (!isOwner && !show) return List.of();

        List<ActivityDto> rows = new java.util.ArrayList<>();
        postMapper.selectList(Wrappers.<WorldPost>lambdaQuery()
                        .eq(WorldPost::getUserId, ownerId).eq(WorldPost::getStatus, "NORMAL")
                        .eq(!isOwner, WorldPost::getAnonymous, false)
                        .orderByDesc(WorldPost::getCreatedAt).last("LIMIT 50"))
                .forEach(post -> rows.add(new ActivityDto("POST", post.getId(),
                        post.getContent(), post.getTopic(), post.getCreatedAt(), false)));
        commentMapper.selectList(Wrappers.<WorldPostComment>lambdaQuery()
                        .eq(WorldPostComment::getUserId, ownerId)
                        .orderByDesc(WorldPostComment::getCreatedAt).last("LIMIT 50"))
                .forEach(c -> {
                    WorldPost post = postMapper.selectById(c.getPostId());
                    boolean gone = post == null || !"NORMAL".equals(post.getStatus());
                    rows.add(new ActivityDto("COMMENT", c.getPostId(), c.getContent(),
                            gone ? null : post.getTopic(), c.getCreatedAt(), gone));
                });
        rows.sort((a, b) -> b.createdAt().compareTo(a.createdAt()));
        return rows;
    }

    @Transactional
    public void delete(Long userId, Long postId) {
        WorldPost post = mustFind(postId);
        if (!post.getUserId().equals(userId)) throw BizException.forbidden("只能删自己的帖子");
        postMapper.deleteById(postId);
        likeMapper.delete(Wrappers.<WorldPostLike>lambdaQuery().eq(WorldPostLike::getPostId, postId));
        commentMapper.delete(Wrappers.<WorldPostComment>lambdaQuery().eq(WorldPostComment::getPostId, postId));
    }

    @Transactional
    public LikeResult like(Long userId, Long postId) {
        WorldPost post = visiblePost(userId, postId);
        if (!liked(userId, postId)) {
            WorldPostLike like = new WorldPostLike();
            like.setPostId(postId);
            like.setUserId(userId);
            likeMapper.insert(like);
            postMapper.update(null, Wrappers.<WorldPost>lambdaUpdate()
                    .eq(WorldPost::getId, postId).setSql("like_count = like_count + 1"));
            notificationService.notify(post.getUserId(), "WORLD_LIKE", userId, postId,
                    nameOf(userId) + " 赞了你在世界广场的帖子");
            return new LikeResult(post.getLikeCount() + 1, true);
        }
        return new LikeResult(post.getLikeCount(), true);
    }

    @Transactional
    public LikeResult unlike(Long userId, Long postId) {
        WorldPost post = visiblePost(userId, postId);
        int removed = likeMapper.delete(Wrappers.<WorldPostLike>lambdaQuery()
                .eq(WorldPostLike::getPostId, postId).eq(WorldPostLike::getUserId, userId));
        if (removed > 0) {
            postMapper.update(null, Wrappers.<WorldPost>lambdaUpdate()
                    .eq(WorldPost::getId, postId).setSql("like_count = GREATEST(like_count - 1, 0)"));
            return new LikeResult(Math.max(post.getLikeCount() - 1, 0), false);
        }
        return new LikeResult(post.getLikeCount(), false);
    }

    @Transactional(readOnly = true)
    public List<WorldCommentDto> comments(Long userId, Long postId) {
        visiblePost(userId, postId);
        return commentMapper.selectList(Wrappers.<WorldPostComment>lambdaQuery()
                        .eq(WorldPostComment::getPostId, postId)
                        .orderByAsc(WorldPostComment::getCreatedAt).last("LIMIT 200"))
                .stream().map(this::commentDto).toList();
    }

    @Transactional
    public WorldCommentDto comment(Long userId, Long postId, String content, Long parentId) {
        WorldPost post = visiblePost(userId, postId);
        WorldPostComment c = new WorldPostComment();
        c.setPostId(postId);
        c.setUserId(userId);
        c.setContent(content.trim());
        WorldPostComment parent = null;
        if (parentId != null) {
            parent = commentMapper.selectById(parentId);
            if (parent == null || !parent.getPostId().equals(postId)) throw BizException.notFound("评论不存在");
            c.setParentId(parentId);
        }
        commentMapper.insert(c);
        postMapper.update(null, Wrappers.<WorldPost>lambdaUpdate()
                .eq(WorldPost::getId, postId).setSql("comment_count = comment_count + 1"));
        notificationService.notify(post.getUserId(), "WORLD_COMMENT", userId, postId,
                nameOf(userId) + " 评论了你在世界广场的帖子");
        if (parent != null) {
            notificationService.notify(parent.getUserId(), "WORLD_COMMENT", userId, postId,
                    nameOf(userId) + " 回复了你的评论");
        }
        return commentDto(c);
    }

    @Transactional(readOnly = true)
    public List<TopicDto> topics() {
        List<Map<String, Object>> rows = postMapper.selectMaps(Wrappers.<WorldPost>query()
                .select("topic", "COUNT(*) AS cnt")
                .eq("status", "NORMAL").isNotNull("topic").ne("topic", "")
                .groupBy("topic").orderByDesc("cnt").last("LIMIT 10"));
        return rows.stream()
                .map(r -> new TopicDto(String.valueOf(r.get("topic")),
                        ((Number) r.get("cnt")).longValue()))
                .toList();
    }

    @Transactional
    public void report(Long userId, Long postId, String reason) {
        WorldPost post = mustFind(postId);
        if (post.getUserId().equals(userId)) throw BizException.badRequest("不能举报自己的帖子");
        Report r = new Report();
        r.setReporterId(userId);
        r.setTargetUserId(post.getUserId());
        r.setTargetType("WORLD_POST");
        r.setTargetId(postId);
        r.setReason(reason.trim());
        reportMapper.insert(r);
    }

    private WorldPost mustFind(Long postId) {
        WorldPost post = postMapper.selectById(postId);
        if (post == null || !"NORMAL".equals(post.getStatus())) throw BizException.notFound("帖子不存在");
        return post;
    }

    /** 互相拉黑就当帖子不存在，免得泄露 */
    private WorldPost visiblePost(Long userId, Long postId) {
        WorldPost post = mustFind(postId);
        if (!post.getUserId().equals(userId) && safetyService.eitherBlocked(userId, post.getUserId())) {
            throw BizException.notFound("帖子不存在");
        }
        return post;
    }

    private Set<Long> blockedIds(Long userId) {
        if (userId == null) return Set.of();
        Set<Long> ids = blockMapper.selectList(Wrappers.<Block>lambdaQuery()
                        .eq(Block::getBlockerId, userId))
                .stream().map(Block::getBlockedId).collect(Collectors.toSet());
        blockMapper.selectList(Wrappers.<Block>lambdaQuery().eq(Block::getBlockedId, userId))
                .forEach(b -> ids.add(b.getBlockerId()));
        return ids;
    }

    private Set<Long> likedPostIds(Long userId, List<WorldPost> rows) {
        if (userId == null || rows.isEmpty()) return Set.of();
        return likeMapper.selectList(Wrappers.<WorldPostLike>lambdaQuery()
                        .eq(WorldPostLike::getUserId, userId)
                        .in(WorldPostLike::getPostId, rows.stream().map(WorldPost::getId).toList()))
                .stream().map(WorldPostLike::getPostId).collect(Collectors.toSet());
    }

    private boolean liked(Long userId, Long postId) {
        Long n = likeMapper.selectCount(Wrappers.<WorldPostLike>lambdaQuery()
                .eq(WorldPostLike::getPostId, postId).eq(WorldPostLike::getUserId, userId));
        return n != null && n > 0;
    }

    private WorldPostDto dto(Long viewerId, WorldPost post, Set<Long> likedIds) {
        boolean anon = Boolean.TRUE.equals(post.getAnonymous());
        boolean mine = post.getUserId().equals(viewerId);
        String name = "匿名星球人";
        String headline = null;
        Integer hue = 265;
        if (!anon) {
            User author = userMapper.selectById(post.getUserId());
            name = author == null ? "已注销用户" : author.getDisplayName();
            Profile profile = profileMapper.selectOne(Wrappers.<Profile>lambdaQuery()
                    .eq(Profile::getUserId, post.getUserId()));
            if (profile != null) {
                headline = profile.getHeadline();
                hue = profile.getCoverHue() == null ? 18 : profile.getCoverHue();
            }
        }
        return new WorldPostDto(post.getId(), anon ? null : post.getUserId(), name, headline, hue,
                post.getContent(), post.getTopic(), post.getMood(), post.getCity(), anon,
                post.getLikeCount() == null ? 0 : post.getLikeCount(),
                post.getCommentCount() == null ? 0 : post.getCommentCount(),
                likedIds.contains(post.getId()), mine, post.getCreatedAt());
    }

    private WorldCommentDto commentDto(WorldPostComment c) {
        Profile profile = profileMapper.selectOne(Wrappers.<Profile>lambdaQuery()
                .eq(Profile::getUserId, c.getUserId()));
        String replyTo = null;
        if (c.getParentId() != null) {
            WorldPostComment parent = commentMapper.selectById(c.getParentId());
            if (parent != null) replyTo = nameOf(parent.getUserId());
        }
        return new WorldCommentDto(c.getId(), c.getPostId(), c.getUserId(), nameOf(c.getUserId()),
                profile == null || profile.getCoverHue() == null ? 18 : profile.getCoverHue(),
                c.getContent(), c.getParentId(), replyTo, c.getCreatedAt());
    }

    private String nameOf(Long userId) {
        User u = userMapper.selectById(userId);
        return u == null ? "有人" : u.getDisplayName();
    }

    private String blankToNull(String v) {
        return v == null || v.isBlank() ? null : v.trim();
    }
}
