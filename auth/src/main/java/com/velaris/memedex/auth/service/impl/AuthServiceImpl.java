package com.velaris.memedex.auth.service.impl;

import com.velaris.memedex.auth.dto.request.LoginRequest;
import com.velaris.memedex.auth.dto.response.MeResponse;
import com.velaris.memedex.auth.entity.User;
import com.velaris.memedex.auth.exception.AccountLockedException;
import com.velaris.memedex.auth.exception.EmailNotVerifiedException;
import com.velaris.memedex.auth.exception.InvalidCredentialsException;
import com.velaris.memedex.auth.exception.UserNotFoundException;
import com.velaris.memedex.auth.repository.UserRepository;
import com.velaris.memedex.auth.service.AuthService;
import com.velaris.memedex.auth.service.TokenService;
import com.velaris.memedex.auth.utils.LogMasks;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Slf4j
@Service
public class AuthServiceImpl implements AuthService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final TokenService tokenService;

	/** Compared against when the email doesn't exist, so both failure paths take the same time. */
	private final String dummyPasswordHash;

	public AuthServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder, TokenService tokenService) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.tokenService = tokenService;
		this.dummyPasswordHash = passwordEncoder.encode("timing-attack-dummy-password");
	}

	@Override
	@Transactional
	public TokenService.IssuedTokens login(LoginRequest request, String userAgent) {
		String email = User.normalizeEmail(request.email());
		User user = userRepository.findByEmail(email).orElse(null);

		// Unknown email or Google-only account: still run BCrypt so the response time gives nothing away.
		if (user == null || !user.hasPassword()) {
			passwordEncoder.matches(request.password(), dummyPasswordHash);
			log.warn("Login failed email={} reason=unknown_email_or_no_password", LogMasks.maskEmail(email));
			throw new InvalidCredentialsException();
		}

		if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
			log.warn("Login failed email={} reason=bad_password", LogMasks.maskEmail(email));
			throw new InvalidCredentialsException();
		}

		// Status is checked only AFTER the password: only the real owner learns the account is pending/locked.
		switch (user.getStatus()) {
			case PENDING -> throw new EmailNotVerifiedException();
			case LOCKED -> throw new AccountLockedException();
			case ACTIVE -> { }
		}

		if (passwordEncoder.upgradeEncoding(user.getPasswordHash())) {
			user.changePassword(passwordEncoder.encode(request.password()));
		}

		return tokenService.issueForNewLogin(user, userAgent);
	}

	@Override
	public MeResponse getCurrentUser(UUID userId) {
		User user = userRepository.findById(userId)
				.orElseThrow(UserNotFoundException::new);
		return new MeResponse(user.getId().toString(), user.getEmail(), user.getDisplayName(), user.getStatus());
	}
}
