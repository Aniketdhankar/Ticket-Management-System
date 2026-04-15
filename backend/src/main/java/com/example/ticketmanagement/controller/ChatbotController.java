package com.example.ticketmanagement.controller;

import com.example.ticketmanagement.entity.*;
import com.example.ticketmanagement.service.*;
import com.example.ticketmanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/chatbot")
public class ChatbotController {

    @Autowired
    private ChatbotService chatbotService;

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private KnowledgeBaseService knowledgeBaseService;

    @Autowired
    private AutoTicketService autoTicketService;

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/session/start")
    public ResponseEntity<Map<String, Object>> startSession(@RequestBody Map<String, Object> request) {
        try {
            // Get or create guest user for chat session
            User user = userRepository.findByEmail("guest@system.com")
                    .orElse(userRepository.findByEmail("guest1@gmail.com")
                            .orElse(null));

            if (user == null) {
                return ResponseEntity.badRequest().body(
                    Map.of("error", "No guest user found for chat session")
                );
            }

            // Create and save a new chat session
            ChatSession session = new ChatSession(user);
            session.setSessionStatus("WELCOME");
            session.setResolved(false);

            // Save the session
            ChatSession savedSession = chatbotService.createSession(session);

            Map<String, Object> response = new HashMap<>();
            response.put("sessionId", savedSession.getChatSessionId());
            response.put("message", "Chat session started");
            response.put("status", "success");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/session/{sessionId}/select-category")
    public ResponseEntity<Map<String, Object>> selectCategory(
            @PathVariable Integer sessionId,
            @RequestBody Map<String, Object> request) {
        try {
            Integer categoryId = (Integer) request.get("categoryId");
            Optional<Category> category = categoryService.getCategoryById(categoryId);

            if (!category.isPresent()) {
                return ResponseEntity.badRequest().body(
                    Map.of("error", "Category not found")
                );
            }

            ChatSession session = chatbotService.selectDepartmentAndCategory(
                sessionId,
                category.get().getDepartment(),
                category.get()
            );

            // Load knowledge article for this category
            var articles = knowledgeBaseService.getArticlesByCategory(category.get());
            if (!articles.isEmpty()) {
                chatbotService.setKnowledgeArticle(sessionId, articles.get(0));
            }

            Map<String, Object> response = new HashMap<>();
            response.put("status", "category_selected");
            response.put("category", category.get().getName());
            if (!articles.isEmpty()) {
                response.put("article", articles.get(0));
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("error", e.getMessage())
            );
        }
    }

    @GetMapping("/session/{sessionId}/knowledge")
    public ResponseEntity<Map<String, Object>> getSessionKnowledge(@PathVariable Integer sessionId) {
        try {
            Optional<ChatSession> session = chatbotService.getSessionById(sessionId);
            if (!session.isPresent()) {
                return ResponseEntity.notFound().build();
            }

            KnowledgeArticle article = session.get().getKnowledgeArticle();
            Map<String, Object> response = new HashMap<>();

            if (article != null) {
                response.put("articleId", article.getArticleId());
                response.put("title", article.getTitle());
                response.put("summary", article.getSummary());
                response.put("resolutionSteps", article.getResolutionSteps());
                response.put("faqs", article.getFaqs());
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("error", e.getMessage())
            );
        }
    }

    @PostMapping("/session/{sessionId}/mark-resolved")
    public ResponseEntity<Map<String, Object>> markResolved(
            @PathVariable Integer sessionId,
            @RequestBody Map<String, Object> request) {
        try {
            Boolean resolved = (Boolean) request.get("resolved");
            ChatSession session = chatbotService.markSessionResolved(sessionId, resolved);

            Map<String, Object> response = new HashMap<>();
            response.put("status", resolved ? "resolved" : "unresolved");
            response.put("sessionId", sessionId);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("error", e.getMessage())
            );
        }
    }

    @PostMapping("/session/{sessionId}/raise-ticket")
    public ResponseEntity<Map<String, Object>> raiseTicketFromSession(@PathVariable Integer sessionId) {
        try {
            Ticket ticket = autoTicketService.createTicketFromChatSession(sessionId);

            if (ticket == null) {
                return ResponseEntity.badRequest().body(
                    Map.of("error", "Failed to create ticket from chat session")
                );
            }

            Map<String, Object> response = new HashMap<>();
            response.put("status", "ticket_created");
            response.put("ticketId", ticket.getTicketId());
            response.put("ticketTitle", ticket.getTitle());
            response.put("message", "Your complaint ticket has been created successfully");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("error", e.getMessage())
            );
        }
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<ChatSession> getSession(@PathVariable Integer sessionId) {
        Optional<ChatSession> session = chatbotService.getSessionById(sessionId);
        return session.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
