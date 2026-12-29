package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.common.BizException;
import com.ukkei.domain.AlertType;
import com.ukkei.domain.Reminder;
import com.ukkei.domain.ReminderStatus;
import com.ukkei.mapper.FamilyMapper;
import com.ukkei.mapper.ReminderMapper;
import com.ukkei.service.AlertService;
import com.ukkei.service.IdempotencyStore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Python Agent 后期通过 MCP 调这些工具，壳阶段先 REST 桩。
 */
@RestController
@RequestMapping("/internal/tools")
@RequiredArgsConstructor
public class InternalToolsController {

    private final ReminderMapper reminderMapper;
    private final FamilyMapper familyMapper;
    private final AlertService alertService;
    private final IdempotencyStore idempotency;

    public record CreateReminderToolRequest(
            @NotNull Long familyId,
            @NotNull Long memberId,
            @NotBlank String title,
            @NotNull Instant remindAt,
            String repeatRule,
            String idempotencyKey) {
    }

    public record NotifyChildToolRequest(
            @NotNull Long familyId,
            @NotBlank String summary,
            String riskLevel,
            String idempotencyKey) {
    }

    @PostMapping("/create-reminder")
    public ApiResponse<Map<String, Object>> createReminder(@Valid @RequestBody CreateReminderToolRequest req) {
        if (familyMapper.selectById(req.familyId()) == null) {
            throw BizException.notFound("家庭不存在");
        }
        if (idempotency.checkAndMark(req.idempotencyKey(), null) != null) {
            Map<String, Object> dup = new LinkedHashMap<>();
            dup.put("duplicated", true);
            return ApiResponse.ok(dup);
        }

        Reminder r = new Reminder();
        r.setFamilyId(req.familyId());
        r.setMemberId(req.memberId());
        r.setTitle(req.title());
        r.setRemindAt(req.remindAt());
        r.setRepeatRule(req.repeatRule());
        r.setStatus(ReminderStatus.PENDING);
        reminderMapper.insert(r);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("id", r.getId());
        body.put("status", r.getStatus().name());
        return ApiResponse.ok(body);
    }

    @PostMapping("/notify-child")
    public ApiResponse<Map<String, Object>> notifyChild(@Valid @RequestBody NotifyChildToolRequest req) {
        if (familyMapper.selectById(req.familyId()) == null) {
            throw BizException.notFound("家庭不存在");
        }
        if (idempotency.checkAndMark(req.idempotencyKey(), null) != null) {
            Map<String, Object> dup = new LinkedHashMap<>();
            dup.put("duplicated", true);
            return ApiResponse.ok(dup);
        }

        var alert = alertService.create(req.familyId(), AlertType.SYSTEM, req.summary(),
                req.riskLevel() == null ? "medium" : req.riskLevel(), null);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("id", alert.getId());
        return ApiResponse.ok(body);
    }
}