package com.ukkei.service;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ukkei.common.BizException;
import com.ukkei.domain.Follow;
import com.ukkei.domain.Moment;
import com.ukkei.domain.Profile;
import com.ukkei.domain.User;
import com.ukkei.dto.ProfileDtos.ProfileDto;
import com.ukkei.dto.ProfileDtos.UpdateProfileRequest;
import com.ukkei.mapper.FollowMapper;
import com.ukkei.mapper.MomentMapper;
import com.ukkei.mapper.ProfileMapper;
import com.ukkei.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final ProfileMapper profileMapper;
    private final FollowMapper followMapper;
    private final MomentMapper momentMapper;
    private final UserMapper userMapper;
    private final ObjectMapper objectMapper;
    private final SafetyService safetyService;
    private final NotificationService notificationService;

    @Transactional
    public Profile ensure(Long userId) {
        Profile p = profileMapper.selectOne(Wrappers.<Profile>lambdaQuery().eq(Profile::getUserId, userId));
        if (p == null) {
            p = new Profile();
            p.setUserId(userId);
            p.setHeadline("记录生活，也记录成长");
            p.setCity("Hong Kong");
            p.setCoverHue(18);
            p.setOpenToWork(false);
            p.setUpdatedAt(Instant.now());
            profileMapper.insert(p);
        }
        return p;
    }

    @Transactional
    public ProfileDto update(Long userId, UpdateProfileRequest req) {
        Profile p = ensure(userId);
        p.setHeadline(req.headline());
        p.setBio(req.bio());
        p.setCity(req.city());
        p.setSkillsJson(json(req.skills()));
        p.setInterestsJson(json(req.interests()));
        p.setProjectsJson(json(req.projects()));
        p.setGithubUrl(req.githubUrl());
        p.setWebsiteUrl(req.websiteUrl());
        if (req.coverHue() != null) p.setCoverHue(req.coverHue());
        if (req.openToWork() != null) p.setOpenToWork(req.openToWork());
        if (req.showActivity() != null) p.setShowActivity(req.showActivity());
        p.setUpdatedAt(Instant.now());
        profileMapper.updateById(p);
        return dto(userId, p, userId);
    }

    @Transactional
    public ProfileDto view(Long viewerId, Long userId) {
        User u = userMapper.selectById(userId);
        if (u == null) throw BizException.notFound("用户不存在");
        return dto(viewerId, ensure(userId), userId);
    }

    @Transactional
    public List<ProfileDto> discover(Long viewerId) {
        return userMapper.selectList(Wrappers.<User>lambdaQuery()
                        .ne(viewerId != null, User::getId, viewerId)
                        .orderByDesc(User::getId).last("LIMIT 50"))
                .stream()
                .filter(u -> viewerId == null || !safetyService.eitherBlocked(viewerId, u.getId()))
                .map(u -> dto(viewerId, ensure(u.getId()), u.getId())).toList();
    }

    @Transactional
    public ProfileDto follow(Long followerId, Long followeeId) {
        if (followerId.equals(followeeId)) throw BizException.badRequest("不能关注自己");
        if (userMapper.selectById(followeeId) == null) throw BizException.notFound("用户不存在");
        if (safetyService.eitherBlocked(followerId, followeeId)) {
            throw BizException.forbidden("对方已将你拉黑，无法关注");
        }
        Long n = followMapper.selectCount(Wrappers.<Follow>lambdaQuery()
                .eq(Follow::getFollowerId, followerId).eq(Follow::getFolloweeId, followeeId));
        if (n == null || n == 0) {
            Follow f = new Follow();
            f.setFollowerId(followerId);
            f.setFolloweeId(followeeId);
            followMapper.insert(f);
            User me = userMapper.selectById(followerId);
            notificationService.notify(followeeId, "FOLLOW", followerId, followerId,
                    (me == null ? "有人" : me.getDisplayName()) + " 关注了你");
        }
        return view(followerId, followeeId);
    }

    @Transactional
    public ProfileDto unfollow(Long followerId, Long followeeId) {
        followMapper.delete(Wrappers.<Follow>lambdaQuery()
                .eq(Follow::getFollowerId, followerId).eq(Follow::getFolloweeId, followeeId));
        return view(followerId, followeeId);
    }

    private ProfileDto dto(Long viewerId, Profile p, Long userId) {
        User u = userMapper.selectById(userId);
        long followers = count(followMapper.selectCount(Wrappers.<Follow>lambdaQuery().eq(Follow::getFolloweeId, userId)));
        long following = count(followMapper.selectCount(Wrappers.<Follow>lambdaQuery().eq(Follow::getFollowerId, userId)));
        long publics = count(momentMapper.selectCount(Wrappers.<Moment>lambdaQuery()
                .eq(Moment::getUserId, userId).eq(Moment::getVisibility, "PUBLIC")));
        boolean isFollowing = viewerId != null && !viewerId.equals(userId) && count(followMapper.selectCount(
                Wrappers.<Follow>lambdaQuery().eq(Follow::getFollowerId, viewerId)
                        .eq(Follow::getFolloweeId, userId))) > 0;
        return new ProfileDto(userId, u == null ? "" : u.getDisplayName(), p.getHeadline(), p.getBio(),
                p.getCity(), p.getSkillsJson(), p.getInterestsJson(), p.getProjectsJson(), p.getGithubUrl(),
                p.getWebsiteUrl(), p.getCoverHue(), p.getOpenToWork(),
                p.getShowActivity() == null || p.getShowActivity(), followers, following, publics, isFollowing);
    }

    private long count(Long n) { return n == null ? 0 : n; }

    private String json(Object v) {
        try { return objectMapper.writeValueAsString(v == null ? List.of() : v); }
        catch (JsonProcessingException e) { return "[]"; }
    }
}
