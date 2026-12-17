package com.velaris.memedex.auth.service;

import com.velaris.memedex.auth.TestcontainersConfiguration;
import com.velaris.memedex.auth.entity.User;
import com.velaris.memedex.auth.exception.InvalidRefreshTokenException;
import com.velaris.memedex.auth.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.convention.TestBean;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class TokenServiceIT {

	private static final MutableClock CLOCK = new MutableClock();

	@TestBean
	Clock clock;

	static Clock clock() {
		return CLOCK;
	}

	@Autowired
	TokenService tokenService;

	@Autowired
	UserRepository userRepository;

	private String loginToken;

	@BeforeEach
	void login() {
		CLOCK.now = Instant.now();
		User user = User.registerLocal("token-" + UUID.randomUUID() + "@memedex.test", "{noop}unused", "Mèo Token");
		user.activate();
		loginToken = tokenService.issueForNewLogin(userRepository.save(user), "test").refreshToken();
	}

	@Test
	void replayWithinGraceIssuesSiblingAndKeepsBothUsable() {
		String first = tokenService.rotate(loginToken, "tab A").refreshToken();
		CLOCK.advance(Duration.ofSeconds(3));
		String second = tokenService.rotate(loginToken, "tab B").refreshToken();

		assertThat(second).isNotEqualTo(first);
		assertThat(tokenService.rotate(first, "tab A").refreshToken()).isNotBlank();
		assertThat(tokenService.rotate(second, "tab B").refreshToken()).isNotBlank();
	}

	@Test
	void replayAfterGraceRevokesTheWholeFamily() {
		String rotated = tokenService.rotate(loginToken, "browser").refreshToken();
		CLOCK.advance(Duration.ofSeconds(11));

		assertThatThrownBy(() -> tokenService.rotate(loginToken, "attacker")).isInstanceOf(InvalidRefreshTokenException.class);
		assertThatThrownBy(() -> tokenService.rotate(rotated, "browser")).isInstanceOf(InvalidRefreshTokenException.class);
	}

	@Test
	void loggedOutFamilyGetsNoGrace() {
		String rotated = tokenService.rotate(loginToken, "browser").refreshToken();
		tokenService.revokeSession(rotated);
		CLOCK.advance(Duration.ofSeconds(1));

		assertThatThrownBy(() -> tokenService.rotate(loginToken, "browser")).isInstanceOf(InvalidRefreshTokenException.class);
	}

	/** Only refresh-token timestamps are checked here, so a settable clock is all the tests need. */
	private static final class MutableClock extends Clock {

		private Instant now = Instant.now();

		void advance(Duration duration) {
			now = now.plus(duration);
		}

		@Override
		public ZoneId getZone() {
			return ZoneOffset.UTC;
		}

		@Override
		public Clock withZone(ZoneId zone) {
			return this;
		}

		@Override
		public Instant instant() {
			return now;
		}
	}
}
