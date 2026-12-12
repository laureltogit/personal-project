package com.chenhao.portfolio.service;

import com.chenhao.portfolio.common.BizException;
import com.chenhao.portfolio.entity.IntegratedSystem;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.github.benmanes.caffeine.cache.Cache;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/** 单点登录核心：一次性票据 + JWT 透传 */
@Service
@RequiredArgsConstructor
public class SsoService {

    private final Cache<String, String> ticketCache;
    private final ObjectMapper objectMapper = new ObjectMapper();

    /** 签发一次性票据（60 秒有效，校验一次后立即失效） */
    public String createTicket(IntegratedSystem system) {
        String ticket = UUID.randomUUID().toString().replace("-", "");
        Map<String, Object> payload = new HashMap<>();
        payload.put("systemId", system.getId());
        payload.put("systemName", system.getName());
        payload.put("username", "visitor");
        payload.put("nickname", "门户访客");
        payload.put("issuedAt", System.currentTimeMillis());
        try {
            ticketCache.put(ticket, objectMapper.writeValueAsString(payload));
        } catch (Exception e) {
            throw new BizException("票据签发失败");
        }
        return ticket;
    }

    /** 校验票据：用后即焚 */
    @SuppressWarnings("unchecked")
    public Map<String, Object> verifyTicket(String ticket) {
        if (ticket == null || ticket.isEmpty()) {
            throw new BizException("缺少票据参数");
        }
        String json = ticketCache.getIfPresent(ticket);
        if (json == null) {
            throw new BizException("票据无效、已过期或已被使用");
        }
        ticketCache.invalidate(ticket);
        try {
            return objectMapper.readValue(json, Map.class);
        } catch (Exception e) {
            throw new BizException("票据解析失败");
        }
    }

    /** 按系统密钥签发 JWT（5 分钟有效） */
    public String signToken(IntegratedSystem system) {
        if (system.getTokenSecret() == null || system.getTokenSecret().isEmpty()) {
            throw new BizException("该系统未配置 JWT 密钥");
        }
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .setSubject("portfolio-sso")
                .claim("systemId", system.getId())
                .claim("systemName", system.getName())
                .claim("username", "visitor")
                .setIssuedAt(new Date(now))
                .setExpiration(new Date(now + 5 * 60 * 1000L))
                .signWith(SignatureAlgorithm.HS256, system.getTokenSecret().getBytes(StandardCharsets.UTF_8))
                .compact();
    }

    /** 目标系统本地验签示例 */
    public Claims verifyToken(String token, IntegratedSystem system) {
        if (system.getTokenSecret() == null || system.getTokenSecret().isEmpty()) {
            throw new BizException("该系统未配置 JWT 密钥，无法验签");
        }
        try {
            return Jwts.parser()
                    .setSigningKey(system.getTokenSecret().getBytes(StandardCharsets.UTF_8))
                    .parseClaimsJws(token)
                    .getBody();
        } catch (Exception e) {
            throw new BizException("JWT 验签失败：" + e.getMessage());
        }
    }
}