package com.velaris.memedex.auth.dto.response;

import java.time.Instant;
import java.util.List;

public record MeResponse(String userId, List<String> roles, Instant issuedAt, Instant expiresAt) {
}