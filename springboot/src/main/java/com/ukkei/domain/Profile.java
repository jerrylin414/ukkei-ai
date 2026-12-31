package com.ukkei.domain;
import com.baomidou.mybatisplus.annotation.*;
import lombok.*;
import java.time.Instant;
@Getter @Setter @NoArgsConstructor @TableName("profiles")
public class Profile {
    @TableId(type = IdType.AUTO) private Long id;
    private Long userId;
    private String headline;
    private String bio;
    private String city;
    private String skillsJson;
    private String interestsJson;
    private String projectsJson;
    private String githubUrl;
    private String websiteUrl;
    private Integer coverHue = 18;
    private Boolean openToWork = false;
    private Boolean showActivity = true; // 主页动态对别人公开
    private Instant updatedAt;
}
