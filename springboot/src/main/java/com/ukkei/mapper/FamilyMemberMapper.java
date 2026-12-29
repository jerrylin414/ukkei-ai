package com.ukkei.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ukkei.domain.FamilyMember;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface FamilyMemberMapper extends BaseMapper<FamilyMember> {
}