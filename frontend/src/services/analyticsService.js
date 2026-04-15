import axios from './api';

export const getAnalyticsStats = async () => {
  const response = await axios.get('/analytics/stats');
  return response.data;
};

export const getTicketsByStatus = async () => {
  const response = await axios.get('/analytics/by-status');
  return response.data;
};

export const getTicketsByPriority = async () => {
  const response = await axios.get('/analytics/by-priority');
  return response.data;
};

export const getTicketsOverTime = async (days = 30) => {
  const response = await axios.get(`/analytics/over-time?days=${days}`);
  return response.data;
};

export const getTeamPerformance = async () => {
  const response = await axios.get('/analytics/team-performance');
  return response.data;
};
