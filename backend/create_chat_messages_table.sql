-- Create chat_messages table
CREATE TABLE IF NOT EXISTS chat_messages (
    chat_message_id INT AUTO_INCREMENT PRIMARY KEY,
    chat_session_id INT NOT NULL,
    sender_type VARCHAR(50) NOT NULL,
    message_text TEXT NOT NULL,
    message_type VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chat_session_id) REFERENCES chat_sessions(chat_session_id) ON DELETE CASCADE,
    INDEX idx_chat_session_id (chat_session_id),
    INDEX idx_sender_type (sender_type)
);
