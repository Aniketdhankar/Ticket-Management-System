import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAllUsers, deleteUser } from '../services/userService';
import { ROLES } from '../utils/constants';
import { canCreateRole } from '../utils/helpers';
import './UserList.css';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { user } = useAuth();
  const navigate = useNavigate();
  const userRole = user?.role?.roleName;

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAllUsers();
      
      // Filter to show only TICKET_RESOLVER for MANAGER
      if (userRole === ROLES.MANAGER) {
        const resolvers = data.filter(u => u.role?.roleName === 'TICKET_RESOLVER');
        setUsers(resolvers);
      } else {
        setUsers(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userRole]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDelete = async (userId, targetUserRole) => {
    if (!canCreateRole(userRole, targetUserRole)) {
      alert('You cannot delete users with equal or higher roles');
      return;
    }

    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser(userId);
        fetchUsers();
      } catch (err) {
        alert('Failed to delete user: ' + err.message);
      }
    }
  };

  if (loading) return <div className="loading">Loading users...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="user-list-container">
      <div className="header">
        <h1>{userRole === ROLES.MANAGER ? 'Ticket Resolver Management' : 'User Management'}</h1>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/users/new')}
        >
          {userRole === ROLES.MANAGER ? '+ Create Ticket Resolver' : '+ Create User'}
        </button>
      </div>

      <div className="table-container">
        <table className="user-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="7" className="no-data">No users found</td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.userid}>
                  <td>{u.userid}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || 'N/A'}</td>
                  <td>
                    <span className={`role-badge role-${u.role?.roleName}`}>
                      {u.role?.roleName}
                    </span>
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="actions">
                    <button
                      className="btn btn-sm btn-info"
                      onClick={() => navigate(`/users/${u.userid}`)}
                    >
                      View
                    </button>
                    <button
                      className="btn btn-sm btn-warning"
                      onClick={() => navigate(`/users/edit/${u.userid}`)}
                      disabled={!canCreateRole(userRole, u.role?.roleName)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(u.userid, u.role?.roleName)}
                      disabled={!canCreateRole(userRole, u.role?.roleName)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserList;
