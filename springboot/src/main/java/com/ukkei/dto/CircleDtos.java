package com.ukkei.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class CircleDtos {

    private CircleDtos() {
    }

    public record CreateCircleRequest(@NotBlank @Size(max = 100) String name) {
    }

    public record CreateMemberRequest(
            @Size(max = 100) String displayName,
            @Size(max = 50) String relation,
            String role,
            Long userId) {
    }

    public record MemberDto(Long id, Long userId, String displayName, String relation, String role) {
    }

    public record CircleDto(Long id, String name, List<MemberDto> members) {
    }
}