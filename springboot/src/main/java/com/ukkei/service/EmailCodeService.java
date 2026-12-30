package com.ukkei.service;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ukkei.common.BizException;
import com.ukkei.domain.EmailCode;
import com.ukkei.domain.Role;
import com.ukkei.domain.User;
import com.ukkei.dto.AuthDtos.AuthResponse;
import com.ukkei.dto.AuthDtos.UserDto;
import com.ukkei.mapper.EmailCodeMapper;
import com.ukkei.mapper.UserMapper;
import com.ukkei.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

/**
 * 邮箱验证码登录：发码 -> 校验 -> 没账号就自动建号。
 * 验证码只存哈希，5 分钟过期，错 5 次作废，用过即失效。
 */
@Service
@RequiredArgsConstructor
public class EmailCodeService {

    private static final Duration CODE_TTL = Duration.ofMinutes(5);
    private static final int MAX_ATTEMPTS = 5;
    private static final int MAX_PER_DAY = 10;

    private final EmailCodeMapper codeMapper;
    private final UserMapper userMapper;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final CodeMailer mailer;
    private final SecureRandom random = new SecureRandom();

    @Transactional
    public void sendCode(String rawEmail) {
        String email = normalize(rawEmail);
        checkRateLimit(email);

        String code = String.format("%06d", random.nextInt(1_000_000));
        EmailCode row = new EmailCode();
        row.setEmail(email);
        row.setCodeHash(encoder.encode(code));
        row.setAttempts(0);
        row.setExpiresAt(Instant.now().plus(CODE_TTL));
        row.setCreatedAt(Instant.now());
        codeMapper.insert(row);

        mailer.sendCode(email, code);
    }

    @Transactional
    public AuthResponse loginWithCode(String rawEmail, String code) {
        String email = normalize(rawEmail);
        EmailCode row = latestCode(email);
        verify(row, code);

        row.setConsumedAt(Instant.now());
        codeMapper.updateById(row);

        User user = userMapper.selectOne(
                Wrappers.<User>lambdaQuery().eq(User::getEmail, email));
        if (user == null) {
            user = createUser(email);
        }
        String token = jwtService.issue(user.getId(), user.getEmail(), user.getRole());
        return new AuthResponse(token,
                new UserDto(user.getId(), user.getEmail(), user.getDisplayName(), user.getRole()));
    }

    private void checkRateLimit(String email) {
        Instant now = Instant.now();
        EmailCode last = latestCode(email);
        if (last != null && last.getCreatedAt().isAfter(now.minusSeconds(60))) {
            throw BizException.badRequest("发送太频繁，请 1 分钟后再试");
        }
        Long today = codeMapper.selectCount(Wrappers.<EmailCode>lambdaQuery()
                .eq(EmailCode::getEmail, email)
                .ge(EmailCode::getCreatedAt, now.truncatedTo(ChronoUnit.DAYS)));
        if (today != null && today >= MAX_PER_DAY) {
            throw BizException.badRequest("今天发送次数已达上限，请明天再试");
        }
    }

    private void verify(EmailCode row, String code) {
        if (row == null || row.getConsumedAt() != null) {
            throw BizException.badRequest("请先获取验证码");
        }
        if (row.getExpiresAt().isBefore(Instant.now())) {
            throw BizException.badRequest("验证码已过期，请重新获取");
        }
        if (row.getAttempts() >= MAX_ATTEMPTS) {
            throw BizException.badRequest("尝试次数太多，请重新获取验证码");
        }
        if (!encoder.matches(code, row.getCodeHash())) {
            row.setAttempts(row.getAttempts() + 1);
            codeMapper.updateById(row);
            throw BizException.badRequest("验证码不正确");
        }
    }

    private EmailCode latestCode(String email) {
        return codeMapper.selectOne(Wrappers.<EmailCode>lambdaQuery()
                .eq(EmailCode::getEmail, email)
                .orderByDesc(EmailCode::getId)
                .last("LIMIT 1"));
    }

    private User createUser(String email) {
        User user = new User();
        user.setEmail(email);
        user.setDisplayName(email.substring(0, email.indexOf('@')));
        user.setRole(Role.CHILD);
        userMapper.insert(user);
        // 拿到 id 后再补 username，保证唯一
        user.setUsername("u" + user.getId());
        userMapper.updateById(user);
        return user;
    }

    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
