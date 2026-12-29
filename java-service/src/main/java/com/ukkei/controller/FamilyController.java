package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.FamilyDtos.CreateFamilyRequest;
import com.ukkei.dto.FamilyDtos.CreateMemberRequest;
import com.ukkei.dto.FamilyDtos.FamilyDto;
import com.ukkei.dto.FamilyDtos.MemberDto;
import com.ukkei.security.AuthUser;
import com.ukkei.service.FamilyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/families")
@RequiredArgsConstructor
public class FamilyController {

    private final FamilyService familyService;

    @PostMapping
    public ApiResponse<FamilyDto> create(@AuthenticationPrincipal AuthUser user,
                                         @Valid @RequestBody CreateFamilyRequest req) {
        return ApiResponse.ok(familyService.create(user.id(), req));
    }

    @GetMapping("/mine")
    public ApiResponse<List<FamilyDto>> mine(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(familyService.mine(user.id()));
    }

    @PostMapping("/{id}/members")
    public ApiResponse<MemberDto> addMember(@AuthenticationPrincipal AuthUser user,
                                            @PathVariable Long id,
                                            @Valid @RequestBody CreateMemberRequest req) {
        return ApiResponse.ok(familyService.addMember(user.id(), id, req));
    }
}