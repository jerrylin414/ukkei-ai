package com.ukkei.client;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

/**
 * Python /api/scam-check 的返回结构，字段名保持 snake_case。
 */
public record ScamCheckResult(
        @JsonProperty("risk_level") String riskLevel,
        String summary,
        List<String> reasons,
        @JsonProperty("recommended_actions") List<String> recommendedActions,
        @JsonProperty("should_alert_child") Boolean shouldAlertChild,
        @JsonProperty("extracted_text") String extractedText) {
}