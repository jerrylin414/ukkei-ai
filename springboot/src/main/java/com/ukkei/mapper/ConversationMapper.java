package com.ukkei.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ukkei.domain.Conversation;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface ConversationMapper extends BaseMapper<Conversation> {
}
