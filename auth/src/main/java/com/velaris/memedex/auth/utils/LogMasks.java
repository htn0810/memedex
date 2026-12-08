package com.velaris.memedex.auth.utils;

/** Masks personal data before it is written to logs (logs are shipped to ELK and read by many people). */
public final class LogMasks {

	private LogMasks() {
	}

	/** "an.nguyen@gmail.com" -> "a***@gmail.com". Keeps the domain, which is useful when debugging delivery. */
	public static String maskEmail(String email) {
		if (email == null || email.isBlank()) {
			return "<empty>";
		}
		String value = email.strip();
		int at = value.indexOf('@');
		if (at <= 0) {
			return "***";
		}
		return value.charAt(0) + "***" + value.substring(at);
	}
}
