package com.ukkei.repository;

import com.ukkei.domain.Reminder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReminderRepository extends JpaRepository<Reminder, Long> {

    List<Reminder> findByFamilyIdOrderByRemindAtAsc(Long familyId);

    Optional<Reminder> findByIdAndFamilyId(Long id, Long familyId);
}