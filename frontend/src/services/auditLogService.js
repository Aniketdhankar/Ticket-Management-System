import axios from './api';

export const getTicketAuditLogs = async (ticketId) => {
  const response = await axios.get(`/audit-logs/ticket/${ticketId}`);
  return response.data;
};

export const getUserAuditLogs = async (userId) => {
  const response = await axios.get(`/audit-logs/user/${userId}`);
  return response.data;
};

export const getRecentAuditLogs = async () => {
  const response = await axios.get('/audit-logs/recent');
  return response.data;
};
