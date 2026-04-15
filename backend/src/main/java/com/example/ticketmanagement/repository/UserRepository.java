package com.example.ticketmanagement.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import com.example.ticketmanagement.entity.Role;
import com.example.ticketmanagement.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    List<User> findByCreatedBy(String createdBy);
    List<User> findByRole(Role role);
    List<User> findAllByRole_RoleName(String roleName);
}
