package com.velaris.memedex.auth.repository;

import com.velaris.memedex.auth.entity.RefreshToken;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, UUID> {

	/** SELECT ... FOR UPDATE: two concurrent refreshes with the same token cannot both see it as unused. */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select t from RefreshToken t where t.tokenHash = :tokenHash")
	Optional<RefreshToken> findByTokenHashForUpdate(String tokenHash);

	/** Bulk update bypasses @UpdateTimestamp, so updatedAt is set explicitly. */
	@Modifying(flushAutomatically = true, clearAutomatically = true)
	@Query("""
            update RefreshToken t set t.revokedAt = :now, t.updatedAt = :now
            where t.familyId = :familyId and t.revokedAt is null
            """)
	int revokeFamily(UUID familyId, Instant now);

	@Modifying(flushAutomatically = true, clearAutomatically = true)
	@Query("""
            update RefreshToken t set t.revokedAt = :now, t.updatedAt = :now
            where t.user.id = :userId and t.revokedAt is null
            """)
	int revokeAllForUser(UUID userId, Instant now);

	@Modifying
	@Query("delete from RefreshToken t where t.expiresAt < :before")
	int deleteExpiredBefore(Instant before);
}
