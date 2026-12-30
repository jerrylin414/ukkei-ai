package com.ukkei.dto;

import com.ukkei.domain.Role;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class FamilyDtos {

    private FamilyDtos() {
    }

    public record CreateFamilyRequest(@NotBlank @Size(max = 100) String name) {
    }

    public record CreateMemberRequest(
            @Size(max = 100) String displayName,
            @Size(max = 50) String relation,
            Role role,
            Long userId) {
    }

    public record MemberDto(Long id, Long userId, String displayName, String relation, Role role) {
    }

    public record FamilyDto(Long id, String name, List<MemberDto> members) {
    }
}