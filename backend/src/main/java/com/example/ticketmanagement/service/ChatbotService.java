package com.example.ticketmanagement.service;

import com.example.ticketmanagement.entity.*;
import com.example.ticketmanagement.repository.ChatSessionRepository;
import com.example.ticketmanagement.repository.ChatMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class ChatbotService {

    @Autowired
    private ChatSessionRepository chatSessionRepository;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    public ChatSession startSession(User user) {
        ChatSession session = new ChatSession(user);
        session.setSessionStatus("WELCOME");
        return chatSessionRepository.save(session);
    }

    public ChatSession createSession(ChatSession session) {
        return chatSessionRepository.save(session);
    }

    public Optional<ChatSession> getSessionById(Integer id) {
        return chatSessionRepository.findById(id);
    }

    public List<ChatSession> getUserSessions(User user) {
        return chatSessionRepository.findByUserOrderByCreatedAtDesc(user);
    }

    public List<ChatSession> getUserUnresolvedSessions(User user) {
        return chatSessionRepository.findByUserAndResolvedOrderByCreatedAtDesc(user, false);
    }

    public ChatSession updateSessionStatus(Integer sessionId, String status) {
        Optional<ChatSession> optional = chatSessionRepository.findById(sessionId);
        if (optional.isPresent()) {
            ChatSession session = optional.get();
            session.setSessionStatus(status);
            return chatSessionRepository.save(session);
        }
        return null;
    }

    public ChatSession selectDepartmentAndCategory(Integer sessionId, Department department, Category category) {
        Optional<ChatSession> optional = chatSessionRepository.findById(sessionId);
        if (optional.isPresent()) {
            ChatSession session = optional.get();
            session.setSelectedDepartment(department);
            session.setSelectedCategory(category);
            session.setSessionStatus("CATEGORY_SELECTION");
            return chatSessionRepository.save(session);
        }
        return null;
    }

    public ChatSession setKnowledgeArticle(Integer sessionId, KnowledgeArticle article) {
        Optional<ChatSession> optional = chatSessionRepository.findById(sessionId);
        if (optional.isPresent()) {
            ChatSession session = optional.get();
            session.setKnowledgeArticle(article);
            session.setSessionStatus("ARTICLE_SHOWN");
            return chatSessionRepository.save(session);
        }
        return null;
    }

    public ChatSession markSessionResolved(Integer sessionId, Boolean resolved) {
        Optional<ChatSession> optional = chatSessionRepository.findById(sessionId);
        if (optional.isPresent()) {
            ChatSession session = optional.get();
            session.setResolved(resolved);
            if (resolved) {
                session.setSessionStatus("SESSION_ENDED");
            } else {
                session.setSessionStatus("ASK_RESOLVE");
            }
            return chatSessionRepository.save(session);
        }
        return null;
    }

    public ChatSession markAsTicketCreated(Integer sessionId) {
        Optional<ChatSession> optional = chatSessionRepository.findById(sessionId);
        if (optional.isPresent()) {
            ChatSession session = optional.get();
            session.setSessionStatus("TICKET_CREATED");
            session.setResolved(true);
            return chatSessionRepository.save(session);
        }
        return null;
    }

    public ChatMessage saveChatMessage(Integer sessionId, String senderType, String messageText, String messageType) {
        Optional<ChatSession> optional = chatSessionRepository.findById(sessionId);
        if (optional.isPresent()) {
            ChatMessage message = new ChatMessage();
            message.setChatSession(optional.get());
            message.setSenderType(senderType);
            message.setMessageText(messageText);
            message.setMessageType(messageType);
            return chatMessageRepository.save(message);
        }
        return null;
    }

    public List<ChatMessage> getSessionMessages(Integer sessionId) {
        Optional<ChatSession> optional = chatSessionRepository.findById(sessionId);
        if (optional.isPresent()) {
            return chatMessageRepository.findByChatSessionOrderByCreatedAtAsc(optional.get());
        }
        return null;
    }
}
