package com.velaris.memedex.auth.event;

import java.time.Instant;
import java.util.UUID;

/**
 * An event that leaves this service through the outbox. Every one carries the fields CLAUDE.md › Event schema
 * requires: consumers dedupe on {@code eventId}, and {@code version} changes only on a breaking change.
 */
public interface IntegrationEvent {

	UUID eventId();

	Instant occurredAt();

	int version();
}
