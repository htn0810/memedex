package com.velaris.memedex.auth.repository;

import com.velaris.memedex.auth.entity.OutboxEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface OutboxEventRepository extends JpaRepository<OutboxEvent, UUID> {

	/**
	 * Oldest first, locked until the caller's transaction ends. SKIP LOCKED: a second auth instance takes the next
	 * rows instead of waiting, so two relays never publish the same row.
	 */
	@Query(value = "SELECT * FROM outbox_events ORDER BY created_at LIMIT :limit FOR UPDATE SKIP LOCKED",
			nativeQuery = true)
	List<OutboxEvent> lockNextBatch(@Param("limit") int limit);
}
