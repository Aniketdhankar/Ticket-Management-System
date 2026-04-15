import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createUser, getUserById, updateUser } from '../services/userService';
import { ROLES } from '../utils/constants';
import { canCreateRole } from '../utils/helpers';
import './UserForm.css';

const UserForm = () => {
  const { id } = useParams();
  const isEditMode = !!id;
  const { user } = useAuth();
  const navigate = useNavigate();
  const userRole = user?.role?.roleName;
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    roleName: userRole === ROLES.MANAGER ? ROLES.TICKET_RESOLVER : ROLES.USER
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditMode) {
      fetchUser();
    }
  }, [id]);

  const fetchUser = async () => {
    try {
      const data = await getUserById(id);
      setFormData({
        name: data.name,
        email: data.email,
        phone: data.phone || '',
        password: '',
        roleName: data.role.roleName
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: { roleName: formData.roleName }
      };

      if (isEditMode) {
        // Update (name and phone only)
        await updateUser(id, {
          name: formData.name,
          phone: formData.phone
        });
      } else {
        // Create (include password)
        if (!formData.password) {
          setError('Password is required for new users');
          setLoading(false);
          return;
        }
        userData.password = formData.password;
        await createUser(userData);
      }

      navigate('/users');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Get available roles based on current user's role
  const getAvailableRoles = () => {
    // MANAGER can only create TICKET_RESOLVER
    if (userRole === ROLES.MANAGER) {
      return [ROLES.TICKET_RESOLVER];
    }
    
    // Other roles use the canCreateRole helper
    return Object.values(ROLES).filter(role => 
      canCreateRole(userRole, role)
    );
  };

  return (
    <div className="form-container">
      <div className="form-box">
        <h1>{isEditMode ? 'Edit User' : 'Create New User'}</h1>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="text"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled={isEditMode}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          {!isEditMode && (
            <>
              <div className="form-group">
                <label htmlFor="password">Password *</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required={!isEditMode}
                />
              </div>

              <div className="form-group">
                <label htmlFor="roleName">Role *</label>
                <select
                  id="roleName"
                  name="roleName"
                  value={formData.roleName}
                  onChange={handleChange}
                  required
                >
                  {getAvailableRoles().map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {isEditMode && (
            <div className="form-group">
              <label>Role</label>
              <input
                type="text"
                value={formData.roleName}
                disabled
                className="disabled-input"
              />
              <small>Role cannot be changed after creation</small>
            </div>
          )}

          <div className="form-actions">
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => navigate('/users')}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : (isEditMode ? 'Update User' : 'Create User')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;
