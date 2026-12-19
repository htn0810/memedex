package com.velaris.memedex.auth.configuration;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;

@Validated
@ConfigurationProperties(prefix = "memedex.mail")
public record MailProperties(
		/** SendGrid rejects (403) any sender that is not verified in the SendGrid account. */
		@NotBlank @Email String from,
		@DefaultValue("3s") Duration connectTimeout,
		@DefaultValue("10s") Duration readTimeout,
		Sendgrid sendgrid) {

	public record Sendgrid(@NotBlank String apiKey) {

		/** Records print every field in toString(); keep the key out of logs and error reports. */
		@Override
		public String toString() {
			return "Sendgrid[apiKey=***]";
		}
	}
}
