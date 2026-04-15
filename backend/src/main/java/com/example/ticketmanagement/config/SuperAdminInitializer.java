package com.example.ticketmanagement.config;

import java.time.LocalDateTime;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.example.ticketmanagement.entity.Role;
import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.repository.RoleRepository;
import com.example.ticketmanagement.repository.UserRepository;
import com.example.ticketmanagement.util.PasswordUtil;

@Configuration
public class SuperAdminInitializer {

    @Bean
    CommandLineRunner initSuperAdmin(RoleRepository roleRepo, UserRepository userRepo) {
        return args -> {

            // Ensure SUPERADMIN role exists
            Role superAdminRole = roleRepo.findByRoleName("SUPERADMIN")
                    .orElseGet(() -> {
                        Role role = new Role();
                        role.setRoleName("SUPERADMIN");
                        return roleRepo.save(role);
                    });

            // If SUPERADMIN user already exists, do nothing
            if (userRepo.findByEmail("superadmin").isPresent()) {
                return;
            }

            // Create SUPERADMIN user
            User superAdmin = new User();
            superAdmin.setName("System Super Admin");
            superAdmin.setEmail("superadmin");
            superAdmin.setPhone("0000000000");
            superAdmin.setPassword(PasswordUtil.hash("superadmin@123"));
            superAdmin.setRole(superAdminRole);
            superAdmin.setCreatedAt(LocalDateTime.now());
            superAdmin.setUpdatedAt(LocalDateTime.now());
            superAdmin.setCreatedBy("SYSTEM");
            superAdmin.setUpdatedBy("SYSTEM");

            userRepo.save(superAdmin);

            System.out.println("✅ SUPERADMIN user created successfully");
        };
    }
}
