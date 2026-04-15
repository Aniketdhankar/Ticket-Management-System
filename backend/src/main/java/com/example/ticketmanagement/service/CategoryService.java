package com.example.ticketmanagement.service;

import com.example.ticketmanagement.entity.Category;
import com.example.ticketmanagement.entity.Queue;
import com.example.ticketmanagement.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public List<Category> getActiveCategories() {
        return categoryRepository.findByIsActiveTrue();
    }

    public Optional<Category> getCategoryById(Integer id) {
        return categoryRepository.findById(id);
    }

    public List<Category> getCategoriesByQueue(Queue queue) {
        return categoryRepository.findByQueueAndIsActiveTrue(queue);
    }

    public Category createCategory(Category category) {
        category.setIsActive(true);
        return categoryRepository.save(category);
    }

    public Category updateCategory(Integer id, Category categoryDetails) {
        Optional<Category> optional = categoryRepository.findById(id);
        if (optional.isPresent()) {
            Category category = optional.get();
            if (categoryDetails.getName() != null) {
                category.setName(categoryDetails.getName());
            }
            if (categoryDetails.getDescription() != null) {
                category.setDescription(categoryDetails.getDescription());
            }
            if (categoryDetails.getDefaultPriority() != null) {
                category.setDefaultPriority(categoryDetails.getDefaultPriority());
            }
            if (categoryDetails.getIsActive() != null) {
                category.setIsActive(categoryDetails.getIsActive());
            }
            return categoryRepository.save(category);
        }
        return null;
    }

    public boolean deleteCategory(Integer id) {
        if (categoryRepository.existsById(id)) {
            categoryRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public Category getCategoryByQueueAndName(Queue queue, String name) {
        return categoryRepository.findByQueueAndName(queue, name);
    }
}
