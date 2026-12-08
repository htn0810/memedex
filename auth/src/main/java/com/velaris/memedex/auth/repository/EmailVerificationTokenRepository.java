package com.velaris.memedex.auth.repository;

import com.velaris.memedex.auth.entity.EmailVerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, UUID> {

	@Query("select t from EmailVerificationToken t join fetch t.user where t.tokenHash = :tokenHash")
	Optional<EmailVerificationToken> findWithUser(String tokenHash);

	/** On "resend verification email": old links stop working. Bulk update, so updatedAt is set explicitly. */
	@Modifying(flushAutomatically = true, clearAutomatically = true)
	@Query("""
            update EmailVerificationToken t set t.usedAt = :now, t.updatedAt = :now
            where t.user.id = :userId and t.usedAt is null
            """)
	int invalidateAllForUser(UUID userId, Instant now);
}
