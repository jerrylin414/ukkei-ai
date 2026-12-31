package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.CircleDtos.CreateCircleRequest;
import com.ukkei.dto.CircleDtos.CreateMemberRequest;
import com.ukkei.dto.CircleDtos.CircleDto;
import com.ukkei.dto.CircleDtos.MemberDto;
import com.ukkei.security.AuthUser;
import com.ukkei.service.CircleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/circles")
@RequiredArgsConstructor
public class CircleController {

    private final CircleService circleService;

    @PostMapping
    public ApiResponse<CircleDto> create(@AuthenticationPrincipal AuthUser user,
                                         @Valid @RequestBody CreateCircleRequest req) {
        return ApiResponse.ok(circleService.create(user.id(), req));
    }

    @GetMapping("/mine")
    public ApiResponse<List<CircleDto>> mine(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(circleService.mine(user.id()));
    }

    @PostMapping("/{id}/members")
    public ApiResponse<MemberDto> addMember(@AuthenticationPrincipal AuthUser user,
                                            @PathVariable Long id,
                                            @Valid @RequestBody CreateMemberRequest req) {
        return ApiResponse.ok(circleService.addMember(user.id(), id, req));
    }
}