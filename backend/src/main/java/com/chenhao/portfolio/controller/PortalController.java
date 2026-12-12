package com.chenhao.portfolio.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.chenhao.portfolio.common.BizException;
import com.chenhao.portfolio.common.R;
import com.chenhao.portfolio.entity.IntegratedSystem;
import com.chenhao.portfolio.entity.JumpLog;
import com.chenhao.portfolio.entity.Project;
import com.chenhao.portfolio.entity.SiteConfig;
import com.chenhao.portfolio.entity.VisitLog;
import com.chenhao.portfolio.mapper.IntegratedSystemMapper;
import com.chenhao.portfolio.mapper.JumpLogMapper;
import com.chenhao.portfolio.mapper.ProjectMapper;
import com.chenhao.portfolio.mapper.SiteConfigMapper;
import com.chenhao.portfolio.mapper.VisitLogMapper;
import com.chenhao.portfolio.service.SsoService;
import com.chenhao.portfolio.util.IpUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** 门户公开接口（只读 + 访问上报 + 单点跳转） */
@RestController
@RequestMapping("/api/portal")
@RequiredArgsConstructor
public class PortalController {

    private final SiteConfigMapper siteConfigMapper;
    private final ProjectMapper projectMapper;
    private final IntegratedSystemMapper systemMapper;
    private final VisitLogMapper visitLogMapper;
    private final JumpLogMapper jumpLogMapper;
    private final SsoService ssoService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    /** 站点聚合配置：profile / stats / skills / experience / socials */
    @GetMapping("/site")
    public R<Map<String, Object>> site() {
        Map<String, Object> data = new HashMap<>();
        List<SiteConfig> configs = siteConfigMapper.selectList(null);
        for (SiteConfig config : configs) {
            try {
                data.put(config.getConfigKey(), objectMapper.readValue(config.getConfigValue(), Object.class));
            } catch (Exception e) {
                data.put(config.getConfigKey(), null);
            }
        }
        return R.ok(data);
    }

    @GetMapping("/projects")
    public R<List<Project>> projects(@RequestParam(required = false) String category,
                                     @RequestParam(required = false) String keyword) {
        LambdaQueryWrapper<Project> wrapper = new LambdaQueryWrapper<Project>()
                .eq(Project::getStatus, 1)
                .orderByAsc(Project::getSortOrder);
        if (category != null && !category.isEmpty() && !"全部".equals(category)) {
            wrapper.eq(Project::getCategory, category);
        }
        if (keyword != null && !keyword.trim().isEmpty()) {
            String kw = keyword.trim();
            wrapper.and(w -> w.like(Project::getTitle, kw)
                    .or().like(Project::getSummary, kw)
                    .or().like(Project::getTechStack, kw));
        }
        return R.ok(projectMapper.selectList(wrapper));
    }

    @GetMapping("/projects/{id}")
    public R<Project> project(@PathVariable Long id) {
        Project project = projectMapper.selectById(id);
        if (project == null || project.getStatus() != 1) {
            throw new BizException("项目不存在或已下架");
        }
        return R.ok(project);
    }

    @GetMapping("/systems")
    public R<List<IntegratedSystem>> systems() {
        // 不下发 JWT 密钥
        List<IntegratedSystem> list = systemMapper.selectList(
                new LambdaQueryWrapper<IntegratedSystem>()
                        .eq(IntegratedSystem::getStatus, 1)
                        .orderByAsc(IntegratedSystem::getSortOrder));
        list.forEach(s -> s.setTokenSecret(null));
        return R.ok(list);
    }

    @PostMapping("/visit")
    public R<Void> visit(@RequestBody(required = false) Map<String, String> body, HttpServletRequest request) {
        VisitLog visit = new VisitLog();
        String path = body != null ? body.getOrDefault("path", "/") : "/";
        visit.setPath(path.length() > 200 ? path.substring(0, 200) : path);
        visit.setIp(IpUtil.ip(request));
        visit.setUserAgent(IpUtil.ua(request));
        visitLogMapper.insert(visit);
        return R.ok();
    }

    /** 单点跳转：记录日志后按模式 302 到目标系统 */
    @GetMapping("/systems/{id}/jump")
    public void jump(@PathVariable Long id, HttpServletRequest request, HttpServletResponse response) throws IOException {
        IntegratedSystem system = systemMapper.selectById(id);
        if (system == null || system.getStatus() != 1) {
            response.sendError(404, "系统不存在或已停用");
            return;
        }

        JumpLog jumpLog = new JumpLog();
        jumpLog.setSystemId(system.getId());
        jumpLog.setSystemName(system.getName());
        jumpLog.setJumpMode(system.getJumpMode());
        jumpLog.setIp(IpUtil.ip(request));
        jumpLog.setUserAgent(IpUtil.ua(request));
        jumpLogMapper.insert(jumpLog);

        String url = system.getTargetUrl();
        String mode = system.getJumpMode();
        if ("ticket".equals(mode)) {
            String ticket = ssoService.createTicket(system);
            String param = system.getTicketParam() == null || system.getTicketParam().isEmpty()
                    ? "ticket" : system.getTicketParam();
            url = appendParam(url, param, ticket);
        } else if ("token".equals(mode)) {
            String token = ssoService.signToken(system);
            url = appendParam(url, "token", token);
            url = appendParam(url, "sid", String.valueOf(system.getId()));
        }
        response.sendRedirect(url);
    }

    private String appendParam(String url, String key, String value) {
        return url + (url.contains("?") ? "&" : "?") + key + "=" + value;
    }
}