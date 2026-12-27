package com.velaris.memedex.auth.service.impl;

import com.velaris.memedex.auth.configuration.OutboxProperties;
import com.velaris.memedex.auth.entity.OutboxEvent;
import com.velaris.memedex.auth.repository.OutboxEventRepository;
import com.velaris.memedex.auth.service.OutboxRelayService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

@Slf4j
@Service
@RequiredArgsConstructor
public class OutboxRelayServiceImpl implements OutboxRelayService {

	static final String HEADER_EVENT_ID = "eventId";
	static final String HEADER_EVENT_TYPE = "eventType";

	private final OutboxEventRepository repository;
	private final KafkaTemplate<String, String> kafkaTemplate;
	private final OutboxProperties properties;

	/**
	 * A row is deleted only after Kafka acks it (acks=all). If the ack arrives but the commit fails, the row is
	 * published again on the next poll: delivery is at-least-once, and consumers dedupe on eventId.
	 * Stops at the first failure so the remaining rows keep their order for the next poll.
	 */
	@Transactional
	@Override
	public int publishPending() {
		List<OutboxEvent> batch = repository.lockNextBatch(properties.batchSize());
		int published = 0;
		for (OutboxEvent event : batch) {
			if (!send(event)) {
				break;
			}
			repository.delete(event);
			published++;
		}
		if (published > 0) {
			log.debug("Outbox published count={}", published);
		}
		return published;
	}

	private boolean send(OutboxEvent event) {
		ProducerRecord<String, String> record =
				new ProducerRecord<>(event.getTopic(), event.getMessageKey(), event.getPayload());
		record.headers()
				.add(HEADER_EVENT_ID, event.getId().toString().getBytes(StandardCharsets.UTF_8))
				.add(HEADER_EVENT_TYPE, event.getType().getBytes(StandardCharsets.UTF_8));
		try {
			kafkaTemplate.send(record).get(properties.sendTimeout().toMillis(), TimeUnit.MILLISECONDS);
			return true;
		} catch (InterruptedException e) {
			Thread.currentThread().interrupt();
			return false;
		} catch (ExecutionException | TimeoutException e) {
			// The payload holds the raw verification token: log ids only, never the record.
			log.warn("Outbox publish failed eventId={} topic={}, retrying next poll: {}",
					event.getId(), event.getTopic(), e.getMessage());
			return false;
		}
	}
}
