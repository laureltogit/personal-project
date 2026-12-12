package com.chenhao.portfolio.service;

import cn.dev33.satoken.stp.StpUtil;
import com.chenhao.portfolio.entity.OperationLog;
import com.chenhao.portfolio.mapper.OperationLogMapper;
import com.chenhao.portfolio.util.IpUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import javax.servlet.http.HttpServletRequest;

/** 管理端操作日志记录器（失败不影响主流程） */
@Slf4j
@Component
@RequiredArgsConstructor
public class OpLogger {

    private final OperationLogMapper operationLogMapper;

    public void log(String action, String detail, HttpServletRequest request) {
        try {
            OperationLog op = new OperationLog();
            Object username = StpUtil.getSession().get("username");
            op.setUsername(username != null ? username.toString() : "admin");
            op.setAction(action);
            op.setDetail(detail != null && detail.length() > 500 ? detail.substring(0, 500) : detail);
            op.setIp(IpUtil.ip(request));
            operationLogMapper.insert(op);
        } catch (Exception e) {
            log.warn("操作日志记录失败: {}", e.getMessage());
        }
    }
}