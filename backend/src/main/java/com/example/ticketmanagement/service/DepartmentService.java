package com.example.ticketmanagement.service;

import com.example.ticketmanagement.entity.Department;
import com.example.ticketmanagement.repository.DepartmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class DepartmentService {

    @Autowired
    private DepartmentRepository departmentRepository;

    public List<Department> getAllDepartments() {
        return departmentRepository.findAll();
    }

    public List<Department> getActiveDepartments() {
        return departmentRepository.findByIsActiveTrue();
    }

    public Optional<Department> getDepartmentById(Integer id) {
        return departmentRepository.findById(id);
    }

    public Department createDepartment(Department department) {
        department.setIsActive(true);
        return departmentRepository.save(department);
    }

    public Department updateDepartment(Integer id, Department departmentDetails) {
        Optional<Department> optional = departmentRepository.findById(id);
        if (optional.isPresent()) {
            Department department = optional.get();
            if (departmentDetails.getName() != null) {
                department.setName(departmentDetails.getName());
            }
            if (departmentDetails.getDescription() != null) {
                department.setDescription(departmentDetails.getDescription());
            }
            if (departmentDetails.getIsActive() != null) {
                department.setIsActive(departmentDetails.getIsActive());
            }
            return departmentRepository.save(department);
        }
        return null;
    }

    public boolean deleteDepartment(Integer id) {
        if (departmentRepository.existsById(id)) {
            departmentRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public Department getDepartmentByName(String name) {
        return departmentRepository.findByName(name);
    }
}
