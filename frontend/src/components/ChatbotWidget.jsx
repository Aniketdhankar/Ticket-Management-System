import { useState, useEffect } from 'react';
import chatbotService from '../services/chatbotService';
import departmentService from '../services/departmentService';
import categoryService from '../services/categoryService';
import './ChatbotWidget.css';
import ChatbotWindow from './ChatbotWindow';

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  const [categories, setCategories] = useState([]);
  const [chatState, setChatState] = useState('WELCOME');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && departments.length === 0) {
      loadDepartments();
    }
  }, [isOpen]);

  const loadDepartments = async () => {
    try {
      setLoading(true);
      const depts = await departmentService.getActiveDepartments();
      setDepartments(depts);
    } catch (err) {
      console.error('Error loading departments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDepartment = async (deptId) => {
    try {
      setLoading(true);
      setSelectedDept(deptId);

      // Start a new chat session
      const session = await chatbotService.startSession(null);
      setSessionId(session.sessionId);

      // Get all categories for queues in this department
      const cats = await categoryService.getActiveCategories();
      const filteredCats = cats.filter(c => c.department && c.department.departmentId === deptId);
      setCategories(filteredCats);
      setChatState('CATEGORY_SELECTION');
    } catch (err) {
      console.error('Error selecting department:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setSessionId(null);
    setSelectedDept(null);
    setCategories([]);
    setChatState('WELCOME');
    setIsOpen(false);
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        className={`chatbot-toggle-btn ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Chat with Support"
      >
        <span className="chat-icon">💬</span>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <ChatbotWindow
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          sessionId={sessionId}
          setSessionId={setSessionId}
          departments={departments}
          selectedDept={selectedDept}
          categories={categories}
          chatState={chatState}
          setChatState={setChatState}
          loading={loading}
          onSelectDepartment={handleSelectDepartment}
          onReset={resetChat}
        />
      )}
    </>
  );
};

export default ChatbotWidget;
