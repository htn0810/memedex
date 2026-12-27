package com.velaris.memedex.auth.service.impl;

import com.velaris.memedex.auth.configuration.OutboxProperties;
import com.velaris.memedex.auth.entity.OutboxEvent;
import com.velaris.memedex.auth.repository.OutboxEventRepository;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.junit.jupiter.api.Test;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class OutboxRelayServiceImplTest {

	private final OutboxEventRepository repository = mock(OutboxEventRepository.class);
	@SuppressWarnings("unchecked")
	private final KafkaTemplate<String, String> kafkaTemplate = mock(KafkaTemplate.class);
	private final OutboxRelayServiceImpl relay = new OutboxRelayServiceImpl(repository, kafkaTemplate,
			new OutboxProperties(true, Duration.ofSeconds(1), 100, Duration.ofSeconds(1)));

	private final OutboxEvent first = event();
	private final OutboxEvent second = event();
	private final OutboxEvent third = event();

	@Test
	void ackedEventsAreDeleted() {
		when(repository.lockNextBatch(100)).thenReturn(List.of(first, second));
		when(kafkaTemplate.send(any(ProducerRecord.class))).thenReturn(acked());

		assertThat(relay.publishPending()).isEqualTo(2);
		verify(repository).delete(first);
		verify(repository).delete(second);
	}

	@Test
	void firstFailureStopsTheBatchAndKeepsTheRestForTheNextPoll() {
		when(repository.lockNextBatch(100)).thenReturn(List.of(first, second, third));
		when(kafkaTemplate.send(any(ProducerRecord.class)))
				.thenReturn(acked())
				.thenReturn(CompletableFuture.failedFuture(new RuntimeException("broker down")));

		assertThat(relay.publishPending()).isEqualTo(1);
		verify(repository).delete(first);
		verify(repository, never()).delete(second);
		verify(repository, never()).delete(third);
	}

	@SuppressWarnings("unchecked")
	private static CompletableFuture<SendResult<String, String>> acked() {
		return CompletableFuture.completedFuture(mock(SendResult.class));
	}

	private static OutboxEvent event() {
		return OutboxEvent.of(UUID.randomUUID(), "auth.email-verification", UUID.randomUUID().toString(),
				"EmailVerificationRequested", "{}", Instant.now());
	}
}
