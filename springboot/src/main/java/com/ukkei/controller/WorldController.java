package com.ukkei.controller;

import com.ukkei.common.ApiResponse;
import com.ukkei.dto.SocialDtos.CommentRequest;
import com.ukkei.dto.SocialDtos.LikeResult;
import com.ukkei.dto.SocialDtos.ReportRequest;
import com.ukkei.dto.WorldDtos.CreatePostRequest;
import com.ukkei.dto.WorldDtos.TopicDto;
import com.ukkei.dto.WorldDtos.WorldCommentDto;
import com.ukkei.dto.WorldDtos.WorldPageDto;
import com.ukkei.dto.WorldDtos.WorldPostDto;
import com.ukkei.security.AuthUser;
import com.ukkei.service.IpLocationService;
import com.ukkei.service.WorldService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** 世界广场，读公开，写需登录 */
@RestController
@RequestMapping("/api/world")
@RequiredArgsConstructor
public class WorldController {

    private final WorldService worldService;
    private final IpLocationService ipLocation;

    @GetMapping("/posts")
    public ApiResponse<WorldPageDto> feed(@AuthenticationPrincipal AuthUser user,
                                          @RequestParam(defaultValue = "latest") String sort,
                                          @RequestParam(required = false) String topic,
                                          @RequestParam(required = false) String keyword,
                                          @RequestParam(defaultValue = "1") int page,
                                          @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(worldService.feed(user == null ? null : user.id(), sort, topic, keyword, page, size));
    }

    @PostMapping("/posts")
    public ApiResponse<WorldPostDto> create(@AuthenticationPrincipal AuthUser user,
                                            @Valid @RequestBody CreatePostRequest req,
                                            HttpServletRequest request) {
        return ApiResponse.ok(worldService.create(user.id(), req, ipLocation.clientIp(request)));
    }

    @DeleteMapping("/posts/{id}")
    public ApiResponse<Void> delete(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        worldService.delete(user.id(), id);
        return ApiResponse.ok(null);
    }

    @PostMapping("/posts/{id}/like")
    public ApiResponse<LikeResult> like(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return ApiResponse.ok(worldService.like(user.id(), id));
    }

    @DeleteMapping("/posts/{id}/like")
    public ApiResponse<LikeResult> unlike(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return ApiResponse.ok(worldService.unlike(user.id(), id));
    }

    @GetMapping("/posts/{id}/comments")
    public ApiResponse<List<WorldCommentDto>> comments(@AuthenticationPrincipal AuthUser user,
                                                       @PathVariable Long id) {
        return ApiResponse.ok(worldService.comments(user == null ? null : user.id(), id));
    }

    @PostMapping("/posts/{id}/comments")
    public ApiResponse<WorldCommentDto> comment(@AuthenticationPrincipal AuthUser user,
                                                @PathVariable Long id,
                                                @Valid @RequestBody CommentRequest req) {
        return ApiResponse.ok(worldService.comment(user.id(), id, req.content(), req.parentId()));
    }

    @GetMapping("/topics")
    public ApiResponse<List<TopicDto>> topics() {
        return ApiResponse.ok(worldService.topics());
    }

    @PostMapping("/posts/{id}/report")
    public ApiResponse<Void> report(@AuthenticationPrincipal AuthUser user,
                                    @PathVariable Long id,
                                    @Valid @RequestBody ReportRequest req) {
        worldService.report(user.id(), id, req.reason());
        return ApiResponse.ok(null);
    }
}
