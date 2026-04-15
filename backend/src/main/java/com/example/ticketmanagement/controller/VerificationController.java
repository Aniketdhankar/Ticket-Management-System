package com.example.ticketmanagement.controller;

import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.repository.UserRepository;
import com.example.ticketmanagement.service.EmailService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class VerificationController {

    private final UserRepository userRepository;
    private final EmailService emailService;

    public VerificationController(UserRepository userRepository, EmailService emailService) {
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    /**
     * Verify email with OTP
     */
    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String otp = request.get("otp");

            if (email == null || otp == null) {
                return ResponseEntity.badRequest().body("Email and OTP are required");
            }

            User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

            // Check if already verified
            if (Boolean.TRUE.equals(user.getEmailVerified())) {
                return ResponseEntity.badRequest().body("Email already verified");
            }

            // Check if token matches
            if (!otp.equals(user.getVerificationToken())) {
                return ResponseEntity.badRequest().body("Invalid OTP");
            }

            // Check if token expired
            if (user.getTokenExpiryTime() == null || LocalDateTime.now().isAfter(user.getTokenExpiryTime())) {
                return ResponseEntity.badRequest().body("OTP has expired. Please request a new one.");
            }

            // Verify email
            user.setEmailVerified(true);
            user.setVerificationToken(null);
            user.setTokenExpiryTime(null);
            userRepository.save(user);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Email verified successfully! You can now login.");
            response.put("verified", true);
            
            return ResponseEntity.ok(response);

        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(ex.getReason());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error verifying email: " + e.getMessage());
        }
    }

    /**
     * Resend verification OTP
     */
    @PostMapping("/resend-verification")
    public ResponseEntity<?> resendVerification(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");

            if (email == null) {
                return ResponseEntity.badRequest().body("Email is required");
            }

            User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

            // Check if already verified
            if (Boolean.TRUE.equals(user.getEmailVerified())) {
                return ResponseEntity.badRequest().body("Email already verified");
            }

            // Generate new OTP
            String otp = emailService.generateOTP();
            user.setVerificationToken(otp);
            user.setTokenExpiryTime(LocalDateTime.now().plusHours(24));
            userRepository.save(user);

            // Send email
            emailService.sendVerificationEmail(user.getEmail(), user.getName(), otp);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Verification OTP sent successfully. Please check your email.");
            
            return ResponseEntity.ok(response);

        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(ex.getReason());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error sending verification email: " + e.getMessage());
        }
    }

    /**
     * Check verification status
     */
    @GetMapping("/verification-status")
    public ResponseEntity<?> checkVerificationStatus(HttpSession session) {
        try {
            User user = (User) session.getAttribute("LOGGED_IN_USER");
            if (user == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Not logged in");
            }

            Map<String, Object> response = new HashMap<>();
            response.put("emailVerified", user.getEmailVerified());
            response.put("email", user.getEmail());
            
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error checking verification status: " + e.getMessage());
        }
    }
}
