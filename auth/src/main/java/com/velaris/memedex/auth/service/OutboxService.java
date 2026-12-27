package com.velaris.memedex.auth.service;

import com.velaris.memedex.auth.event.IntegrationEvent;

public interface OutboxService {

	/**
	 * Stores the event in the caller's transaction, so it commits or rolls back with the business data.
	 * Throws IllegalTransactionStateException when called outside a transaction.
	 */
	void append(String topic, String messageKey, IntegrationEvent event);
}
