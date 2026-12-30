package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.AuthDtos.AuthResponse;
import com.ukkei.dto.AuthDtos.CodeLoginRequest;
import com.ukkei.dto.AuthDtos.LoginRequest;
import com.ukkei.dto.AuthDtos.SendCodeRequest;
import com.ukkei.dto.AuthDtos.RegisterRequest;
import com.ukkei.dto.AuthDtos.UserDto;
import com.ukkei.security.AuthUser;
import com.ukkei.service.AuthService;
import com.ukkei.service.EmailCodeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final EmailCodeService emailCodeService;

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        return ApiResponse.ok(authService.register(req));
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        return ApiResponse.ok(authService.login(req));
    }

    @PostMapping("/email/send")
    public ApiResponse<Void> sendCode(@Valid @RequestBody SendCodeRequest req) {
        emailCodeService.sendCode(req.email());
        return ApiResponse.ok(null);
    }

    @PostMapping("/email/login")
    public ApiResponse<AuthResponse> loginWithCode(@Valid @RequestBody CodeLoginRequest req) {
        return ApiResponse.ok(emailCodeService.loginWithCode(req.email(), req.code()));
    }

    @GetMapping("/me")
    public ApiResponse<UserDto> me(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(authService.me(user.id()));
    }
}