package com.velaris.memedex.auth.service.impl;

import com.sendgrid.Method;
import com.sendgrid.Request;
import com.sendgrid.Response;
import com.sendgrid.SendGrid;
import com.sendgrid.helpers.mail.Mail;
import com.sendgrid.helpers.mail.objects.Content;
import com.sendgrid.helpers.mail.objects.Email;
import com.sendgrid.helpers.mail.objects.Personalization;
import com.velaris.memedex.auth.configuration.MailProperties;
import com.velaris.memedex.auth.dto.mail.MailRequest;
import com.velaris.memedex.auth.exception.MailDeliveryException;
import com.velaris.memedex.auth.service.MailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class MailServiceImpl implements MailService {

	private final SendGrid sendGrid;
	private final MailProperties properties;

	@Override
	public void send(MailRequest request) {
		List<String> recipients = request.getTo() == null ? List.of() : request.getTo();
		if (recipients.isEmpty()) {
			throw new IllegalArgumentException("MailRequest needs at least one recipient");
		}

		Request apiRequest = new Request();
		apiRequest.setMethod(Method.POST);
		apiRequest.setEndpoint("mail/send");

		Response response;
		try {
			apiRequest.setBody(toMail(request, recipients).build());
			response = sendGrid.api(apiRequest);
		} catch (IOException e) {
			throw new MailDeliveryException("Mail provider unreachable", e);
		}

		// SendGrid returns 4xx/5xx as a normal Response instead of throwing.
		if (response.getStatusCode() >= 300) {
			log.warn("Mail rejected status={} recipients={}", response.getStatusCode(), recipients.size());
			throw new MailDeliveryException("Mail provider rejected the message (status " + response.getStatusCode() + ")");
		}
		log.info("Mail accepted status={} messageId={} recipients={}",
				response.getStatusCode(), response.getHeaders().get("X-Message-Id"), recipients.size());
	}

	private Mail toMail(MailRequest request, List<String> recipients) {
		Mail mail = new Mail();
		mail.setFrom(new Email(senderOf(request)));
		mail.setSubject(request.getSubject());
		mail.addContent(new Content("text/plain", request.getContent()));

		Personalization personalization = new Personalization();
		recipients.forEach(address -> personalization.addTo(new Email(address)));
		mail.addPersonalization(personalization);
		return mail;
	}

	/** Falls back to the configured sender; an explicit one must also be verified in SendGrid. */
	private String senderOf(MailRequest request) {
		String from = request.getFrom();
		return from == null || from.isBlank() ? properties.from() : from;
	}
}
