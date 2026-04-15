package com.example.ticketmanagement.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.ticketmanagement.entity.Role;
import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.repository.RoleRepository;
import com.example.ticketmanagement.repository.UserRepository;
import com.example.ticketmanagement.util.PasswordUtil;

@Service
public class UserService {

    private final UserRepository userRepo;
    private final RoleRepository roleRepo;

    public UserService(UserRepository userRepo, RoleRepository roleRepo) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
    }

    // ROLE PRIORITY (Higher = more power)
    private int roleLevel(String role) {
        return switch (role) {
            case "SUPERADMIN" -> 5;
            case "ADMIN" -> 4;
            case "MANAGER" -> 3;
            case "TICKET_RESOLVER" -> 2;
            case "USER" -> 1;
            case "GUEST" -> 0;
            default -> 0;
        };
    }

    // CREATE USER (SUPERADMIN can create all, MANAGER can create TICKET_RESOLVER)
    public User createUser(User newUser, User loggedInUser) {

        if (userRepo.findByEmail(newUser.getEmail()).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Email already exists"
            );
        }

        String actorRole = loggedInUser.getRole().getRoleName();
        String targetRole = newUser.getRole().getRoleName();
        int actorLevel = roleLevel(actorRole);
        int targetLevel = roleLevel(targetRole);

        // MANAGER can only create TICKET_RESOLVER
        if (actorRole.equals("MANAGER")) {
            if (!targetRole.equals("TICKET_RESOLVER")) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "MANAGER can only create TICKET_RESOLVER users"
                );
            }
        }
        // ADMIN can create TICKET_RESOLVER and USER
        else if (actorRole.equals("ADMIN")) {
            if (targetLevel >= actorLevel) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "ADMIN cannot create users with equal or higher roles"
                );
            }
        }
        // SUPERADMIN can create all except another SUPERADMIN
        else if (actorRole.equals("SUPERADMIN")) {
            if (targetLevel >= 5) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Cannot create SUPERADMIN role"
                );
            }
        }
        // Others cannot create users
        else {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You do not have permission to create users"
            );
        }

        Role role = roleRepo.findByRoleName(newUser.getRole().getRoleName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Role not found"
                ));

        newUser.setRole(role);
        newUser.setPassword(newUser.getPassword()); // Store as plain text for testing
        newUser.setCreatedAt(LocalDateTime.now());
        newUser.setUpdatedAt(LocalDateTime.now());
        newUser.setCreatedBy(loggedInUser.getEmail());
        newUser.setUpdatedBy(loggedInUser.getEmail());

        // Auto-verify internal roles (MANAGER, ADMIN, SUPERADMIN, TICKET_RESOLVER)
        if (targetRole.equals("MANAGER") || targetRole.equals("ADMIN") || 
            targetRole.equals("SUPERADMIN") || targetRole.equals("TICKET_RESOLVER")) {
            newUser.setEmailVerified(true);
        }

        return userRepo.save(newUser);
    }

    // READ ALL (ONLY LOWER ROLES created by the logged-in user)
    public List<User> getAllUsers(User loggedInUser) {

        String actorRole = loggedInUser.getRole().getRoleName();
        int actorLevel = roleLevel(actorRole);

        // SUPERADMIN can see all users of lower roles
        if (actorRole.equals("SUPERADMIN")) {
            return userRepo.findAll().stream()
                    .filter(u -> roleLevel(u.getRole().getRoleName()) < actorLevel)
                    .toList();
        }

        // ADMIN and MANAGER can only see users they created (and of lower roles)
        if (actorRole.equals("ADMIN") || actorRole.equals("MANAGER")) {
            return userRepo.findByCreatedBy(loggedInUser.getEmail()).stream()
                    .filter(u -> roleLevel(u.getRole().getRoleName()) < actorLevel)
                    .toList();
        }

        // Other roles cannot view users
        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Not allowed to view users"
        );
    }

    // READ ONE (ROLE CHECK + CREATED BY CHECK)
    public User getUser(Long id, User loggedInUser) {

        User target = userRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        String actorRole = loggedInUser.getRole().getRoleName();
        int actorLevel = roleLevel(actorRole);
        int targetLevel = roleLevel(target.getRole().getRoleName());

        if (actorLevel <= targetLevel) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Not allowed to view this user"
            );
        }

        // ADMIN and MANAGER can only view users they created
        if ((actorRole.equals("ADMIN") || actorRole.equals("MANAGER")) 
                && !target.getCreatedBy().equals(loggedInUser.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only view users you created"
            );
        }

        return target;
    }

    // UPDATE
    public User updateUser(Long id, User updated, User loggedInUser) {

        User existing = userRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        String actorRole = loggedInUser.getRole().getRoleName();
        int actorLevel = roleLevel(actorRole);
        int targetLevel = roleLevel(existing.getRole().getRoleName());

        if (actorLevel <= targetLevel) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Not allowed to update this user"
            );
        }

        // ADMIN and MANAGER can only update users they created
        if ((actorRole.equals("ADMIN") || actorRole.equals("MANAGER")) 
                && !existing.getCreatedBy().equals(loggedInUser.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only update users you created"
            );
        }

        if (updated.getName() != null) {
            existing.setName(updated.getName());
        }

        if (updated.getPhone() != null) {
            existing.setPhone(updated.getPhone());
        }

        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(loggedInUser.getEmail());

        return userRepo.save(existing);
    }

    // DELETE
    public void deleteUser(Long id, User loggedInUser) {

        User target = userRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        // Cannot delete self
        if (id.equals(loggedInUser.getUserid())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "User cannot delete himself"
            );
        }

        String actorRole = loggedInUser.getRole().getRoleName();
        int actorLevel = roleLevel(actorRole);
        int targetLevel = roleLevel(target.getRole().getRoleName());

        if (actorLevel <= targetLevel) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Not allowed to delete this user"
            );
        }

        // ADMIN and MANAGER can only delete users they created
        if ((actorRole.equals("ADMIN") || actorRole.equals("MANAGER")) 
                && !target.getCreatedBy().equals(loggedInUser.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only delete users you created"
            );
        }

        userRepo.deleteById(id);
    }

    // PUBLIC REGISTRATION (No authentication required)
    public User registerUser(User newUser) {
        
        if (userRepo.findByEmail(newUser.getEmail()).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Email already exists"
            );
        }

        // Automatically assign USER role
        Role userRole = roleRepo.findByRoleName("USER")
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "USER role not found in database"
                ));

        newUser.setRole(userRole);
        newUser.setPassword(newUser.getPassword()); // Store as plain text for testing
        newUser.setCreatedAt(LocalDateTime.now());
        newUser.setUpdatedAt(LocalDateTime.now());
        newUser.setCreatedBy("SELF_REGISTERED");
        newUser.setUpdatedBy("SELF_REGISTERED");

        return userRepo.save(newUser);
    }

    // Save user (for updating verification token)
    public User saveUser(User user) {
        return userRepo.save(user);
    }

    // GET ALL TICKET RESOLVERS (for assignment)
    public List<User> getResolvers() {
        Role resolverRole = roleRepo.findByRoleName("TICKET_RESOLVER")
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "TICKET_RESOLVER role not found"
                ));
        
        return userRepo.findByRole(resolverRole);
    }
}
