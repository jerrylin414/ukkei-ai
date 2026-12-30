package com.ukkei.service;

import com.ukkei.domain.IdempotencyKey;
import com.ukkei.mapper.IdempotencyKeyMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Component;

import java.time.Instant;

/**
 * 幂等记录落数据库，靠 key_value 唯一索引拦重复。
 * 重启不丢，多实例部署也一致。
 */
@Component
@RequiredArgsConstructor
public class IdempotencyStore {

    private final IdempotencyKeyMapper mapper;

    /** 第一次返回 null 并记下 key；重复返回 -1，调用方据此跳过执行 */
    public Long checkAndMark(String key) {
        if (key == null || key.isBlank()) {
            return null;
        }
        IdempotencyKey row = new IdempotencyKey();
        row.setKeyValue(key);
        row.setCreatedAt(Instant.now());
        try {
            mapper.insert(row);
            return null;
        } catch (DuplicateKeyException e) {
            return -1L;
        }
    }
}
