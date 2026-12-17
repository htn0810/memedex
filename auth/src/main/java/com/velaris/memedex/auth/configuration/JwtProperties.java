package com.velaris.memedex.auth.configuration;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.core.io.Resource;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;

@Validated
@ConfigurationProperties(prefix = "memedex.jwt")
public record JwtProperties(
		@NotBlank String issuer,
		@NotBlank String audience,
		@NotBlank String keyId,
		@NotNull Resource publicKeyLocation,
		@NotNull Resource privateKeyLocation,
		@DefaultValue("5m") Duration accessTokenTtl,
		@DefaultValue("7d") Duration refreshTokenTtl,
		/** How long a just-rotated refresh token may be replayed (two tabs, parallel requests) before it counts as reuse. */
		@DefaultValue("10s") Duration refreshReuseGrace) {
}
