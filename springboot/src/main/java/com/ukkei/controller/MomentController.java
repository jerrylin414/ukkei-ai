package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.MomentDtos.CreateMomentRequest;
import com.ukkei.dto.MomentDtos.MomentDto;
import com.ukkei.security.AuthUser;
import com.ukkei.service.MomentService;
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

    @PostMapping
    public ApiResponse<MomentDto> create(@AuthenticationPrincipal AuthUser user,
                                         @Valid @RequestBody CreateMomentRequest req) {
        return ApiResponse.ok(momentService.create(user.id(), req));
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

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        momentService.delete(user.id(), id);
        return ApiResponse.ok(null);
    }
}
