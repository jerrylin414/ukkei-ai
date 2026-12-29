package com.ukkei.dto;

import com.ukkei.domain.AlertType;

import java.time.Instant;

public final class AlertDtos {

    private AlertDtos() {
    }

    public record AlertDto(Long id, AlertType type, String summary, String riskLevel,
                           Instant createdAt, boolean read) {
    }

    public record NotifyChildRequest(Long familyId, String summary, String riskLevel, String idempotencyKey) {
    }
}