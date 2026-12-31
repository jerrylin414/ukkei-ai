package com.ukkei.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@TableName("memberships")
public class Membership {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long circleId;

    private Plan plan = Plan.FREE;

    private String status = "ACTIVE";

    private Instant expiresAt;
}