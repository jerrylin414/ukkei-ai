package com.ukkei.service;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ukkei.common.BizException;
import com.ukkei.domain.Moment;
import com.ukkei.dto.MomentDtos.CreateMomentRequest;
import com.ukkei.dto.MomentDtos.MomentDto;
import com.ukkei.mapper.MomentMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MomentService {

    private final MomentMapper momentMapper;
    private final CircleService circleService;
    private final MomentSocialService socialService;
    private final ObjectMapper objectMapper;

    @Transactional
    public MomentDto create(Long userId, CreateMomentRequest req) {
        if (req.circleId() != null) {
            circleService.assertAccess(req.circleId(), userId);
        }
        Moment m = new Moment();
        m.setUserId(userId);
        m.setCircleId(req.circleId());
        m.setTitle(req.title().trim());
        m.setContent(req.content().trim());
        m.setSummary(req.summary());
        m.setMood(req.mood() == null ? "平静" : req.mood());
        m.setPlace(req.place());
        m.setPeopleJson(json(req.people()));
        m.setTagsJson(json(req.tags()));
        m.setVisibility("PUBLIC".equals(req.visibility()) ? "PUBLIC" : req.circleId() != null && "CIRCLE".equals(req.visibility()) ? "CIRCLE" : "PRIVATE");
        m.setOccurredAt(Instant.now());
        momentMapper.insert(m);
        return toDto(userId, m);
    }

    @Transactional(readOnly = true)
    public List<MomentDto> mine(Long userId) {
        return momentMapper.selectList(Wrappers.<Moment>lambdaQuery()
                        .eq(Moment::getUserId, userId).orderByDesc(Moment::getOccurredAt).last("LIMIT 100"))
                .stream().map(m -> toDto(userId, m)).toList();
    }

    public List<MomentDto> publicFeed() {
        return momentMapper.selectList(Wrappers.<Moment>lambdaQuery()
                        .eq(Moment::getVisibility, "PUBLIC").orderByDesc(Moment::getOccurredAt).last("LIMIT 50"))
                .stream().map(m -> toDto(null, m)).toList();
    }

    @Transactional(readOnly = true)
    public List<MomentDto> circle(Long userId, Long circleId) {
        circleService.assertAccess(circleId, userId);
        return momentMapper.selectList(Wrappers.<Moment>lambdaQuery()
                        .eq(Moment::getCircleId, circleId).eq(Moment::getVisibility, "CIRCLE")
                        .orderByDesc(Moment::getOccurredAt).last("LIMIT 100"))
                .stream().map(m -> toDto(userId, m)).toList();
    }

    /** 某人的公开时间线，主页展示用 */
    @Transactional(readOnly = true)
    public List<MomentDto> publicOf(Long viewerId, Long userId) {
        return momentMapper.selectList(Wrappers.<Moment>lambdaQuery()
                        .eq(Moment::getUserId, userId).eq(Moment::getVisibility, "PUBLIC")
                        .orderByDesc(Moment::getOccurredAt).last("LIMIT 100"))
                .stream().map(m -> toDto(viewerId, m)).toList();
    }

    /** 改可见性：私密 / 公开 / 分享到圈子 */
    @Transactional
    public MomentDto changeVisibility(Long userId, Long id, String visibility, Long circleId) {
        Moment m = momentMapper.selectById(id);
        if (m == null) throw BizException.notFound("记录不存在");
        if (!m.getUserId().equals(userId)) throw BizException.forbidden("只能改自己的记录");
        if ("CIRCLE".equals(visibility)) {
            if (circleId == null) throw BizException.badRequest("分享到圈子要选圈子");
            circleService.assertAccess(circleId, userId);
            m.setCircleId(circleId);
            m.setVisibility("CIRCLE");
        } else if ("PUBLIC".equals(visibility)) {
            m.setVisibility("PUBLIC");
        } else {
            m.setVisibility("PRIVATE");
        }
        momentMapper.updateById(m);
        return toDto(userId, m);
    }

    /** recall 用：取自己全部记录原文 */
    @Transactional(readOnly = true)
    public List<Moment> allMine(Long userId) {
        return momentMapper.selectList(Wrappers.<Moment>lambdaQuery()
                .eq(Moment::getUserId, userId).orderByDesc(Moment::getOccurredAt).last("LIMIT 500"));
    }

    @Transactional
    public void delete(Long userId, Long id) {
        Moment m = momentMapper.selectById(id);
        if (m == null) {
            throw BizException.notFound("记录不存在");
        }
        if (!m.getUserId().equals(userId)) {
            throw BizException.forbidden("只能删除自己的记录");
        }
        momentMapper.deleteById(id);
    }

    private String json(List<String> v) {
        try {
            return objectMapper.writeValueAsString(v == null ? List.of() : v);
        } catch (JsonProcessingException e) {
            return "[]";
        }
    }

    private MomentDto toDto(Long viewerId, Moment m) {
        return new MomentDto(m.getId(), m.getUserId(), m.getCircleId(), m.getTitle(), m.getContent(),
                m.getSummary(), m.getMood(), m.getPlace(), m.getPeopleJson(), m.getTagsJson(),
                m.getVisibility(), m.getOccurredAt(), m.getCreatedAt(),
                socialService.likeCount(m.getId()), socialService.commentCount(m.getId()),
                socialService.liked(viewerId, m.getId()));
    }
}
