package com.example.ticketmanagement.controller;

import com.example.ticketmanagement.entity.KnowledgeArticle;
import com.example.ticketmanagement.entity.Category;
import com.example.ticketmanagement.service.KnowledgeBaseService;
import com.example.ticketmanagement.service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/knowledge")
public class KnowledgeBaseController {

    @Autowired
    private KnowledgeBaseService knowledgeBaseService;

    @Autowired
    private CategoryService categoryService;

    @GetMapping
    public ResponseEntity<List<KnowledgeArticle>> getAllArticles() {
        return ResponseEntity.ok(knowledgeBaseService.getAllArticles());
    }

    @GetMapping("/active")
    public ResponseEntity<List<KnowledgeArticle>> getActiveArticles() {
        return ResponseEntity.ok(knowledgeBaseService.getActiveArticles());
    }

    @GetMapping("/{id}")
    public ResponseEntity<KnowledgeArticle> getArticle(@PathVariable Integer id) {
        Optional<KnowledgeArticle> article = knowledgeBaseService.getArticleById(id);
        return article.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<KnowledgeArticle>> getArticlesByCategory(@PathVariable Integer categoryId) {
        Optional<Category> category = categoryService.getCategoryById(categoryId);
        if (category.isPresent()) {
            return ResponseEntity.ok(knowledgeBaseService.getArticlesByCategory(category.get()));
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/search")
    public ResponseEntity<List<KnowledgeArticle>> searchArticles(@RequestParam String keyword) {
        return ResponseEntity.ok(knowledgeBaseService.searchArticlesByKeyword(keyword));
    }

    @PostMapping
    public ResponseEntity<KnowledgeArticle> createArticle(@RequestBody KnowledgeArticle article) {
        KnowledgeArticle created = knowledgeBaseService.createArticle(article);
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<KnowledgeArticle> updateArticle(@PathVariable Integer id, @RequestBody KnowledgeArticle article) {
        KnowledgeArticle updated = knowledgeBaseService.updateArticle(id, article);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteArticle(@PathVariable Integer id) {
        boolean deleted = knowledgeBaseService.deleteArticle(id);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
