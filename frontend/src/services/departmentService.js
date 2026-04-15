// Frontend Department Service
const API_BASE_URL = 'http://localhost:8080/departments';

const departmentService = {
  // Get all departments
  getAllDepartments: async () => {
    try {
      const response = await fetch(API_BASE_URL, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch departments');
      return await response.json();
    } catch (error) {
      console.error('Error fetching departments:', error);
      throw error;
    }
  },

  // Get active departments
  getActiveDepartments: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/active`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch active departments');
      return await response.json();
    } catch (error) {
      console.error('Error fetching active departments:', error);
      throw error;
    }
  },

  // Get department by ID
  getDepartmentById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch department');
      return await response.json();
    } catch (error) {
      console.error('Error fetching department:', error);
      throw error;
    }
  },

  // Create department
  createDepartment: async (department) => {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(department),
      });
      if (!response.ok) throw new Error('Failed to create department');
      return await response.json();
    } catch (error) {
      console.error('Error creating department:', error);
      throw error;
    }
  },

  // Update department
  updateDepartment: async (id, department) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(department),
      });
      if (!response.ok) throw new Error('Failed to update department');
      return await response.json();
    } catch (error) {
      console.error('Error updating department:', error);
      throw error;
    }
  },

  // Delete department
  deleteDepartment: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to delete department');
      return response.status === 204;
    } catch (error) {
      console.error('Error deleting department:', error);
      throw error;
    }
  },
};

export default departmentService;
