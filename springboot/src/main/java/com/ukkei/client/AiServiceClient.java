package com.ukkei.client;

import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.util.List;
import java.util.Map;

@Slf4j
@Component
public class AiServiceClient {

    private final RestClient client;
    private final RestClient probe;

    public AiServiceClient(@Qualifier("aiRestClient") RestClient client,
                           @Qualifier("aiProbeRestClient") RestClient probe) {
        this.client = client;
        this.probe = probe;
    }

    /** 转发到 Python /api/scam-check，返回原样结构 */
    public Map<String, Object> scamCheck(byte[] fileBytes, String filename, String contentType, String text) {
        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        if (fileBytes != null && fileBytes.length > 0) {
            body.add("file", new ByteArrayResource(fileBytes) {
                @Override
                public String getFilename() {
                    return filename == null ? "upload" : filename;
                }
            });
        }
        body.add("text", text == null ? "" : text);

        try {
            return client.post()
                    .uri("/api/scam-check")
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .headers(h -> h.set("X-Request-Id", String.valueOf(MDC.get("traceId"))))
                    .body(body)
                    .retrieve()
                    .body(new ParameterizedTypeReference<Map<String, Object>>() {
                    });
        } catch (RestClientResponseException e) {
            log.warn("python scam-check {} {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new IllegalStateException("AI 服務返回錯誤: " + e.getStatusCode());
        }
    }

    /** 生活聊天：转发 Python /internal/life/chat */
    public Map<String, Object> lifeChat(String message, List<Map<String, String>> history) {
        try {
            return client.post()
                    .uri("/internal/life/chat")
                    .contentType(MediaType.APPLICATION_JSON)
                    .headers(h -> h.set("X-Request-Id", String.valueOf(MDC.get("traceId"))))
                    .body(Map.of("message", message, "history", history))
                    .retrieve()
                    .body(new ParameterizedTypeReference<Map<String, Object>>() {
                    });
        } catch (RestClientResponseException e) {
            log.warn("python life-chat {} {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new IllegalStateException("AI 服務返回錯誤: " + e.getStatusCode());
        }
    }

    /** 回忆检索：Java 取好记录，Python 只做理解和匹配 */
    public Map<String, Object> lifeRecall(String question, List<Map<String, Object>> memories) {
        try {
            return client.post()
                    .uri("/internal/life/recall")
                    .contentType(MediaType.APPLICATION_JSON)
                    .headers(h -> h.set("X-Request-Id", String.valueOf(MDC.get("traceId"))))
                    .body(Map.of("question", question, "memories", memories))
                    .retrieve()
                    .body(new ParameterizedTypeReference<Map<String, Object>>() {
                    });
        } catch (RestClientResponseException e) {
            log.warn("python life-recall {} {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new IllegalStateException("AI 服務返回錯誤: " + e.getStatusCode());
        }
    }

    /** 探活 Python */
    public Map<String, Object> health() {
        return probe.get().uri("/health").retrieve()
                .body(new ParameterizedTypeReference<Map<String, Object>>() {
                });
    }
}