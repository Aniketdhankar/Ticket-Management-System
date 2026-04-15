package com.example.ticketmanagement.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;

import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.service.AuthService;
import com.example.ticketmanagement.service.EmailService;
import com.example.ticketmanagement.service.UserService;

@RestController
public class AuthController {

    private final AuthService service;
    private final UserService userService;
    private final EmailService emailService;

    public AuthController(AuthService service, UserService userService, EmailService emailService) {
        this.service = service;
        this.userService = userService;
        this.emailService = emailService;
    }

    @PostMapping("/login")
    public User login(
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

        // Check email verification for USER and GUEST roles
        String role = loggedInUser.getRole().getRoleName();
        if ((role.equals("USER") || role.equals("GUEST")) && !Boolean.TRUE.equals(loggedInUser.getEmailVerified())) {
            throw new RuntimeException("Please verify your email before logging in. Check your inbox for the OTP.");
        }

        session.setAttribute("LOGGED_IN_USER", loggedInUser);

        // Return user object instead of string message
        return loggedInUser;
    }

    @PostMapping("/logout")
    public String logout(HttpSession session) {
        session.invalidate();
        return "Logged out successfully";
    }

    @PostMapping("/register")
    public User register(
            @RequestBody User user,
            HttpServletRequest request) {

        // Register the user (automatically assigned USER role)
        User registeredUser = userService.registerUser(user);

        // Generate OTP and send verification email
        String otp = emailService.generateOTP();
        registeredUser.setVerificationToken(otp);
        registeredUser.setTokenExpiryTime(java.time.LocalDateTime.now().plusHours(24));
        userService.saveUser(registeredUser);
        
        try {
            emailService.sendVerificationEmail(registeredUser.getEmail(), registeredUser.getName(), otp);
        } catch (Exception e) {
            // Log error but don't fail registration
            System.err.println("Failed to send verification email: " + e.getMessage());
            // OTP is still saved in DB, user can request resend later
        }

        // DO NOT auto-login - user must verify email first
        return registeredUser;
    }

    @PostMapping("/guest-login")
    public User guestLogin(
            @RequestBody User guestData,
            HttpServletRequest request) {

        // Invalidate old session if exists
        HttpSession oldSession = request.getSession(false);
        if (oldSession != null) {
            oldSession.invalidate();
        }

        // Create new session
        HttpSession session = request.getSession(true);

        // Validate required fields
        if (guestData.getName() == null || guestData.getName().trim().isEmpty()) {
            throw new RuntimeException("Name is required for guest login");
        }
        if (guestData.getEmail() == null || guestData.getEmail().trim().isEmpty()) {
            throw new RuntimeException("Email is required for guest login");
        }

        // Login as guest with provided name and email
        User guestUser = service.loginAsGuest(guestData.getName(), guestData.getEmail())
                .orElseThrow(() -> new RuntimeException("Guest login failed"));

        session.setAttribute("LOGGED_IN_USER", guestUser);

        return guestUser;
    }
}
