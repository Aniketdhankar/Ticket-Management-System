import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import departmentService from '../services/departmentService';
import './DepartmentForm.css';

const DepartmentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', description: '', isActive: true });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      loadDepartment();
    }
  }, [id]);

  const loadDepartment = async () => {
    try {
      setLoading(true);
      const data = await departmentService.getDepartmentById(id);
      setFormData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (id) {
        await departmentService.updateDepartment(id, formData);
      } else {
        await departmentService.createDepartment(formData);
      }
      navigate('/admin/departments');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="department-form-container">
      <div className="form-header">
        <h1>{id ? 'Edit Department' : 'Create New Department'}</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="department-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Department Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., IT, Finance, Operations"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description || ''}
            onChange={handleChange}
            placeholder="Brief description of the department"
            rows="4"
          />
        </div>

        <div className="form-group form-checkbox">
          <input
            type="checkbox"
            id="isActive"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
          />
          <label htmlFor="isActive">Active</label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : (id ? 'Update Department' : 'Create Department')}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/departments')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default DepartmentForm;
