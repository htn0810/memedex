package com.velaris.memedex.auth.event;

import com.velaris.memedex.auth.utils.LogMasks;

import java.time.Instant;
import java.util.UUID;

/**
 * Kafka contract, topic {@code auth.email-verification}, key = userId. Additive changes only; anything else
 * needs {@code version} 2. {@code verifyUrl} holds the raw one-time token, which is why the topic's retention
 * equals the token's lifetime.
 */
public record EmailVerificationRequested(
		UUID eventId,
		Instant occurredAt,
		int version,
		UUID userId,
		String email,
		String verifyUrl) implements IntegrationEvent {

	public static final int VERSION = 1;

	public static EmailVerificationRequested of(UUID userId, String email, String verifyUrl, Instant now) {
		return new EmailVerificationRequested(UUID.randomUUID(), now, VERSION, userId, email, verifyUrl);
	}

	@Override
	public String toString() {
		return "EmailVerificationRequested[eventId=" + eventId + ", userId=" + userId
				+ ", email=" + LogMasks.maskEmail(email) + ", verifyUrl=***]";
	}
}
