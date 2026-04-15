import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../utils/helpers';

const RoleBasedRender = ({ children, allowedRoles = [] }) => {
  const { user } = useAuth();
  const userRole = user?.role?.roleName;

  if (!hasPermission(userRole, allowedRoles)) {
    return null;
  }

  return <>{children}</>;
};

export default RoleBasedRender;
