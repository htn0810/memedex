package com.velaris.memedex.auth.service.impl;

import com.velaris.memedex.auth.entity.OutboxEvent;
import com.velaris.memedex.auth.event.IntegrationEvent;
import com.velaris.memedex.auth.repository.OutboxEventRepository;
import com.velaris.memedex.auth.service.OutboxService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
public class OutboxServiceImpl implements OutboxService {

	private final OutboxEventRepository repository;
	private final JsonMapper jsonMapper;

	/** MANDATORY, not REQUIRED: an event written in its own transaction would bring back the dual-write problem. */
	@Transactional(propagation = Propagation.MANDATORY)
	@Override
	public void append(String topic, String messageKey, IntegrationEvent event) {
		repository.save(OutboxEvent.of(
				event.eventId(),
				topic,
				messageKey,
				event.getClass().getSimpleName(),
				jsonMapper.writeValueAsString(event),
				event.occurredAt()));
	}
}
