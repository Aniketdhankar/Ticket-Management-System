import { ROLES } from './constants';

// Check if user has permission to perform action
export const hasPermission = (userRole, requiredRoles) => {
  if (!userRole) return false;
  if (!requiredRoles || requiredRoles.length === 0) return true;
  return requiredRoles.includes(userRole);
};

// Get role level (for hierarchy comparison)
export const getRoleLevel = (role) => {
  const levels = {
    [ROLES.SUPERADMIN]: 5,
    [ROLES.ADMIN]: 4,
    [ROLES.MANAGER]: 3,
    [ROLES.TICKET_RESOLVER]: 2,
    [ROLES.USER]: 1,
    [ROLES.GUEST]: 0
  };
  return levels[role] || 0;
};

// Check if user can create specific role
export const canCreateRole = (userRole, targetRole) => {
  return getRoleLevel(userRole) > getRoleLevel(targetRole);
};

// Format date
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleString();
};

// Get priority badge color
export const getPriorityColor = (priority) => {
  const colors = {
    LOW: '#28a745',
    MEDIUM: '#ffc107',
    HIGH: '#fd7e14',
    CRITICAL: '#dc3545'
  };
  return colors[priority] || '#6c757d';
};

// Get status badge color
export const getStatusColor = (status) => {
  const colors = {
    OPEN: '#007bff',
    IN_PROGRESS: '#ffc107',
    RESOLVED: '#28a745',
    CLOSED: '#6c757d'
  };
  return colors[status] || '#6c757d';
};
