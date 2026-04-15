import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import departmentService from '../services/departmentService';
import { ROLES } from '../utils/constants';
import './DepartmentList.css';

const DepartmentList = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();
  const userRole = user?.role?.roleName;

  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true);
      const data = await departmentService.getAllDepartments();
      setDepartments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await departmentService.deleteDepartment(id);
        fetchDepartments();
      } catch (err) {
        alert('Failed to delete department: ' + err.message);
      }
    }
  };

  if (loading) return <div className="loading">Loading departments...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="department-list-container">
      <div className="header">
        <h1>Departments</h1>
        <button className="btn btn-primary" onClick={() => navigate('/admin/departments/new')}>
          + Create Department
        </button>
      </div>

      <div className="table-container">
        <table className="department-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Status</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {departments.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-data">No departments found</td>
              </tr>
            ) : (
              departments.map((dept) => (
                <tr key={dept.departmentId}>
                  <td>{dept.departmentId}</td>
                  <td><strong>{dept.name}</strong></td>
                  <td>{dept.description || 'N/A'}</td>
                  <td>
                    <span className={`status-badge ${dept.isActive ? 'active' : 'inactive'}`}>
                      {dept.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>{new Date(dept.createdAt).toLocaleDateString()}</td>
                  <td className="actions">
                    <button className="btn btn-sm btn-info" onClick={() => navigate(`/admin/departments/${dept.departmentId}`)}>
                      View
                    </button>
                    <button className="btn btn-sm btn-warning" onClick={() => navigate(`/admin/departments/edit/${dept.departmentId}`)}>
                      Edit
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(dept.departmentId)}>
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

export default DepartmentList;
