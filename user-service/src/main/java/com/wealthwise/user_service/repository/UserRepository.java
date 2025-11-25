package com.wealthwise.user_service.repository;

import com.wealthwise.user_service.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    // Spring Data JPA generates query automatically!
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}