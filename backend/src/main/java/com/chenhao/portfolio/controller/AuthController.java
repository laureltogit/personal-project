package com.chenhao.portfolio.controller;

import cn.dev33.satoken.stp.StpUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.chenhao.portfolio.common.BizException;
import com.chenhao.portfolio.common.R;
import com.chenhao.portfolio.entity.SysUser;
import com.chenhao.portfolio.mapper.SysUserMapper;
import com.chenhao.portfolio.service.OpLogger;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/auth")
@RequiredArgsConstructor
public class AuthController {

    private final SysUserMapper sysUserMapper;
    private final BCryptPasswordEncoder passwordEncoder;
    private final OpLogger opLogger;

    @PostMapping("/login")
    public R<Map<String, Object>> login(@RequestBody Map<String, String> body, HttpServletRequest request) {
        String username = body.getOrDefault("username", "").trim();
        String password = body.getOrDefault("password", "");
        if (username.isEmpty() || password.isEmpty()) {
            throw new BizException("请输入账号和密码");
        }
        SysUser user = sysUserMapper.selectOne(
                new LambdaQueryWrapper<SysUser>().eq(SysUser::getUsername, username));
        if (user == null || !passwordEncoder.matches(password, user.getPassword())) {
            throw new BizException("账号或密码错误");
        }
        StpUtil.login(user.getId());
        StpUtil.getSession().set("username", user.getUsername());
        StpUtil.getSession().set("nickname", user.getNickname());

        user.setLastLoginTime(LocalDateTime.now());
        sysUserMapper.updateById(user);
        opLogger.log("登录", "管理员登录成功", request);

        Map<String, Object> data = new HashMap<>();
        data.put("token", StpUtil.getTokenValue());
        data.put("username", user.getUsername());
        data.put("nickname", user.getNickname());
        return R.ok(data);
    }

    @GetMapping("/info")
    public R<Map<String, Object>> info() {
        Map<String, Object> data = new HashMap<>();
        data.put("username", StpUtil.getSession().get("username"));
        data.put("nickname", StpUtil.getSession().get("nickname"));
        return R.ok(data);
    }

    @PostMapping("/logout")
    public R<Void> logout(HttpServletRequest request) {
        opLogger.log("登出", "管理员退出登录", request);
        StpUtil.logout();
        return R.ok();
    }

    @PostMapping("/password")
    public R<Void> password(@RequestBody Map<String, String> body, HttpServletRequest request) {
        String oldPassword = body.getOrDefault("oldPassword", "");
        String newPassword = body.getOrDefault("newPassword", "");
        if (newPassword.length() < 6) {
            throw new BizException("新密码至少 6 位");
        }
        Long userId = StpUtil.getLoginIdAsLong();
        SysUser user = sysUserMapper.selectById(userId);
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new BizException("原密码不正确");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        sysUserMapper.updateById(user);
        opLogger.log("修改密码", "管理员修改了登录密码", request);
        return R.ok();
    }
}