package com.ukkei.service;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ukkei.common.BizException;
import com.ukkei.domain.Circle;
import com.ukkei.domain.CircleMember;
import com.ukkei.domain.Membership;
import com.ukkei.domain.Plan;
import com.ukkei.dto.CircleDtos.CreateCircleRequest;
import com.ukkei.dto.CircleDtos.CreateMemberRequest;
import com.ukkei.dto.CircleDtos.CircleDto;
import com.ukkei.dto.CircleDtos.MemberDto;
import com.ukkei.mapper.CircleMapper;
import com.ukkei.mapper.CircleMemberMapper;
import com.ukkei.mapper.MembershipMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CircleService {

    private final CircleMapper circleMapper;
    private final CircleMemberMapper memberMapper;
    private final MembershipMapper membershipMapper;
    private final com.ukkei.mapper.UserMapper userMapper;

    @Transactional
    public CircleDto create(Long userId, CreateCircleRequest req) {
        Circle f = new Circle();
        f.setName(req.name().trim());
        f.setOwnerUserId(userId);
        circleMapper.insert(f);

        Membership m = new Membership();
        m.setCircleId(f.getId());
        m.setPlan(Plan.FREE);
        membershipMapper.insert(m);

        // 建家庭的人自己也算成员，方便子女端看列表
        CircleMember owner = new CircleMember();
        owner.setCircleId(f.getId());
        owner.setUserId(userId);
        owner.setDisplayName(req.name().trim());
        owner.setRelation("本人");
        owner.setRole("OWNER");
        memberMapper.insert(owner);

        return new CircleDto(f.getId(), f.getName(), List.of(toDto(owner)));
    }

    @Transactional(readOnly = true)
    public List<CircleDto> mine(Long userId) {
        LinkedHashSet<Long> ids = new LinkedHashSet<>();
        circleMapper.selectList(Wrappers.<Circle>lambdaQuery()
                        .eq(Circle::getOwnerUserId, userId).orderByDesc(Circle::getId))
                .forEach(f -> ids.add(f.getId()));

        // 作为成员参与的
        memberMapper.selectList(Wrappers.<CircleMember>lambdaQuery().eq(CircleMember::getUserId, userId))
                .forEach(m -> ids.add(m.getCircleId()));

        if (ids.isEmpty()) {
            return List.of();
        }

        Map<Long, List<CircleMember>> grouped = memberMapper.selectList(Wrappers.<CircleMember>lambdaQuery()
                        .in(CircleMember::getCircleId, ids).orderByAsc(CircleMember::getId))
                .stream().collect(Collectors.groupingBy(CircleMember::getCircleId));

        return circleMapper.selectBatchIds(ids).stream()
                .map(f -> new CircleDto(f.getId(), f.getName(),
                        grouped.getOrDefault(f.getId(), List.of()).stream().map(this::toDto).toList()))
                .toList();
    }

    @Transactional
    public MemberDto addMember(Long userId, Long circleId, CreateMemberRequest req) {
        assertAccess(circleId, userId);
        CircleMember m = new CircleMember();
        m.setCircleId(circleId);
        m.setUserId(req.userId());
        String name = req.displayName();
        if ((name == null || name.isBlank()) && req.userId() != null) {
            com.ukkei.domain.User u = userMapper.selectById(req.userId());
            if (u == null) throw BizException.notFound("用户不存在");
            name = u.getDisplayName();
        }
        if (name == null || name.isBlank()) throw BizException.badRequest("成员名字不能为空");
        if (req.userId() != null) {
            Long dup = memberMapper.selectCount(Wrappers.<CircleMember>lambdaQuery()
                    .eq(CircleMember::getCircleId, circleId).eq(CircleMember::getUserId, req.userId()));
            if (dup != null && dup > 0) throw BizException.conflict("这个人已经在圈子里了");
        }
        m.setDisplayName(name.trim());
        m.setRelation(req.relation());
        m.setRole(req.role() == null ? "MEMBER" : req.role());
        memberMapper.insert(m);
        return toDto(m);
    }

    /** 家庭归属校验：owner 或已绑定账号的成员 */
    @Transactional(readOnly = true)
    public void assertAccess(Long circleId, Long userId) {
        Circle f = circleMapper.selectById(circleId);
        if (f == null) {
            throw BizException.notFound("家庭不存在");
        }
        if (f.getOwnerUserId().equals(userId)) {
            return;
        }
        CircleMember m = memberMapper.selectOne(Wrappers.<CircleMember>lambdaQuery()
                .eq(CircleMember::getCircleId, circleId)
                .eq(CircleMember::getUserId, userId));
        if (m == null) {
            throw BizException.forbidden("冇權限訪問呢個家庭");
        }
    }

    private MemberDto toDto(CircleMember m) {
        return new MemberDto(m.getId(), m.getUserId(), m.getDisplayName(), m.getRelation(), m.getRole());
    }
}