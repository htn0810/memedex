package com.velaris.memedex.auth.service.impl;

import com.velaris.memedex.auth.configuration.KafkaTopicsProperties;
import com.velaris.memedex.auth.configuration.RegistrationProperties;
import com.velaris.memedex.auth.dto.request.RegisterRequest;
import com.velaris.memedex.auth.dto.response.RegistrationResponse;
import com.velaris.memedex.auth.entity.EmailVerificationToken;
import com.velaris.memedex.auth.entity.User;
import com.velaris.memedex.auth.enums.UserStatus;
import com.velaris.memedex.auth.event.EmailVerificationRequested;
import com.velaris.memedex.auth.event.VerificationRequested;
import com.velaris.memedex.auth.exception.AccountLockedException;
import com.velaris.memedex.auth.exception.EmailAlreadyRegisteredException;
import com.velaris.memedex.auth.exception.InvalidVerificationTokenException;
import com.velaris.memedex.auth.repository.EmailVerificationTokenRepository;
import com.velaris.memedex.auth.repository.UserRepository;
import com.velaris.memedex.auth.service.OutboxService;
import com.velaris.memedex.auth.service.RegistrationService;
import com.velaris.memedex.auth.utils.OpaqueTokens;
import lombok.RequiredArgsConstructor;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;

@Service
@RequiredArgsConstructor
public class RegistrationServiceImpl implements RegistrationService {
	private static final String EMAIL_UNIQUE_CONSTRAINT = "uk_users_email";

	private final UserRepository userRepository;
	private final EmailVerificationTokenRepository verificationTokenRepository;
	private final PasswordEncoder passwordEncoder;
	private final ApplicationEventPublisher events;
	private final RegistrationProperties properties;
	private final OutboxService outbox;
	private final KafkaTopicsProperties topics;
	private final Clock clock;

	@Transactional
	@Override
	public RegistrationResponse register(RegisterRequest request) {
		String email = User.normalizeEmail(request.email());

		// Fast path for a friendly error. Not enough alone: two parallel requests can both pass this check.
		if (userRepository.existsByEmail(email)) {
			throw new EmailAlreadyRegisteredException();
		}

		User user = User.registerLocal(email, passwordEncoder.encode(request.password()), request.displayName().strip());
		try {
			// Flush now so a duplicate hits the unique constraint here, not at commit time outside this try.
			userRepository.saveAndFlush(user);
		} catch (DataIntegrityViolationException ex) {
			if (isEmailConflict(ex)) {
				throw new EmailAlreadyRegisteredException();
			}
			throw ex;
		}

		issueVerificationToken(user);
		return new RegistrationResponse(user.getEmail(), user.getStatus());
	}

	@Transactional
	@Override
	public void verifyEmail(String rawToken) {
		Instant now = clock.instant();

		EmailVerificationToken token = verificationTokenRepository
				.findWithUser(OpaqueTokens.sha256Hex(rawToken))
				.filter(t -> t.isUsable(now))
				.orElseThrow(InvalidVerificationTokenException::new);

		User user = token.getUser();
		if (user.getStatus() == UserStatus.LOCKED) {
			throw new AccountLockedException();
		}

		token.markUsed(now);
		user.activate();
	}

	/** Always succeeds from the caller's view, so this endpoint can't be used to probe which emails exist. */
	@Transactional
	@Override
	public void resendVerification(String rawEmail) {
		userRepository.findByEmail(User.normalizeEmail(rawEmail))
				.filter(user -> user.getStatus() == UserStatus.PENDING)
				.ifPresent(user -> {
					verificationTokenRepository.invalidateAllForUser(user.getId(), clock.instant());
					issueVerificationToken(user);
				});
	}

	private void issueVerificationToken(User user) {
		String rawToken = OpaqueTokens.generate();
		Instant expiresAt = clock.instant().plus(properties.verificationTokenTtl());
		verificationTokenRepository.save(
				EmailVerificationToken.issue(user, OpaqueTokens.sha256Hex(rawToken), expiresAt));

		// Same transaction as the token: if the token is saved, so is the event, and the relay will publish it.
		outbox.append(topics.emailVerification().name(), user.getId().toString(), EmailVerificationRequested.of(
				user.getId(), user.getEmail(), properties.verifyLinkFor(rawToken), clock.instant()));

		// Delivered to listeners only AFTER the transaction commits (see @TransactionalEventListener).
		events.publishEvent(new VerificationRequested(user.getId(), user.getEmail(), rawToken));
	}

	/** MySQL reports the key as "users.uk_users_email" or "uk_users_email" depending on version. */
	private static boolean isEmailConflict(DataIntegrityViolationException ex) {
		if (ex.getCause() instanceof ConstraintViolationException cve && cve.getConstraintName() != null) {
			return cve.getConstraintName().endsWith(EMAIL_UNIQUE_CONSTRAINT);
		}
		String message = ex.getMostSpecificCause().getMessage();
		return message != null && message.contains(EMAIL_UNIQUE_CONSTRAINT);
	}
}
