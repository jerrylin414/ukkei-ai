package com.ukkei.common;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

/** 业务错误码：前三位对齐 HTTP 状态，后两位细分 */
@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    BAD_REQUEST(40000, HttpStatus.BAD_REQUEST),
    UNAUTHORIZED(40100, HttpStatus.UNAUTHORIZED),
    FORBIDDEN(40300, HttpStatus.FORBIDDEN),
    NOT_FOUND(40400, HttpStatus.NOT_FOUND),
    CONFLICT(40900, HttpStatus.CONFLICT),
    TOO_MANY_REQUESTS(42900, HttpStatus.TOO_MANY_REQUESTS),
    INTERNAL_ERROR(50000, HttpStatus.INTERNAL_SERVER_ERROR),
    NOT_IMPLEMENTED(50100, HttpStatus.NOT_IMPLEMENTED),
    AI_UNAVAILABLE(50300, HttpStatus.SERVICE_UNAVAILABLE);

    private final int code;
    private final HttpStatus httpStatus;

    public static HttpStatus httpStatusOf(int code) {
        for (ErrorCode e : values()) {
            if (e.code == code) return e.httpStatus;
        }
        return HttpStatus.BAD_REQUEST;
    }
}
