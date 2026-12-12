package com.chenhao.portfolio.common;

import cn.dev33.satoken.exception.NotLoginException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.validation.BindException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(NotLoginException.class)
    public R<Void> notLogin(NotLoginException e) {
        return R.fail(401, "登录已失效，请重新登录");
    }

    @ExceptionHandler(BizException.class)
    public R<Void> biz(BizException e) {
        return R.fail(500, e.getMessage());
    }

    @ExceptionHandler({MethodArgumentNotValidException.class, BindException.class})
    public R<Void> valid(BindException e) {
        String msg = e.getBindingResult().getFieldError() != null
                ? e.getBindingResult().getFieldError().getDefaultMessage() : "参数校验失败";
        return R.fail(500, msg);
    }

    @ExceptionHandler(Exception.class)
    public R<Void> unknown(Exception e) {
        log.error("未处理异常", e);
        return R.fail(500, "服务异常：" + e.getMessage());
    }
}