import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import categoryService from '../services/categoryService';
import departmentService from '../services/departmentService';
import queueService from '../services/queueService';
import './CategoryForm.css';

const CategoryForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    department: null,
    queue: null,
    defaultPriority: 'MEDIUM',
    isActive: true
  });
  const [departments, setDepartments] = useState([]);
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDepartments();
    if (id) loadCategory();
  }, [id]);

  useEffect(() => {
    if (formData.department) {
      loadQueues();
    }
  }, [formData.department]);

  const loadDepartments = async () => {
    try {
      const data = await departmentService.getActiveDepartments();
      setDepartments(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadQueues = async () => {
    try {
      if (formData.department) {
        const data = await queueService.getQueuesByDepartment(formData.department.departmentId);
        setQueues(data);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const loadCategory = async () => {
    try {
      const data = await categoryService.getCategoryById(id);
      setFormData(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleDepartmentChange = (e) => {
    const deptId = e.target.value ? parseInt(e.target.value) : null;
    const dept = departments.find(d => d.departmentId === deptId);
    setFormData(prev => ({ ...prev, department: dept, queue: null }));
  };

  const handleQueueChange = (e) => {
    const queueId = e.target.value ? parseInt(e.target.value) : null;
    const queue = queues.find(q => q.queueId === queueId);
    setFormData(prev => ({ ...prev, queue }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.department || !formData.queue) {
      setError('Please select both department and queue');
      return;
    }

    try {
      setLoading(true);
      const data = {
        ...formData,
        department: { departmentId: formData.department.departmentId },
        queue: { queueId: formData.queue.queueId }
      };

      if (id) {
        await categoryService.updateCategory(id, data);
      } else {
        await categoryService.createCategory(data);
      }
      navigate('/admin/categories');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="category-form-container">
      <div className="form-header">
        <h1>{id ? 'Edit Category' : 'Create New Category'}</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="category-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Category Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., VPN Issue, Login Problem"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="department">Department *</label>
          <select
            id="department"
            value={formData.department?.departmentId || ''}
            onChange={handleDepartmentChange}
            required
          >
            <option value="">Select Department</option>
            {departments.map(d => (
              <option key={d.departmentId} value={d.departmentId}>{d.name}</option>
            ))}
          </select>
        </div>

        {formData.department && (
          <div className="form-group">
            <label htmlFor="queue">Queue *</label>
            <select
              id="queue"
              value={formData.queue?.queueId || ''}
              onChange={handleQueueChange}
              required
            >
              <option value="">Select Queue</option>
              {queues.map(q => (
                <option key={q.queueId} value={q.queueId}>{q.name}</option>
              ))}
            </select>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description || ''}
            onChange={handleChange}
            placeholder="Brief description"
            rows="3"
          />
        </div>

        <div className="form-group">
          <label htmlFor="priority">Default Priority</label>
          <select id="priority" name="defaultPriority" value={formData.defaultPriority} onChange={handleChange}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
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
            {loading ? 'Saving...' : (id ? 'Update Category' : 'Create Category')}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/categories')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CategoryForm;
