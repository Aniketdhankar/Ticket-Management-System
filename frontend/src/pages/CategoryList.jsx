import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import categoryService from '../services/categoryService';
import queueService from '../services/queueService';
import departmentService from '../services/departmentService';
import './CategoryList.css';

const CategoryList = () => {
  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const depts = await departmentService.getActiveDepartments();
      setDepartments(depts);

      const cats = await categoryService.getActiveCategories();
      setCategories(cats);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id) => {
    if (window.confirm('Delete this category?')) {
      try {
        await categoryService.deleteCategory(id);
        fetchData();
      } catch (err) {
        alert('Failed to delete: ' + err.message);
      }
    }
  };

  const displayedCategories = selectedDept
    ? categories.filter(c => c.department && c.department.departmentId === selectedDept)
    : categories;

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="category-list-container">
      <div className="header">
        <h1>Complaint Categories</h1>
        <button className="btn btn-primary" onClick={() => navigate('/admin/categories/new')}>
          + Create Category
        </button>
      </div>

      <div className="filter-section">
        <label>Filter by Department:</label>
        <select value={selectedDept || ''} onChange={(e) => setSelectedDept(e.target.value ? parseInt(e.target.value) : null)}>
          <option value="">All Departments</option>
          {departments.map(d => (
            <option key={d.departmentId} value={d.departmentId}>{d.name}</option>
          ))}
        </select>
      </div>

      <div className="table-container">
        <table className="category-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Department</th>
              <th>Queue</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayedCategories.length === 0 ? (
              <tr><td colSpan="6" className="no-data">No categories found</td></tr>
            ) : (
              displayedCategories.map(cat => (
                <tr key={cat.categoryId}>
                  <td><strong>{cat.name}</strong></td>
                  <td>{cat.department?.name || 'N/A'}</td>
                  <td>{cat.queue?.name || 'N/A'}</td>
                  <td><span className="priority-badge">{cat.defaultPriority}</span></td>
                  <td><span className={`status-badge ${cat.isActive ? 'active' : 'inactive'}`}>{cat.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td className="actions">
                    <button className="btn btn-sm btn-warning" onClick={() => navigate(`/admin/categories/edit/${cat.categoryId}`)}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(cat.categoryId)}>Delete</button>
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

export default CategoryList;
