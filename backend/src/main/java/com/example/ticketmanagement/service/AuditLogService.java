package com.example.ticketmanagement.service;

import com.example.ticketmanagement.entity.AuditLog;
import com.example.ticketmanagement.entity.Ticket;
import com.example.ticketmanagement.entity.User;
import com.example.ticketmanagement.repository.AuditLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuditLogService {
    
    private final AuditLogRepository auditLogRepository;
    
    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }
    
    @Transactional
    public void logTicketCreated(Ticket ticket, User user) {
        AuditLog log = new AuditLog();
        log.setTicket(ticket);
        log.setUser(user);
        log.setAction("TICKET_CREATED");
        log.setDescription(String.format("Ticket #%d '%s' was created", ticket.getTicketId(), ticket.getTitle()));
        auditLogRepository.save(log);
    }
    
    @Transactional
    public void logStatusChange(Ticket ticket, User user, String oldStatus, String newStatus) {
        AuditLog log = new AuditLog();
        log.setTicket(ticket);
        log.setUser(user);
        log.setAction("STATUS_CHANGED");
        log.setFieldName("status");
        log.setOldValue(oldStatus);
        log.setNewValue(newStatus);
        log.setDescription(String.format("Status changed from %s to %s", oldStatus, newStatus));
        auditLogRepository.save(log);
    }
    
    @Transactional
    public void logAssignment(Ticket ticket, User user, String oldAssignee, String newAssignee) {
        AuditLog log = new AuditLog();
        log.setTicket(ticket);
        log.setUser(user);
        log.setAction("TICKET_ASSIGNED");
        log.setFieldName("assignedTo");
        log.setOldValue(oldAssignee);
        log.setNewValue(newAssignee);
        log.setDescription(String.format("Ticket reassigned from %s to %s", 
            oldAssignee != null ? oldAssignee : "Unassigned", 
            newAssignee != null ? newAssignee : "Unassigned"));
        auditLogRepository.save(log);
    }
    
    @Transactional
    public void logPriorityChange(Ticket ticket, User user, String oldPriority, String newPriority) {
        AuditLog log = new AuditLog();
        log.setTicket(ticket);
        log.setUser(user);
        log.setAction("PRIORITY_CHANGED");
        log.setFieldName("priority");
        log.setOldValue(oldPriority);
        log.setNewValue(newPriority);
        log.setDescription(String.format("Priority changed from %s to %s", oldPriority, newPriority));
        auditLogRepository.save(log);
    }
    
    @Transactional
    public void logTicketUpdate(Ticket ticket, User user, String field, String oldValue, String newValue) {
        AuditLog log = new AuditLog();
        log.setTicket(ticket);
        log.setUser(user);
        log.setAction("TICKET_UPDATED");
        log.setFieldName(field);
        log.setOldValue(oldValue);
        log.setNewValue(newValue);
        log.setDescription(String.format("%s was updated", field));
        auditLogRepository.save(log);
    }
    
    @Transactional
    public void logCommentAdded(Ticket ticket, User user) {
        AuditLog log = new AuditLog();
        log.setTicket(ticket);
        log.setUser(user);
        log.setAction("COMMENT_ADDED");
        log.setDescription("Added a new comment");
        auditLogRepository.save(log);
    }
    
    public List<AuditLog> getTicketAuditLogs(Long ticketId) {
        return auditLogRepository.findByTicket_TicketIdOrderByTimestampDesc(ticketId);
    }
    
    public List<AuditLog> getUserAuditLogs(Long userId) {
        return auditLogRepository.findByUser_UseridOrderByTimestampDesc(userId);
    }
    
    public List<AuditLog> getRecentAuditLogs() {
        return auditLogRepository.findTop100ByOrderByTimestampDesc();
    }
}
