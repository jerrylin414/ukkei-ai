package com.ukkei.dto;

import com.ukkei.domain.ReminderStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class ReminderDtos {

    private ReminderDtos() {
    }

    public record CreateReminderRequest(
            @NotNull Long familyId,
            @NotNull Long memberId,
            @NotBlank @Size(max = 200) String title,
            @NotNull Instant remindAt,
            @Size(max = 100) String repeatRule) {
    }

    public record UpdateReminderRequest(@NotNull ReminderStatus status) {
    }

    public record ReminderDto(Long id, Long familyId, Long memberId, String title,
                              Instant remindAt, String repeatRule, ReminderStatus status,
                              Instant createdAt) {
    }
}