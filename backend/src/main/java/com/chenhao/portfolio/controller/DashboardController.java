package com.chenhao.portfolio.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.chenhao.portfolio.common.R;
import com.chenhao.portfolio.entity.JumpLog;
import com.chenhao.portfolio.entity.VisitLog;
import com.chenhao.portfolio.mapper.IntegratedSystemMapper;
import com.chenhao.portfolio.mapper.JumpLogMapper;
import com.chenhao.portfolio.mapper.ProjectMapper;
import com.chenhao.portfolio.mapper.VisitLogMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final ProjectMapper projectMapper;
    private final IntegratedSystemMapper systemMapper;
    private final VisitLogMapper visitLogMapper;
    private final JumpLogMapper jumpLogMapper;

    @GetMapping
    public R<Map<String, Object>> dashboard() {
        Map<String, Object> data = new HashMap<>();

        Map<String, Object> counts = new HashMap<>();
        counts.put("projects", projectMapper.selectCount(null));
        counts.put("systems", systemMapper.selectCount(null));
        counts.put("visits", visitLogMapper.selectCount(null));
        counts.put("jumps", jumpLogMapper.selectCount(null));
        data.put("counts", counts);

        // 近 7 日访问趋势
        LocalDate today = LocalDate.now();
        LocalDateTime weekAgo = today.minusDays(6).atStartOfDay();
        List<VisitLog> visits = visitLogMapper.selectList(
                new LambdaQueryWrapper<VisitLog>().ge(VisitLog::getCreateTime, weekAgo));
        Map<String, Long> byDay = visits.stream().collect(Collectors.groupingBy(
                v -> v.getCreateTime().toLocalDate().format(DateTimeFormatter.ISO_LOCAL_DATE),
                Collectors.counting()));
        List<Map<String, Object>> trend = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            String key = day.format(DateTimeFormatter.ISO_LOCAL_DATE);
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("date", day.format(DateTimeFormatter.ofPattern("MM-dd")));
            item.put("count", byDay.getOrDefault(key, 0L));
            trend.add(item);
        }
        data.put("visitTrend", trend);

        // 系统跳转排行 Top6
        List<JumpLog> jumps = jumpLogMapper.selectList(null);
        Map<String, Long> bySystem = jumps.stream()
                .collect(Collectors.groupingBy(JumpLog::getSystemName, Collectors.counting()));
        List<Map<String, Object>> rank = bySystem.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue(Comparator.reverseOrder()))
                .limit(6)
                .map(e -> {
                    Map<String, Object> item = new LinkedHashMap<String, Object>();
                    item.put("name", e.getKey());
                    item.put("count", e.getValue());
                    return item;
                })
                .collect(Collectors.toList());
        data.put("jumpRank", rank);

        // 最近 5 条跳转
        data.put("recentJumps", jumpLogMapper.selectList(
                new LambdaQueryWrapper<JumpLog>().orderByDesc(JumpLog::getId).last("LIMIT 5")));
        return R.ok(data);
    }
}