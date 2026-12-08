package com.velaris.memedex.auth.exception;

import org.springframework.http.HttpStatus;

public class EmailNotVerifiedException extends ApiException {

	public EmailNotVerifiedException() {
		super(HttpStatus.FORBIDDEN, "email_not_verified", "Email not verified",
				"Please verify your email before signing in.");
	}
}
