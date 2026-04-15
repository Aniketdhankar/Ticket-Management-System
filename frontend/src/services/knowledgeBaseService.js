// Frontend Knowledge Base Service
const API_BASE_URL = 'http://localhost:8080/knowledge';

const knowledgeBaseService = {
  // Get all articles
  getAllArticles: async () => {
    try {
      const response = await fetch(API_BASE_URL, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch articles');
      return await response.json();
    } catch (error) {
      console.error('Error fetching articles:', error);
      throw error;
    }
  },

  // Get active articles
  getActiveArticles: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/active`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch active articles');
      return await response.json();
    } catch (error) {
      console.error('Error fetching active articles:', error);
      throw error;
    }
  },

  // Get article by ID
  getArticleById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch article');
      return await response.json();
    } catch (error) {
      console.error('Error fetching article:', error);
      throw error;
    }
  },

  // Get articles by category
  getArticlesByCategory: async (categoryId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/category/${categoryId}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch articles for category');
      return await response.json();
    } catch (error) {
      console.error('Error fetching articles:', error);
      throw error;
    }
  },

  // Search articles by keyword
  searchArticles: async (keyword) => {
    try {
      const response = await fetch(`${API_BASE_URL}/search?keyword=${encodeURIComponent(keyword)}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to search articles');
      return await response.json();
    } catch (error) {
      console.error('Error searching articles:', error);
      throw error;
    }
  },

  // Create article
  createArticle: async (article) => {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(article),
      });
      if (!response.ok) throw new Error('Failed to create article');
      return await response.json();
    } catch (error) {
      console.error('Error creating article:', error);
      throw error;
    }
  },

  // Update article
  updateArticle: async (id, article) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(article),
      });
      if (!response.ok) throw new Error('Failed to update article');
      return await response.json();
    } catch (error) {
      console.error('Error updating article:', error);
      throw error;
    }
  },

  // Delete article
  deleteArticle: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to delete article');
      return response.status === 204;
    } catch (error) {
      console.error('Error deleting article:', error);
      throw error;
    }
  },
};

export default knowledgeBaseService;
