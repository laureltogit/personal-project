package com.chenhao.portfolio.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("jump_log")
public class JumpLog {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long systemId;
    private String systemName;
    private String jumpMode;
    private String ip;
    private String userAgent;
    private LocalDateTime createTime;
}