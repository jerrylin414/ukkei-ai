package com.ukkei.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.ukkei.dto.MomentDtos.MomentDto;

import java.util.List;
import java.util.Map;

/** AI 生活聊天返回 DTO */
public final class LifeDtos {
    private LifeDtos() {
    }

    public record MemoryDto(Boolean should_save, String title, String summary, String mood,
                            String place, List<String> people, List<String> tags) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record LifeChatDto(String reply, MemoryDto memory, Boolean mock, MomentDto moment) {
    }

    public record ChatHistoryDto(String role, String content, String createdAt) {
    }

    public record RecallDto(String answer, List<Map<String, Object>> hits, Boolean mock) {
    }
}
