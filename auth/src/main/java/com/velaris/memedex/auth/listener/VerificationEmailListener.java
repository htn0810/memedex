package com.velaris.memedex.auth.listener;

import com.velaris.memedex.auth.configuration.RegistrationProperties;
import com.velaris.memedex.auth.dto.mail.MailRequest;
import com.velaris.memedex.auth.event.VerificationRequested;
import com.velaris.memedex.auth.exception.MailDeliveryException;
import com.velaris.memedex.auth.service.MailService;
import com.velaris.memedex.auth.utils.LogMasks;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;

/**
 * Temporary stand-in for the outbox (see CLAUDE.md › Side effects): not durable, so a crash or a SendGrid
 * failure loses the email, and the user has to press "resend".
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class VerificationEmailListener {

	private final MailService mailService;
	private final RegistrationProperties properties;

	/** After commit: the link never points to a rolled-back token. Async: SendGrid can't slow down or fail sign-up. */
	@Async
	@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
	public void onVerificationRequested(VerificationRequested event) {
		try {
			mailService.send(toMail(event));
			log.info("Verification email sent userId={}", event.userId());
		} catch (MailDeliveryException e) {
			log.warn("Verification email failed userId={} email={}",
					event.userId(), LogMasks.maskEmail(event.email()), e);
		}
	}

	MailRequest toMail(VerificationRequested event) {
		String link = UriComponentsBuilder.fromUriString(properties.verifyUrl())
				.queryParam("token", event.rawToken())
				.toUriString();
		String content = """
				Chào bạn,

				Bấm vào link dưới đây để kích hoạt tài khoản MemeDex:
				%s

				Link hết hạn sau %d giờ. Nếu bạn không đăng ký MemeDex, cứ bỏ qua email này nha.
				""".formatted(link, properties.verificationTokenTtl().toHours());

		return MailRequest.builder()
				.to(List.of(event.email()))
				.subject("Kích hoạt tài khoản MemeDex")
				.content(content)
				.build();
	}
}
