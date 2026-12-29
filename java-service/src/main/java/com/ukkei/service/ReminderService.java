package com.ukkei.service;

import com.ukkei.common.BizException;
import com.ukkei.domain.Reminder;
import com.ukkei.domain.ReminderStatus;
import com.ukkei.dto.ReminderDtos.CreateReminderRequest;
import com.ukkei.dto.ReminderDtos.ReminderDto;
import com.ukkei.repository.FamilyMemberRepository;
import com.ukkei.repository.ReminderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReminderService {

    private final ReminderRepository reminders;
    private final FamilyMemberRepository members;
    private final FamilyService familyService;

    @Transactional
    public ReminderDto create(Long userId, CreateReminderRequest req) {
        familyService.assertAccess(req.familyId(), userId);
        members.findByIdAndFamilyId(req.memberId(), req.familyId())
                .orElseThrow(() -> BizException.badRequest("成员不属于该家庭"));

        Reminder r = new Reminder();
        r.setFamilyId(req.familyId());
        r.setMemberId(req.memberId());
        r.setTitle(req.title().trim());
        r.setRemindAt(req.remindAt());
        r.setRepeatRule(req.repeatRule());
        r.setStatus(ReminderStatus.PENDING);
        reminders.save(r);
        return toDto(r);
    }

    @Transactional(readOnly = true)
    public List<ReminderDto> list(Long userId, Long familyId) {
        familyService.assertAccess(familyId, userId);
        return reminders.findByFamilyIdOrderByRemindAtAsc(familyId).stream().map(this::toDto).toList();
    }

    @Transactional
    public ReminderDto updateStatus(Long userId, Long id, ReminderStatus status) {
        Reminder r = reminders.findById(id).orElseThrow(() -> BizException.notFound("提醒不存在"));
        familyService.assertAccess(r.getFamilyId(), userId);
        r.setStatus(status);
        return toDto(r);
    }

    @Transactional
    public void delete(Long userId, Long id) {
        Reminder r = reminders.findById(id).orElseThrow(() -> BizException.notFound("提醒不存在"));
        familyService.assertAccess(r.getFamilyId(), userId);
        reminders.delete(r);
    }

    private ReminderDto toDto(Reminder r) {
        return new ReminderDto(r.getId(), r.getFamilyId(), r.getMemberId(), r.getTitle(),
                r.getRemindAt(), r.getRepeatRule(), r.getStatus(), r.getCreatedAt());
    }
}