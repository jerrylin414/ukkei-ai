package com.ukkei.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@TableName("email_codes")
public class EmailCode {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String email;
    private String codeHash;
    private int attempts;
    private Instant expiresAt;
    private Instant consumedAt;
    private Instant createdAt;
}
