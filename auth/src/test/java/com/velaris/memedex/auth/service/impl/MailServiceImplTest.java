package com.velaris.memedex.auth.service.impl;

import com.sendgrid.Request;
import com.sendgrid.Response;
import com.sendgrid.SendGrid;
import com.velaris.memedex.auth.configuration.MailProperties;
import com.velaris.memedex.auth.dto.mail.MailRequest;
import com.velaris.memedex.auth.exception.MailDeliveryException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.io.IOException;
import java.time.Duration;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class MailServiceImplTest {

	private final SendGrid sendGrid = mock(SendGrid.class);
	private MailServiceImpl mailService;

	@BeforeEach
	void setUp() {
		MailProperties properties = new MailProperties("no-reply@memedex.test",
				Duration.ofSeconds(3), Duration.ofSeconds(10), new MailProperties.Sendgrid("test-key"));
		mailService = new MailServiceImpl(sendGrid, properties);
	}

	@Test
	void acceptedMessageSendsToEveryRecipientFromConfiguredSender() throws IOException {
		when(sendGrid.api(any())).thenReturn(new Response(202, "", Map.of()));

		mailService.send(request(List.of("a@memedex.test", "b@memedex.test")));

		ArgumentCaptor<Request> sent = ArgumentCaptor.forClass(Request.class);
		verify(sendGrid).api(sent.capture());
		assertThat(sent.getValue().getEndpoint()).isEqualTo("mail/send");
		assertThat(sent.getValue().getBody())
				.contains("a@memedex.test", "b@memedex.test", "no-reply@memedex.test");
	}

	@Test
	void rejectedMessageThrows() throws IOException {
		when(sendGrid.api(any())).thenReturn(new Response(401, "{\"errors\":[]}", Map.of()));

		assertThatThrownBy(() -> mailService.send(request(List.of("a@memedex.test"))))
				.isInstanceOf(MailDeliveryException.class);
	}

	@Test
	void networkFailureThrowsWithCause() throws IOException {
		IOException cause = new IOException("connect timed out");
		when(sendGrid.api(any())).thenThrow(cause);

		assertThatThrownBy(() -> mailService.send(request(List.of("a@memedex.test"))))
				.isInstanceOf(MailDeliveryException.class)
				.hasCause(cause);
	}

	@Test
	void noRecipientIsRejectedBeforeCallingSendGrid() {
		assertThatThrownBy(() -> mailService.send(request(List.of())))
				.isInstanceOf(IllegalArgumentException.class);
		verifyNoInteractions(sendGrid);
	}

	private static MailRequest request(List<String> to) {
		return MailRequest.builder().to(to).subject("Xác nhận email").content("Bấm link nha").build();
	}
}
