package com.ukkei.repository;

import com.ukkei.domain.Alert;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlertRepository extends JpaRepository<Alert, Long> {

    List<Alert> findByFamilyIdOrderByCreatedAtDesc(Long familyId);
}