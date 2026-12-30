package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.MomentDtos.LifeChatRequest;
import com.ukkei.dto.MomentDtos.RecallRequest;
import com.ukkei.security.AuthUser;
import com.ukkei.service.LifeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/life")
@RequiredArgsConstructor
public class LifeController {

    private final LifeService lifeService;

    @PostMapping("/chat")
    public ApiResponse<Map<String, Object>> chat(@AuthenticationPrincipal AuthUser user,
                                                 @Valid @RequestBody LifeChatRequest req) {
        return ApiResponse.ok(lifeService.chat(user.id(), req.message(), req.circleId()));
    }

    @GetMapping("/history")
    public ApiResponse<java.util.List<Map<String, Object>>> history(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(lifeService.history(user.id()));
    }

    @PostMapping("/recall")
    public ApiResponse<Map<String, Object>> recall(@AuthenticationPrincipal AuthUser user,
                                                   @Valid @RequestBody RecallRequest req) {
        return ApiResponse.ok(lifeService.recall(user.id(), req.question()));
    }
}
