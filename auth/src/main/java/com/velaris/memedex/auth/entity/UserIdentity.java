package com.velaris.memedex.auth.entity;

import com.velaris.memedex.auth.enums.AuthProvider;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import com.velaris.memedex.auth.common.BaseEntity;

/** Link between a local user and an external identity (Google "sub"). Never link by email alone. */
@Entity
@Table(name = "user_identities", uniqueConstraints = {
		@UniqueConstraint(name = "uk_identity_provider_subject", columnNames = {"provider", "provider_subject"}),
		@UniqueConstraint(name = "uk_identity_user_provider", columnNames = {"user_id", "provider"})
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserIdentity extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_identity_user"))
	private User user;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private AuthProvider provider;

	@Column(name = "provider_subject", nullable = false)
	private String providerSubject;

	private UserIdentity(User user, AuthProvider provider, String providerSubject) {
		this.user = user;
		this.provider = provider;
		this.providerSubject = providerSubject;
	}

	public static UserIdentity link(User user, AuthProvider provider, String providerSubject) {
		return new UserIdentity(user, provider, providerSubject);
	}
}
