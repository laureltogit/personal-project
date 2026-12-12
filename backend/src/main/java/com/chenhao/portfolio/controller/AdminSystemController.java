package com.chenhao.portfolio.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.chenhao.portfolio.common.BizException;
import com.chenhao.portfolio.common.R;
import com.chenhao.portfolio.entity.IntegratedSystem;
import com.chenhao.portfolio.mapper.IntegratedSystemMapper;
import com.chenhao.portfolio.service.OpLogger;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/systems")
@RequiredArgsConstructor
public class AdminSystemController {

    private final IntegratedSystemMapper systemMapper;
    private final OpLogger opLogger;

    @GetMapping
    public R<Page<IntegratedSystem>> page(@RequestParam(defaultValue = "1") long page,
                                          @RequestParam(defaultValue = "10") long size,
                                          @RequestParam(required = false) String keyword,
                                          @RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<IntegratedSystem> wrapper = new LambdaQueryWrapper<IntegratedSystem>()
                .orderByAsc(IntegratedSystem::getSortOrder);
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.like(IntegratedSystem::getName, keyword.trim());
        }
        if (status != null) {
            wrapper.eq(IntegratedSystem::getStatus, status);
        }
        return R.ok(systemMapper.selectPage(new Page<>(page, size), wrapper));
    }

    @PostMapping
    public R<IntegratedSystem> create(@RequestBody IntegratedSystem system, HttpServletRequest request) {
        validate(system);
        system.setId(null);
        if (system.getSortOrder() == null) {
            system.setSortOrder((int) (systemMapper.selectCount(null) + 1));
        }
        if (system.getStatus() == null) system.setStatus(1);
        systemMapper.insert(system);
        opLogger.log("新建集成系统", system.getName() + "（" + system.getJumpMode() + "）", request);
        return R.ok(system);
    }

    @PutMapping("/{id}")
    public R<Void> update(@PathVariable Long id, @RequestBody IntegratedSystem system, HttpServletRequest request) {
        validate(system);
        system.setId(id);
        systemMapper.updateById(system);
        opLogger.log("编辑集成系统", system.getName(), request);
        return R.ok();
    }

    @DeleteMapping("/{id}")
    public R<Void> delete(@PathVariable Long id, HttpServletRequest request) {
        IntegratedSystem system = systemMapper.selectById(id);
        if (system == null) throw new BizException("系统不存在");
        systemMapper.deleteById(id);
        opLogger.log("删除集成系统", system.getName(), request);
        return R.ok();
    }

    @PutMapping("/{id}/status")
    public R<Void> status(@PathVariable Long id, @RequestBody Map<String, Integer> body, HttpServletRequest request) {
        IntegratedSystem system = systemMapper.selectById(id);
        if (system == null) throw new BizException("系统不存在");
        Integer status = body.get("status");
        if (status == null || (status != 0 && status != 1)) throw new BizException("状态值非法");
        system.setStatus(status);
        systemMapper.updateById(system);
        opLogger.log(status == 1 ? "启用系统" : "停用系统", system.getName(), request);
        return R.ok();
    }

    @PutMapping("/sort")
    public R<Void> sort(@RequestBody Map<String, List<Long>> body, HttpServletRequest request) {
        List<Long> ids = body.get("ids");
        if (ids == null || ids.isEmpty()) throw new BizException("排序列表为空");
        for (int i = 0; i < ids.size(); i++) {
            IntegratedSystem system = new IntegratedSystem();
            system.setId(ids.get(i));
            system.setSortOrder(i + 1);
            systemMapper.updateById(system);
        }
        opLogger.log("系统排序", "调整了 " + ids.size() + " 个系统的顺序", request);
        return R.ok();
    }

    /** 连通性测试：探测目标地址可达性与耗时 */
    @PostMapping("/{id}/test")
    public R<Map<String, Object>> test(@PathVariable Long id) {
        IntegratedSystem system = systemMapper.selectById(id);
        if (system == null) throw new BizException("系统不存在");
        Map<String, Object> result = new HashMap<>();
        long start = System.currentTimeMillis();
        try {
            HttpURLConnection conn = (HttpURLConnection) new URL(system.getTargetUrl()).openConnection();
            conn.setConnectTimeout(4000);
            conn.setReadTimeout(4000);
            conn.setInstanceFollowRedirects(true);
            conn.setRequestMethod("GET");
            int code = conn.getResponseCode();
            conn.disconnect();
            result.put("reachable", code < 500);
            result.put("httpStatus", code);
        } catch (Exception e) {
            result.put("reachable", false);
            result.put("error", e.getMessage());
        }
        result.put("elapsedMs", System.currentTimeMillis() - start);
        return R.ok(result);
    }

    private void validate(IntegratedSystem system) {
        if (system.getName() == null || system.getName().trim().isEmpty()) {
            throw new BizException("系统名称不能为空");
        }
        String url = system.getTargetUrl();
        if (url == null || (!url.startsWith("http://") && !url.startsWith("https://"))) {
            throw new BizException("目标地址必须以 http:// 或 https:// 开头");
        }
        String mode = system.getJumpMode();
        if (mode == null || !Arrays.asList("direct", "ticket", "token").contains(mode)) {
            throw new BizException("跳转模式必须是 direct / ticket / token");
        }
        if ("token".equals(mode) && (system.getTokenSecret() == null || system.getTokenSecret().trim().isEmpty())) {
            throw new BizException("JWT 透传模式必须配置密钥");
        }
        if (system.getTicketParam() == null || system.getTicketParam().isEmpty()) {
            system.setTicketParam("ticket");
        }
    }
}