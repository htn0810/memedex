package com.velaris.memedex.auth.dto.response;

import com.velaris.memedex.auth.enums.UserStatus;

public record RegistrationResponse(String email, UserStatus status) {
}
