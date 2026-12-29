package com.ukkei.controller;

import com.ukkei.client.AiServiceClient;
import com.ukkei.common.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class HealthController {

    private final AiServiceClient aiClient;

    @GetMapping("/health")
    public ApiResponse<Map<String, Object>> health() {
        String aiService = "down";
        try {
            Map<String, Object> h = aiClient.health();
            boolean mock = Boolean.TRUE.equals(h.get("mock_mode"));
            aiService = mock ? "mock" : "up";
        } catch (Exception e) {
            log.debug("python health check failed: {}", e.getMessage());
        }

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("status", "up");
        data.put("aiService", aiService);
        return ApiResponse.ok(data);
    }
}