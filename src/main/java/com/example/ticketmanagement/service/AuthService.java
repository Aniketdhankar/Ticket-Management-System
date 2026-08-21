package com.example.ticketmanagement.service;

import java.util.Optional;
import org.springframework.stereotype.Service;

import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.repository.UserRepository;
import com.example.ticketmanagement.util.PasswordUtil;

@Service
public class AuthService {

    private final UserRepository repo;

    public AuthService(UserRepository repo) {
        this.repo = repo;
    }

    public Optional<User> login(String email, String password) {
        return repo.findByEmail(email)
                .filter(u -> PasswordUtil.match(password, u.getPassword()));
    }
}
