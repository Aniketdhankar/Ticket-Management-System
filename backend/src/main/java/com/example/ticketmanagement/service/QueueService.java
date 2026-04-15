package com.example.ticketmanagement.service;

import com.example.ticketmanagement.entity.Queue;
import com.example.ticketmanagement.entity.Department;
import com.example.ticketmanagement.repository.QueueRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class QueueService {

    @Autowired
    private QueueRepository queueRepository;

    public List<Queue> getAllQueues() {
        return queueRepository.findAll();
    }

    public List<Queue> getActiveQueues() {
        return queueRepository.findByIsActiveTrue();
    }

    public Optional<Queue> getQueueById(Integer id) {
        return queueRepository.findById(id);
    }

    public List<Queue> getQueuesByDepartment(Department department) {
        return queueRepository.findByDepartmentAndIsActiveTrue(department);
    }

    public Queue createQueue(Queue queue) {
        queue.setIsActive(true);
        return queueRepository.save(queue);
    }

    public Queue updateQueue(Integer id, Queue queueDetails) {
        Optional<Queue> optional = queueRepository.findById(id);
        if (optional.isPresent()) {
            Queue queue = optional.get();
            if (queueDetails.getName() != null) {
                queue.setName(queueDetails.getName());
            }
            if (queueDetails.getDescription() != null) {
                queue.setDescription(queueDetails.getDescription());
            }
            if (queueDetails.getIsActive() != null) {
                queue.setIsActive(queueDetails.getIsActive());
            }
            return queueRepository.save(queue);
        }
        return null;
    }

    public boolean deleteQueue(Integer id) {
        if (queueRepository.existsById(id)) {
            queueRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public Queue getQueueByDepartmentAndName(Department department, String name) {
        return queueRepository.findByDepartmentAndName(department, name);
    }
}
