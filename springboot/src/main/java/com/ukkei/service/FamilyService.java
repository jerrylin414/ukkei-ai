package com.ukkei.service;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ukkei.common.BizException;
import com.ukkei.domain.Family;
import com.ukkei.domain.FamilyMember;
import com.ukkei.domain.Membership;
import com.ukkei.domain.Plan;
import com.ukkei.domain.Role;
import com.ukkei.dto.FamilyDtos.CreateFamilyRequest;
import com.ukkei.dto.FamilyDtos.CreateMemberRequest;
import com.ukkei.dto.FamilyDtos.FamilyDto;
import com.ukkei.dto.FamilyDtos.MemberDto;
import com.ukkei.mapper.FamilyMapper;
import com.ukkei.mapper.FamilyMemberMapper;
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
public class FamilyService {

    private final FamilyMapper familyMapper;
    private final FamilyMemberMapper memberMapper;
    private final MembershipMapper membershipMapper;
    private final com.ukkei.mapper.UserMapper userMapper;

    @Transactional
    public FamilyDto create(Long userId, CreateFamilyRequest req) {
        Family f = new Family();
        f.setName(req.name().trim());
        f.setOwnerUserId(userId);
        familyMapper.insert(f);

        Membership m = new Membership();
        m.setFamilyId(f.getId());
        m.setPlan(Plan.FREE);
        membershipMapper.insert(m);

        // 建家庭的人自己也算成员，方便子女端看列表
        FamilyMember owner = new FamilyMember();
        owner.setFamilyId(f.getId());
        owner.setUserId(userId);
        owner.setDisplayName(req.name().trim());
        owner.setRelation("本人");
        owner.setRole(Role.CHILD);
        memberMapper.insert(owner);

        return new FamilyDto(f.getId(), f.getName(), List.of(toDto(owner)));
    }

    @Transactional(readOnly = true)
    public List<FamilyDto> mine(Long userId) {
        LinkedHashSet<Long> ids = new LinkedHashSet<>();
        familyMapper.selectList(Wrappers.<Family>lambdaQuery()
                        .eq(Family::getOwnerUserId, userId).orderByDesc(Family::getId))
                .forEach(f -> ids.add(f.getId()));

        // 作为成员参与的
        memberMapper.selectList(Wrappers.<FamilyMember>lambdaQuery().eq(FamilyMember::getUserId, userId))
                .forEach(m -> ids.add(m.getFamilyId()));

        if (ids.isEmpty()) {
            return List.of();
        }

        Map<Long, List<FamilyMember>> grouped = memberMapper.selectList(Wrappers.<FamilyMember>lambdaQuery()
                        .in(FamilyMember::getFamilyId, ids).orderByAsc(FamilyMember::getId))
                .stream().collect(Collectors.groupingBy(FamilyMember::getFamilyId));

        return familyMapper.selectBatchIds(ids).stream()
                .map(f -> new FamilyDto(f.getId(), f.getName(),
                        grouped.getOrDefault(f.getId(), List.of()).stream().map(this::toDto).toList()))
                .toList();
    }

    @Transactional
    public MemberDto addMember(Long userId, Long familyId, CreateMemberRequest req) {
        assertAccess(familyId, userId);
        FamilyMember m = new FamilyMember();
        m.setFamilyId(familyId);
        m.setUserId(req.userId());
        String name = req.displayName();
        if ((name == null || name.isBlank()) && req.userId() != null) {
            com.ukkei.domain.User u = userMapper.selectById(req.userId());
            if (u == null) throw BizException.notFound("用户不存在");
            name = u.getDisplayName();
        }
        if (name == null || name.isBlank()) throw BizException.badRequest("成员名字不能为空");
        if (req.userId() != null) {
            Long dup = memberMapper.selectCount(Wrappers.<FamilyMember>lambdaQuery()
                    .eq(FamilyMember::getFamilyId, familyId).eq(FamilyMember::getUserId, req.userId()));
            if (dup != null && dup > 0) throw BizException.conflict("这个人已经在圈子里了");
        }
        m.setDisplayName(name.trim());
        m.setRelation(req.relation());
        m.setRole(req.role() == null ? Role.PARENT : req.role());
        memberMapper.insert(m);
        return toDto(m);
    }

    /** 家庭归属校验：owner 或已绑定账号的成员 */
    @Transactional(readOnly = true)
    public void assertAccess(Long familyId, Long userId) {
        Family f = familyMapper.selectById(familyId);
        if (f == null) {
            throw BizException.notFound("家庭不存在");
        }
        if (f.getOwnerUserId().equals(userId)) {
            return;
        }
        FamilyMember m = memberMapper.selectOne(Wrappers.<FamilyMember>lambdaQuery()
                .eq(FamilyMember::getFamilyId, familyId)
                .eq(FamilyMember::getUserId, userId));
        if (m == null) {
            throw BizException.forbidden("冇權限訪問呢個家庭");
        }
    }

    private MemberDto toDto(FamilyMember m) {
        return new MemberDto(m.getId(), m.getUserId(), m.getDisplayName(), m.getRelation(), m.getRole());
    }
}