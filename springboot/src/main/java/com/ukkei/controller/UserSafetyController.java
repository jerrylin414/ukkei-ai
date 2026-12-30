package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.SocialDtos.ReportRequest;
import com.ukkei.security.AuthUser;
import com.ukkei.service.SafetyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserSafetyController {

    private final SafetyService safetyService;

    @PostMapping("/{id}/block")
    public ApiResponse<Void> block(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        safetyService.block(user.id(), id);
        return ApiResponse.ok(null);
    }

    @DeleteMapping("/{id}/block")
    public ApiResponse<Void> unblock(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        safetyService.unblock(user.id(), id);
        return ApiResponse.ok(null);
    }

    @PostMapping("/{id}/report")
    public ApiResponse<Void> report(@AuthenticationPrincipal AuthUser user,
                                    @PathVariable Long id,
                                    @Valid @RequestBody ReportRequest req) {
        safetyService.report(user.id(), id, req.reason());
        return ApiResponse.ok(null);
    }
}
