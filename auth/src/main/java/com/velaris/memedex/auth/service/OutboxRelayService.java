package com.velaris.memedex.auth.service;

public interface OutboxRelayService {

	/** Publishes the oldest pending events and deletes the acked ones; returns how many were published. */
	int publishPending();
}
