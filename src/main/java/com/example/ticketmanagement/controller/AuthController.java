package com.example.ticketmanagement.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;

import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.service.AuthService;

@RestController
public class AuthController {

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

    @PostMapping("/login")
    public String login(
            @RequestBody User user,
            HttpServletRequest request) {

        // Invalidate old session if exists
        HttpSession oldSession = request.getSession(false);
        if (oldSession != null) {
            oldSession.invalidate();
        }

        // Create new session
        HttpSession session = request.getSession(true);

        User loggedInUser = service.login(user.getEmail(), user.getPassword())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        session.setAttribute("LOGGED_IN_USER", loggedInUser);

        return "Login successful as " + loggedInUser.getRole().getRoleName();
    }

    @PostMapping("/logout")
    public String logout(HttpSession session) {
        session.invalidate();
        return "Logged out successfully";
    }
}
