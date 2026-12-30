package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.SocialDtos.ConversationDto;
import com.ukkei.dto.SocialDtos.MessageDto;
import com.ukkei.dto.SocialDtos.SendMessageRequest;
import com.ukkei.security.AuthUser;
import com.ukkei.service.ConversationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conversations")
@RequiredArgsConstructor
public class ConversationController {

    private final ConversationService conversationService;

    @GetMapping
    public ApiResponse<List<ConversationDto>> mine(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(conversationService.mine(user.id()));
    }

    @PostMapping("/{userId}/messages")
    public ApiResponse<MessageDto> send(@AuthenticationPrincipal AuthUser user,
                                        @PathVariable Long userId,
                                        @Valid @RequestBody SendMessageRequest req) {
        return ApiResponse.ok(conversationService.send(user.id(), userId, req.content()));
    }

    @GetMapping("/{id}/messages")
    public ApiResponse<List<MessageDto>> history(@AuthenticationPrincipal AuthUser user,
                                                 @PathVariable Long id) {
        return ApiResponse.ok(conversationService.history(user.id(), id));
    }
}
