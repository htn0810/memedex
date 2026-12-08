package com.velaris.memedex.auth.dto.request;

import com.velaris.memedex.auth.validation.MaxBytes;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
		@NotBlank @Email @Size(max = 254) String email,
		@NotBlank @Size(min = 8) @MaxBytes(72) String password,
		@NotBlank @Size(max = 50) String displayName) {

	/** Never print the password, e.g. when a request object ends up in a log line. */
	@Override
	public String toString() {
		return "RegisterRequest[email=" + email + ", displayName=" + displayName + "]";
	}
}
