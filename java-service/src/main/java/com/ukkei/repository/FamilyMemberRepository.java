package com.ukkei.repository;

import com.ukkei.domain.FamilyMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FamilyMemberRepository extends JpaRepository<FamilyMember, Long> {

    List<FamilyMember> findByFamilyIdOrderByIdAsc(Long familyId);

    List<FamilyMember> findByFamilyIdInOrderByIdAsc(List<Long> familyIds);

    Optional<FamilyMember> findByFamilyIdAndUserId(Long familyId, Long userId);

    Optional<FamilyMember> findByIdAndFamilyId(Long id, Long familyId);
}