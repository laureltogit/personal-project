package com.chenhao.portfolio.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.chenhao.portfolio.common.R;
import com.chenhao.portfolio.entity.JumpLog;
import com.chenhao.portfolio.entity.OperationLog;
import com.chenhao.portfolio.entity.VisitLog;
import com.chenhao.portfolio.mapper.JumpLogMapper;
import com.chenhao.portfolio.mapper.OperationLogMapper;
import com.chenhao.portfolio.mapper.VisitLogMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/logs")
@RequiredArgsConstructor
public class AdminLogController {

    private final JumpLogMapper jumpLogMapper;
    private final VisitLogMapper visitLogMapper;
    private final OperationLogMapper operationLogMapper;

    @GetMapping("/jump")
    public R<Page<JumpLog>> jump(@RequestParam(defaultValue = "1") long page,
                                 @RequestParam(defaultValue = "10") long size,
                                 @RequestParam(required = false) String keyword) {
        LambdaQueryWrapper<JumpLog> wrapper = new LambdaQueryWrapper<JumpLog>().orderByDesc(JumpLog::getId);
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.like(JumpLog::getSystemName, keyword.trim());
        }
        return R.ok(jumpLogMapper.selectPage(new Page<>(page, size), wrapper));
    }

    @GetMapping("/visit")
    public R<Page<VisitLog>> visit(@RequestParam(defaultValue = "1") long page,
                                   @RequestParam(defaultValue = "10") long size,
                                   @RequestParam(required = false) String keyword) {
        LambdaQueryWrapper<VisitLog> wrapper = new LambdaQueryWrapper<VisitLog>().orderByDesc(VisitLog::getId);
        if (keyword != null && !keyword.trim().isEmpty()) {
            String kw = keyword.trim();
            wrapper.and(w -> w.like(VisitLog::getPath, kw).or().like(VisitLog::getIp, kw));
        }
        return R.ok(visitLogMapper.selectPage(new Page<>(page, size), wrapper));
    }

    @GetMapping("/operation")
    public R<Page<OperationLog>> operation(@RequestParam(defaultValue = "1") long page,
                                           @RequestParam(defaultValue = "10") long size,
                                           @RequestParam(required = false) String keyword) {
        LambdaQueryWrapper<OperationLog> wrapper = new LambdaQueryWrapper<OperationLog>().orderByDesc(OperationLog::getId);
        if (keyword != null && !keyword.trim().isEmpty()) {
            String kw = keyword.trim();
            wrapper.and(w -> w.like(OperationLog::getAction, kw)
                    .or().like(OperationLog::getDetail, kw)
                    .or().like(OperationLog::getUsername, kw));
        }
        return R.ok(operationLogMapper.selectPage(new Page<>(page, size), wrapper));
    }
}