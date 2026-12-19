package com.velaris.memedex.auth.service;

import com.velaris.memedex.auth.dto.mail.MailRequest;
import com.velaris.memedex.auth.exception.MailDeliveryException;

public interface MailService {

	/** @throws MailDeliveryException when the provider is unreachable or rejects the message */
	void send(MailRequest request);
}
