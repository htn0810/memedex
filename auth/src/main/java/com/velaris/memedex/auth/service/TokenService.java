package com.velaris.memedex.auth.service;

import com.velaris.memedex.auth.entity.User;

import java.time.Duration;
import java.util.UUID;

public interface TokenService {

	/** New login session: signs an access token and starts a new refresh token family. */
	IssuedTokens issueForNewLogin(User user, String userAgent);

	/**
	 * Exchanges a refresh token for a new access token + a new refresh token in the same family.
	 * A token that was already used or revoked revokes its whole family (reuse detection).
	 */
	IssuedTokens rotate(String rawRefreshToken, String userAgent);

	/** Logout on this device: revokes the whole family of this refresh token. Unknown tokens are ignored. */
	void revokeSession(String rawRefreshToken);

	/** Logout everywhere: revokes every refresh token family of the user. */
	void revokeAllSessions(UUID userId);

	/** Raw tokens to hand to the client. Only the refresh token's hash is stored. */
	record IssuedTokens(String accessToken, Duration accessTokenTtl, String refreshToken, Duration refreshTokenTtl) {

		@Override
		public String toString() {
			return "IssuedTokens[accessToken=***, refreshToken=***]";
		}
	}
}