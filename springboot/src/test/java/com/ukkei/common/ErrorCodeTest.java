package com.ukkei.common;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ErrorCodeTest {

    @Test
    void aiUnavailableMapsTo503() {
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, ErrorCode.httpStatusOf(50300));
        assertEquals(50300, BizException.aiUnavailable("x").getCode());
    }

    @Test
    void rateLimitMapsTo429() {
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, ErrorCode.httpStatusOf(42900));
    }

    @Test
    void unknownCodeFallsBackTo400() {
        assertEquals(HttpStatus.BAD_REQUEST, ErrorCode.httpStatusOf(99999));
    }
}
