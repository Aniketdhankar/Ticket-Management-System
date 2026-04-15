import api from './api';

// Add comment to ticket
export const addComment = async (ticketId, content, commentType = 'INTERNAL') => {
  const response = await api.post(`/tickets/${ticketId}/comments`, { content, commentType });
  return response.data;
};

// Get all comments for a ticket
export const getComments = async (ticketId, type = null) => {
  const url = type ? `/tickets/${ticketId}/comments?type=${type}` : `/tickets/${ticketId}/comments`;
  const response = await api.get(url);
  return response.data;
};
