package com.ukkei.service;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ukkei.common.BizException;
import com.ukkei.domain.Moment;
import com.ukkei.domain.MomentComment;
import com.ukkei.domain.MomentLike;
import com.ukkei.domain.User;
import com.ukkei.dto.SocialDtos.CommentDto;
import com.ukkei.dto.SocialDtos.LikeResult;
import com.ukkei.mapper.MomentCommentMapper;
import com.ukkei.mapper.MomentLikeMapper;
import com.ukkei.mapper.MomentMapper;
import com.ukkei.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** 记录的点赞和评论，可见性规则和看记录一致 */
@Service
@RequiredArgsConstructor
public class MomentSocialService {

    private final MomentMapper momentMapper;
    private final MomentLikeMapper likeMapper;
    private final MomentCommentMapper commentMapper;
    private final UserMapper userMapper;
    private final CircleService circleService;
    private final NotificationService notificationService;

    @Transactional
    public LikeResult like(Long userId, Long momentId) {
        Moment m = visibleMoment(userId, momentId);
        if (!liked(userId, momentId)) {
            MomentLike like = new MomentLike();
            like.setMomentId(momentId);
            like.setUserId(userId);
            likeMapper.insert(like);
            notificationService.notify(m.getUserId(), "LIKE", userId, momentId,
                    nameOf(userId) + " 赞了你的记录《" + m.getTitle() + "》");
        }
        return new LikeResult(likeCount(momentId), true);
    }

    @Transactional
    public LikeResult unlike(Long userId, Long momentId) {
        visibleMoment(userId, momentId);
        likeMapper.delete(Wrappers.<MomentLike>lambdaQuery()
                .eq(MomentLike::getMomentId, momentId).eq(MomentLike::getUserId, userId));
        return new LikeResult(likeCount(momentId), false);
    }

    @Transactional(readOnly = true)
    public List<CommentDto> comments(Long userId, Long momentId) {
        visibleMoment(userId, momentId);
        return commentMapper.selectList(Wrappers.<MomentComment>lambdaQuery()
                        .eq(MomentComment::getMomentId, momentId)
                        .orderByAsc(MomentComment::getCreatedAt).last("LIMIT 200"))
                .stream().map(this::commentDto)
                .toList();
    }

    @Transactional
    public CommentDto comment(Long userId, Long momentId, String content, Long parentId) {
        Moment m = visibleMoment(userId, momentId);
        MomentComment c = new MomentComment();
        c.setMomentId(momentId);
        c.setUserId(userId);
        c.setContent(content.trim());
        MomentComment parent = null;
        if (parentId != null) {
            parent = commentMapper.selectById(parentId);
            if (parent == null || !parent.getMomentId().equals(momentId)) throw BizException.notFound("评论不存在");
            c.setParentId(parentId);
        }
        commentMapper.insert(c);
        notificationService.notify(m.getUserId(), "COMMENT", userId, momentId,
                nameOf(userId) + " 评论了你的记录《" + m.getTitle() + "》");
        if (parent != null) {
            notificationService.notify(parent.getUserId(), "COMMENT", userId, momentId,
                    nameOf(userId) + " 回复了你的评论");
        }
        return commentDto(c);
    }

    private CommentDto commentDto(MomentComment c) {
        String replyTo = null;
        if (c.getParentId() != null) {
            MomentComment parent = commentMapper.selectById(c.getParentId());
            if (parent != null) replyTo = nameOf(parent.getUserId());
        }
        return new CommentDto(c.getId(), c.getMomentId(), c.getUserId(),
                nameOf(c.getUserId()), c.getContent(), c.getParentId(), replyTo, c.getCreatedAt());
    }

    public long likeCount(Long momentId) {
        Long n = likeMapper.selectCount(Wrappers.<MomentLike>lambdaQuery().eq(MomentLike::getMomentId, momentId));
        return n == null ? 0 : n;
    }

    public long commentCount(Long momentId) {
        Long n = commentMapper.selectCount(Wrappers.<MomentComment>lambdaQuery().eq(MomentComment::getMomentId, momentId));
        return n == null ? 0 : n;
    }

    public boolean liked(Long userId, Long momentId) {
        if (userId == null) return false;
        Long n = likeMapper.selectCount(Wrappers.<MomentLike>lambdaQuery()
                .eq(MomentLike::getMomentId, momentId).eq(MomentLike::getUserId, userId));
        return n != null && n > 0;
    }

    /** 公开、自己的、或同圈子共享的才可见 */
    private Moment visibleMoment(Long userId, Long momentId) {
        Moment m = momentMapper.selectById(momentId);
        if (m == null) throw BizException.notFound("记录不存在");
        if ("PUBLIC".equals(m.getVisibility())) return m;
        if (userId != null && m.getUserId().equals(userId)) return m;
        if ("CIRCLE".equals(m.getVisibility()) && m.getCircleId() != null && userId != null) {
            circleService.assertAccess(m.getCircleId(), userId);
            return m;
        }
        throw BizException.forbidden("这条记录不公开");
    }

    private String nameOf(Long userId) {
        User u = userMapper.selectById(userId);
        return u == null ? "有人" : u.getDisplayName();
    }
}
