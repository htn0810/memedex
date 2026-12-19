package com.velaris.memedex.auth.listener;

import com.velaris.memedex.auth.configuration.RegistrationProperties;
import com.velaris.memedex.auth.dto.mail.MailRequest;
import com.velaris.memedex.auth.event.VerificationRequested;
import com.velaris.memedex.auth.exception.MailDeliveryException;
import com.velaris.memedex.auth.service.MailService;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;

class VerificationEmailListenerTest {

	private final MailService mailService = mock(MailService.class);
	private final VerificationEmailListener listener = new VerificationEmailListener(mailService,
			new RegistrationProperties(Duration.ofHours(24), "http://localhost:3000/auth/verify-email"));

	private final VerificationRequested event =
			new VerificationRequested(UUID.randomUUID(), "meo@memedex.test", "abc-DEF_123");

	@Test
	void mailCarriesTheVerifyLinkAndTtl() {
		MailRequest mail = listener.toMail(event);

		assertThat(mail.getTo()).isEqualTo(List.of("meo@memedex.test"));
		assertThat(mail.getContent())
				.contains("http://localhost:3000/auth/verify-email?token=abc-DEF_123")
				.contains("24 giờ");
	}

	@Test
	void deliveryFailureIsLoggedNotThrown() {
		doThrow(new MailDeliveryException("down")).when(mailService).send(any());

		assertThatNoException().isThrownBy(() -> listener.onVerificationRequested(event));
	}
}
