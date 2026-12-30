package com.ukkei.service;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ukkei.common.BizException;
import com.ukkei.domain.Conversation;
import com.ukkei.domain.Follow;
import com.ukkei.domain.Message;
import com.ukkei.domain.Profile;
import com.ukkei.domain.User;
import com.ukkei.dto.SocialDtos.ConversationDto;
import com.ukkei.dto.SocialDtos.MessageDto;
import com.ukkei.mapper.ConversationMapper;
import com.ukkei.mapper.FollowMapper;
import com.ukkei.mapper.MessageMapper;
import com.ukkei.mapper.ProfileMapper;
import com.ukkei.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/**
 * 私聊。陌生人限制参考交友平台：未互相关注且对方没回复过，
 * 发送方最多先发 3 条，防止骚扰。
 */
@Service
@RequiredArgsConstructor
public class ConversationService {

    private static final int STRANGER_LIMIT = 3;

    private final ConversationMapper conversationMapper;
    private final MessageMapper messageMapper;
    private final FollowMapper followMapper;
    private final UserMapper userMapper;
    private final ProfileMapper profileMapper;
    private final SafetyService safetyService;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public List<ConversationDto> mine(Long userId) {
        return conversationMapper.selectList(Wrappers.<Conversation>lambdaQuery()
                        .and(w -> w.eq(Conversation::getUserA, userId).or().eq(Conversation::getUserB, userId))
                        .orderByDesc(Conversation::getLastMessageAt).last("LIMIT 100"))
                .stream().map(c -> toDto(userId, c)).toList();
    }

    @Transactional
    public MessageDto send(Long userId, Long peerId, String content) {
        if (userId.equals(peerId)) throw BizException.badRequest("不能给自己发消息");
        User peer = userMapper.selectById(peerId);
        if (peer == null) throw BizException.notFound("用户不存在");
        if (safetyService.eitherBlocked(userId, peerId)) {
            throw BizException.forbidden("对方已将你拉黑，无法发送消息");
        }
        Conversation conv = findOrCreate(userId, peerId);
        checkStrangerLimit(userId, peerId, conv.getId());

        Message m = new Message();
        m.setConversationId(conv.getId());
        m.setSenderId(userId);
        m.setContent(content.trim());
        messageMapper.insert(m);

        conv.setLastMessageAt(Instant.now());
        conversationMapper.updateById(conv);

        User me = userMapper.selectById(userId);
        notificationService.notify(peerId, "MESSAGE", userId, conv.getId(),
                (me == null ? "有人" : me.getDisplayName()) + " 给你发了私信");
        return toDto(m);
    }

    @Transactional
    public List<MessageDto> history(Long userId, Long conversationId) {
        Conversation conv = conversationMapper.selectById(conversationId);
        if (conv == null) throw BizException.notFound("会话不存在");
        if (!conv.getUserA().equals(userId) && !conv.getUserB().equals(userId)) {
            throw BizException.forbidden("无权查看这个会话");
        }
        // 打开会话即把对方消息标记已读
        Message patch = new Message();
        patch.setReadAt(Instant.now());
        messageMapper.update(patch, Wrappers.<Message>lambdaUpdate()
                .eq(Message::getConversationId, conversationId)
                .ne(Message::getSenderId, userId).isNull(Message::getReadAt));

        return messageMapper.selectList(Wrappers.<Message>lambdaQuery()
                        .eq(Message::getConversationId, conversationId)
                        .orderByAsc(Message::getCreatedAt).last("LIMIT 200"))
                .stream().map(this::toDto).toList();
    }

    private Conversation findOrCreate(Long a, Long b) {
        long lo = Math.min(a, b), hi = Math.max(a, b);
        Conversation conv = conversationMapper.selectOne(Wrappers.<Conversation>lambdaQuery()
                .eq(Conversation::getUserA, lo).eq(Conversation::getUserB, hi));
        if (conv == null) {
            conv = new Conversation();
            conv.setUserA(lo);
            conv.setUserB(hi);
            conv.setLastMessageAt(Instant.now());
            conversationMapper.insert(conv);
        }
        return conv;
    }

    private void checkStrangerLimit(Long userId, Long peerId, Long conversationId) {
        boolean mutual = follows(userId, peerId) && follows(peerId, userId);
        if (mutual) return;
        long peerReplied = count(messageMapper.selectCount(Wrappers.<Message>lambdaQuery()
                .eq(Message::getConversationId, conversationId).eq(Message::getSenderId, peerId)));
        if (peerReplied > 0) return;
        long mine = count(messageMapper.selectCount(Wrappers.<Message>lambdaQuery()
                .eq(Message::getConversationId, conversationId).eq(Message::getSenderId, userId)));
        if (mine >= STRANGER_LIMIT) {
            throw BizException.forbidden("对方还未回复，陌生人最多先发 " + STRANGER_LIMIT + " 条消息");
        }
    }

    private boolean follows(Long a, Long b) {
        return count(followMapper.selectCount(Wrappers.<Follow>lambdaQuery()
                .eq(Follow::getFollowerId, a).eq(Follow::getFolloweeId, b))) > 0;
    }

    private ConversationDto toDto(Long userId, Conversation c) {
        Long peerId = c.getUserA().equals(userId) ? c.getUserB() : c.getUserA();
        User peer = userMapper.selectById(peerId);
        Profile p = profileMapper.selectOne(Wrappers.<Profile>lambdaQuery().eq(Profile::getUserId, peerId));
        Message last = messageMapper.selectOne(Wrappers.<Message>lambdaQuery()
                .eq(Message::getConversationId, c.getId())
                .orderByDesc(Message::getId).last("LIMIT 1"));
        long unread = count(messageMapper.selectCount(Wrappers.<Message>lambdaQuery()
                .eq(Message::getConversationId, c.getId())
                .ne(Message::getSenderId, userId).isNull(Message::getReadAt)));
        return new ConversationDto(c.getId(), peerId,
                peer == null ? "已注销用户" : peer.getDisplayName(),
                p == null ? null : p.getHeadline(),
                p == null ? 18 : p.getCoverHue(),
                last == null ? "" : last.getContent(),
                c.getLastMessageAt(), unread);
    }

    private MessageDto toDto(Message m) {
        return new MessageDto(m.getId(), m.getConversationId(), m.getSenderId(),
                m.getContent(), m.getReadAt(), m.getCreatedAt());
    }

    private long count(Long n) {
        return n == null ? 0 : n;
    }
}
