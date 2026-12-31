package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.ProfileDtos.ProfileDto;
import com.ukkei.dto.ProfileDtos.UpdateProfileRequest;
import com.ukkei.security.AuthUser;
import com.ukkei.dto.MomentDtos.MomentDto;
import com.ukkei.service.MomentService;
import com.ukkei.service.ProfileService;
import com.ukkei.service.WorldService;
import com.ukkei.dto.ProfileDtos.ActivityDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/profiles")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;
    private final MomentService momentService;
    private final WorldService worldService;

    @GetMapping("/me")
    public ApiResponse<ProfileDto> me() {
        Long id = requireUser();
        return ApiResponse.ok(profileService.view(id, id));
    }

    @PutMapping("/me")
    public ApiResponse<ProfileDto> update(@Valid @RequestBody UpdateProfileRequest req) {
        return ApiResponse.ok(profileService.update(requireUser(), req));
    }

    /** 公开主页：面试官不用登录也能看 */
    @GetMapping("/{userId}")
    public ApiResponse<ProfileDto> view(@PathVariable Long userId) {
        return ApiResponse.ok(profileService.view(currentUserId(), userId));
    }

    @GetMapping("/{userId}/activity")
    public ApiResponse<List<ActivityDto>> activity(@PathVariable Long userId) {
        return ApiResponse.ok(worldService.activity(currentUserId(), userId));
    }

    @GetMapping("/{userId}/moments")
    public ApiResponse<List<MomentDto>> publicMoments(@PathVariable Long userId) {
        return ApiResponse.ok(momentService.publicOf(currentUserId(), userId));
    }

    @GetMapping("/discover/list")
    public ApiResponse<List<ProfileDto>> discover() {
        return ApiResponse.ok(profileService.discover(currentUserId()));
    }

    @PostMapping("/{userId}/follow")
    public ApiResponse<ProfileDto> follow(@PathVariable Long userId) {
        return ApiResponse.ok(profileService.follow(requireUser(), userId));
    }

    @DeleteMapping("/{userId}/follow")
    public ApiResponse<ProfileDto> unfollow(@PathVariable Long userId) {
        return ApiResponse.ok(profileService.unfollow(requireUser(), userId));
    }

    private Long currentUserId() {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        return a != null && a.getPrincipal() instanceof AuthUser u ? u.id() : null;
    }

    private Long requireUser() {
        Long id = currentUserId();
        if (id == null) throw new com.ukkei.common.BizException(40100, "請先登入");
        return id;
    }
}
