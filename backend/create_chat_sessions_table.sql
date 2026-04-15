-- Create chat_sessions table
CREATE TABLE IF NOT EXISTS chat_sessions (
    chat_session_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    selected_department_id INT,
    selected_category_id INT,
    knowledge_article_id INT,
    session_status VARCHAR(100) DEFAULT 'WELCOME',
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(userid) ON DELETE CASCADE,
    FOREIGN KEY (selected_department_id) REFERENCES departments(department_id) ON DELETE SET NULL,
    FOREIGN KEY (selected_category_id) REFERENCES categories(category_id) ON DELETE SET NULL,
    FOREIGN KEY (knowledge_article_id) REFERENCES knowledge_articles(article_id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_session_status (session_status)
);
