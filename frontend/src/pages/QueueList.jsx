import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import queueService from '../services/queueService';
import departmentService from '../services/departmentService';
import './QueueList.css';

const QueueList = () => {
  const [queues, setQueues] = useState([]);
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

      const queues = await queueService.getActiveQueues();
      setQueues(queues);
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
    if (window.confirm('Delete this queue?')) {
      try {
        await queueService.deleteQueue(id);
        fetchData();
      } catch (err) {
        alert('Failed to delete: ' + err.message);
      }
    }
  };

  const displayedQueues = selectedDept
    ? queues.filter(q => q.department && q.department.departmentId === selectedDept)
    : queues;

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="queue-list-container">
      <div className="header">
        <h1>Support Queues</h1>
        <button className="btn btn-primary" onClick={() => navigate('/admin/queues/new')}>
          + Create Queue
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
        <table className="queue-table">
          <thead>
            <tr>
              <th>Queue Name</th>
              <th>Department</th>
              <th>Description</th>
              <th>Status</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayedQueues.length === 0 ? (
              <tr><td colSpan="6" className="no-data">No queues found</td></tr>
            ) : (
              displayedQueues.map(q => (
                <tr key={q.queueId}>
                  <td><strong>{q.name}</strong></td>
                  <td>{q.department?.name || 'N/A'}</td>
                  <td>{q.description ? q.description.substring(0, 40) + '...' : 'N/A'}</td>
                  <td><span className={`status-badge ${q.isActive ? 'active' : 'inactive'}`}>{q.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>{new Date(q.createdAt).toLocaleDateString()}</td>
                  <td className="actions">
                    <button className="btn btn-sm btn-warning" onClick={() => navigate(`/admin/queues/edit/${q.queueId}`)}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(q.queueId)}>Delete</button>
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

export default QueueList;
