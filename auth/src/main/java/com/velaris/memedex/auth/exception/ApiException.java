package com.velaris.memedex.auth.exception;

import org.springframework.http.HttpStatus;

public abstract class ApiException extends RuntimeException {

	private final HttpStatus status;
	private final String code;
	private final String title;

	protected ApiException(HttpStatus status, String code, String title, String detail) {
		super(detail);
		this.status = status;
		this.code = code;
		this.title = title;
	}

	public HttpStatus getStatus() {
		return status;
	}

	/** Stable machine-readable code the client can switch on (titles/details may be reworded). */
	public String getCode() {
		return code;
	}

	public String getTitle() {
		return title;
	}
}
