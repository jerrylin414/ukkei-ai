package com.ukkei.service;

import com.ukkei.client.AiServiceClient;
import com.ukkei.common.BizException;
import com.ukkei.dto.MomentDtos.CreateMomentRequest;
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

    /** 聊一句 → AI 回复 + 提取记忆 → 落一条 Moment */
    public Map<String, Object> chat(Long userId, String message, Long circleId) {
        Map<String, Object> ai;
        try {
            ai = aiClient.lifeChat(message.trim());
        } catch (Exception e) {
            throw new BizException(50300, "AI 暫時不可用，請稍後再試");
        }
        Map<String, Object> out = new HashMap<>(ai);
        Object memObj = ai.get("memory");
        if (memObj instanceof Map<?, ?> mem && Boolean.TRUE.equals(mem.get("should_save"))) {
            MomentDto saved = momentService.create(userId, new CreateMomentRequest(
                    str(mem.get("title"), "今日日常"), message.trim(), str(mem.get("summary"), null),
                    str(mem.get("mood"), "平静"), str(mem.get("place"), null),
                    list(mem.get("people")), list(mem.get("tags")), circleId,
                    circleId == null ? "PRIVATE" : "CIRCLE"));
            out.put("moment", saved);
        }
        return out;
    }

    /** 问过去：权限和取数在 Java，Python 只负责理解问题找答案 */
    public Map<String, Object> recall(Long userId, String question) {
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
            return aiClient.lifeRecall(question.trim(), memories);
        } catch (Exception e) {
            throw new BizException(50300, "AI 暫時不可用，請稍後再試");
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
