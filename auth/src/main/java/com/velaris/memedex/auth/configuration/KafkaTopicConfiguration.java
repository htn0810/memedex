package com.velaris.memedex.auth.configuration;

import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.config.TopicConfig;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/** The producer owns its topics; KafkaAdmin creates them at startup if missing (auto-create is off on the broker). */
@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(KafkaTopicsProperties.class)
public class KafkaTopicConfiguration {

	@Bean
	NewTopic emailVerificationTopic(KafkaTopicsProperties properties) {
		return toNewTopic(properties.emailVerification());
	}

	private static NewTopic toNewTopic(KafkaTopicsProperties.Topic topic) {
		return TopicBuilder.name(topic.name())
				.partitions(topic.partitions())
				.replicas(topic.replicas())
				.config(TopicConfig.RETENTION_MS_CONFIG, String.valueOf(topic.retention().toMillis()))
				.config(TopicConfig.MIN_IN_SYNC_REPLICAS_CONFIG, String.valueOf(topic.minInsyncReplicas()))
				.build();
	}
}
