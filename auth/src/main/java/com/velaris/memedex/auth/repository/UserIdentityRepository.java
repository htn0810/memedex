package com.velaris.memedex.auth.repository;

import com.velaris.memedex.auth.entity.UserIdentity;
import com.velaris.memedex.auth.enums.AuthProvider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;
import java.util.UUID;

public interface UserIdentityRepository extends JpaRepository<UserIdentity, UUID> {

	@Query("select i from UserIdentity i join fetch i.user where i.provider = :provider and i.providerSubject = :subject")
	Optional<UserIdentity> findWithUser(AuthProvider provider, String subject);
}