package com.velaris.memedex.auth.configuration;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;

@Validated
@ConfigurationProperties(prefix = "memedex.registration")
public record RegistrationProperties(
		@DefaultValue("24h") Duration verificationTokenTtl,
		/** Frontend page that reads ?token= and POSTs it to /auth/verify-email. */
		@NotBlank String verifyUrl) {
}
