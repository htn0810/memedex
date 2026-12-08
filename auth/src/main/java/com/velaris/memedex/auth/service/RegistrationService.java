package com.velaris.memedex.auth.service;

import com.velaris.memedex.auth.dto.request.RegisterRequest;
import com.velaris.memedex.auth.dto.response.RegistrationResponse;

public interface RegistrationService {
	RegistrationResponse register(RegisterRequest request);

	void verifyEmail(String rawToken);

	void resendVerification(String rawEmail);
}
