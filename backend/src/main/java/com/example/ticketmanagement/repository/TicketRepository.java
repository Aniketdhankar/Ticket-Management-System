package com.example.ticketmanagement.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.ticketmanagement.entity.Ticket;
import com.example.ticketmanagement.entity.User;

import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    
    // Find tickets created by a specific user (for USER role)
    Page<Ticket> findByCreatedBy(User createdBy, Pageable pageable);
    List<Ticket> findAllByCreatedBy(User createdBy);
    
    // Find tickets assigned to a specific user (for TICKET_RESOLVER role)
    Page<Ticket> findByAssignedTo(User assignedTo, Pageable pageable);
    List<Ticket> findAllByAssignedTo(User assignedTo);
    
    // Find tickets assigned to a specific user OR unassigned (for TICKET_RESOLVER role)
    Page<Ticket> findByAssignedToOrAssignedToIsNull(User assignedTo, Pageable pageable);
    List<Ticket> findAllByAssignedToOrAssignedToIsNull(User assignedTo);
    
    // For getting all tickets with pagination (for ADMIN and SUPERADMIN)
    Page<Ticket> findAll(Pageable pageable);

    // Count methods for dashboard statistics
    long countByCreatedBy(User createdBy);
    long countByCreatedByAndStatus(User createdBy, Ticket.Status status);
    long countByAssignedTo(User assignedTo);
    long countByAssignedToAndStatus(User assignedTo, Ticket.Status status);
    long countByAssignedToIsNull();
    long countByStatus(Ticket.Status status);
}
