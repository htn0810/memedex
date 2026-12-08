package com.velaris.memedex.auth.exception;

import org.springframework.http.HttpStatus;

public class InvalidRefreshTokenException extends ApiException {

	public InvalidRefreshTokenException() {
		super(HttpStatus.UNAUTHORIZED, "invalid_refresh_token", "Session expired",
				"Your session has expired. Please sign in again.");
	}
}
