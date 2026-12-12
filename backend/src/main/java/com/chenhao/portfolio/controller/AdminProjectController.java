package com.chenhao.portfolio.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.chenhao.portfolio.common.BizException;
import com.chenhao.portfolio.common.R;
import com.chenhao.portfolio.entity.Project;
import com.chenhao.portfolio.mapper.ProjectMapper;
import com.chenhao.portfolio.service.OpLogger;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/projects")
@RequiredArgsConstructor
public class AdminProjectController {

    private final ProjectMapper projectMapper;
    private final OpLogger opLogger;

    @GetMapping
    public R<Page<Project>> page(@RequestParam(defaultValue = "1") long page,
                                 @RequestParam(defaultValue = "10") long size,
                                 @RequestParam(required = false) String keyword,
                                 @RequestParam(required = false) String category,
                                 @RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<Project> wrapper = new LambdaQueryWrapper<Project>()
                .orderByAsc(Project::getSortOrder);
        if (keyword != null && !keyword.trim().isEmpty()) {
            String kw = keyword.trim();
            wrapper.and(w -> w.like(Project::getTitle, kw).or().like(Project::getSummary, kw));
        }
        if (category != null && !category.isEmpty()) {
            wrapper.eq(Project::getCategory, category);
        }
        if (status != null) {
            wrapper.eq(Project::getStatus, status);
        }
        return R.ok(projectMapper.selectPage(new Page<>(page, size), wrapper));
    }

    @PostMapping
    public R<Project> create(@RequestBody Project project, HttpServletRequest request) {
        validate(project);
        project.setId(null);
        if (project.getSortOrder() == null) {
            project.setSortOrder((int) (projectMapper.selectCount(null) + 1));
        }
        if (project.getStatus() == null) project.setStatus(1);
        if (project.getStars() == null) project.setStars(0);
        projectMapper.insert(project);
        opLogger.log("新建项目", project.getTitle(), request);
        return R.ok(project);
    }

    @PutMapping("/{id}")
    public R<Void> update(@PathVariable Long id, @RequestBody Project project, HttpServletRequest request) {
        validate(project);
        project.setId(id);
        projectMapper.updateById(project);
        opLogger.log("编辑项目", project.getTitle(), request);
        return R.ok();
    }

    @DeleteMapping("/{id}")
    public R<Void> delete(@PathVariable Long id, HttpServletRequest request) {
        Project project = projectMapper.selectById(id);
        if (project == null) throw new BizException("项目不存在");
        projectMapper.deleteById(id);
        opLogger.log("删除项目", project.getTitle(), request);
        return R.ok();
    }

    @PutMapping("/{id}/status")
    public R<Void> status(@PathVariable Long id, @RequestBody Map<String, Integer> body, HttpServletRequest request) {
        Project project = projectMapper.selectById(id);
        if (project == null) throw new BizException("项目不存在");
        Integer status = body.get("status");
        if (status == null || (status != 0 && status != 1)) throw new BizException("状态值非法");
        project.setStatus(status);
        projectMapper.updateById(project);
        opLogger.log(status == 1 ? "上架项目" : "下架项目", project.getTitle(), request);
        return R.ok();
    }

    /** 拖拽排序：按数组顺序重写 sort_order */
    @PutMapping("/sort")
    public R<Void> sort(@RequestBody Map<String, List<Long>> body, HttpServletRequest request) {
        List<Long> ids = body.get("ids");
        if (ids == null || ids.isEmpty()) throw new BizException("排序列表为空");
        for (int i = 0; i < ids.size(); i++) {
            Project project = new Project();
            project.setId(ids.get(i));
            project.setSortOrder(i + 1);
            projectMapper.updateById(project);
        }
        opLogger.log("项目排序", "调整了 " + ids.size() + " 个项目的顺序", request);
        return R.ok();
    }

    private void validate(Project project) {
        if (project.getTitle() == null || project.getTitle().trim().isEmpty()) {
            throw new BizException("项目标题不能为空");
        }
        if (project.getCategory() == null || project.getCategory().trim().isEmpty()) {
            throw new BizException("请选择项目分类");
        }
    }
}