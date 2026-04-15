import { useState, useEffect } from 'react';
import chatbotService from '../services/chatbotService';
import './ChatbotWindow.css';
import ChatbotMessage from './ChatbotMessage';
import ChatbotCategoryPicker from './ChatbotCategoryPicker';
import ChatbotResolutionFlow from './ChatbotResolutionFlow';
import ChatbotTicketConfirmation from './ChatbotTicketConfirmation';

const ChatbotWindow = ({
  isOpen,
  onClose,
  sessionId,
  setSessionId,
  departments,
  selectedDept,
  categories,
  chatState,
  setChatState,
  loading,
  onSelectDepartment,
  onReset,
}) => {
  const [messages, setMessages] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [knowledgeArticle, setKnowledgeArticle] = useState(null);
  const [createdTicket, setCreatedTicket] = useState(null);

  useEffect(() => {
    if (isOpen && chatState === 'WELCOME' && messages.length === 0) {
      addBotMessage('Hello! I can help you troubleshoot issues or create a support ticket. What kind of problem are you facing?');
    }
  }, [isOpen, chatState]);

  const addBotMessage = (text) => {
    setMessages(prev => [...prev, {
      type: 'bot',
      text,
      timestamp: new Date()
    }]);
  };

  const addUserMessage = (text) => {
    setMessages(prev => [...prev, {
      type: 'user',
      text,
      timestamp: new Date()
    }]);
  };

  const handleSelectCategory = async (categoryId) => {
    try {
      const category = categories.find(c => c.categoryId === categoryId);
      setSelectedCategory(category);
      addUserMessage(`I have a: ${category.name}`);

      // Call chatbot service to select category (stores selection in session)
      const result = await chatbotService.selectCategory(sessionId, categoryId);

      // Fetch knowledge article for this category from the service
      const article = await chatbotService.getKnowledgeArticle(sessionId);

      if (article && article.articleId) {
        setKnowledgeArticle(article);
        setChatState('ARTICLE_SHOWN');
        addBotMessage(`I found a solution guide for "${category.name}". Here are the troubleshooting steps:`);
      } else {
        setChatState('ASK_RAISE_TICKET');
        addBotMessage('No solution guide found. Would you like me to create a support ticket for you?');
      }
    } catch (err) {
      console.error('Error selecting category:', err);
      setChatState('ASK_RAISE_TICKET');
      addBotMessage('I can help create a support ticket for you. Would you like to proceed?');
    }
  };

  const handleStillNotWorking = async () => {
    addUserMessage("Still not working");
    setChatState('ASK_RAISE_TICKET');
    addBotMessage('I can create a support ticket for you automatically. The correct team will be assigned based on your issue type. Ready to proceed?');
  };

  const handleRaiseTicket = async () => {
    try {
      addUserMessage('Yes, create the ticket');
      const response = await chatbotService.raiseTicket(sessionId);

      if (response && response.ticketId) {
        setCreatedTicket(response);
        setChatState('TICKET_CREATED');
        addBotMessage(`✅ Your support ticket #${response.ticketId} has been created successfully!\n\nTitle: ${response.ticketTitle}\n\nYou can track it in your Tickets page. The support team will review it shortly.`);
      }
    } catch (err) {
      console.error('Error creating ticket:', err);
      addBotMessage('Sorry, there was an error creating the ticket. Please try again.');
    }
  };

  const handleDone = () => {
    onReset();
  };

  return (
    <div className="chatbot-window">
      <div className="chatbot-header">
        <h3>Support Assistant</h3>
        <button className="close-btn" onClick={onClose}>✕</button>
      </div>

      <div className="chatbot-messages">
        {messages.map((msg, idx) => (
          <ChatbotMessage key={idx} message={msg} />
        ))}
        {loading && <div className="loading-indicator">Loading...</div>}
      </div>

      <div className="chatbot-body">
        {chatState === 'WELCOME' && (
          <div className="department-selector">
            <p>Choose a department:</p>
            <div className="button-group">
              {departments.map(dept => (
                <button
                  key={dept.departmentId}
                  className="btn-option"
                  onClick={() => {
                    onSelectDepartment(dept.departmentId);
                    addUserMessage(dept.name);
                  }}
                >
                  {dept.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatState === 'CATEGORY_SELECTION' && (
          <ChatbotCategoryPicker
            categories={categories}
            onSelectCategory={handleSelectCategory}
          />
        )}

        {chatState === 'ARTICLE_SHOWN' && knowledgeArticle && (
          <ChatbotResolutionFlow
            article={knowledgeArticle}
            onStillNotWorking={handleStillNotWorking}
            onResolved={() => {
              addUserMessage('Yes, it worked!');
              addBotMessage('Great! Glad I could help. Feel free to reach out anytime you need support.');
              setChatState('SESSION_ENDED');
            }}
          />
        )}

        {chatState === 'ASK_RAISE_TICKET' && (
          <div className="ticket-decision">
            <div className="button-group">
              <button className="btn-confirm" onClick={handleRaiseTicket}>
                ✓ Create Ticket
              </button>
              <button className="btn-cancel" onClick={onClose}>
                ✕ Not Now
              </button>
            </div>
          </div>
        )}

        {chatState === 'TICKET_CREATED' && createdTicket && (
          <ChatbotTicketConfirmation
            ticket={createdTicket}
            onDone={handleDone}
          />
        )}

        {chatState === 'SESSION_ENDED' && (
          <div className="session-ended">
            <button className="btn-primary" onClick={handleDone}>
              Close Chat
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatbotWindow;
