package com.velaris.memedex.auth.dto.response;

import java.time.Duration;

public record TokenResponse(String accessToken, String tokenType, long expiresIn) {

	public static TokenResponse bearer(String accessToken, Duration ttl) {
		return new TokenResponse(accessToken, "Bearer", ttl.toSeconds());
	}

	@Override
	public String toString() {
		return "TokenResponse[accessToken=***, tokenType=" + tokenType + ", expiresIn=" + expiresIn + "]";
	}
}
