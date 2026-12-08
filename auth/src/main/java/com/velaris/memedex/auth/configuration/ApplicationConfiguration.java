package com.velaris.memedex.auth.configuration;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Clock;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties({RegistrationProperties.class, FrontendProperties.class})
public class ApplicationConfiguration {

	/** Inject Clock instead of calling Instant.now(): tests can pin time with Clock.fixed(...). */
	@Bean
	Clock clock() {
		return Clock.systemUTC();
	}

	/**
	 * Stores hashes as "{bcrypt}$2a$10$...". The prefix lets us switch the default to Argon2 later
	 * and still verify old BCrypt hashes, with no migration.
	 */
	@Bean
	PasswordEncoder passwordEncoder() {
		return PasswordEncoderFactories.createDelegatingPasswordEncoder();
	}
}
