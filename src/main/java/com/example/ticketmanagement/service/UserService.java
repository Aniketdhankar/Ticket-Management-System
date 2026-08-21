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
            default -> 0;
        };
    }

    // CREATE USER
    public User createUser(User newUser, User loggedInUser) {

        if (userRepo.findByEmail(newUser.getEmail()).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Email already exists"
            );
        }

        int actorLevel = roleLevel(loggedInUser.getRole().getRoleName());
        int targetLevel = roleLevel(newUser.getRole().getRoleName());

        if (actorLevel <= targetLevel) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Not allowed to create this role"
            );
        }

        Role role = roleRepo.findByRoleName(newUser.getRole().getRoleName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Role not found"
                ));

        newUser.setRole(role);
        newUser.setPassword(PasswordUtil.hash(newUser.getPassword()));
        newUser.setCreatedAt(LocalDateTime.now());
        newUser.setUpdatedAt(LocalDateTime.now());
        newUser.setCreatedBy(loggedInUser.getEmail());
        newUser.setUpdatedBy(loggedInUser.getEmail());

        return userRepo.save(newUser);
    }

    // READ ALL (ONLY LOWER ROLES)
    public List<User> getAllUsers(User loggedInUser) {

        int actorLevel = roleLevel(loggedInUser.getRole().getRoleName());

        return userRepo.findAll().stream()
                .filter(u -> roleLevel(u.getRole().getRoleName()) < actorLevel)
                .toList();
    }

    // READ ONE (ROLE CHECK)
    public User getUser(Long id, User loggedInUser) {

        User target = userRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        int actorLevel = roleLevel(loggedInUser.getRole().getRoleName());
        int targetLevel = roleLevel(target.getRole().getRoleName());

        if (actorLevel <= targetLevel) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Not allowed to view this user"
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

        int actorLevel = roleLevel(loggedInUser.getRole().getRoleName());
        int targetLevel = roleLevel(existing.getRole().getRoleName());

        if (actorLevel <= targetLevel) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Not allowed to update this user"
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

        int actorLevel = roleLevel(loggedInUser.getRole().getRoleName());
        int targetLevel = roleLevel(target.getRole().getRoleName());

        if (actorLevel <= targetLevel) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Not allowed to delete this user"
            );
        }

        userRepo.deleteById(id);
    }
}
