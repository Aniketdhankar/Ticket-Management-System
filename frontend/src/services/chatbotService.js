// Frontend Chatbot Service
const API_BASE_URL = 'http://localhost:8080/chatbot';

const chatbotService = {
  // Start a new chat session
  startSession: async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/session/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) throw new Error('Failed to start session');
      return await response.json();
    } catch (error) {
      console.error('Error starting chat session:', error);
      throw error;
    }
  },

  // Get existing session
  getSession: async (sessionId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/session/${sessionId}`, {
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to fetch session');
      return await response.json();
    } catch (error) {
      console.error('Error fetching session:', error);
      throw error;
    }
  },

  // Select a category in the chat
  selectCategory: async (sessionId, categoryId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/session/${sessionId}/select-category`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ categoryId }),
      });

      if (!response.ok) throw new Error('Failed to select category');
      return await response.json();
    } catch (error) {
      console.error('Error selecting category:', error);
      throw error;
    }
  },

  // Get knowledge article for the session
  getKnowledgeArticle: async (sessionId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/session/${sessionId}/knowledge`, {
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to fetch knowledge article');
      return await response.json();
    } catch (error) {
      console.error('Error fetching knowledge article:', error);
      throw error;
    }
  },

  // Mark session as resolved or unresolved
  markResolved: async (sessionId, resolved) => {
    try {
      const response = await fetch(`${API_BASE_URL}/session/${sessionId}/mark-resolved`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ resolved }),
      });

      if (!response.ok) throw new Error('Failed to mark resolved');
      return await response.json();
    } catch (error) {
      console.error('Error marking resolved:', error);
      throw error;
    }
  },

  // Create ticket from unresolved chat session
  raiseTicket: async (sessionId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/session/${sessionId}/raise-ticket`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to raise ticket');
      return await response.json();
    } catch (error) {
      console.error('Error raising ticket:', error);
      throw error;
    }
  },
};

export default chatbotService;
