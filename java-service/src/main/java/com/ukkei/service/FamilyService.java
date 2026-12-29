package com.ukkei.service;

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
import com.ukkei.repository.FamilyMemberRepository;
import com.ukkei.repository.FamilyRepository;
import com.ukkei.repository.MembershipRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FamilyService {

    private final FamilyRepository families;
    private final FamilyMemberRepository members;
    private final MembershipRepository memberships;

    @Transactional
    public FamilyDto create(Long userId, CreateFamilyRequest req) {
        Family f = new Family();
        f.setName(req.name().trim());
        f.setOwnerUserId(userId);
        families.save(f);

        Membership m = new Membership();
        m.setFamilyId(f.getId());
        m.setPlan(Plan.FREE);
        memberships.save(m);

        // 建家庭的人自己也算成员，方便子女端看列表
        FamilyMember owner = new FamilyMember();
        owner.setFamilyId(f.getId());
        owner.setUserId(userId);
        owner.setDisplayName(req.name().trim());
        owner.setRelation("本人");
        owner.setRole(Role.CHILD);
        members.save(owner);

        return new FamilyDto(f.getId(), f.getName(), List.of(toDto(owner)));
    }

    @Transactional(readOnly = true)
    public List<FamilyDto> mine(Long userId) {
        LinkedHashSet<Long> ids = new LinkedHashSet<>();
        // 自己建的
        families.findByOwnerUserIdOrderByIdDesc(userId).stream()
                .map(Family::getId)
                .forEach(ids::add);
        // 作为成员参与的
        members.findAll().stream()
                .filter(m -> userId.equals(m.getUserId()))
                .map(FamilyMember::getFamilyId)
                .forEach(ids::add);
        if (ids.isEmpty()) {
            return List.of();
        }

        Map<Long, List<FamilyMember>> grouped = members.findByFamilyIdInOrderByIdAsc(List.copyOf(ids))
                .stream().collect(Collectors.groupingBy(FamilyMember::getFamilyId));

        List<FamilyDto> result = new ArrayList<>();
        for (Family f : families.findAllById(ids)) {
            List<MemberDto> ms = grouped.getOrDefault(f.getId(), List.of())
                    .stream().map(this::toDto).toList();
            result.add(new FamilyDto(f.getId(), f.getName(), ms));
        }
        return result;
    }

    @Transactional
    public MemberDto addMember(Long userId, Long familyId, CreateMemberRequest req) {
        assertAccess(familyId, userId);
        FamilyMember m = new FamilyMember();
        m.setFamilyId(familyId);
        m.setDisplayName(req.displayName().trim());
        m.setRelation(req.relation());
        m.setRole(req.role() == null ? Role.PARENT : req.role());
        members.save(m);
        return toDto(m);
    }

    /** 家庭归属校验：owner 或已绑定账号的成员 */
    @Transactional(readOnly = true)
    public void assertAccess(Long familyId, Long userId) {
        Family f = families.findById(familyId)
                .orElseThrow(() -> BizException.notFound("家庭不存在"));
        if (f.getOwnerUserId().equals(userId)) {
            return;
        }
        members.findByFamilyIdAndUserId(familyId, userId)
                .orElseThrow(() -> BizException.forbidden("冇權限訪問呢個家庭"));
    }

    private MemberDto toDto(FamilyMember m) {
        return new MemberDto(m.getId(), m.getUserId(), m.getDisplayName(), m.getRelation(), m.getRole());
    }
}