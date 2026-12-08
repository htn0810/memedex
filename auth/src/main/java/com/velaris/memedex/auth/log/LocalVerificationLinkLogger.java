package com.velaris.memedex.auth.log;

import com.velaris.memedex.auth.configuration.RegistrationProperties;
import com.velaris.memedex.auth.event.VerificationRequested;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@Profile("local")
@RequiredArgsConstructor
public class LocalVerificationLinkLogger {

	private final RegistrationProperties properties;

	/** Runs only after the transaction commits, so the link never points to a rolled-back token. */
	@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
	public void onVerificationRequested(VerificationRequested event) {
		log.info("[local] Verification link for {}: {}?token={}",
				event.email(), properties.verifyUrl(), event.rawToken());
	}
}
