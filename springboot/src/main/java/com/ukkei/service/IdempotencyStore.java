package com.ukkei.service;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 壳阶段的幂等：内存记录 idempotencyKey。
 * 上 MySQL 后换唯一索引。
 */
@Component
public class IdempotencyStore {

    private final Map<String, Long> seen = new ConcurrentHashMap<>();

    /** 第一次返回 null，之后返回首次的结果 id */
    public Long checkAndMark(String key, Long resultId) {
        if (key == null || key.isBlank()) {
            return null;
        }
        Long existing = seen.putIfAbsent(key, resultId == null ? -1L : resultId);
        return existing;
    }

    public void clear() {
        seen.clear();
    }
}