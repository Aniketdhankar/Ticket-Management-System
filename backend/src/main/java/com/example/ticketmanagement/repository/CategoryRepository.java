package com.example.ticketmanagement.repository;

import com.example.ticketmanagement.entity.Category;
import com.example.ticketmanagement.entity.Queue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Integer> {
    List<Category> findByIsActiveTrue();
    List<Category> findByQueueAndIsActiveTrue(Queue queue);
    Category findByQueueAndName(Queue queue, String name);
}
