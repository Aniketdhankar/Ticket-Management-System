package com.example.ticketmanagement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.ticketmanagement.entity.Comment;
import com.example.ticketmanagement.entity.Ticket;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByTicketOrderByCreatedAtDesc(Ticket ticket);
    List<Comment> findByTicket_TicketIdOrderByCreatedAtDesc(Long ticketId);
}
