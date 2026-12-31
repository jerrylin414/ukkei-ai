package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.MomentDtos.CreateMomentRequest;
import com.ukkei.dto.MomentDtos.MomentDto;
import com.ukkei.security.AuthUser;
import com.ukkei.dto.SocialDtos.CommentDto;
import com.ukkei.dto.SocialDtos.CommentRequest;
import com.ukkei.dto.SocialDtos.LikeResult;
import com.ukkei.dto.SocialDtos.VisibilityRequest;
import com.ukkei.service.MomentService;
import com.ukkei.service.MomentSocialService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/moments")
@RequiredArgsConstructor
public class MomentController {

    private final MomentService momentService;
    private final MomentSocialService socialService;

    @PostMapping
    public ApiResponse<MomentDto> create(@AuthenticationPrincipal AuthUser user,
                                         @Valid @RequestBody CreateMomentRequest req) {
        return ApiResponse.ok(momentService.create(user.id(), req));
    }

    @GetMapping("/public")
    public ApiResponse<List<MomentDto>> publicFeed() {
        return ApiResponse.ok(momentService.publicFeed());
    }

    @GetMapping("/mine")
    public ApiResponse<List<MomentDto>> mine(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(momentService.mine(user.id()));
    }

    @GetMapping("/circle/{circleId}")
    public ApiResponse<List<MomentDto>> circle(@AuthenticationPrincipal AuthUser user,
                                               @PathVariable Long circleId) {
        return ApiResponse.ok(momentService.circle(user.id(), circleId));
    }

    @PatchMapping("/{id}/visibility")
    public ApiResponse<MomentDto> visibility(@AuthenticationPrincipal AuthUser user,
                                             @PathVariable Long id,
                                             @Valid @RequestBody VisibilityRequest req) {
        return ApiResponse.ok(momentService.changeVisibility(user.id(), id, req.visibility(), req.circleId()));
    }

    @PostMapping("/{id}/like")
    public ApiResponse<LikeResult> like(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return ApiResponse.ok(socialService.like(user.id(), id));
    }

    @DeleteMapping("/{id}/like")
    public ApiResponse<LikeResult> unlike(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return ApiResponse.ok(socialService.unlike(user.id(), id));
    }

    @GetMapping("/{id}/comments")
    public ApiResponse<List<CommentDto>> comments(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return ApiResponse.ok(socialService.comments(user.id(), id));
    }

    @PostMapping("/{id}/comments")
    public ApiResponse<CommentDto> comment(@AuthenticationPrincipal AuthUser user,
                                           @PathVariable Long id,
                                           @Valid @RequestBody CommentRequest req) {
        return ApiResponse.ok(socialService.comment(user.id(), id, req.content(), req.parentId()));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        momentService.delete(user.id(), id);
        return ApiResponse.ok(null);
    }
}
