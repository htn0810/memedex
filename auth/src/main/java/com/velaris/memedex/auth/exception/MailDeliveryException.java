package com.velaris.memedex.auth.exception;

import org.springframework.http.HttpStatus;

public class MailDeliveryException extends ApiException {

	public MailDeliveryException(String detail) {
		super(HttpStatus.SERVICE_UNAVAILABLE, "mail_unavailable", "Email could not be sent", detail);
	}

	public MailDeliveryException(String detail, Throwable cause) {
		this(detail);
		initCause(cause);
	}
}
