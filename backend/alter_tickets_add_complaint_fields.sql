-- Alter tickets table to add new fields for chatbot and complaint routing

-- Add columns one by one
ALTER TABLE tickets ADD COLUMN department_id INT;
ALTER TABLE tickets ADD COLUMN queue_id INT;
ALTER TABLE tickets ADD COLUMN category_id INT;
ALTER TABLE tickets ADD COLUMN source VARCHAR(100) DEFAULT 'CUSTOMER_PORTAL';
ALTER TABLE tickets ADD COLUMN is_auto_created BOOLEAN DEFAULT FALSE;
ALTER TABLE tickets ADD COLUMN chat_session_id INT;

-- Add indexes for better query performance
ALTER TABLE tickets ADD INDEX idx_department_id (department_id);
ALTER TABLE tickets ADD INDEX idx_queue_id (queue_id);
ALTER TABLE tickets ADD INDEX idx_category_id (category_id);
ALTER TABLE tickets ADD INDEX idx_source (source);
ALTER TABLE tickets ADD INDEX idx_is_auto_created (is_auto_created);

-- Add foreign key constraints
ALTER TABLE tickets ADD CONSTRAINT fk_ticket_department
    FOREIGN KEY (department_id) REFERENCES departments(department_id) ON DELETE SET NULL;

ALTER TABLE tickets ADD CONSTRAINT fk_ticket_queue
    FOREIGN KEY (queue_id) REFERENCES queues(queue_id) ON DELETE SET NULL;

ALTER TABLE tickets ADD CONSTRAINT fk_ticket_category
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE SET NULL;

ALTER TABLE tickets ADD CONSTRAINT fk_ticket_chat_session
    FOREIGN KEY (chat_session_id) REFERENCES chat_sessions(chat_session_id) ON DELETE SET NULL;
