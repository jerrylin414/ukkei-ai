package com.ukkei.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@TableName("idempotency_keys")
public class IdempotencyKey {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String keyValue;
    private Long resultId;
    private Instant createdAt;
}
