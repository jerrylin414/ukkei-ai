package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.AuthDtos.AuthResponse;
import com.ukkei.dto.AuthDtos.LoginRequest;
import com.ukkei.dto.AuthDtos.RegisterRequest;
import com.ukkei.dto.AuthDtos.UserDto;
import com.ukkei.security.AuthUser;
import com.ukkei.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        return ApiResponse.ok(authService.register(req));
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        return ApiResponse.ok(authService.login(req));
    }

    @GetMapping("/me")
    public ApiResponse<UserDto> me(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(authService.me(user.id()));
    }
}