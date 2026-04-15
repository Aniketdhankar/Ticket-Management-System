package com.example.ticketmanagement.controller;

import java.util.List;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.service.UserService;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    // Helper method to get logged-in user from session
    private User getLoggedInUser(HttpSession session) {
        User user = (User) session.getAttribute("LOGGED_IN_USER");
        if (user == null) {
            throw new RuntimeException("User not logged in");
        }
        return user;
    }

    // CREATE
    @PostMapping
    public ResponseEntity<?> create(
            @RequestBody User user,
            HttpSession session) {

        try {
            return ResponseEntity.ok(
                    service.createUser(user, getLoggedInUser(session))
            );
        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // READ ALL
    @GetMapping
    public List<User> getAll(HttpSession session) {
        return service.getAllUsers(getLoggedInUser(session));
    }

    // READ ONE
    @GetMapping("/{id}")
    public User get(
            @PathVariable Long id,
            HttpSession session) {

        return service.getUser(id, getLoggedInUser(session));
    }

    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<?> update(
            @PathVariable Long id,
            @RequestBody User user,
            HttpSession session) {

        try {
            return ResponseEntity.ok(
                    service.updateUser(id, user, getLoggedInUser(session))
            );
        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(
            @PathVariable Long id,
            HttpSession session) {

        try {
            service.deleteUser(id, getLoggedInUser(session));
            return ResponseEntity.ok("User deleted");
        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // GET ALL TICKET RESOLVERS (for assignment dropdown)
    @GetMapping("/resolvers")
    public ResponseEntity<?> getResolvers(HttpSession session) {
        try {
            User loggedInUser = getLoggedInUser(session);
            
            // Only MANAGER/ADMIN/SUPERADMIN can view resolvers
            String role = loggedInUser.getRole().getRoleName();
            if (!role.equals("MANAGER") && !role.equals("ADMIN") && !role.equals("SUPERADMIN")) {
                return ResponseEntity
                        .status(403)
                        .body("Not authorized");
            }

            List<User> resolvers = service.getResolvers();
            return ResponseEntity.ok(resolvers);
        } catch (Exception ex) {
            return ResponseEntity
                    .status(500)
                    .body(ex.getMessage());
        }
    }
}

