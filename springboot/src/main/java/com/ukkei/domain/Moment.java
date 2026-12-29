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
@TableName("moments")
public class Moment {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private Long circleId; // 复用 families 表做小圈子
    private String title;
    private String content;
    private String summary;
    private String mood;
    private String place;
    private String peopleJson;
    private String tagsJson;
    private String visibility; // PRIVATE / CIRCLE
    private Instant occurredAt;
    @TableField(fill = FieldFill.INSERT)
    private Instant createdAt;
}
