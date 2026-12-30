package com.ukkei.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

/** 通用返回 DTO，不再用 Map 拼响应 */
public final class CommonDtos {
    private CommonDtos() {
    }

    public record HealthDto(String status, String aiService) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ToolResultDto(Long id, String status, Boolean duplicated) {
        public static ToolResultDto duplicatedResult() {
            return new ToolResultDto(null, null, true);
        }
    }
}
