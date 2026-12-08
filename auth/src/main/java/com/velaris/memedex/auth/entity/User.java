package com.velaris.memedex.auth.entity;

import com.velaris.memedex.auth.common.BaseEntity;
import com.velaris.memedex.auth.enums.UserStatus;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.Locale;

@Entity
@Table(name = "users", uniqueConstraints = @UniqueConstraint(name = "uk_users_email", columnNames = "email"))
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User extends BaseEntity {

	@Column(nullable = false, length = 254)
	private String email;

	/** Null for users who only sign in with an external provider. */
	@Column(length = 100)
	private String passwordHash;

	@Column(nullable = false, length = 50)
	private String displayName;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private UserStatus status;

	@Version
	private Long version;

	private User(String email, String passwordHash, String displayName, UserStatus status) {
		this.email = normalizeEmail(email);
		this.passwordHash = passwordHash;
		this.displayName = displayName;
		this.status = status;
	}

	/** Email/password sign-up: stays PENDING until the email is verified. */
	public static User registerLocal(String email, String passwordHash, String displayName) {
		return new User(email, passwordHash, displayName, UserStatus.PENDING);
	}

	/** External provider sign-up: the provider already verified the email. */
	public static User registerFromProvider(String email, String displayName) {
		return new User(email, null, displayName, UserStatus.ACTIVE);
	}

	public static String normalizeEmail(String email) {
		return email.trim().toLowerCase(Locale.ROOT);
	}

	/** Idempotent: verifying twice is fine, but a locked account stays locked. */
	public void activate() {
		if (status == UserStatus.LOCKED) {
			throw new IllegalStateException("Locked user cannot be activated");
		}
		status = UserStatus.ACTIVE;
	}

	public void lock() {
		status = UserStatus.LOCKED;
	}

	public void changePassword(String newPasswordHash) {
		this.passwordHash = newPasswordHash;
	}

	public boolean canSignIn() {
		return status == UserStatus.ACTIVE;
	}

	public boolean hasPassword() {
		return passwordHash != null;
	}
}
