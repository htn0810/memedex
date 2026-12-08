package com.velaris.memedex.auth.exception;

import org.springframework.http.HttpStatus;

public class InvalidVerificationTokenException extends ApiException {

	public InvalidVerificationTokenException() {
		super(HttpStatus.BAD_REQUEST, "invalid_verification_token", "Invalid verification link",
				"This verification link is invalid or has expired.");
	}
}
