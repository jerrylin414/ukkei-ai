package com.ukkei.domain;
import com.baomidou.mybatisplus.annotation.*;
import lombok.*;
import java.time.Instant;
@Getter @Setter @NoArgsConstructor @TableName("follows")
public class Follow {
    @TableId(type = IdType.AUTO) private Long id;
    private Long followerId;
    private Long followeeId;
    @TableField(fill = FieldFill.INSERT) private Instant createdAt;
}
