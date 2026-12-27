package com.velaris.memedex.auth.scheduler;

import com.velaris.memedex.auth.service.OutboxRelayService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Separate bean from the relay so the call goes through the @Transactional proxy. Off in tests that drive the relay by hand. */
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "memedex.outbox", name = "relay-enabled", havingValue = "true", matchIfMissing = true)
public class OutboxRelayScheduler {

	private final OutboxRelayService relay;

	/** fixedDelay, not fixedRate: the next poll waits until this one ends, so polls never overlap. */
	@Scheduled(fixedDelayString = "${memedex.outbox.poll-interval:1s}")
	public void relay() {
		relay.publishPending();
	}
}
