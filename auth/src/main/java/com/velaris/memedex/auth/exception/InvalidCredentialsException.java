package com.velaris.memedex.auth.exception;

import org.springframework.http.HttpStatus;

public class InvalidCredentialsException extends ApiException {

	public InvalidCredentialsException() {
		super(HttpStatus.UNAUTHORIZED, "invalid_credentials", "Invalid credentials",
				"Email or password is incorrect.");
	}
}