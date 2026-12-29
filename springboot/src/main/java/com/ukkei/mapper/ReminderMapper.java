package com.ukkei.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ukkei.domain.Reminder;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface ReminderMapper extends BaseMapper<Reminder> {
}