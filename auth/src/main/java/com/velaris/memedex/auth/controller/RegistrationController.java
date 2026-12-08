package com.velaris.memedex.auth.controller;

import com.velaris.memedex.auth.dto.request.RegisterRequest;
import com.velaris.memedex.auth.dto.request.ResendVerificationRequest;
import com.velaris.memedex.auth.dto.request.VerifyEmailRequest;
import com.velaris.memedex.auth.dto.response.RegistrationResponse;
import com.velaris.memedex.auth.service.RegistrationService;
import com.velaris.memedex.auth.utils.LogMasks;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class RegistrationController {

	private final RegistrationService registrationService;

	/** 202: the account exists but is not usable until the email is verified. */
	@PostMapping("/register")
	@ResponseStatus(HttpStatus.ACCEPTED)
	public RegistrationResponse register(@Valid @RequestBody RegisterRequest request) {
		log.info("POST /auth/register email={}", LogMasks.maskEmail(request.email()));
		RegistrationResponse response = registrationService.register(request);
		log.info("POST /auth/register done email={} status={}", LogMasks.maskEmail(response.email()), response.status());
		return response;
	}

	@PostMapping("/verify-email")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {
		log.info("POST /auth/verify-email");
		registrationService.verifyEmail(request.token());
		log.info("POST /auth/verify-email done");
	}

	@PostMapping("/verify-email/resend")
	@ResponseStatus(HttpStatus.ACCEPTED)
	public void resendVerification(@Valid @RequestBody ResendVerificationRequest request) {
		log.info("POST /auth/verify-email/resend email={}", LogMasks.maskEmail(request.email()));
		registrationService.resendVerification(request.email());
	}
}
