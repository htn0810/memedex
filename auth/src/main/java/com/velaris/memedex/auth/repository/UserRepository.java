package com.velaris.memedex.auth.repository;

import com.velaris.memedex.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

	/** Pass an already-normalized email (User.normalizeEmail). */
	Optional<User> findByEmail(String email);

	boolean existsByEmail(String email);
}
