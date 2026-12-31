package com.ukkei.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

/**
 * 发验证码邮件。没配邮箱密码时只打日志，方便本地开发。
 * 密码走环境变量 UKKEI_MAIL_PWD（Gmail 应用专用密码），不要写进代码。
 */
@Slf4j
@Component
public class CodeMailer {

    private final ObjectProvider<JavaMailSender> mailSender;
    private final String username;
    private final String password;

    public CodeMailer(ObjectProvider<JavaMailSender> mailSender,
                      @Value("${spring.mail.username:}") String username,
                      @Value("${spring.mail.password:}") String password) {
        this.mailSender = mailSender;
        this.username = username;
        this.password = password;
        log.info("邮件发送配置：username={}, passwordConfigured={}", username,
                password != null && !password.isBlank());
    }

    // 异步发送：SMTP 握手慢，不能让用户在接口上等
    @Async
    public void sendCode(String email, String code) {
        if (password == null || password.isBlank()) {
            log.info("[dev] 验证码 {} -> {}", code, email);
            return;
        }
        SimpleMailMessage mail = new SimpleMailMessage();
        mail.setFrom(username);
        mail.setTo(email);
        mail.setSubject("Ukkei 日常登录验证码");
        mail.setText("你的验证码是 " + code + "，5 分钟内有效。\n如果不是你本人操作，请忽略这封邮件。");
        try {
            mailSender.getObject().send(mail);
        } catch (Exception e) {
            log.error("验证码邮件发送失败 -> {}: {}", email, e.getMessage());
            return;
        }
        log.info("验证码邮件已发送 -> {}", email);
    }
}
