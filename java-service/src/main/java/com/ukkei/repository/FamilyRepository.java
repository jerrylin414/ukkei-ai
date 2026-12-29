package com.ukkei.repository;

import com.ukkei.domain.Family;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FamilyRepository extends JpaRepository<Family, Long> {

    List<Family> findByOwnerUserIdOrderByIdDesc(Long ownerUserId);
}