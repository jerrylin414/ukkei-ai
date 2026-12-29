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
@TableName("alerts")
public class Alert {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long familyId;

    private AlertType type;

    private String summary;

    private String riskLevel;

    private String payloadJson;

    private Instant readAt;

    @TableField(fill = FieldFill.INSERT)
    private Instant createdAt;
}