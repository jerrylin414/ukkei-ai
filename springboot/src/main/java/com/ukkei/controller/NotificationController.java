package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.SocialDtos.NotificationDto;
import com.ukkei.security.AuthUser;
import com.ukkei.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ApiResponse<List<NotificationDto>> mine(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(notificationService.mine(user.id()));
    }

    @PatchMapping("/read-all")
    public ApiResponse<Void> readAll(@AuthenticationPrincipal AuthUser user) {
        notificationService.readAll(user.id());
        return ApiResponse.ok(null);
    }
}
