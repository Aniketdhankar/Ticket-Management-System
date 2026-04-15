package com.example.ticketmanagement.repository;

import com.example.ticketmanagement.entity.ChatSession;
import com.example.ticketmanagement.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChatSessionRepository extends JpaRepository<ChatSession, Integer> {
    List<ChatSession> findByUserOrderByCreatedAtDesc(User user);
    List<ChatSession> findByUserAndResolvedOrderByCreatedAtDesc(User user, Boolean resolved);
}
