package com.velaris.memedex.auth.configuration;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.Duration;

@Validated
@ConfigurationProperties(prefix = "memedex.registration")
public record RegistrationProperties(
		@DefaultValue("24h") Duration verificationTokenTtl,
		@NotBlank String verifyUrl) {

	public String verifyLinkFor(String rawToken) {
		return UriComponentsBuilder.fromUriString(verifyUrl).queryParam("token", rawToken).toUriString();
	}
}
