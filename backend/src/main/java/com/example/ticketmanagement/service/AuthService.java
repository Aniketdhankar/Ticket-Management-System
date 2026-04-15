package com.example.ticketmanagement.service;

import java.util.Optional;
import org.springframework.stereotype.Service;

import com.example.ticketmanagement.entity.Role;
import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.repository.RoleRepository;
import com.example.ticketmanagement.repository.UserRepository;
import com.example.ticketmanagement.util.PasswordUtil;

@Service
public class AuthService {

    private final UserRepository repo;
    private final RoleRepository roleRepo;

    public AuthService(UserRepository repo, RoleRepository roleRepo) {
        this.repo = repo;
        this.roleRepo = roleRepo;
    }

    public Optional<User> login(String email, String password) {
        return repo.findByEmail(email)
                .filter(u -> password.equals(u.getPassword()));
    }

    public Optional<User> loginAsGuest(String name, String email) {
        // Check if this guest email already exists
        Optional<User> existingGuest = repo.findByEmail(email);
        
        if (existingGuest.isPresent()) {
            // If guest exists, return them
            return existingGuest;
        }

        // Create a new guest user
        User newGuest = new User();
        newGuest.setEmail(email);
        newGuest.setName(name);
        newGuest.setPassword("1234"); // Default password for guests
        newGuest.setPhone("0000000000");
        
        Role guestRole = roleRepo.findByRoleName("GUEST")
                .orElseThrow(() -> new RuntimeException("GUEST role not found"));
        newGuest.setRole(guestRole);
        
        newGuest.setCreatedBy("SYSTEM");
        newGuest.setUpdatedBy("SYSTEM");
        newGuest.setCreatedAt(java.time.LocalDateTime.now());
        newGuest.setUpdatedAt(java.time.LocalDateTime.now());

        return Optional.of(repo.save(newGuest));
    }
}
