package com.ukkei.dto;

import com.ukkei.domain.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegisterRequest(
            @Email @NotBlank String email,
            @NotBlank @Size(min = 8, max = 64) String password,
            @NotBlank @Size(max = 50) String displayName) {
    }

    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {
    }

    public record SendCodeRequest(@Email @NotBlank String email) {
    }

    public record CodeLoginRequest(@Email @NotBlank String email,
                                   @NotBlank @Size(min = 6, max = 6) String code) {
    }

    public record UserDto(Long id, String email, String displayName, Role role) {
    }

    public record AuthResponse(String token, UserDto user) {
    }
}