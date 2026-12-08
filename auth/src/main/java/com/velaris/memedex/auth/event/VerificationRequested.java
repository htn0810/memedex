package com.velaris.memedex.auth.event;

import java.util.UUID;

public record VerificationRequested(UUID userId, String email, String rawToken) {

	/** Never print the raw token: it is a one-time credential. */
	@Override
	public String toString() {
		return "VerificationRequested[userId=" + userId + ", email=" + email + ", rawToken=***]";
	}
}
