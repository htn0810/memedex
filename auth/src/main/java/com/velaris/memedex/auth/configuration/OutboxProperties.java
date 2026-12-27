package com.velaris.memedex.auth.configuration;

import jakarta.validation.constraints.Min;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;

@Validated
@ConfigurationProperties(prefix = "memedex.outbox")
public record OutboxProperties(
		@DefaultValue("true") boolean relayEnabled,
		@DefaultValue("1s") Duration pollInterval,
		@DefaultValue("100") @Min(1) int batchSize,
		/** Longer than the producer's delivery.timeout.ms, so Kafka's own error (with its cause) surfaces first. */
		@DefaultValue("15s") Duration sendTimeout) {
}
