package com.velaris.memedex.auth.exception;

import org.springframework.http.HttpStatus;

public class InvalidOriginException extends ApiException {

	public InvalidOriginException() {
		super(HttpStatus.FORBIDDEN, "invalid_origin", "Invalid origin",
				"This request did not come from an allowed origin.");
	}
}
