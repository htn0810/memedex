package com.velaris.memedex.auth.dto.response;

import com.velaris.memedex.auth.enums.UserStatus;

public record MeResponse(String userId, String email, String displayName, UserStatus status) {
}