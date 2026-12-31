package com.ukkei.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * IP 定位城市：发帖没填城市时默认带上。
 * 用 ip-api.com 免费接口，无 key；结果缓存，失败就返回 null，不影响发帖。
 */
@Slf4j
@Service
public class IpLocationService {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(2)).build();
    private final Map<String, String> cache = new ConcurrentHashMap<>();

    /** 代理后面取 X-Forwarded-For 第一个，否则直连地址 */
    public String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    public String cityOf(String ip) {
        if (ip == null || isPrivate(ip)) return null;
        String cached = cache.get(ip);
        if (cached != null) return cached.isEmpty() ? null : cached;
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("http://ip-api.com/json/" + ip + "?fields=status,city&lang=zh-CN"))
                    .timeout(Duration.ofSeconds(2)).GET().build();
            String body = http.send(req, HttpResponse.BodyHandlers.ofString()).body();
            JsonNode node = objectMapper.readTree(body);
            String city = "success".equals(node.path("status").asText())
                    ? node.path("city").asText("") : "";
            cache.put(ip, city);
            return city.isEmpty() ? null : city;
        } catch (Exception e) {
            log.debug("IP 定位失败 {}: {}", ip, e.getMessage());
            return null;
        }
    }

    private boolean isPrivate(String ip) {
        return ip.startsWith("127.") || ip.startsWith("10.") || ip.startsWith("192.168.")
                || ip.startsWith("172.16.") || ip.startsWith("172.17.") || ip.startsWith("172.18.")
                || ip.startsWith("172.19.") || ip.startsWith("172.2") || ip.startsWith("172.30.")
                || ip.startsWith("172.31.") || ip.equals("::1") || ip.startsWith("fe80");
    }
}
