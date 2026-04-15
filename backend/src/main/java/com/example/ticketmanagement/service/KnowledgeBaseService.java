package com.example.ticketmanagement.service;

import com.example.ticketmanagement.entity.KnowledgeArticle;
import com.example.ticketmanagement.entity.Category;
import com.example.ticketmanagement.repository.KnowledgeArticleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class KnowledgeBaseService {

    @Autowired
    private KnowledgeArticleRepository knowledgeArticleRepository;

    public List<KnowledgeArticle> getAllArticles() {
        return knowledgeArticleRepository.findAll();
    }

    public List<KnowledgeArticle> getActiveArticles() {
        return knowledgeArticleRepository.findByIsActiveTrue();
    }

    public Optional<KnowledgeArticle> getArticleById(Integer id) {
        return knowledgeArticleRepository.findById(id);
    }

    public List<KnowledgeArticle> getArticlesByCategory(Category category) {
        return knowledgeArticleRepository.findByCategoryAndIsActiveTrue(category);
    }

    public List<KnowledgeArticle> searchArticlesByKeyword(String keyword) {
        return knowledgeArticleRepository.findByKeywordsContainingAndIsActiveTrueIgnoreCase(keyword);
    }

    public KnowledgeArticle createArticle(KnowledgeArticle article) {
        article.setIsActive(true);
        return knowledgeArticleRepository.save(article);
    }

    public KnowledgeArticle updateArticle(Integer id, KnowledgeArticle articleDetails) {
        Optional<KnowledgeArticle> optional = knowledgeArticleRepository.findById(id);
        if (optional.isPresent()) {
            KnowledgeArticle article = optional.get();
            if (articleDetails.getTitle() != null) {
                article.setTitle(articleDetails.getTitle());
            }
            if (articleDetails.getSummary() != null) {
                article.setSummary(articleDetails.getSummary());
            }
            if (articleDetails.getProblemStatement() != null) {
                article.setProblemStatement(articleDetails.getProblemStatement());
            }
            if (articleDetails.getResolutionSteps() != null) {
                article.setResolutionSteps(articleDetails.getResolutionSteps());
            }
            if (articleDetails.getFaqs() != null) {
                article.setFaqs(articleDetails.getFaqs());
            }
            if (articleDetails.getKeywords() != null) {
                article.setKeywords(articleDetails.getKeywords());
            }
            if (articleDetails.getIsActive() != null) {
                article.setIsActive(articleDetails.getIsActive());
            }
            return knowledgeArticleRepository.save(article);
        }
        return null;
    }

    public boolean deleteArticle(Integer id) {
        if (knowledgeArticleRepository.existsById(id)) {
            knowledgeArticleRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
