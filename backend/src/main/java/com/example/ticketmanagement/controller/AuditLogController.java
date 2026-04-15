package com.example.ticketmanagement.controller;

import com.example.ticketmanagement.entity.AuditLog;
import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.service.AuditLogService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/audit-logs")
public class AuditLogController {

    private final AuditLogService auditLogService;

    public AuditLogController(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    private User getLoggedInUser(HttpSession session) {
        User user = (User) session.getAttribute("LOGGED_IN_USER");
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not logged in");
        }
        return user;
    }

    @GetMapping("/ticket/{ticketId}")
    public ResponseEntity<?> getTicketAuditLogs(@PathVariable Long ticketId, HttpSession session) {
        try {
            getLoggedInUser(session); // Ensure user is authenticated
            List<AuditLog> logs = auditLogService.getTicketAuditLogs(ticketId);
            return ResponseEntity.ok(logs);
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(ex.getReason());
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserAuditLogs(@PathVariable Long userId, HttpSession session) {
        try {
            getLoggedInUser(session);
            List<AuditLog> logs = auditLogService.getUserAuditLogs(userId);
            return ResponseEntity.ok(logs);
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(ex.getReason());
        }
    }

    @GetMapping("/recent")
    public ResponseEntity<?> getRecentAuditLogs(HttpSession session) {
        try {
            User user = getLoggedInUser(session);
            // Only allow MANAGER, ADMIN, SUPERADMIN to view all recent logs
            String role = user.getRole().getRoleName();
            if (!role.equals("MANAGER") && !role.equals("ADMIN") && !role.equals("SUPERADMIN")) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
            }
            List<AuditLog> logs = auditLogService.getRecentAuditLogs();
            return ResponseEntity.ok(logs);
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(ex.getReason());
        }
    }
}
