package com.velaris.memedex.auth.configuration;

import com.velaris.memedex.auth.TestcontainersConfiguration;
import org.apache.kafka.clients.admin.AdminClient;
import org.apache.kafka.clients.admin.Config;
import org.apache.kafka.clients.admin.TopicDescription;
import org.apache.kafka.common.config.ConfigResource;
import org.apache.kafka.common.config.TopicConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.kafka.core.KafkaAdmin;

import java.time.Duration;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class KafkaTopicIT {

	private static final String TOPIC = "auth.email-verification";

	@Autowired
	KafkaAdmin kafkaAdmin;

	@Test
	void emailVerificationTopicIsCreatedWithTokenLifetimeRetention() throws Exception {
		try (AdminClient admin = AdminClient.create(kafkaAdmin.getConfigurationProperties())) {
			TopicDescription topic = admin.describeTopics(List.of(TOPIC)).allTopicNames().get().get(TOPIC);
			Config config = admin.describeConfigs(List.of(new ConfigResource(ConfigResource.Type.TOPIC, TOPIC)))
					.all().get().values().iterator().next();

			assertThat(topic.partitions()).hasSize(3);
			assertThat(config.get(TopicConfig.RETENTION_MS_CONFIG).value())
					.isEqualTo(String.valueOf(Duration.ofHours(24).toMillis()));
		}
	}
}
