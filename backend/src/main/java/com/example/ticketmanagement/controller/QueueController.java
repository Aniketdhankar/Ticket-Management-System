package com.example.ticketmanagement.controller;

import com.example.ticketmanagement.entity.Queue;
import com.example.ticketmanagement.entity.Department;
import com.example.ticketmanagement.service.QueueService;
import com.example.ticketmanagement.service.DepartmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/queues")
public class QueueController {

    @Autowired
    private QueueService queueService;

    @Autowired
    private DepartmentService departmentService;

    @GetMapping
    public ResponseEntity<List<Queue>> getAllQueues() {
        return ResponseEntity.ok(queueService.getAllQueues());
    }

    @GetMapping("/active")
    public ResponseEntity<List<Queue>> getActiveQueues() {
        return ResponseEntity.ok(queueService.getActiveQueues());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Queue> getQueue(@PathVariable Integer id) {
        Optional<Queue> queue = queueService.getQueueById(id);
        return queue.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/department/{departmentId}")
    public ResponseEntity<List<Queue>> getQueuesByDepartment(@PathVariable Integer departmentId) {
        Optional<Department> department = departmentService.getDepartmentById(departmentId);
        if (department.isPresent()) {
            return ResponseEntity.ok(queueService.getQueuesByDepartment(department.get()));
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Queue> createQueue(@RequestBody Queue queue) {
        Queue created = queueService.createQueue(queue);
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Queue> updateQueue(@PathVariable Integer id, @RequestBody Queue queue) {
        Queue updated = queueService.updateQueue(id, queue);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteQueue(@PathVariable Integer id) {
        boolean deleted = queueService.deleteQueue(id);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
