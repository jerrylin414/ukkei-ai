package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.ReminderDtos.CreateReminderRequest;
import com.ukkei.dto.ReminderDtos.ReminderDto;
import com.ukkei.dto.ReminderDtos.UpdateReminderRequest;
import com.ukkei.security.AuthUser;
import com.ukkei.service.ReminderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reminders")
@RequiredArgsConstructor
public class ReminderController {

    private final ReminderService reminderService;

    @PostMapping
    public ApiResponse<ReminderDto> create(@AuthenticationPrincipal AuthUser user,
                                           @Valid @RequestBody CreateReminderRequest req) {
        return ApiResponse.ok(reminderService.create(user.id(), req));
    }

    @GetMapping
    public ApiResponse<List<ReminderDto>> list(@AuthenticationPrincipal AuthUser user,
                                               @RequestParam Long circleId) {
        return ApiResponse.ok(reminderService.list(user.id(), circleId));
    }

    @PatchMapping("/{id}")
    public ApiResponse<ReminderDto> update(@AuthenticationPrincipal AuthUser user,
                                           @PathVariable Long id,
                                           @Valid @RequestBody UpdateReminderRequest req) {
        return ApiResponse.ok(reminderService.updateStatus(user.id(), id, req.status()));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        reminderService.delete(user.id(), id);
        return ApiResponse.ok(null);
    }
}