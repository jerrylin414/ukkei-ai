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

/** AI 生活聊天记录：给下一轮对话做上下文 */
@Getter
@Setter
@NoArgsConstructor
@TableName("life_chat_messages")
public class LifeChatMessage {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private String role; // user / assistant
    private String content;
    @TableField(fill = FieldFill.INSERT)
    private Instant createdAt;
}
