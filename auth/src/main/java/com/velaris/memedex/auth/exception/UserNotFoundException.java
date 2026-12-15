package com.velaris.memedex.auth.exception;

import org.springframework.http.HttpStatus;

public class UserNotFoundException extends ApiException {

	public UserNotFoundException() {
		super(HttpStatus.UNAUTHORIZED, "user_not_found", "User not found",
				"The account for this token no longer exists.");
	}
}