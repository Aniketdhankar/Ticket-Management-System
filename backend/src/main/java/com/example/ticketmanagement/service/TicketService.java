package com.example.ticketmanagement.service;

import java.time.LocalDateTime;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.ticketmanagement.entity.Ticket;
import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.repository.TicketRepository;
import com.example.ticketmanagement.repository.UserRepository;

@Service
public class TicketService {

    private final TicketRepository ticketRepo;
    private final UserRepository userRepo;
    private final AuditLogService auditLogService;
    private final EmailService emailService;

    public TicketService(TicketRepository ticketRepo, UserRepository userRepo, AuditLogService auditLogService, EmailService emailService) {
        this.ticketRepo = ticketRepo;
        this.userRepo = userRepo;
        this.auditLogService = auditLogService;
        this.emailService = emailService;
    }

    // Helper: Get role level for authorization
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

    // CREATE TICKET
    public Ticket createTicket(Ticket ticket, User loggedInUser) {
        
        String role = loggedInUser.getRole().getRoleName();
        
        // Role-based restriction: Only SUPERADMIN, USER, and GUEST can create tickets
        if (!role.equals("SUPERADMIN") && !role.equals("USER") && !role.equals("GUEST")) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only SUPERADMIN, USER, and GUEST can create tickets"
            );
        }
        
        // Validate required fields
        if (ticket.getTitle() == null || ticket.getTitle().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Title is required"
            );
        }

        // Priority handling based on role
        if (role.equals("USER") || role.equals("TICKET_RESOLVER") || role.equals("GUEST")) {
            // USER, TICKET_RESOLVER, and GUEST cannot set priority - auto-assign MEDIUM
            ticket.setPriority(Ticket.Priority.MEDIUM);
        } else {
            // MANAGER/ADMIN/SUPERADMIN can set priority
            if (ticket.getPriority() == null) {
                ticket.setPriority(Ticket.Priority.MEDIUM); // Default
            }
        }

        // Set defaults
        ticket.setCreatedBy(loggedInUser);
        ticket.setStatus(Ticket.Status.OPEN); // All new tickets are OPEN
        ticket.setCreatedAt(LocalDateTime.now());
        ticket.setUpdatedAt(LocalDateTime.now());
        
        // USER, TICKET_RESOLVER, and GUEST create unassigned tickets
        // Only MANAGER/ADMIN/SUPERADMIN can assign during creation
        if (role.equals("USER") || role.equals("TICKET_RESOLVER") || role.equals("GUEST")) {
            ticket.setAssignedTo(null); // Force unassigned
        }

        Ticket savedTicket = ticketRepo.save(ticket);
        
        // Log ticket creation
        auditLogService.logTicketCreated(savedTicket, loggedInUser);
        
        // Send confirmation email to ticket creator
        try {
            emailService.sendTicketCreatedEmail(
                loggedInUser.getEmail(), 
                loggedInUser.getName(), 
                savedTicket.getTicketId(), 
                savedTicket.getTitle()
            );
        } catch (Exception e) {
            // Log error but don't fail ticket creation
            System.err.println("Failed to send ticket creation email: " + e.getMessage());
        }
        
        return savedTicket;
    }

    // GET ALL TICKETS (with pagination and role-based filtering)
    public Page<Ticket> getAllTickets(User loggedInUser, int page, int size) {
        
        String role = loggedInUser.getRole().getRoleName();
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());

        return switch (role) {
            case "USER" ->
                // USER: Can view only their own created tickets
                    ticketRepo.findByCreatedBy(loggedInUser, pageable);

            case "GUEST" ->
                // GUEST: Can view only their own created tickets
                    ticketRepo.findByCreatedBy(loggedInUser, pageable);

            case "TICKET_RESOLVER" ->
                // TICKET_RESOLVER: Can view assigned tickets AND unassigned tickets
                    ticketRepo.findByAssignedToOrAssignedToIsNull(loggedInUser, pageable);

            case "ADMIN", "MANAGER", "SUPERADMIN" ->
                // ADMIN/MANAGER/SUPERADMIN: Can view all tickets
                    ticketRepo.findAll(pageable);

            default -> throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Invalid role"
            );
        };
    }

    // GET TICKET BY ID (with role-based access control)
    public Ticket getTicketById(Long ticketId, User loggedInUser) {
        
        Ticket ticket = ticketRepo.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        String role = loggedInUser.getRole().getRoleName();

        // Access control based on role
        switch (role) {
            case "USER":
            case "GUEST":
                // USER and GUEST can only view their own tickets
                if (!ticket.getCreatedBy().getUserid().equals(loggedInUser.getUserid())) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "You can only view your own tickets"
                    );
                }
                break;

            case "TICKET_RESOLVER":
                // TICKET_RESOLVER can only view assigned tickets
                if (ticket.getAssignedTo() == null ||
                        !ticket.getAssignedTo().getUserid().equals(loggedInUser.getUserid())) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "You can only view tickets assigned to you"
                    );
                }
                break;

            case "ADMIN":
            case "MANAGER":
            case "SUPERADMIN":
                // ADMIN/MANAGER/SUPERADMIN can view all tickets
                break;

            default:
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Invalid role"
                );
        }

        return ticket;
    }

    // UPDATE TICKET (with role-based permissions)
    public Ticket updateTicket(Long ticketId, Ticket updates, User loggedInUser) {
        
        Ticket existing = ticketRepo.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        // RULE: CLOSED tickets cannot be modified by anyone
        if (existing.getStatus() == Ticket.Status.CLOSED) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Cannot modify CLOSED tickets"
            );
        }

        String role = loggedInUser.getRole().getRoleName();
        
        // Track old values for audit logging
        String oldStatus = existing.getStatus() != null ? existing.getStatus().name() : null;
        String oldPriority = existing.getPriority() != null ? existing.getPriority().name() : null;
        String oldAssignee = existing.getAssignedTo() != null ? existing.getAssignedTo().getName() : null;
        String oldTitle = existing.getTitle();
        String oldDescription = existing.getDescription();

        switch (role) {
            case "USER":
            case "GUEST":
                // USER and GUEST can only update their own tickets (title, description only)
                if (!existing.getCreatedBy().getUserid().equals(loggedInUser.getUserid())) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "You can only update your own tickets"
                    );
                }
                
                // USER and GUEST cannot change status, priority, or assignment
                if (updates.getTitle() != null) {
                    existing.setTitle(updates.getTitle());
                }
                if (updates.getDescription() != null) {
                    existing.setDescription(updates.getDescription());
                }
                break;

            case "TICKET_RESOLVER":
                // TICKET_RESOLVER can only update status of assigned tickets
                if (existing.getAssignedTo() == null ||
                        !existing.getAssignedTo().getUserid().equals(loggedInUser.getUserid())) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "You can only update tickets assigned to you"
                    );
                }
                
                // TICKET_RESOLVER can update status: OPEN → IN_PROGRESS → PENDING_APPROVAL
                if (updates.getStatus() != null) {
                    // Validate status transition
                    if (updates.getStatus() == Ticket.Status.CLOSED) {
                        throw new ResponseStatusException(
                                HttpStatus.FORBIDDEN,
                                "TICKET_RESOLVER cannot close tickets. Only MANAGER can approve/close."
                        );
                    }
                    existing.setStatus(updates.getStatus());
                }
                break;

            case "ADMIN":
            case "MANAGER":
                // MANAGER can update all fields, assign, and close tickets
                if (updates.getTitle() != null) {
                    existing.setTitle(updates.getTitle());
                }
                if (updates.getDescription() != null) {
                    existing.setDescription(updates.getDescription());
                }
                if (updates.getPriority() != null) {
                    existing.setPriority(updates.getPriority());
                }
                if (updates.getStatus() != null) {
                    existing.setStatus(updates.getStatus());
                }
                
                // MANAGER can assign/reassign tickets (even IN_PROGRESS ones)
                if (updates.getAssignedTo() != null) {
                    User assignee = userRepo.findById(updates.getAssignedTo().getUserid())
                            .orElseThrow(() -> new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Assignee user not found"
                            ));
                    
                    // Validate assignee is a TICKET_RESOLVER
                    if (!assignee.getRole().getRoleName().equals("TICKET_RESOLVER")) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Can only assign tickets to TICKET_RESOLVER"
                        );
                    }
                    
                    existing.setAssignedTo(assignee);
                }
                break;

            case "SUPERADMIN":
                // SUPERADMIN has full update access
                if (updates.getTitle() != null) {
                    existing.setTitle(updates.getTitle());
                }
                if (updates.getDescription() != null) {
                    existing.setDescription(updates.getDescription());
                }
                if (updates.getPriority() != null) {
                    existing.setPriority(updates.getPriority());
                }
                if (updates.getStatus() != null) {
                    existing.setStatus(updates.getStatus());
                }
                if (updates.getAssignedTo() != null) {
                    User assignee = userRepo.findById(updates.getAssignedTo().getUserid())
                            .orElseThrow(() -> new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Assignee user not found"
                            ));
                    existing.setAssignedTo(assignee);
                }
                break;

            default:
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Invalid role"
                );
        }

        existing.setUpdatedAt(LocalDateTime.now());
        Ticket savedTicket = ticketRepo.save(existing);
        
        // Send email notifications
        try {
            // Status change notification to ticket creator
            if (updates.getStatus() != null && !oldStatus.equals(existing.getStatus().name())) {
                System.out.println("Sending status change email: " + oldStatus + " -> " + existing.getStatus().name());
                String resolverName = existing.getAssignedTo() != null ? existing.getAssignedTo().getName() : null;
                emailService.sendTicketStatusChangeEmail(
                    existing.getCreatedBy().getEmail(),
                    existing.getCreatedBy().getName(),
                    savedTicket.getTicketId(),
                    savedTicket.getTitle(),
                    oldStatus,
                    existing.getStatus().name(),
                    resolverName
                );
                System.out.println("Status change email sent successfully");
            }
            
            // Assignment notification to resolver
            if (updates.getAssignedTo() != null) {
                String newAssigneeName = existing.getAssignedTo() != null ? existing.getAssignedTo().getName() : null;
                if ((oldAssignee == null && newAssigneeName != null) || (oldAssignee != null && !oldAssignee.equals(newAssigneeName))) {
                    System.out.println("Sending assignment email to: " + existing.getAssignedTo().getEmail());
                    emailService.sendTicketAssignedEmail(
                        existing.getAssignedTo().getEmail(),
                        existing.getAssignedTo().getName(),
                        savedTicket.getTicketId(),
                        savedTicket.getTitle(),
                        loggedInUser.getName()
                    );
                    System.out.println("Assignment email sent successfully");
                }
            }
            
            // Priority change notification to ticket creator
            if (updates.getPriority() != null && !oldPriority.equals(existing.getPriority().name())) {
                System.out.println("Sending priority change email");
                emailService.sendTicketPriorityChangeEmail(
                    existing.getCreatedBy().getEmail(),
                    existing.getCreatedBy().getName(),
                    savedTicket.getTicketId(),
                    savedTicket.getTitle(),
                    oldPriority,
                    existing.getPriority().name()
                );
                System.out.println("Priority change email sent successfully");
            }
        } catch (Exception e) {
            // Log error but don't fail update
            System.err.println("Failed to send email notification: " + e.getMessage());
            e.printStackTrace();
        }
        
        // Log changes
        if (updates.getStatus() != null && !oldStatus.equals(existing.getStatus().name())) {
            auditLogService.logStatusChange(savedTicket, loggedInUser, oldStatus, existing.getStatus().name());
        }
        if (updates.getPriority() != null && !oldPriority.equals(existing.getPriority().name())) {
            auditLogService.logPriorityChange(savedTicket, loggedInUser, oldPriority, existing.getPriority().name());
        }
        if (updates.getAssignedTo() != null) {
            String newAssignee = existing.getAssignedTo() != null ? existing.getAssignedTo().getName() : null;
            if ((oldAssignee == null && newAssignee != null) || (oldAssignee != null && !oldAssignee.equals(newAssignee))) {
                auditLogService.logAssignment(savedTicket, loggedInUser, oldAssignee, newAssignee);
            }
        }
        if (updates.getTitle() != null && !oldTitle.equals(existing.getTitle())) {
            auditLogService.logTicketUpdate(savedTicket, loggedInUser, "title", oldTitle, existing.getTitle());
        }
        if (updates.getDescription() != null && !oldDescription.equals(existing.getDescription())) {
            auditLogService.logTicketUpdate(savedTicket, loggedInUser, "description", oldDescription, existing.getDescription());
        }
        
        return savedTicket;
    }

    // DELETE TICKET (SUPERADMIN only)
    public void deleteTicket(Long ticketId, User loggedInUser) {
        
        String role = loggedInUser.getRole().getRoleName();

        // Only SUPERADMIN can delete tickets
        if (!role.equals("SUPERADMIN")) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Not allowed. Only SUPERADMIN can close/delete tickets"
            );
        }

        Ticket ticket = ticketRepo.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        ticketRepo.delete(ticket);
    }

    // ASSIGN TICKET TO RESOLVER (MANAGER only)
    public Ticket assignTicket(Long ticketId, Long resolverId, User loggedInUser) {
        
        // Only MANAGER can assign tickets
        if (!loggedInUser.getRole().getRoleName().equals("MANAGER")) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only MANAGER can assign tickets"
            );
        }

        Ticket ticket = ticketRepo.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        // Cannot reassign CLOSED tickets
        if (ticket.getStatus() == Ticket.Status.CLOSED) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Cannot assign CLOSED tickets"
            );
        }

        User resolver = userRepo.findById(resolverId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resolver not found"
                ));

        // Validate resolver has TICKET_RESOLVER role
        if (!resolver.getRole().getRoleName().equals("TICKET_RESOLVER")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Can only assign to TICKET_RESOLVER"
            );
        }

        ticket.setAssignedTo(resolver);
        ticket.setUpdatedAt(LocalDateTime.now());
        
        return ticketRepo.save(ticket);
    }

    // UPDATE TICKET STATUS
    public Ticket updateTicketStatus(Long ticketId, Ticket.Status newStatus, User loggedInUser) {
        
        Ticket ticket = ticketRepo.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        // Cannot change status of CLOSED tickets
        if (ticket.getStatus() == Ticket.Status.CLOSED) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Cannot modify CLOSED tickets"
            );
        }

        String role = loggedInUser.getRole().getRoleName();

        switch (role) {
            case "TICKET_RESOLVER":
                // RESOLVER can only update tickets assigned to them
                if (ticket.getAssignedTo() == null) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "Ticket is not assigned. Please wait for manager to assign it."
                    );
                }
                
                if (!ticket.getAssignedTo().getUserid().equals(loggedInUser.getUserid())) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "You can only update status of tickets assigned to you"
                    );
                }
                
                // RESOLVER cannot close tickets
                if (newStatus == Ticket.Status.CLOSED || newStatus == Ticket.Status.RESOLVED) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "Only MANAGER can mark tickets as RESOLVED or CLOSED"
                    );
                }
                break;

            case "MANAGER":
            case "ADMIN":
            case "SUPERADMIN":
                // MANAGER/ADMIN/SUPERADMIN can update any status
                break;

            case "USER":
            case "GUEST":
                // USER and GUEST cannot change status
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "USER and GUEST cannot change ticket status"
                );

            default:
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Invalid role"
                );
        }

        ticket.setStatus(newStatus);
        ticket.setUpdatedAt(LocalDateTime.now());
        
        return ticketRepo.save(ticket);
    }

    // GET STATISTICS FOR DASHBOARD
    public Object getStatistics(User loggedInUser) {
        String role = loggedInUser.getRole().getRoleName();
        
        switch (role) {
            case "USER":
            case "GUEST":
                long myTickets = ticketRepo.countByCreatedBy(loggedInUser);
                long openTickets = ticketRepo.countByCreatedByAndStatus(loggedInUser, Ticket.Status.OPEN);
                long closedTickets = ticketRepo.countByCreatedByAndStatus(loggedInUser, Ticket.Status.CLOSED);
                
                return new DashboardStats(myTickets, openTickets, closedTickets, 0, 0);

            case "TICKET_RESOLVER":
                long assignedToMe = ticketRepo.countByAssignedTo(loggedInUser);
                long inProgress = ticketRepo.countByAssignedToAndStatus(loggedInUser, Ticket.Status.IN_PROGRESS);
                long unassigned = ticketRepo.countByAssignedToIsNull();
                
                return new DashboardStats(assignedToMe, inProgress, 0, unassigned, 0);

            case "MANAGER":
            case "ADMIN":
            case "SUPERADMIN":
                long totalTickets = ticketRepo.count();
                long pending = ticketRepo.countByStatus(Ticket.Status.PENDING_APPROVAL);
                long totalUnassigned = ticketRepo.countByAssignedToIsNull();
                long totalUsers = userRepo.count();
                
                return new DashboardStats(totalTickets, pending, 0, totalUnassigned, totalUsers);

            default:
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid role");
        }
    }

    // Inner class for dashboard statistics
    public static class DashboardStats {
        public long stat1;
        public long stat2;
        public long stat3;
        public long stat4;
        public long stat5;

        public DashboardStats(long stat1, long stat2, long stat3, long stat4, long stat5) {
            this.stat1 = stat1;
            this.stat2 = stat2;
            this.stat3 = stat3;
            this.stat4 = stat4;
            this.stat5 = stat5;
        }
    }
}
