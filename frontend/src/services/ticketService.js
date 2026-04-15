import api from './api';

// Get all tickets (with pagination)
export const getAllTickets = async (page = 0, size = 10) => {
  const response = await api.get('/tickets', {
    params: { page, size }
  });
  return response.data;
};

// Get ticket by ID
export const getTicketById = async (ticketId) => {
  const response = await api.get(`/tickets/${ticketId}`);
  return response.data;
};

// Create ticket
export const createTicket = async (ticketData) => {
  const response = await api.post('/tickets', ticketData);
  return response.data;
};

// Update ticket
export const updateTicket = async (ticketId, ticketData) => {
  const response = await api.put(`/tickets/${ticketId}`, ticketData);
  return response.data;
};

// Delete ticket
export const deleteTicket = async (ticketId) => {
  const response = await api.delete(`/tickets/${ticketId}`);
  return response.data;
};

// Assign ticket to resolver (MANAGER only)
export const assignTicket = async (ticketId, resolverId) => {
  const response = await api.put(`/tickets/${ticketId}/assign/${resolverId}`);
  return response.data;
};

// Update ticket status
export const updateTicketStatus = async (ticketId, status) => {
  const response = await api.put(`/tickets/${ticketId}/status`, { status });
  return response.data;
};

// Get ticket status
export const getTicketStatus = async (ticketId) => {
  const response = await api.get(`/tickets/${ticketId}/status`);
  return response.data;
};

// Get dashboard statistics
export const getDashboardStats = async () => {
  const response = await api.get('/tickets/dashboard/stats');
  return response.data;
};
