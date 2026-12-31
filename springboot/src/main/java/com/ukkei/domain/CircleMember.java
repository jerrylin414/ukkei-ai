package com.ukkei.domain;

import com.baomidou.mybatisplus.annotation.FieldFill;
import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@TableName("circle_members")
public class CircleMember {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long circleId;

    private Long userId;

    private String displayName;

    private String relation;

    private String role = "MEMBER"; // OWNER / MEMBER

    @TableField(fill = FieldFill.INSERT)
    private Instant createdAt;
}