package com.velaris.memedex.auth.outbox;

import com.velaris.memedex.auth.TestcontainersConfiguration;
import com.velaris.memedex.auth.dto.request.RegisterRequest;
import com.velaris.memedex.auth.entity.OutboxEvent;
import com.velaris.memedex.auth.event.EmailVerificationRequested;
import com.velaris.memedex.auth.repository.OutboxEventRepository;
import com.velaris.memedex.auth.repository.UserRepository;
import com.velaris.memedex.auth.service.MailService;
import com.velaris.memedex.auth.service.OutboxRelayService;
import com.velaris.memedex.auth.service.OutboxService;
import com.velaris.memedex.auth.service.RegistrationService;
import org.apache.kafka.clients.consumer.Consumer;
import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.kafka.core.ConsumerFactory;
import org.springframework.kafka.test.utils.KafkaTestUtils;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.IllegalTransactionStateException;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Properties;
import java.util.UUID;
import java.util.stream.StreamSupport;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** The scheduler is off here: each test drives the relay itself, so rows don't vanish mid-assertion. */
@SpringBootTest(properties = "memedex.outbox.relay-enabled=false")
@Import(TestcontainersConfiguration.class)
class OutboxIT {

	private static final String TOPIC = "auth.email-verification";

	@Autowired RegistrationService registrationService;
	@Autowired OutboxService outboxService;
	@Autowired OutboxRelayService relay;
	@Autowired OutboxEventRepository outboxRepository;
	@Autowired UserRepository userRepository;
	@Autowired TransactionTemplate transactionTemplate;
	@Autowired ConsumerFactory<String, String> consumerFactory;
	@Autowired JsonMapper jsonMapper;

	/** The in-process email listener still runs in phase 1; never call the real SendGrid from tests. */
	@MockitoBean MailService mailService;

	@Test
	void registerWritesTheEventInTheSameTransaction() {
		String email = uniqueEmail();
		registrationService.register(new RegisterRequest(email, "mat khau du dai", "Mèo Béo"));
		UUID userId = userRepository.findByEmail(email).orElseThrow().getId();

		OutboxEvent row = rowFor(userId);
		JsonNode payload = jsonMapper.readTree(row.getPayload());

		assertThat(row.getTopic()).isEqualTo(TOPIC);
		assertThat(row.getType()).isEqualTo("EmailVerificationRequested");
		assertThat(payload.get("eventId").asString()).isEqualTo(row.getId().toString());
		assertThat(payload.get("version").asInt()).isEqualTo(1);
		assertThat(payload.get("email").asString()).isEqualTo(email);
		assertThat(payload.get("verifyUrl").asString()).contains("/auth/verify-email?token=");
	}

	@Test
	void rolledBackTransactionLeavesNoEvent() {
		EmailVerificationRequested event = sampleEvent();

		transactionTemplate.executeWithoutResult(status -> {
			outboxService.append(TOPIC, event.userId().toString(), event);
			status.setRollbackOnly();
		});

		assertThat(outboxRepository.existsById(event.eventId())).isFalse();
	}

	@Test
	void appendOutsideATransactionIsRefused() {
		EmailVerificationRequested event = sampleEvent();

		assertThatThrownBy(() -> outboxService.append(TOPIC, event.userId().toString(), event))
				.isInstanceOf(IllegalTransactionStateException.class);
	}

	@Test
	void relayPublishesWithUserIdKeyAndHeadersThenDeletesTheRow() {
		EmailVerificationRequested event = sampleEvent();
		transactionTemplate.executeWithoutResult(status ->
				outboxService.append(TOPIC, event.userId().toString(), event));

		try (Consumer<String, String> consumer = newConsumer()) {
			consumer.subscribe(List.of(TOPIC));
			assertThat(relay.publishPending()).isPositive();

			ConsumerRecord<String, String> record = StreamSupport.stream(
							KafkaTestUtils.getRecords(consumer, Duration.ofSeconds(10)).spliterator(), false)
					.filter(r -> r.key().equals(event.userId().toString()))
					.findFirst()
					.orElseThrow();

			assertThat(header(record, "eventId")).isEqualTo(event.eventId().toString());
			assertThat(header(record, "eventType")).isEqualTo("EmailVerificationRequested");
			assertThat(jsonMapper.readTree(record.value()).get("eventId").asString())
					.isEqualTo(event.eventId().toString());
		}
		assertThat(outboxRepository.existsById(event.eventId())).isFalse();
	}

	private OutboxEvent rowFor(UUID userId) {
		return outboxRepository.findAll().stream()
				.filter(e -> e.getMessageKey().equals(userId.toString()))
				.findFirst()
				.orElseThrow();
	}

	private Consumer<String, String> newConsumer() {
		Properties overrides = new Properties();
		overrides.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
		return consumerFactory.createConsumer("outbox-it-" + UUID.randomUUID(), null, null, overrides);
	}

	private static String header(ConsumerRecord<String, String> record, String name) {
		return new String(record.headers().lastHeader(name).value(), StandardCharsets.UTF_8);
	}

	private static EmailVerificationRequested sampleEvent() {
		return EmailVerificationRequested.of(UUID.randomUUID(), uniqueEmail(),
				"http://localhost:3000/auth/verify-email?token=test", Instant.now());
	}

	private static String uniqueEmail() {
		return "it-" + UUID.randomUUID() + "@memedex.test";
	}
}
