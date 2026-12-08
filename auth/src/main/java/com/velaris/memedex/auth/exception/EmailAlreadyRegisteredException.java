package com.velaris.memedex.auth.exception;

import org.springframework.http.HttpStatus;

public class EmailAlreadyRegisteredException extends ApiException {
	public EmailAlreadyRegisteredException() {
		super(HttpStatus.CONFLICT, "email_already_registered", "Email already registered",
				"An account with this email already exists.");
	}
}
