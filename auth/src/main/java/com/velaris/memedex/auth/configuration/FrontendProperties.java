package com.velaris.memedex.auth.configuration;

import jakarta.validation.constraints.NotEmpty;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.util.List;

@Validated
@ConfigurationProperties(prefix = "memedex.frontend")
public record FrontendProperties(@NotEmpty List<String> allowedOrigins) {

	public boolean isAllowedOrigin(String origin) {
		if (origin == null || origin.isBlank()) {
			return false;
		}
		String normalized = origin.endsWith("/") ? origin.substring(0, origin.length() - 1) : origin;
		return allowedOrigins.contains(normalized);
	}
}
