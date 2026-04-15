import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import queueService from '../services/queueService';
import departmentService from '../services/departmentService';
import './QueueForm.css';

const QueueForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    department: null,
    name: '',
    description: '',
    isActive: true
  });
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDepartments();
    if (id) loadQueue();
  }, [id]);

  const loadDepartments = async () => {
    try {
      const data = await departmentService.getActiveDepartments();
      setDepartments(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadQueue = async () => {
    try {
      const data = await queueService.getQueueById(id);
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
    setFormData(prev => ({ ...prev, department: dept }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.department) {
      setError('Please select a department');
      return;
    }

    try {
      setLoading(true);
      const data = {
        ...formData,
        department: { departmentId: formData.department.departmentId }
      };

      if (id) {
        await queueService.updateQueue(id, data);
      } else {
        await queueService.createQueue(data);
      }
      navigate('/admin/queues');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="queue-form-container">
      <div className="form-header">
        <h1>{id ? 'Edit Queue' : 'Create New Queue'}</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="queue-form" onSubmit={handleSubmit}>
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

        <div className="form-group">
          <label htmlFor="name">Queue Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., Technical Support, Payment Support"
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
            placeholder="Brief description of the queue"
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
            {loading ? 'Saving...' : (id ? 'Update Queue' : 'Create Queue')}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/queues')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default QueueForm;
