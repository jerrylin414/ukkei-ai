package com.ukkei.config;

import com.baomidou.mybatisplus.core.handlers.MetaObjectHandler;
import org.apache.ibatis.reflection.MetaObject;
import org.mybatis.spring.annotation.MapperScan;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Instant;

@Configuration
@MapperScan("com.ukkei.mapper")
public class MyBatisPlusConfig {

    /** createdAt 自动填，省得每个 service 都写一遍 */
    @Bean
    public MetaObjectHandler auditFieldHandler() {
        return new MetaObjectHandler() {
            @Override
            public void insertFill(MetaObject metaObject) {
                strictInsertFill(metaObject, "createdAt", Instant.class, Instant.now());
            }

            @Override
            public void updateFill(MetaObject metaObject) {
                // 壳阶段没有 updated_at
            }
        };
    }
}