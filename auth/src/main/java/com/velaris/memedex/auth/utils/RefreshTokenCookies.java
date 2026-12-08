package com.velaris.memedex.auth.utils;

import org.springframework.http.ResponseCookie;

import java.time.Duration;

public final class RefreshTokenCookies {

	public static final String NAME = "refresh_token";
	public static final String PATH = "/auth/refresh";

	private RefreshTokenCookies() {
	}

	public static ResponseCookie create(String refreshToken, Duration maxAge) {
		return base(refreshToken).maxAge(maxAge).build();
	}

	/** Same name + path + Max-Age=0: the only way to make the browser delete it. */
	public static ResponseCookie clear() {
		return base("").maxAge(Duration.ZERO).build();
	}

	private static ResponseCookie.ResponseCookieBuilder base(String value) {
		return ResponseCookie.from(NAME, value)
				.httpOnly(true)
				.secure(true)
				.sameSite("Lax")
				.path(PATH);
	}
}