package com.ukkei.service;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ukkei.common.BizException;
import com.ukkei.domain.Role;
import com.ukkei.domain.User;
import com.ukkei.dto.AuthDtos.AuthResponse;
import com.ukkei.dto.AuthDtos.LoginRequest;
import com.ukkei.dto.AuthDtos.RegisterRequest;
import com.ukkei.dto.AuthDtos.UserDto;
import com.ukkei.mapper.UserMapper;
import com.ukkei.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserMapper userMapper;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        Long exists = userMapper.selectCount(Wrappers.<User>lambdaQuery().eq(User::getEmail, email));
        if (exists != null && exists > 0) {
            throw BizException.conflict("郵箱已註冊");
        }

        User u = new User();
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(req.password()));
        u.setDisplayName(req.displayName().trim());
        u.setRole(Role.CHILD);
        userMapper.insert(u);

        return new AuthResponse(jwtService.issue(u.getId(), u.getEmail(), u.getRole()), toDto(u));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        User u = userMapper.selectOne(Wrappers.<User>lambdaQuery().eq(User::getEmail, email));
        if (u == null || !encoder.matches(req.password(), u.getPasswordHash())) {
            throw BizException.unauthorized("郵箱或密碼不正確");
        }
        return new AuthResponse(jwtService.issue(u.getId(), u.getEmail(), u.getRole()), toDto(u));
    }

    @Transactional(readOnly = true)
    public UserDto me(Long userId) {
        User u = userMapper.selectById(userId);
        if (u == null) {
            throw BizException.unauthorized("用戶不存在");
        }
        return toDto(u);
    }

    private UserDto toDto(User u) {
        return new UserDto(u.getId(), u.getEmail(), u.getDisplayName(), u.getRole());
    }
}