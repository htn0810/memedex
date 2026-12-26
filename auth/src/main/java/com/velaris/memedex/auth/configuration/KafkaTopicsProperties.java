package com.velaris.memedex.auth.configuration;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;

@Validated
@ConfigurationProperties(prefix = "memedex.kafka.topics")
public record KafkaTopicsProperties(@NotNull @Valid Topic emailVerification) {

	public record Topic(
			@NotBlank String name,
			@Min(1) int partitions,
			@Min(1) short replicas,
			/** Must not exceed replicas; with acks=all, a write needs this many replicas to succeed. */
			@Min(1) int minInsyncReplicas,
			@NotNull Duration retention) {
	}
}
