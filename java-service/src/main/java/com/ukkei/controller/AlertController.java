package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.AlertDtos.AlertDto;
import com.ukkei.security.AuthUser;
import com.ukkei.service.AlertService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
public class AlertController {

    private final AlertService alertService;

    @GetMapping
    public ApiResponse<List<AlertDto>> list(@AuthenticationPrincipal AuthUser user,
                                            @RequestParam Long familyId) {
        return ApiResponse.ok(alertService.list(user.id(), familyId));
    }

    @PatchMapping("/{id}/read")
    public ApiResponse<AlertDto> markRead(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return ApiResponse.ok(alertService.markRead(user.id(), id));
    }
}