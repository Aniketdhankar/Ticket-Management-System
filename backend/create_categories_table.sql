-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    department_id INT NOT NULL,
    queue_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    default_priority VARCHAR(50) DEFAULT 'MEDIUM',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(department_id) ON DELETE CASCADE,
    FOREIGN KEY (queue_id) REFERENCES queues(queue_id) ON DELETE CASCADE,
    UNIQUE KEY unique_category_per_queue (queue_id, name),
    INDEX idx_is_active (is_active),
    INDEX idx_default_priority (default_priority)
);
