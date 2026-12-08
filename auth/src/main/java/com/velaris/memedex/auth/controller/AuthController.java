package com.velaris.memedex.auth.controller;

import com.velaris.memedex.auth.configuration.FrontendProperties;
import com.velaris.memedex.auth.dto.request.LoginRequest;
import com.velaris.memedex.auth.dto.response.MeResponse;
import com.velaris.memedex.auth.dto.response.TokenResponse;
import com.velaris.memedex.auth.exception.InvalidOriginException;
import com.velaris.memedex.auth.exception.InvalidRefreshTokenException;
import com.velaris.memedex.auth.service.AuthService;
import com.velaris.memedex.auth.service.TokenService;
import com.velaris.memedex.auth.utils.LogMasks;
import com.velaris.memedex.auth.utils.RefreshTokenCookies;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

	private final AuthService authService;
	private final TokenService tokenService;
	private final FrontendProperties frontendProperties;

	/** Access token in the body (client keeps it in memory), refresh token in an HttpOnly cookie. */
	@PostMapping("/login")
	public ResponseEntity<TokenResponse> login(
			@Valid @RequestBody LoginRequest request,
			@RequestHeader(value = HttpHeaders.USER_AGENT, required = false) String userAgent) {

		log.info("POST /auth/login email={}", LogMasks.maskEmail(request.email()));
		TokenService.IssuedTokens tokens = authService.login(request, userAgent);
		log.info("POST /auth/login done email={}", LogMasks.maskEmail(request.email()));
		return tokenResponse(tokens);
	}

	/**
	 * Cookie-authenticated, so it is CSRF-sensitive: only POST, and only from our own frontend's Origin.
	 * The browser sends the cookie automatically because its Path is /auth/refresh.
	 */
	@PostMapping("/refresh")
	public ResponseEntity<TokenResponse> refresh(
			@CookieValue(name = RefreshTokenCookies.NAME, required = false) String refreshToken,
			@RequestHeader(value = HttpHeaders.ORIGIN, required = false) String origin,
			@RequestHeader(value = HttpHeaders.USER_AGENT, required = false) String userAgent) {

		log.info("POST /auth/refresh origin={}", origin);
		if (!frontendProperties.isAllowedOrigin(origin)) {
			throw new InvalidOriginException();
		}
		if (refreshToken == null || refreshToken.isBlank()) {
			throw new InvalidRefreshTokenException();
		}

		TokenService.IssuedTokens tokens = tokenService.rotate(refreshToken, userAgent);
		log.info("POST /auth/refresh done");
		return tokenResponse(tokens);
	}

	/**
	 * Logout on this device. Lives under /auth/refresh because that is the cookie's Path:
	 * the browser would not send the refresh cookie to /auth/logout.
	 * Always 204 (idempotent): the outcome the user wants, "signed out", is true either way.
	 */
	@PostMapping("/refresh/logout")
	public ResponseEntity<Void> logout(
			@CookieValue(name = RefreshTokenCookies.NAME, required = false) String refreshToken,
			@RequestHeader(value = HttpHeaders.ORIGIN, required = false) String origin) {

		log.info("POST /auth/refresh/logout origin={}", origin);
		if (!frontendProperties.isAllowedOrigin(origin)) {
			throw new InvalidOriginException();
		}
		if (refreshToken != null && !refreshToken.isBlank()) {
			tokenService.revokeSession(refreshToken);
		}
		return noContentClearingCookie();
	}

	/** Logout on every device. Authenticated with the access token, so no Origin check is needed. */
	@PostMapping("/logout-all")
	public ResponseEntity<Void> logoutAll(@AuthenticationPrincipal Jwt jwt) {
		log.info("POST /auth/logout-all userId={}", jwt.getSubject());
		tokenService.revokeAllSessions(UUID.fromString(jwt.getSubject()));
		return noContentClearingCookie();
	}

	/** Smoke test for the access token: needs "Authorization: Bearer <token>". */
	@GetMapping("/me")
	public MeResponse me(@AuthenticationPrincipal Jwt jwt) {
		log.info("GET /auth/me userId={}", jwt.getSubject());
		return new MeResponse(jwt.getSubject(), jwt.getClaimAsStringList("roles"), jwt.getIssuedAt(), jwt.getExpiresAt());
	}

	/** Same shape for login and refresh: new access token in the body, new refresh token in the cookie. */
	private static ResponseEntity<TokenResponse> tokenResponse(TokenService.IssuedTokens tokens) {
		return ResponseEntity.ok()
				.header(HttpHeaders.SET_COOKIE,
						RefreshTokenCookies.create(tokens.refreshToken(), tokens.refreshTokenTtl()).toString())
				// Token responses must never be cached by browsers or proxies (RFC 6749 §5.1).
				.cacheControl(CacheControl.noStore())
				.body(TokenResponse.bearer(tokens.accessToken(), tokens.accessTokenTtl()));
	}

	private static ResponseEntity<Void> noContentClearingCookie() {
		return ResponseEntity.noContent()
				.header(HttpHeaders.SET_COOKIE, RefreshTokenCookies.clear().toString())
				.build();
	}
}
