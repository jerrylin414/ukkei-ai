package com.ukkei.service;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ukkei.common.BizException;
import com.ukkei.domain.CircleMember;
import com.ukkei.domain.Reminder;
import com.ukkei.domain.ReminderStatus;
import com.ukkei.dto.ReminderDtos.CreateReminderRequest;
import com.ukkei.dto.ReminderDtos.ReminderDto;
import com.ukkei.mapper.CircleMemberMapper;
import com.ukkei.mapper.ReminderMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReminderService {

    private final ReminderMapper reminderMapper;
    private final CircleMemberMapper memberMapper;
    private final CircleService circleService;

    @Transactional
    public ReminderDto create(Long userId, CreateReminderRequest req) {
        circleService.assertAccess(req.circleId(), userId);

        CircleMember m = memberMapper.selectOne(Wrappers.<CircleMember>lambdaQuery()
                .eq(CircleMember::getId, req.memberId())
                .eq(CircleMember::getCircleId, req.circleId()));
        if (m == null) {
            throw BizException.badRequest("成员不属于该家庭");
        }

        Reminder r = new Reminder();
        r.setCircleId(req.circleId());
        r.setMemberId(req.memberId());
        r.setTitle(req.title().trim());
        r.setRemindAt(req.remindAt());
        r.setRepeatRule(req.repeatRule());
        r.setStatus(ReminderStatus.PENDING);
        reminderMapper.insert(r);
        return toDto(r);
    }

    @Transactional(readOnly = true)
    public List<ReminderDto> list(Long userId, Long circleId) {
        circleService.assertAccess(circleId, userId);
        return reminderMapper.selectList(Wrappers.<Reminder>lambdaQuery()
                        .eq(Reminder::getCircleId, circleId).orderByAsc(Reminder::getRemindAt))
                .stream().map(this::toDto).toList();
    }

    @Transactional
    public ReminderDto updateStatus(Long userId, Long id, ReminderStatus status) {
        Reminder r = load(userId, id);
        r.setStatus(status);
        reminderMapper.updateById(r);
        return toDto(r);
    }

    @Transactional
    public void delete(Long userId, Long id) {
        reminderMapper.deleteById(load(userId, id).getId());
    }

    private Reminder load(Long userId, Long id) {
        Reminder r = reminderMapper.selectById(id);
        if (r == null) {
            throw BizException.notFound("提醒不存在");
        }
        circleService.assertAccess(r.getCircleId(), userId);
        return r;
    }

    private ReminderDto toDto(Reminder r) {
        return new ReminderDto(r.getId(), r.getCircleId(), r.getMemberId(), r.getTitle(),
                r.getRemindAt(), r.getRepeatRule(), r.getStatus(), r.getCreatedAt());
    }
}