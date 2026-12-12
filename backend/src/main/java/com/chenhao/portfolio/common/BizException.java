package com.chenhao.portfolio.common;

/** 业务异常：直接向前端返回可读信息 */
public class BizException extends RuntimeException {
    public BizException(String message) {
        super(message);
    }
}