package com.ukkei.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ukkei.domain.IdempotencyKey;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface IdempotencyKeyMapper extends BaseMapper<IdempotencyKey> {
}
