package com.example.ticketmanagement.repository;

import com.example.ticketmanagement.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Integer> {
    List<Department> findByIsActiveTrue();
    Department findByName(String name);
}
