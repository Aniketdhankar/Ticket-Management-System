package com.example.ticketmanagement.repository;

import com.example.ticketmanagement.entity.KnowledgeArticle;
import com.example.ticketmanagement.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface KnowledgeArticleRepository extends JpaRepository<KnowledgeArticle, Integer> {
    List<KnowledgeArticle> findByIsActiveTrue();
    List<KnowledgeArticle> findByCategoryAndIsActiveTrue(Category category);
    List<KnowledgeArticle> findByKeywordsContainingAndIsActiveTrueIgnoreCase(String keyword);
}
