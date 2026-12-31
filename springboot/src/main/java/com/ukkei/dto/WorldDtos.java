package com.ukkei.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class WorldDtos {
    private WorldDtos() {
    }

    public record CreatePostRequest(
            @NotBlank @Size(max = 2000) String content,
            @Size(max = 50) String topic,
            @Size(max = 50) String mood,
            @Size(max = 100) String city,
            Boolean anonymous) {
    }

    /** 匿名帖 authorId 为 null，前端据此隐藏主页/私信入口；mine 表示自己的帖 */
    public record WorldPostDto(Long id, Long authorId, String authorName, String authorHeadline,
                               Integer authorHue, String content, String topic, String mood,
                               String city, boolean anonymous, int likeCount, int commentCount,
                               boolean liked, boolean mine, Instant createdAt) {
    }

    public record WorldPageDto(List<WorldPostDto> posts, int page, int size, boolean hasMore) {
    }

    public record WorldCommentDto(Long id, Long postId, Long userId, String displayName,
                                  Integer coverHue, String content, Long parentId,
                                  String replyToName, Instant createdAt) {
    }

    public record TopicDto(String topic, long postCount) {
    }
}
