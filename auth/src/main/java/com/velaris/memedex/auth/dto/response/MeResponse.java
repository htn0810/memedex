package com.velaris.memedex.auth.dto.response;

import java.time.Instant;
import java.util.List;

/** What the access token says about the caller. Read from the JWT only, no database call. */
public record MeResponse(String userId, List<String> roles, Instant issuedAt, Instant expiresAt) {
}