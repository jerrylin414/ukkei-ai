package com.ukkei.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ukkei.domain.Family;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface FamilyMapper extends BaseMapper<Family> {
}