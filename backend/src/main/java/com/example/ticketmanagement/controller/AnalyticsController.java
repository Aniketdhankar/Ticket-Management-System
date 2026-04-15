package com.example.ticketmanagement.controller;

import com.example.ticketmanagement.entity.Ticket;
import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.repository.TicketRepository;
import com.example.ticketmanagement.repository.UserRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/analytics")
public class AnalyticsController {

    private final TicketRepository ticketRepo;
    private final UserRepository userRepo;

    public AnalyticsController(TicketRepository ticketRepo, UserRepository userRepo) {
        this.ticketRepo = ticketRepo;
        this.userRepo = userRepo;
    }

    private User getLoggedInUser(HttpSession session) {
        User user = (User) session.getAttribute("LOGGED_IN_USER");
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not logged in");
        }
        return user;
    }

    // Get overall statistics
    @GetMapping("/stats")
    public ResponseEntity<?> getStatistics(HttpSession session) {
        try {
            User loggedInUser = getLoggedInUser(session);
            String role = loggedInUser.getRole().getRoleName();

            List<Ticket> tickets;
            
            // Get tickets based on role
            if (role.equals("USER") || role.equals("GUEST")) {
                tickets = ticketRepo.findAllByCreatedBy(loggedInUser);
            } else if (role.equals("TICKET_RESOLVER")) {
                tickets = ticketRepo.findAllByAssignedToOrAssignedToIsNull(loggedInUser);
            } else {
                tickets = ticketRepo.findAll();
            }

            Map<String, Object> stats = new HashMap<>();
            stats.put("totalTickets", tickets.size());
            stats.put("openTickets", tickets.stream().filter(t -> t.getStatus() == Ticket.Status.OPEN).count());
            stats.put("inProgressTickets", tickets.stream().filter(t -> t.getStatus() == Ticket.Status.IN_PROGRESS).count());
            stats.put("pendingApprovalTickets", tickets.stream().filter(t -> t.getStatus() == Ticket.Status.PENDING_APPROVAL).count());
            stats.put("closedTickets", tickets.stream().filter(t -> t.getStatus() == Ticket.Status.CLOSED).count());
            
            stats.put("highPriorityTickets", tickets.stream().filter(t -> t.getPriority() == Ticket.Priority.HIGH || t.getPriority() == Ticket.Priority.CRITICAL).count());
            stats.put("unassignedTickets", tickets.stream().filter(t -> t.getAssignedTo() == null).count());
            
            // Calculate average resolution time for closed tickets
            List<Ticket> closedTickets = tickets.stream().filter(t -> t.getStatus() == Ticket.Status.CLOSED).collect(Collectors.toList());
            if (!closedTickets.isEmpty()) {
                double avgDays = closedTickets.stream()
                    .mapToLong(t -> ChronoUnit.DAYS.between(t.getCreatedAt(), t.getUpdatedAt()))
                    .average()
                    .orElse(0.0);
                stats.put("avgResolutionDays", Math.round(avgDays * 10.0) / 10.0);
            } else {
                stats.put("avgResolutionDays", 0.0);
            }

            return ResponseEntity.ok(stats);
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(ex.getReason());
        }
    }

    // Get tickets by status (for pie chart)
    @GetMapping("/by-status")
    public ResponseEntity<?> getTicketsByStatus(HttpSession session) {
        try {
            User loggedInUser = getLoggedInUser(session);
            String role = loggedInUser.getRole().getRoleName();

            List<Ticket> tickets;
            if (role.equals("USER") || role.equals("GUEST")) {
                tickets = ticketRepo.findAllByCreatedBy(loggedInUser);
            } else if (role.equals("TICKET_RESOLVER")) {
                tickets = ticketRepo.findAllByAssignedToOrAssignedToIsNull(loggedInUser);
            } else {
                tickets = ticketRepo.findAll();
            }

            Map<String, Long> statusCount = new HashMap<>();
            statusCount.put("OPEN", tickets.stream().filter(t -> t.getStatus() == Ticket.Status.OPEN).count());
            statusCount.put("IN_PROGRESS", tickets.stream().filter(t -> t.getStatus() == Ticket.Status.IN_PROGRESS).count());
            statusCount.put("PENDING_APPROVAL", tickets.stream().filter(t -> t.getStatus() == Ticket.Status.PENDING_APPROVAL).count());
            statusCount.put("CLOSED", tickets.stream().filter(t -> t.getStatus() == Ticket.Status.CLOSED).count());

            return ResponseEntity.ok(statusCount);
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(ex.getReason());
        }
    }

    // Get tickets by priority (for pie chart)
    @GetMapping("/by-priority")
    public ResponseEntity<?> getTicketsByPriority(HttpSession session) {
        try {
            User loggedInUser = getLoggedInUser(session);
            String role = loggedInUser.getRole().getRoleName();

            List<Ticket> tickets;
            if (role.equals("USER") || role.equals("GUEST")) {
                tickets = ticketRepo.findAllByCreatedBy(loggedInUser);
            } else if (role.equals("TICKET_RESOLVER")) {
                tickets = ticketRepo.findAllByAssignedToOrAssignedToIsNull(loggedInUser);
            } else {
                tickets = ticketRepo.findAll();
            }

            Map<String, Long> priorityCount = new HashMap<>();
            priorityCount.put("LOW", tickets.stream().filter(t -> t.getPriority() == Ticket.Priority.LOW).count());
            priorityCount.put("MEDIUM", tickets.stream().filter(t -> t.getPriority() == Ticket.Priority.MEDIUM).count());
            priorityCount.put("HIGH", tickets.stream().filter(t -> t.getPriority() == Ticket.Priority.HIGH).count());
            priorityCount.put("CRITICAL", tickets.stream().filter(t -> t.getPriority() == Ticket.Priority.CRITICAL).count());

            return ResponseEntity.ok(priorityCount);
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(ex.getReason());
        }
    }

    // Get tickets created over time (last 30 days)
    @GetMapping("/over-time")
    public ResponseEntity<?> getTicketsOverTime(HttpSession session, @RequestParam(defaultValue = "30") int days) {
        try {
            User loggedInUser = getLoggedInUser(session);
            String role = loggedInUser.getRole().getRoleName();

            LocalDateTime startDate = LocalDateTime.now().minusDays(days);
            
            List<Ticket> tickets;
            if (role.equals("USER") || role.equals("GUEST")) {
                tickets = ticketRepo.findAllByCreatedBy(loggedInUser);
            } else if (role.equals("TICKET_RESOLVER")) {
                tickets = ticketRepo.findAllByAssignedToOrAssignedToIsNull(loggedInUser);
            } else {
                tickets = ticketRepo.findAll();
            }

            // Filter tickets created in the last N days
            tickets = tickets.stream()
                .filter(t -> t.getCreatedAt().isAfter(startDate))
                .collect(Collectors.toList());

            // Group by date
            Map<LocalDate, Long> dateCount = tickets.stream()
                .collect(Collectors.groupingBy(
                    t -> t.getCreatedAt().toLocalDate(),
                    Collectors.counting()
                ));

            // Convert to list of objects for chart
            List<Map<String, Object>> result = new ArrayList<>();
            for (int i = days - 1; i >= 0; i--) {
                LocalDate date = LocalDate.now().minusDays(i);
                Map<String, Object> dataPoint = new HashMap<>();
                dataPoint.put("date", date.toString());
                dataPoint.put("count", dateCount.getOrDefault(date, 0L));
                result.add(dataPoint);
            }

            return ResponseEntity.ok(result);
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(ex.getReason());
        }
    }

    // Get team performance (for managers/admins)
    @GetMapping("/team-performance")
    public ResponseEntity<?> getTeamPerformance(HttpSession session) {
        try {
            User loggedInUser = getLoggedInUser(session);
            String role = loggedInUser.getRole().getRoleName();

            // Only MANAGER, ADMIN, SUPERADMIN can access team performance
            if (!role.equals("MANAGER") && !role.equals("ADMIN") && !role.equals("SUPERADMIN")) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
            }

            List<User> resolvers = userRepo.findAllByRole_RoleName("TICKET_RESOLVER");
            List<Map<String, Object>> performance = new ArrayList<>();

            for (User resolver : resolvers) {
                List<Ticket> assignedTickets = ticketRepo.findAllByAssignedTo(resolver);
                Map<String, Object> userPerf = new HashMap<>();
                userPerf.put("name", resolver.getName());
                userPerf.put("totalAssigned", assignedTickets.size());
                userPerf.put("completed", assignedTickets.stream().filter(t -> t.getStatus() == Ticket.Status.CLOSED).count());
                userPerf.put("inProgress", assignedTickets.stream().filter(t -> t.getStatus() == Ticket.Status.IN_PROGRESS).count());
                performance.add(userPerf);
            }

            return ResponseEntity.ok(performance);
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(ex.getReason());
        }
    }
}
