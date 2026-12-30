package com.ukkei.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class MomentDtos {
    private MomentDtos() {
    }

    public record CreateMomentRequest(
            @NotBlank @Size(max = 200) String title,
            @NotBlank @Size(max = 4000) String content,
            @Size(max = 500) String summary,
            @Size(max = 50) String mood,
            @Size(max = 100) String place,
            List<String> people,
            List<String> tags,
            Long circleId,
            String visibility) {
    }

    public record MomentDto(Long id, Long userId, Long circleId, String title, String content,
                            String summary, String mood, String place, String peopleJson,
                            String tagsJson, String visibility, Instant occurredAt, Instant createdAt,
                            long likeCount, long commentCount, boolean liked) {
    }

    public record RecallRequest(@NotBlank @Size(max = 500) String question) {
    }

    public record LifeChatRequest(@NotBlank @Size(max = 4000) String message, Long circleId) {
    }
}
