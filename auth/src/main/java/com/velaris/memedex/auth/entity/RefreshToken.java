package com.velaris.memedex.auth.entity;

import com.velaris.memedex.auth.common.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "refresh_tokens",
		uniqueConstraints = @UniqueConstraint(name = "uk_refresh_token_hash", columnNames = "token_hash"),
		indexes = {
				@Index(name = "idx_refresh_family", columnList = "family_id"),
				@Index(name = "idx_refresh_expires_at", columnList = "expires_at")
		})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class RefreshToken extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_refresh_user"))
	private User user;

	@Column(name = "token_hash", nullable = false, length = 64)
	private String tokenHash;

	/** Not an entity id: just a group key shared by every token of one login session. */
	@Column(name = "family_id", nullable = false)
	private UUID familyId;

	@Column(name = "expires_at", nullable = false)
	private Instant expiresAt;

	private Instant usedAt;

	private Instant revokedAt;

	@Column(length = 255)
	private String userAgent;

	private RefreshToken(User user, String tokenHash, UUID familyId, Instant expiresAt, String userAgent) {
		this.user = user;
		this.tokenHash = tokenHash;
		this.familyId = familyId;
		this.expiresAt = expiresAt;
		this.userAgent = userAgent == null ? null : userAgent.substring(0, Math.min(userAgent.length(), 255));
	}

	public static RefreshToken startFamily(User user, String tokenHash, Instant expiresAt, String userAgent) {
		return new RefreshToken(user, tokenHash, UUID.randomUUID(), expiresAt, userAgent);
	}

	public RefreshToken rotate(String newTokenHash, Instant newExpiresAt, String userAgent) {
		return new RefreshToken(user, newTokenHash, familyId, newExpiresAt, userAgent);
	}

	public boolean isUsable(Instant now) {
		return usedAt == null && revokedAt == null && now.isBefore(expiresAt);
	}

	/** Exchanged moments ago and never revoked: a concurrent refresh from the same browser, not a stolen copy. */
	public boolean isWithinReuseGrace(Instant now, Duration grace) {
		return usedAt != null && revokedAt == null && now.isBefore(usedAt.plus(grace)) && now.isBefore(expiresAt);
	}

	public boolean isReused() {
		return usedAt != null || revokedAt != null;
	}

	public void markUsed(Instant now) {
		this.usedAt = now;
	}
}
