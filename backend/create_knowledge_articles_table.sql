-- Create knowledge_articles table
CREATE TABLE IF NOT EXISTS knowledge_articles (
    article_id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    summary TEXT,
    problem_statement TEXT,
    resolution_steps JSON,
    faqs JSON,
    keywords VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT,
    updated_by INT,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE CASCADE,
    INDEX idx_is_active (is_active),
    INDEX idx_category_id (category_id)
);
