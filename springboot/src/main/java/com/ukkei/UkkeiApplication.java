package com.ukkei;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

// 不用 Spring 自带的 in-memory user，鉴权只走 JWT
@EnableAsync
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class UkkeiApplication {

    public static void main(String[] args) {
        SpringApplication.run(UkkeiApplication.class, args);
    }
}