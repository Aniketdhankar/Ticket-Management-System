// Role constants
export const ROLES = {
  SUPERADMIN: 'SUPERADMIN',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  TICKET_RESOLVER: 'TICKET_RESOLVER',
  USER: 'USER',
  GUEST: 'GUEST'
};

// Priority levels
export const PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL'
};

// Ticket status
export const STATUS = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED'
};

// API base URL - backend running on port 8080
export const API_BASE_URL = 'http://localhost:8080';

// Storage keys
export const STORAGE_KEYS = {
  USER: 'user',
  SESSION: 'session'
};
