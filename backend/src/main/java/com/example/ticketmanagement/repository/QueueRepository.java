package com.example.ticketmanagement.repository;

import com.example.ticketmanagement.entity.Queue;
import com.example.ticketmanagement.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface QueueRepository extends JpaRepository<Queue, Integer> {
    List<Queue> findByIsActiveTrue();
    List<Queue> findByDepartmentAndIsActiveTrue(Department department);
    Queue findByDepartmentAndName(Department department, String name);
}
