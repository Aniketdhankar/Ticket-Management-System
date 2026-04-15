// Frontend Category Service
const API_BASE_URL = 'http://localhost:8080/categories';

const categoryService = {
  // Get all categories
  getAllCategories: async () => {
    try {
      const response = await fetch(API_BASE_URL, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch categories');
      return await response.json();
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  // Get active categories
  getActiveCategories: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/active`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch active categories');
      return await response.json();
    } catch (error) {
      console.error('Error fetching active categories:', error);
      throw error;
    }
  },

  // Get categories by queue
  getCategoriesByQueue: async (queueId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/queue/${queueId}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch categories for queue');
      return await response.json();
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  // Get category by ID
  getCategoryById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch category');
      return await response.json();
    } catch (error) {
      console.error('Error fetching category:', error);
      throw error;
    }
  },

  // Create category
  createCategory: async (category) => {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(category),
      });
      if (!response.ok) throw new Error('Failed to create category');
      return await response.json();
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  },

  // Update category
  updateCategory: async (id, category) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(category),
      });
      if (!response.ok) throw new Error('Failed to update category');
      return await response.json();
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  },

  // Delete category
  deleteCategory: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to delete category');
      return response.status === 204;
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  },
};

export default categoryService;
