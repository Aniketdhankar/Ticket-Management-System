package com.example.ticketmanagement.repository;

import com.example.ticketmanagement.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    
    List<AuditLog> findByTicket_TicketIdOrderByTimestampDesc(Long ticketId);
    
    List<AuditLog> findByUser_UseridOrderByTimestampDesc(Long userid);
    
    List<AuditLog> findTop100ByOrderByTimestampDesc();
}
