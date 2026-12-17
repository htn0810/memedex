package com.velaris.memedex.auth.service.impl;

import com.velaris.memedex.auth.configuration.JwtProperties;
import com.velaris.memedex.auth.entity.RefreshToken;
import com.velaris.memedex.auth.entity.User;
import com.velaris.memedex.auth.enums.UserStatus;
import com.velaris.memedex.auth.exception.AccountLockedException;
import com.velaris.memedex.auth.exception.InvalidRefreshTokenException;
import com.velaris.memedex.auth.repository.RefreshTokenRepository;
import com.velaris.memedex.auth.service.TokenService;
import com.velaris.memedex.auth.utils.OpaqueTokens;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class TokenServiceImpl implements TokenService {

	/** No role column yet: every user is USER. Becomes a real column when admin features arrive. */
	private static final List<String> DEFAULT_ROLES = List.of("USER");

	private final JwtEncoder jwtEncoder;
	private final JwtProperties jwtProperties;
	private final RefreshTokenRepository refreshTokenRepository;
	private final Clock clock;

	@Override
	@Transactional
	public IssuedTokens issueForNewLogin(User user, String userAgent) {
		Instant now = clock.instant();

		String accessToken = createAccessToken(user, now);

		String refreshToken = OpaqueTokens.generate();
		refreshTokenRepository.save(RefreshToken.startFamily(
				user,
				OpaqueTokens.sha256Hex(refreshToken),
				now.plus(jwtProperties.refreshTokenTtl()),
				userAgent));

		return new IssuedTokens(accessToken, jwtProperties.accessTokenTtl(), refreshToken, jwtProperties.refreshTokenTtl());
	}

	private String createAccessToken(User user, Instant now) {
		JwtClaimsSet claims = JwtClaimsSet.builder()
				.issuer(jwtProperties.issuer())
				.audience(List.of(jwtProperties.audience()))
				.subject(user.getId().toString())
				.issuedAt(now)
				.expiresAt(now.plus(jwtProperties.accessTokenTtl()))
				.id(UUID.randomUUID().toString())
				.claim("roles", DEFAULT_ROLES)
				.build();

		JwsHeader header = JwsHeader.with(SignatureAlgorithm.RS256)
				.keyId(jwtProperties.keyId())
				.type("JWT")
				.build();

		return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
	}

	/**
	 * noRollbackFor: when reuse is detected we revoke the family AND throw. Without this, the exception
	 * would roll back the revoke and the attacker's token would stay alive.
	 */
	@Override
	@Transactional(noRollbackFor = {InvalidRefreshTokenException.class, AccountLockedException.class})
	public IssuedTokens rotate(String rawRefreshToken, String userAgent) {
		Instant now = clock.instant();

		// Lock the row: a second request with the same token waits here until we commit.
		RefreshToken current = refreshTokenRepository
				.findByTokenHashForUpdate(OpaqueTokens.sha256Hex(rawRefreshToken))
				.orElseThrow(InvalidRefreshTokenException::new);

		// A sibling token is issued instead of revoking: the browser keeps whichever cookie arrives last, and both stay valid.
		// Trade-off: a stolen copy replayed inside this window goes undetected.
		boolean graceReplay = current.isWithinReuseGrace(now, jwtProperties.refreshReuseGrace());

		// Already exchanged or revoked, yet presented again: someone else has a copy.
		if (!graceReplay && current.isReused()) {
			int revoked = refreshTokenRepository.revokeFamily(current.getFamilyId(), now);
			log.warn("Refresh token reuse detected familyId={} revokedTokens={}", current.getFamilyId(), revoked);
			throw new InvalidRefreshTokenException();
		}

		// Plain expiry is not an attack: no family revoke.
		if (!now.isBefore(current.getExpiresAt())) {
			throw new InvalidRefreshTokenException();
		}

		// The account may have been locked since login: stop the session now, don't wait 7 days.
		User user = current.getUser();
		if (user.getStatus() != UserStatus.ACTIVE) {
			refreshTokenRepository.revokeFamily(current.getFamilyId(), now);
			if (user.getStatus() == UserStatus.LOCKED) {
				throw new AccountLockedException();
			}
			throw new InvalidRefreshTokenException();
		}

		if (graceReplay) {
			log.info("Refresh token replayed within grace familyId={}", current.getFamilyId());
		} else {
			current.markUsed(now);
		}
		String newRefreshToken = OpaqueTokens.generate();
		refreshTokenRepository.save(current.rotate(
				OpaqueTokens.sha256Hex(newRefreshToken),
				now.plus(jwtProperties.refreshTokenTtl()),
				userAgent));

		return new IssuedTokens(createAccessToken(user, now), jwtProperties.accessTokenTtl(),
				newRefreshToken, jwtProperties.refreshTokenTtl());
	}

	@Override
	@Transactional
	public void revokeSession(String rawRefreshToken) {
		// FOR UPDATE: if a refresh with this token is running, wait for it, so the token it issues is revoked too.
		refreshTokenRepository.findByTokenHashForUpdate(OpaqueTokens.sha256Hex(rawRefreshToken))
				.ifPresent(token -> {
					int revoked = refreshTokenRepository.revokeFamily(token.getFamilyId(), clock.instant());
					log.info("Logout familyId={} revokedTokens={}", token.getFamilyId(), revoked);
				});
	}

	@Override
	@Transactional
	public void revokeAllSessions(UUID userId) {
		int revoked = refreshTokenRepository.revokeAllForUser(userId, clock.instant());
		log.info("Logout all devices userId={} revokedTokens={}", userId, revoked);
	}
}