package com.example.ticketmanagement.controller;

import jakarta.servlet.http.HttpSession;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.example.ticketmanagement.entity.Ticket;
import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.service.TicketService;

@RestController
@RequestMapping("/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    // Helper method to get logged-in user from session
    private User getLoggedInUser(HttpSession session) {
        User user = (User) session.getAttribute("LOGGED_IN_USER");
        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User not logged in"
            );
        }
        return user;
    }

    // CREATE TICKET
    @PostMapping
    public ResponseEntity<?> createTicket(
            @RequestBody Ticket ticket,
            HttpSession session) {
        
        try {
            User loggedInUser = getLoggedInUser(session);
            Ticket createdTicket = ticketService.createTicket(ticket, loggedInUser);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdTicket);
        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // GET ALL TICKETS (with pagination)
    @GetMapping
    public ResponseEntity<?> getAllTickets(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            HttpSession session) {
        
        try {
            User loggedInUser = getLoggedInUser(session);
            Page<Ticket> tickets = ticketService.getAllTickets(loggedInUser, page, size);
            return ResponseEntity.ok(tickets);
        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // GET TICKET BY ID
    @GetMapping("/{ticketId}")
    public ResponseEntity<?> getTicketById(
            @PathVariable Long ticketId,
            HttpSession session) {
        
        try {
            User loggedInUser = getLoggedInUser(session);
            Ticket ticket = ticketService.getTicketById(ticketId, loggedInUser);
            return ResponseEntity.ok(ticket);
        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // UPDATE TICKET
    @PutMapping("/{ticketId}")
    public ResponseEntity<?> updateTicket(
            @PathVariable Long ticketId,
            @RequestBody Ticket ticket,
            HttpSession session) {
        
        try {
            User loggedInUser = getLoggedInUser(session);
            Ticket updatedTicket = ticketService.updateTicket(ticketId, ticket, loggedInUser);
            return ResponseEntity.ok(updatedTicket);
        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // DELETE TICKET (SUPERADMIN only)
    @DeleteMapping("/{ticketId}")
    public ResponseEntity<?> deleteTicket(
            @PathVariable Long ticketId,
            HttpSession session) {
        
        try {
            User loggedInUser = getLoggedInUser(session);
            ticketService.deleteTicket(ticketId, loggedInUser);
            return ResponseEntity.ok("Ticket deleted successfully");
        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // ASSIGN TICKET TO RESOLVER (MANAGER only)
    @PutMapping("/{ticketId}/assign/{resolverId}")
    public ResponseEntity<?> assignTicket(
            @PathVariable Long ticketId,
            @PathVariable Long resolverId,
            HttpSession session) {
        
        try {
            User loggedInUser = getLoggedInUser(session);
            Ticket assignedTicket = ticketService.assignTicket(ticketId, resolverId, loggedInUser);
            return ResponseEntity.ok(assignedTicket);
        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // UPDATE TICKET STATUS
    @PutMapping("/{ticketId}/status")
    public ResponseEntity<?> updateTicketStatus(
            @PathVariable Long ticketId,
            @RequestBody StatusUpdateRequest request,
            HttpSession session) {
        
        try {
            User loggedInUser = getLoggedInUser(session);
            Ticket updatedTicket = ticketService.updateTicketStatus(
                ticketId, 
                request.getStatus(), 
                loggedInUser
            );
            return ResponseEntity.ok(updatedTicket);
        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // GET TICKET STATUS
    @GetMapping("/{ticketId}/status")
    public ResponseEntity<?> getTicketStatus(
            @PathVariable Long ticketId,
            HttpSession session) {
        
        try {
            User loggedInUser = getLoggedInUser(session);
            Ticket ticket = ticketService.getTicketById(ticketId, loggedInUser);
            return ResponseEntity.ok(new StatusResponse(ticket.getStatus()));
        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // GET DASHBOARD STATISTICS
    @GetMapping("/dashboard/stats")
    public ResponseEntity<?> getDashboardStats(HttpSession session) {
        
        try {
            User loggedInUser = getLoggedInUser(session);
            Object stats = ticketService.getStatistics(loggedInUser);
            return ResponseEntity.ok(stats);
        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // Inner classes for request/response
    public static class StatusUpdateRequest {
        private Ticket.Status status;

        public Ticket.Status getStatus() {
            return status;
        }

        public void setStatus(Ticket.Status status) {
            this.status = status;
        }
    }

    public static class StatusResponse {
        private Ticket.Status status;

        public StatusResponse(Ticket.Status status) {
            this.status = status;
        }

        public Ticket.Status getStatus() {
            return status;
        }
    }
}

