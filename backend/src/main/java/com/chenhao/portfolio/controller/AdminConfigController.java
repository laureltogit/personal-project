package com.chenhao.portfolio.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.chenhao.portfolio.common.BizException;
import com.chenhao.portfolio.common.R;
import com.chenhao.portfolio.entity.SiteConfig;
import com.chenhao.portfolio.mapper.SiteConfigMapper;
import com.chenhao.portfolio.service.OpLogger;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/config")
@RequiredArgsConstructor
public class AdminConfigController {

    private static final List<String> KEYS = Arrays.asList("profile", "stats", "skills", "experience", "socials", "portfolio");

    private final SiteConfigMapper siteConfigMapper;
    private final OpLogger opLogger;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @GetMapping
    public R<Map<String, Object>> all() {
        Map<String, Object> data = new HashMap<>();
        for (SiteConfig config : siteConfigMapper.selectList(null)) {
            try {
                data.put(config.getConfigKey(), objectMapper.readValue(config.getConfigValue(), Object.class));
            } catch (Exception ignored) {
                data.put(config.getConfigKey(), null);
            }
        }
        return R.ok(data);
    }

    @PutMapping
    public R<Void> save(@RequestBody Map<String, Object> body, HttpServletRequest request) {
        String key = String.valueOf(body.get("key"));
        Object value = body.get("value");
        if (!KEYS.contains(key)) {
            throw new BizException("未知配置项：" + key);
        }
        if (value == null) {
            throw new BizException("配置内容不能为空");
        }
        String json;
        try {
            json = objectMapper.writeValueAsString(value);
        } catch (Exception e) {
            throw new BizException("配置内容序列化失败");
        }
        SiteConfig existing = siteConfigMapper.selectOne(
                new LambdaQueryWrapper<SiteConfig>().eq(SiteConfig::getConfigKey, key));
        if (existing == null) {
            SiteConfig config = new SiteConfig();
            config.setConfigKey(key);
            config.setConfigValue(json);
            siteConfigMapper.insert(config);
        } else {
            existing.setConfigValue(json);
            siteConfigMapper.updateById(existing);
        }
        opLogger.log("更新站点配置", key, request);
        return R.ok();
    }
}
