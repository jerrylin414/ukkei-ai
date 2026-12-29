package com.ukkei.service;

import com.ukkei.common.BizException;
import com.ukkei.domain.Role;
import com.ukkei.domain.User;
import com.ukkei.dto.AuthDtos.AuthResponse;
import com.ukkei.dto.AuthDtos.LoginRequest;
import com.ukkei.dto.AuthDtos.RegisterRequest;
import com.ukkei.dto.AuthDtos.UserDto;
import com.ukkei.repository.UserRepository;
import com.ukkei.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        if (users.existsByEmail(email)) {
            throw BizException.conflict("郵箱已註冊");
        }
        User u = new User();
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(req.password()));
        u.setDisplayName(req.displayName().trim());
        u.setRole(Role.CHILD);
        users.save(u);

        String token = jwtService.issue(u.getId(), u.getEmail(), u.getRole());
        return new AuthResponse(token, toDto(u));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        User u = users.findByEmail(email)
                .orElseThrow(() -> BizException.unauthorized("郵箱或密碼不正確"));
        if (!encoder.matches(req.password(), u.getPasswordHash())) {
            throw BizException.unauthorized("郵箱或密碼不正確");
        }
        String token = jwtService.issue(u.getId(), u.getEmail(), u.getRole());
        return new AuthResponse(token, toDto(u));
    }

    @Transactional(readOnly = true)
    public UserDto me(Long userId) {
        User u = users.findById(userId).orElseThrow(() -> BizException.unauthorized("用戶不存在"));
        return toDto(u);
    }

    private UserDto toDto(User u) {
        return new UserDto(u.getId(), u.getEmail(), u.getDisplayName(), u.getRole());
    }
}