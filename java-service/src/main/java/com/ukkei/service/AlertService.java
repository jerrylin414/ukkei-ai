package com.ukkei.service;

import com.ukkei.common.BizException;
import com.ukkei.domain.Alert;
import com.ukkei.domain.AlertType;
import com.ukkei.dto.AlertDtos.AlertDto;
import com.ukkei.repository.AlertRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AlertService {

    private final AlertRepository alerts;
    private final FamilyService familyService;

    @Transactional(readOnly = true)
    public List<AlertDto> list(Long userId, Long familyId) {
        familyService.assertAccess(familyId, userId);
        return alerts.findByFamilyIdOrderByCreatedAtDesc(familyId).stream().map(this::toDto).toList();
    }

    @Transactional
    public AlertDto markRead(Long userId, Long id) {
        Alert a = alerts.findById(id).orElseThrow(() -> BizException.notFound("告警不存在"));
        familyService.assertAccess(a.getFamilyId(), userId);
        if (a.getReadAt() == null) {
            a.setReadAt(Instant.now());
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
        alerts.save(a);
        return a;
    }

    private AlertDto toDto(Alert a) {
        return new AlertDto(a.getId(), a.getType(), a.getSummary(), a.getRiskLevel(),
                a.getCreatedAt(), a.getReadAt() != null);
    }
}