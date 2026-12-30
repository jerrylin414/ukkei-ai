package com.ukkei.service;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ukkei.domain.Notification;
import com.ukkei.domain.User;
import com.ukkei.dto.SocialDtos.NotificationDto;
import com.ukkei.mapper.NotificationMapper;
import com.ukkei.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/** 站内通知：关注/点赞/评论/私聊时由各 service 写入 */
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationMapper notificationMapper;
    private final UserMapper userMapper;

    public void notify(Long userId, String type, Long actorId, Long refId, String content) {
        if (userId == null || userId.equals(actorId)) return;
        Notification n = new Notification();
        n.setUserId(userId);
        n.setType(type);
        n.setActorId(actorId);
        n.setRefId(refId);
        n.setContent(content);
        notificationMapper.insert(n);
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> mine(Long userId) {
        return notificationMapper.selectList(Wrappers.<Notification>lambdaQuery()
                        .eq(Notification::getUserId, userId)
                        .orderByDesc(Notification::getCreatedAt).last("LIMIT 100"))
                .stream().map(n -> new NotificationDto(n.getId(), n.getType(), n.getActorId(),
                        nameOf(n.getActorId()), n.getRefId(), n.getContent(), n.getReadAt(), n.getCreatedAt()))
                .toList();
    }

    @Transactional
    public void readAll(Long userId) {
        Notification patch = new Notification();
        patch.setReadAt(Instant.now());
        notificationMapper.update(patch, Wrappers.<Notification>lambdaUpdate()
                .eq(Notification::getUserId, userId).isNull(Notification::getReadAt));
    }

    private String nameOf(Long userId) {
        if (userId == null) return "系统";
        User u = userMapper.selectById(userId);
        return u == null ? "已注销用户" : u.getDisplayName();
    }
}
