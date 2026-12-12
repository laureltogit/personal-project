package com.chenhao.portfolio.controller;

import com.chenhao.portfolio.common.BizException;
import com.chenhao.portfolio.common.R;
import com.chenhao.portfolio.entity.IntegratedSystem;
import com.chenhao.portfolio.mapper.IntegratedSystemMapper;
import com.chenhao.portfolio.service.SsoService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/** 供集成系统调用的单点登录校验接口（公开） */
@RestController
@RequestMapping("/api/sso")
@RequiredArgsConstructor
public class SsoController {

    private final SsoService ssoService;
    private final IntegratedSystemMapper systemMapper;

    /** ticket 模式：一次性票据换取身份，用后即焚 */
    @PostMapping("/verify")
    public R<Map<String, Object>> verify(@RequestBody Map<String, String> body) {
        return R.ok(ssoService.verifyTicket(body.get("ticket")));
    }

    /** token 模式：集成系统用共享密钥本地验签（此处提供演示实现） */
    @PostMapping("/verify-token")
    public R<Map<String, Object>> verifyToken(@RequestBody Map<String, String> body) {
        String token = body.get("token");
        String sid = body.get("systemId");
        if (token == null || sid == null) {
            throw new BizException("缺少 token 或 systemId 参数");
        }
        IntegratedSystem system = systemMapper.selectById(Long.valueOf(sid));
        if (system == null) {
            throw new BizException("系统不存在");
        }
        return R.ok(ssoService.verifyToken(token, system));
    }
}