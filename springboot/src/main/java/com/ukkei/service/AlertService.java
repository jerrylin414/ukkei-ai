package com.ukkei.service;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ukkei.common.BizException;
import com.ukkei.domain.Alert;
import com.ukkei.domain.AlertType;
import com.ukkei.dto.AlertDtos.AlertDto;
import com.ukkei.mapper.AlertMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AlertService {

    private final AlertMapper alertMapper;
    private final FamilyService familyService;

    @Transactional(readOnly = true)
    public List<AlertDto> list(Long userId, Long familyId) {
        familyService.assertAccess(familyId, userId);
        return alertMapper.selectList(Wrappers.<Alert>lambdaQuery()
                        .eq(Alert::getFamilyId, familyId).orderByDesc(Alert::getCreatedAt))
                .stream().map(this::toDto).toList();
    }

    @Transactional
    public AlertDto markRead(Long userId, Long id) {
        Alert a = alertMapper.selectById(id);
        if (a == null) {
            throw BizException.notFound("告警不存在");
        }
        familyService.assertAccess(a.getFamilyId(), userId);
        if (a.getReadAt() == null) {
            a.setReadAt(Instant.now());
            alertMapper.updateById(a);
        }
        return toDto(a);
    }

    /** 高风险时由 AiService 调用 */
    @Transactional
    public Alert create(Long familyId, AlertType type, String summary, String riskLevel, String payloadJson) {
        Alert a = new Alert();
        a.setFamilyId(familyId);
        a.setType(type);
        a.setSummary(summary);
        a.setRiskLevel(riskLevel);
        a.setPayloadJson(payloadJson);
        alertMapper.insert(a);
        return a;
    }

    private AlertDto toDto(Alert a) {
        return new AlertDto(a.getId(), a.getType(), a.getSummary(), a.getRiskLevel(),
                a.getCreatedAt(), a.getReadAt() != null);
    }
}