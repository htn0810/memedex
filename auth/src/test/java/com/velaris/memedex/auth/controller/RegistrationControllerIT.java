package com.velaris.memedex.auth.controller;

import com.velaris.memedex.auth.TestcontainersConfiguration;
import com.velaris.memedex.auth.dto.mail.MailRequest;
import com.velaris.memedex.auth.event.VerificationRequested;
import com.velaris.memedex.auth.service.MailService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.event.ApplicationEvents;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.event.RecordApplicationEvents;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.timeout;

@SpringBootTest
@AutoConfigureMockMvc
@RecordApplicationEvents
@Import(TestcontainersConfiguration.class)
class RegistrationControllerIT {

	private static final String PASSWORD = "mat khau du dai";

	@Autowired
	MockMvcTester mvc;

	@Autowired
	ApplicationEvents events;

	/** Never call the real SendGrid from tests. */
	@MockitoBean
	MailService mailService;

	@Test
	void registerReturnsPendingAccount() {
		String email = uniqueEmail();
		MvcTestResult result = register(email, PASSWORD, "Mèo Béo");

		assertThat(result).hasStatus(HttpStatus.ACCEPTED);
		assertThat(result).bodyJson().extractingPath("$.email").isEqualTo(email);
		assertThat(result).bodyJson().extractingPath("$.status").isEqualTo("PENDING");
	}

	@Test
	void registerEmailsTheVerificationLink() {
		String email = uniqueEmail();
		register(email, PASSWORD, "Mèo Béo");
		String token = lastTokenFor(email);

		// The listener is @Async, so wait for it instead of asserting right away.
		Mockito.verify(mailService, timeout(5_000)).send(argThat((MailRequest mail) ->
				mail.getTo().equals(List.of(email)) && mail.getContent().contains("token=" + token)));
	}

	@Test
	void invalidBodyReturnsConstraintCodePerField() {
		MvcTestResult result = register("not-an-email", "short", " ");

		assertThat(result).hasStatus(HttpStatus.BAD_REQUEST);
		assertThat(result).bodyJson().extractingPath("$.code").isEqualTo("validation_failed");
		assertThat(result).bodyJson().extractingPath("$.errors.email.code").isEqualTo("Email");
		assertThat(result).bodyJson().extractingPath("$.errors.password.code").isEqualTo("Size");
		assertThat(result).bodyJson().extractingPath("$.errors.displayName.code").isEqualTo("NotBlank");
	}

	@Test
	void passwordOver72BytesIsRejectedEvenUnder72Characters() {
		// 25 characters, but "ậ" is 3 bytes in UTF-8: 75 bytes, past BCrypt's 72-byte input.
		String password = "ậ".repeat(25);

		assertThat(register(uniqueEmail(), password, "Mèo Béo"))
				.hasStatus(HttpStatus.BAD_REQUEST)
				.bodyJson()
				.extractingPath("$.errors.password.code").isEqualTo("MaxBytes");
	}

	@Test
	void sameEmailInAnotherCaseIsAConflict() {
		String email = uniqueEmail();
		assertThat(register(email, PASSWORD, "Mèo Béo")).hasStatus(HttpStatus.ACCEPTED);

		assertThat(register(email.toUpperCase(), PASSWORD, "Mèo Béo 2"))
				.hasStatus(HttpStatus.CONFLICT)
				.bodyJson()
				.extractingPath("$.code").isEqualTo("email_already_registered");
	}

	@Test
	void verificationTokenWorksOnce() {
		String email = uniqueEmail();
		register(email, PASSWORD, "Mèo Béo");
		String token = lastTokenFor(email);

		assertThat(verify(token)).hasStatus(HttpStatus.NO_CONTENT);
		assertThat(verify(token))
				.hasStatus(HttpStatus.BAD_REQUEST)
				.bodyJson()
				.extractingPath("$.code").isEqualTo("invalid_verification_token");
	}

	@Test
	void resendInvalidatesThePreviousToken() {
		String email = uniqueEmail();
		register(email, PASSWORD, "Mèo Béo");
		String first = lastTokenFor(email);

		assertThat(resend(email)).hasStatus(HttpStatus.ACCEPTED);
		String second = lastTokenFor(email);

		assertThat(second).isNotEqualTo(first);
		assertThat(verify(first)).hasStatus(HttpStatus.BAD_REQUEST);
		assertThat(verify(second)).hasStatus(HttpStatus.NO_CONTENT);
	}

	@Test
	void resendForUnknownEmailLooksTheSame() {
		assertThat(resend(uniqueEmail())).hasStatus(HttpStatus.ACCEPTED);
	}

	private MvcTestResult register(String email, String password, String displayName) {
		return post("/auth/register", """
				{"email":"%s","password":"%s","displayName":"%s"}""".formatted(email, password, displayName));
	}

	private MvcTestResult verify(String token) {
		return post("/auth/verify-email", """
				{"token":"%s"}""".formatted(token));
	}

	private MvcTestResult resend(String email) {
		return post("/auth/verify-email/resend", """
				{"email":"%s"}""".formatted(email));
	}

	private MvcTestResult post(String uri, String json) {
		return mvc.post().uri(uri).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
	}

	/** The raw token only exists in the event (the DB stores its hash), so read it from there. */
	private String lastTokenFor(String email) {
		List<VerificationRequested> sent = events.stream(VerificationRequested.class)
				.filter(e -> e.email().equals(email))
				.toList();
		assertThat(sent).isNotEmpty();
		return sent.getLast().rawToken();
	}

	private static String uniqueEmail() {
		return "it-" + UUID.randomUUID() + "@memedex.test";
	}
}
