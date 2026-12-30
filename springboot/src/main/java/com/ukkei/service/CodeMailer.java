package com.ukkei.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/**
 * 发验证码邮件。没配邮箱密码时只打日志，方便本地开发。
 * 密码走环境变量 MAIL_PASSWORD（Gmail 应用专用密码），不要写进代码。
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
    }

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
        mailSender.getObject().send(mail);
        log.info("验证码邮件已发送 -> {}", email);
    }
}
