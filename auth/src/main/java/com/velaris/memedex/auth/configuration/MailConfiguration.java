package com.velaris.memedex.auth.configuration;

import com.sendgrid.Client;
import com.sendgrid.SendGrid;
import org.apache.http.client.config.RequestConfig;
import org.apache.http.impl.client.HttpClients;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(MailProperties.class)
public class MailConfiguration {

	/** SendGrid's default HTTP client has no timeouts: a hung connection would block the calling thread forever. */
	@Bean
	SendGrid sendGrid(MailProperties properties) {
		RequestConfig timeouts = RequestConfig.custom()
				.setConnectTimeout(Math.toIntExact(properties.connectTimeout().toMillis()))
				.setSocketTimeout(Math.toIntExact(properties.readTimeout().toMillis()))
				.build();
		Client client = new Client(HttpClients.custom().setDefaultRequestConfig(timeouts).build());
		return new SendGrid(properties.sendgrid().apiKey(), client);
	}

}
