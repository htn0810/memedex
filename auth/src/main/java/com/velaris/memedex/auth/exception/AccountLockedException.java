package com.velaris.memedex.auth.exception;

import org.springframework.http.HttpStatus;

public class AccountLockedException extends ApiException {

	public AccountLockedException() {
		super(HttpStatus.FORBIDDEN, "account_locked", "Account locked", "This account has been locked.");
	}
}
