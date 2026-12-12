package com.chenhao.portfolio.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("project")
public class Project {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String title;
    private String category;
    private String summary;
    private String background;
    /** JSON 数组字符串 */
    private String highlights;
    /** JSON 数组字符串 */
    private String techStack;
    private String coverColor;
    private String icon;
    private String repoUrl;
    private String demoUrl;
    private String metric;
    private Integer stars;
    private Integer sortOrder;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}