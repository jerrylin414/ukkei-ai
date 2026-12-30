package com.ukkei.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.ukkei.client.AiServiceClient;
import com.ukkei.domain.LifeChatMessage;
import com.ukkei.mapper.LifeChatMessageMapper;
import com.ukkei.common.BizException;
import com.ukkei.dto.MomentDtos.CreateMomentRequest;
import com.ukkei.dto.LifeDtos.ChatHistoryDto;
import com.ukkei.dto.LifeDtos.LifeChatDto;
import com.ukkei.dto.LifeDtos.MemoryDto;
import com.ukkei.dto.LifeDtos.RecallDto;
import com.ukkei.dto.MomentDtos.MomentDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class LifeService {

    private final AiServiceClient aiClient;
    private final MomentService momentService;
    private final LifeChatMessageMapper chatMapper;

    /** 聊一句 → AI 回复 + 提取记忆 → 落一条 Moment */
    public LifeChatDto chat(Long userId, String message, Long circleId) {
        // 取最近 8 条聊天做上下文，AI 才接得上上一句
        List<Map<String, String>> history = recentHistory(userId);
        Map<String, Object> ai;
        try {
            ai = aiClient.lifeChat(message.trim(), history);
        } catch (Exception e) {
            throw BizException.aiUnavailable("AI 暫時不可用，請稍後再試");
        }
        saveChat(userId, "user", message.trim());
        saveChat(userId, "assistant", str(ai.get("reply"), ""));
        MemoryDto memory = null;
        MomentDto saved = null;
        if (ai.get("memory") instanceof Map<?, ?> mem) {
            memory = new MemoryDto(Boolean.TRUE.equals(mem.get("should_save")),
                    str(mem.get("title"), null), str(mem.get("summary"), null),
                    str(mem.get("mood"), null), str(mem.get("place"), null),
                    list(mem.get("people")), list(mem.get("tags")));
            if (memory.should_save()) {
                saved = momentService.create(userId, new CreateMomentRequest(
                        str(mem.get("title"), "今日日常"), message.trim(), str(mem.get("summary"), null),
                        str(mem.get("mood"), "平静"), str(mem.get("place"), null),
                        list(mem.get("people")), list(mem.get("tags")), circleId,
                        circleId == null ? "PRIVATE" : "CIRCLE"));
            }
        }
        return new LifeChatDto(str(ai.get("reply"), ""), memory,
                ai.get("mock") instanceof Boolean b ? b : null, saved);
    }

    /** 最近聊天记录，前端打开页面时恢复 */
    public List<ChatHistoryDto> history(Long userId) {
        return chatMapper.selectList(new LambdaQueryWrapper<LifeChatMessage>()
                        .eq(LifeChatMessage::getUserId, userId)
                        .orderByDesc(LifeChatMessage::getId).last("LIMIT 50"))
                .stream().sorted(java.util.Comparator.comparing(LifeChatMessage::getId))
                .map(m -> new ChatHistoryDto(m.getRole(), m.getContent(), String.valueOf(m.getCreatedAt())))
                .toList();
    }

    private List<Map<String, String>> recentHistory(Long userId) {
        return chatMapper.selectList(new LambdaQueryWrapper<LifeChatMessage>()
                        .eq(LifeChatMessage::getUserId, userId)
                        .orderByDesc(LifeChatMessage::getId).last("LIMIT 8"))
                .stream().sorted(java.util.Comparator.comparing(LifeChatMessage::getId))
                .map(m -> Map.of("role", m.getRole(), "content", m.getContent()))
                .toList();
    }

    private void saveChat(Long userId, String role, String content) {
        if (content == null || content.isBlank()) return;
        LifeChatMessage m = new LifeChatMessage();
        m.setUserId(userId);
        m.setRole(role);
        m.setContent(content.length() > 4000 ? content.substring(0, 4000) : content);
        chatMapper.insert(m);
    }

    /** 问过去：权限和取数在 Java，Python 只负责理解问题找答案 */
    public RecallDto recall(Long userId, String question) {
        List<Map<String, Object>> memories = momentService.allMine(userId).stream()
                .map(m -> {
                    Map<String, Object> row = new HashMap<>();
                    row.put("id", m.getId());
                    row.put("title", m.getTitle());
                    row.put("content", m.getContent());
                    row.put("summary", m.getSummary());
                    row.put("mood", m.getMood());
                    row.put("place", m.getPlace());
                    row.put("occurredAt", String.valueOf(m.getOccurredAt()));
                    return row;
                }).toList();
        try {
            Map<String, Object> r = aiClient.lifeRecall(question.trim(), memories);
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> hits = r.get("hits") instanceof List<?> l
                    ? (List<Map<String, Object>>) l : List.of();
            return new RecallDto(str(r.get("answer"), ""), hits,
                    r.get("mock") instanceof Boolean b ? b : null);
        } catch (Exception e) {
            throw BizException.aiUnavailable("AI 暫時不可用，請稍後再試");
        }
    }

    private String str(Object v, String fallback) {
        return v == null || String.valueOf(v).isBlank() ? fallback : String.valueOf(v);
    }

    @SuppressWarnings("unchecked")
    private List<String> list(Object v) {
        return v instanceof List<?> l ? l.stream().map(String::valueOf).toList() : List.of();
    }
}
