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
@TableName("world_posts")
public class WorldPost {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private String content;
    private String topic;
    private String mood;
    private String city;
    private Boolean anonymous = false;
    private Integer likeCount = 0;
    private Integer commentCount = 0;
    private String status = "NORMAL";
    @TableField(fill = FieldFill.INSERT)
    private Instant createdAt;
}
