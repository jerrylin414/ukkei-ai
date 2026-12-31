package com.ukkei.dto;
import jakarta.validation.constraints.Size;
import java.util.List;
public final class ProfileDtos {
    private ProfileDtos() {}
    public record UpdateProfileRequest(
            @Size(max = 200) String headline,
            @Size(max = 1000) String bio,
            @Size(max = 100) String city,
            List<String> skills,
            List<String> interests,
            List<ProjectItem> projects,
            @Size(max = 500) String githubUrl,
            @Size(max = 500) String websiteUrl,
            Integer coverHue,
            Boolean openToWork,
            Boolean showActivity) {}
    public record ProjectItem(String name, String description, String url, List<String> tech) {}
    public record ProfileDto(Long userId, String displayName, String headline, String bio, String city,
                             String skillsJson, String interestsJson, String projectsJson,
                             String githubUrl, String websiteUrl, Integer coverHue, Boolean openToWork,
                             Boolean showActivity,
                             long followerCount, long followingCount, long publicMomentCount,
                             boolean following) {}

    /** 主页动态一条：发过的帖或评论过的帖 */
    public record ActivityDto(String kind, Long postId, String content, String topic,
                              java.time.Instant createdAt, boolean postGone) {}
}
