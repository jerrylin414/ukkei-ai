package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.security.AuthUser;
import com.ukkei.service.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.ukkei.client.ScamCheckResult;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiProxyController {

    private final AiService aiService;

    @PostMapping("/scam-check")
    public ApiResponse<ScamCheckResult> scamCheck(
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "text", required = false) String text,
            @RequestParam(value = "circleId", required = false) Long circleId) {
        return ApiResponse.ok(aiService.scamCheck(file, text, circleId, currentUser()));
    }

    @PostMapping("/letter-explain")
    public ApiResponse<ScamCheckResult> letterExplain(
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "circleId", required = false) Long circleId) {
        return ApiResponse.ok(aiService.letterExplain(file, circleId, currentUser()));
    }

    /** 老人页游客模式：拿不到就当匿名 */
    private AuthUser currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof AuthUser u) {
            return u;
        }
        return null;
    }
}