package com.velaris.memedex.auth.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.Hibernate;

import java.time.Instant;
import java.util.UUID;

/**
 * Not a BaseEntity: the id is the event's own {@code eventId}, known before insert (it is inside the payload),
 * and a row is never updated, only inserted and then deleted once Kafka acks it.
 */
@Entity
@Table(name = "outbox_events", indexes = @Index(name = "idx_outbox_events_created_at", columnList = "created_at"))
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class OutboxEvent {

	@Id
	@Column(nullable = false, updatable = false)
	private UUID id;

	@Column(nullable = false, updatable = false, length = 100)
	private String topic;

	/** Kafka message key: the entity id, so one entity's events stay ordered within a partition. */
	@Column(name = "message_key", nullable = false, updatable = false, length = 100)
	private String messageKey;

	@Column(nullable = false, updatable = false, length = 100)
	private String type;

	@Column(nullable = false, updatable = false, columnDefinition = "json")
	private String payload;

	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

	private OutboxEvent(UUID id, String topic, String messageKey, String type, String payload, Instant createdAt) {
		this.id = id;
		this.topic = topic;
		this.messageKey = messageKey;
		this.type = type;
		this.payload = payload;
		this.createdAt = createdAt;
	}

	public static OutboxEvent of(UUID eventId, String topic, String messageKey, String type, String payload, Instant createdAt) {
		return new OutboxEvent(eventId, topic, messageKey, type, payload, createdAt);
	}

	@Override
	public final boolean equals(Object o) {
		if (this == o) return true;
		if (o == null || Hibernate.getClass(this) != Hibernate.getClass(o)) return false;
		return id != null && id.equals(((OutboxEvent) o).id);
	}

	@Override
	public final int hashCode() {
		return Hibernate.getClass(this).hashCode();
	}
}
