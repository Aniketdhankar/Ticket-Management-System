// Frontend Queue Service
const API_BASE_URL = 'http://localhost:8080/queues';

const queueService = {
  // Get all queues
  getAllQueues: async () => {
    try {
      const response = await fetch(API_BASE_URL, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch queues');
      return await response.json();
    } catch (error) {
      console.error('Error fetching queues:', error);
      throw error;
    }
  },

  // Get active queues
  getActiveQueues: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/active`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch active queues');
      return await response.json();
    } catch (error) {
      console.error('Error fetching active queues:', error);
      throw error;
    }
  },

  // Get queues by department
  getQueuesByDepartment: async (departmentId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/department/${departmentId}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch queues for department');
      return await response.json();
    } catch (error) {
      console.error('Error fetching queues:', error);
      throw error;
    }
  },

  // Get queue by ID
  getQueueById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch queue');
      return await response.json();
    } catch (error) {
      console.error('Error fetching queue:', error);
      throw error;
    }
  },

  // Create queue
  createQueue: async (queue) => {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(queue),
      });
      if (!response.ok) throw new Error('Failed to create queue');
      return await response.json();
    } catch (error) {
      console.error('Error creating queue:', error);
      throw error;
    }
  },

  // Update queue
  updateQueue: async (id, queue) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(queue),
      });
      if (!response.ok) throw new Error('Failed to update queue');
      return await response.json();
    } catch (error) {
      console.error('Error updating queue:', error);
      throw error;
    }
  },

  // Delete queue
  deleteQueue: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to delete queue');
      return response.status === 204;
    } catch (error) {
      console.error('Error deleting queue:', error);
      throw error;
    }
  },
};

export default queueService;
