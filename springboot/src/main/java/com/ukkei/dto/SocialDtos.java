package com.ukkei.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class SocialDtos {
    private SocialDtos() {
    }

    public record SendMessageRequest(@NotBlank @Size(max = 2000) String content) {
    }

    public record MessageDto(Long id, Long conversationId, Long senderId, String content,
                             Instant readAt, Instant createdAt) {
    }

    public record ConversationDto(Long id, Long peerId, String peerName, String peerHeadline,
                                  Integer peerCoverHue, String lastMessage, Instant lastMessageAt,
                                  long unreadCount) {
    }

    public record ReportRequest(@NotBlank @Size(max = 500) String reason) {
    }

    public record CommentRequest(@NotBlank @Size(max = 1000) String content, Long parentId) {
    }

    public record CommentDto(Long id, Long momentId, Long userId, String displayName,
                             String content, Long parentId, String replyToName, Instant createdAt) {
    }

    public record LikeResult(long likeCount, boolean liked) {
    }

    public record VisibilityRequest(@NotBlank String visibility, Long circleId) {
    }

    public record NotificationDto(Long id, String type, Long actorId, String actorName,
                                  Long refId, String content, Instant readAt, Instant createdAt) {
    }

    public record RecallRequest(@NotBlank @Size(max = 500) String question) {
    }
}
