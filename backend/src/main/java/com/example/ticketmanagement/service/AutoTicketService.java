package com.example.ticketmanagement.service;

import com.example.ticketmanagement.entity.*;
import com.example.ticketmanagement.repository.TicketRepository;
import com.example.ticketmanagement.repository.ChatSessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class AutoTicketService {

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private ChatSessionRepository chatSessionRepository;

    public Ticket createTicketFromChatSession(Integer chatSessionId) {
        Optional<ChatSession> optional = chatSessionRepository.findById(chatSessionId);
        if (!optional.isPresent()) {
            return null;
        }

        ChatSession session = optional.get();
        Category category = session.getSelectedCategory();

        if (category == null) {
            return null;
        }

        // Create ticket with auto-generated title and description
        Ticket ticket = new Ticket();
        ticket.setTitle(generateTitle(category, session.getUser()));
        ticket.setDescription(generateDescription(category, session));
        ticket.setPriority(Ticket.Priority.valueOf(category.getDefaultPriority()));
        ticket.setStatus(Ticket.Status.OPEN);
        ticket.setCreatedBy(session.getUser());
        ticket.setDepartment(category.getDepartment());
        ticket.setQueue(category.getQueue());
        ticket.setCategory(category);
        ticket.setSource("CHATBOT");
        ticket.setIsAutoCreated(true);
        ticket.setChatSession(session);

        Ticket savedTicket = ticketRepository.save(ticket);

        // Update chat session to reference the created ticket
        session.setSessionStatus("TICKET_CREATED");
        session.setResolved(true);
        chatSessionRepository.save(session);

        return savedTicket;
    }

    private String generateTitle(Category category, User user) {
        return "[" + category.getName() + "] Complaint Reported by " + user.getName();
    }

    private String generateDescription(Category category, ChatSession session) {
        StringBuilder description = new StringBuilder();
        description.append("Ticket created automatically from chatbot session.\n\n");
        description.append("User: ").append(session.getUser().getName()).append("\n");
        description.append("Email: ").append(session.getUser().getEmail()).append("\n");
        description.append("Department: ").append(category.getDepartment().getName()).append("\n");
        description.append("Queue: ").append(category.getQueue().getName()).append("\n");
        description.append("Category: ").append(category.getName()).append("\n");

        if (session.getKnowledgeArticle() != null) {
            description.append("Knowledge Article Attempted: ").append(session.getKnowledgeArticle().getTitle()).append("\n");
        }

        description.append("Resolution Status: Not Resolved\n\n");
        description.append("Chat Summary:\n");
        description.append("- User selected ").append(category.getName()).append("\n");
        description.append("- Suggested troubleshooting steps were shown\n");
        description.append("- User marked issue as unresolved\n\n");
        description.append("Requested action:\n");
        description.append("Please review and assist the customer.");

        return description.toString();
    }
}
