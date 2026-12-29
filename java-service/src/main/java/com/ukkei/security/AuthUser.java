package com.ukkei.security;

import com.ukkei.domain.Role;

public record AuthUser(Long id, String email, Role role) {
}