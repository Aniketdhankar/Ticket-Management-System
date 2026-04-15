package com.example.ticketmanagement.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.example.ticketmanagement.entity.Comment;
import com.example.ticketmanagement.entity.Ticket;
import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.repository.CommentRepository;
import com.example.ticketmanagement.repository.TicketRepository;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/tickets/{ticketId}/comments")
public class CommentController {

    private final CommentRepository commentRepo;
    private final TicketRepository ticketRepo;
    private final com.example.ticketmanagement.service.AuditLogService auditLogService;
    private final com.example.ticketmanagement.service.EmailService emailService;

    public CommentController(CommentRepository commentRepo, TicketRepository ticketRepo, 
                           com.example.ticketmanagement.service.AuditLogService auditLogService,
                           com.example.ticketmanagement.service.EmailService emailService) {
        this.commentRepo = commentRepo;
        this.ticketRepo = ticketRepo;
        this.auditLogService = auditLogService;
        this.emailService = emailService;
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

    // Add comment to ticket
    @PostMapping
    public ResponseEntity<?> addComment(
            @PathVariable Long ticketId,
            @RequestBody CommentRequest request,
            HttpSession session) {

        try {
            User loggedInUser = getLoggedInUser(session);

            Ticket ticket = ticketRepo.findById(ticketId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Ticket not found"
                    ));

            // Validate that user can comment on this ticket
            String role = loggedInUser.getRole().getRoleName();
            
            // TICKET_RESOLVER can only comment on assigned tickets
            if (role.equals("TICKET_RESOLVER")) {
                if (ticket.getAssignedTo() == null || 
                    !ticket.getAssignedTo().getUserid().equals(loggedInUser.getUserid())) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "You can only comment on tickets assigned to you"
                    );
                }
            }
            // USER/GUEST can only comment on their own tickets
            else if (role.equals("USER") || role.equals("GUEST")) {
                if (!ticket.getCreatedBy().getUserid().equals(loggedInUser.getUserid())) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "You can only comment on your own tickets"
                    );
                }
            }
            // MANAGER/ADMIN/SUPERADMIN can comment on any ticket

            Comment comment = new Comment();
            comment.setTicket(ticket);
            comment.setCreatedBy(loggedInUser);
            comment.setContent(request.getContent());
            comment.setCreatedAt(LocalDateTime.now());
            
            // Set comment type based on role and request
            if (request.getCommentType() != null) {
                comment.setCommentType(Comment.CommentType.valueOf(request.getCommentType()));
            } else {
                // Default: INTERNAL for managers/resolvers, USER for ticket creators
                if (role.equals("USER") || role.equals("GUEST")) {
                    comment.setCommentType(Comment.CommentType.USER);
                } else {
                    comment.setCommentType(Comment.CommentType.INTERNAL);
                }
            }

            Comment savedComment = commentRepo.save(comment);
            
            // Log comment addition
            auditLogService.logCommentAdded(ticket, loggedInUser);
            
            // Comments do NOT trigger email notifications
            // Only status changes should send email notifications
            
            return ResponseEntity.status(HttpStatus.CREATED).body(savedComment);

        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // Get all comments for a ticket
    @GetMapping
    public ResponseEntity<?> getComments(
            @PathVariable Long ticketId,
            @RequestParam(required = false) String type,
            HttpSession session) {

        try {
            User loggedInUser = getLoggedInUser(session);

            Ticket ticket = ticketRepo.findById(ticketId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Ticket not found"
                    ));

            // Validate that user can view comments on this ticket
            String role = loggedInUser.getRole().getRoleName();
            
            if (role.equals("TICKET_RESOLVER")) {
                if (ticket.getAssignedTo() == null || 
                    !ticket.getAssignedTo().getUserid().equals(loggedInUser.getUserid())) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "You can only view comments on tickets assigned to you"
                    );
                }
            }
            else if (role.equals("USER") || role.equals("GUEST")) {
                if (!ticket.getCreatedBy().getUserid().equals(loggedInUser.getUserid())) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "You can only view comments on your own tickets"
                    );
                }
            }

            List<Comment> comments = commentRepo.findByTicket_TicketIdOrderByCreatedAtDesc(ticketId);
            
            // Filter by comment type if specified
            if (type != null) {
                Comment.CommentType commentType = Comment.CommentType.valueOf(type.toUpperCase());
                comments = comments.stream()
                    .filter(c -> c.getCommentType() == commentType)
                    .toList();
            }
            
            return ResponseEntity.ok(comments);

        } catch (ResponseStatusException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ex.getReason());
        }
    }

    // Request DTO
    public static class CommentRequest {
        private String content;
        private String commentType; // "INTERNAL" or "USER"

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }

        public String getCommentType() {
            return commentType;
        }

        public void setCommentType(String commentType) {
            this.commentType = commentType;
        }
    }
}
