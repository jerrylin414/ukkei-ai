package com.ukkei.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * /internal/** 只允许带 X-Internal-Key 的调用（Python Agent 用）。
 * 后期换正式鉴权。
 */
public class InternalKeyFilter extends OncePerRequestFilter {

    private final String expected;

    public InternalKeyFilter(String expected) {
        this.expected = expected;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (!request.getRequestURI().startsWith("/internal/")) {
            chain.doFilter(request, response);
            return;
        }
        String key = request.getHeader("X-Internal-Key");
        if (key == null || !key.equals(expected)) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"code\":40300,\"message\":\"internal key invalid\",\"data\":null}");
            return;
        }
        chain.doFilter(request, response);
    }
}