import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getTicketById, updateTicket, deleteTicket, assignTicket, updateTicketStatus } from '../services/ticketService';
import { getResolvers } from '../services/userService';
import { addComment, getComments } from '../services/commentService';
import { ROLES, PRIORITY, STATUS } from '../utils/constants';
import { getPriorityColor, getStatusColor } from '../utils/helpers';
import ActivityTimeline from '../components/ActivityTimeline';
import './TicketDetails.css';

const TicketDetails = () => {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [resolvers, setResolvers] = useState([]);
  const [comments, setComments] = useState([]);
  const [userComments, setUserComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedResolver, setSelectedResolver] = useState('');
  const [formData, setFormData] = useState({});
  const [commentText, setCommentText] = useState('');
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [userCommentText, setUserCommentText] = useState('');
  const [showUserCommentBox, setShowUserCommentBox] = useState(false);
  
  const { user } = useAuth();
  const navigate = useNavigate();
  const userRole = user?.role?.roleName;

  useEffect(() => {
    fetchTicket();
    fetchComments();
    fetchUserComments();
    if (userRole === ROLES.MANAGER || userRole === ROLES.ADMIN || userRole === ROLES.SUPERADMIN) {
      fetchResolvers();
    }
  }, [id]);

  const fetchTicket = async () => {
    try {
      const data = await getTicketById(id);
      setTicket(data);
      setFormData({
        title: data.title,
        description: data.description,
        priority: data.priority,
        status: data.status,
        assignedTo: data.assignedTo?.userid || ''
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchResolvers = async () => {
    try {
      const data = await getResolvers();
      setResolvers(data);
    } catch (err) {
      console.error('Failed to fetch resolvers:', err);
    }
  };

  const fetchComments = async () => {
    try {
      const data = await getComments(id, 'INTERNAL');
      setComments(data);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    }
  };

  const fetchUserComments = async () => {
    try {
      const data = await getComments(id, 'USER');
      setUserComments(data);
    } catch (err) {
      console.error('Failed to fetch user comments:', err);
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) {
      alert('Please enter a comment');
      return;
    }

    try {
      await addComment(id, commentText, 'INTERNAL');
      setCommentText('');
      setShowCommentBox(false);
      fetchComments();
    } catch (err) {
      alert('Failed to add comment: ' + err.message);
    }
  };

  const handleAddUserComment = async () => {
    if (!userCommentText.trim()) {
      alert('Please enter a comment');
      return;
    }

    try {
      await addComment(id, userCommentText, 'USER');
      setUserCommentText('');
      setShowUserCommentBox(false);
      fetchUserComments();
    } catch (err) {
      alert('Failed to add comment: ' + err.message);
    }
  };

  const handleAssignTicket = async () => {
    if (!selectedResolver) {
      alert('Please select a resolver');
      return;
    }
    
    try {
      await assignTicket(id, selectedResolver);
      setShowAssignModal(false);
      setSelectedResolver('');
      fetchTicket();
    } catch (err) {
      alert('Failed to assign ticket: ' + err.message);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await updateTicketStatus(id, newStatus);
      fetchTicket();
      fetchComments(); // Refresh comments after status change
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdate = async () => {
    try {
      const updateData = {
        title: formData.title,
        description: formData.description
      };

      // Only MANAGER/ADMIN/SUPERADMIN can update priority
      if (userRole === ROLES.MANAGER || userRole === ROLES.ADMIN || userRole === ROLES.SUPERADMIN) {
        updateData.priority = formData.priority;
      }

      await updateTicket(id, updateData);
      setEditMode(false);
      fetchTicket();
    } catch (err) {
      alert('Failed to update ticket: ' + err.message);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      try {
        await deleteTicket(id);
        navigate('/tickets');
      } catch (err) {
        alert('Failed to delete ticket: ' + err.message);
      }
    }
  };

  const canEdit = () => {
    if (ticket?.status === STATUS.CLOSED) return false;
    
    if (userRole === ROLES.USER || userRole === ROLES.GUEST) {
      return ticket?.createdBy?.userid === user?.userid;
    }
    return [ROLES.ADMIN, ROLES.MANAGER, ROLES.SUPERADMIN].includes(userRole);
  };

  const canDelete = () => {
    return userRole === ROLES.SUPERADMIN;
  };

  const canAssign = () => {
    return (userRole === ROLES.MANAGER || userRole === ROLES.ADMIN || userRole === ROLES.SUPERADMIN) && ticket?.status !== STATUS.CLOSED;
  };

  const canChangeStatus = () => {
    if (ticket?.status === STATUS.CLOSED) return false;
    
    if (userRole === ROLES.TICKET_RESOLVER) {
      return ticket?.assignedTo?.userid === user?.userid;
    }
    return userRole === ROLES.MANAGER || userRole === ROLES.ADMIN || userRole === ROLES.SUPERADMIN;
  };

  if (loading) return <div className="loading">Loading ticket...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!ticket) return <div className="error">Ticket not found</div>;

  return (
    <div className="ticket-details-container">
      <div className="ticket-header">
        <h1>Ticket #{ticket.ticketId}</h1>
        <div className="ticket-actions">
          {canAssign() && (
            <button className="btn btn-success" onClick={() => setShowAssignModal(true)}>
              {ticket.assignedTo ? 'Reassign' : 'Assign'} Ticket
            </button>
          )}
          {!editMode && canEdit() && ticket?.status !== STATUS.CLOSED && (
            <button className="btn btn-warning" onClick={() => setEditMode(true)}>
              Edit
            </button>
          )}
          {canDelete() && (
            <button className="btn btn-danger" onClick={handleDelete}>
              Delete
            </button>
          )}
          <button className="btn btn-secondary" onClick={() => navigate('/tickets')}>
            Back to List
          </button>
        </div>
      </div>

      <div className="ticket-content">
        {editMode ? (
          <div className="edit-form">
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleChange}
                rows="5"
              />
            </div>

            {(userRole === ROLES.MANAGER || userRole === ROLES.ADMIN || userRole === ROLES.SUPERADMIN) && (
              <div className="form-group">
                <label>Priority</label>
                <select name="priority" value={formData.priority} onChange={handleChange}>
                  {Object.values(PRIORITY).map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-actions">
              <button className="btn btn-secondary" onClick={() => setEditMode(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleUpdate}>
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="ticket-info">
            <div className="info-row">
              <span className="label">Title:</span>
              <span className="value">{ticket.title}</span>
            </div>

            <div className="info-row">
              <span className="label">Description:</span>
              <span className="value">{ticket.description || 'No description'}</span>
            </div>

            <div className="info-row">
              <span className="label">Priority:</span>
              <span 
                className="badge"
                style={{ backgroundColor: getPriorityColor(ticket.priority) }}
              >
                {ticket.priority}
              </span>
            </div>

            <div className="info-row">
              <span className="label">Status:</span>
              <span 
                className="badge"
                style={{ backgroundColor: getStatusColor(ticket.status) }}
              >
                {ticket.status}
              </span>
            </div>

            <div className="info-row">
              <span className="label">Created By:</span>
              <span className="value">{ticket.createdBy?.name} ({ticket.createdBy?.email})</span>
            </div>

            <div className="info-row">
              <span className="label">Department:</span>
              <span className="value">{ticket.department?.name || <span style={{color: '#999'}}>Not Set</span>}</span>
            </div>

            <div className="info-row">
              <span className="label">Queue:</span>
              <span className="value">{ticket.queue?.name || <span style={{color: '#999'}}>Not Set</span>}</span>
            </div>

            <div className="info-row">
              <span className="label">Category:</span>
              <span className="value">{ticket.category?.name || <span style={{color: '#999'}}>Not Set</span>}</span>
            </div>

            <div className="info-row">
              <span className="label">Source:</span>
              <span style={{
                backgroundColor: ticket.source === 'CHATBOT' ? '#e3f2fd' : '#f5f5f5',
                color: ticket.source === 'CHATBOT' ? '#1976d2' : '#333',
                padding: '4px 8px',
                borderRadius: '4px',
                display: 'inline-block'
              }}>
                {ticket.source || 'CUSTOMER_PORTAL'}
              </span>
            </div>

            {ticket.isAutoCreated && (
              <div className="info-row">
                <span className="label">Auto-Created:</span>
                <span style={{
                  backgroundColor: '#c8e6c9',
                  color: '#2e7d32',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  display: 'inline-block'
                }}>
                  ✓ Yes
                </span>
              </div>
            )}


        {/* Status Update Buttons */}
        {!editMode && canChangeStatus() && (
          <div className="status-actions">
            <h3>Update Status:</h3>
            <div className="status-buttons">
              {userRole === ROLES.TICKET_RESOLVER && (
                <>
                  {ticket.status === STATUS.OPEN && (
                    <button 
                      className="btn btn-info"
                      onClick={() => handleStatusChange(STATUS.IN_PROGRESS)}
                    >
                      Start Working (In Progress)
                    </button>
                  )}
                  {ticket.status === STATUS.IN_PROGRESS && (
                    <button 
                      className="btn btn-success"
                      onClick={() => handleStatusChange(STATUS.PENDING_APPROVAL)}
                    >
                      Mark as Pending Approval
                    </button>
                  )}
                </>
              )}
              
              {(userRole === ROLES.MANAGER || userRole === ROLES.ADMIN || userRole === ROLES.SUPERADMIN) && (
                <>
                  {ticket.status !== STATUS.CLOSED && (
                    <button 
                      className="btn btn-success"
                      onClick={() => handleStatusChange(STATUS.CLOSED)}
                    >
                      Close Ticket
                    </button>
                  )}
                  {ticket.status === STATUS.PENDING_APPROVAL && (
                    <button 
                      className="btn btn-warning"
                      onClick={() => handleStatusChange(STATUS.IN_PROGRESS)}
                    >
                      Send Back to In Progress
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* Assignment Modal */}
        {showAssignModal && (
          <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>{ticket.assignedTo ? 'Reassign' : 'Assign'} Ticket</h2>
              <div className="form-group">
                <label>Select Resolver:</label>
                <select 
                  value={selectedResolver} 
                  onChange={(e) => setSelectedResolver(e.target.value)}
                  className="form-control"
                >
                  <option value="">-- Select Resolver --</option>
                  {resolvers.map(resolver => (
                    <option key={resolver.userid} value={resolver.userid}>
                      {resolver.name} ({resolver.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button className="btn btn-secondary" onClick={() => setShowAssignModal(false)}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleAssignTicket}>
                  Assign
                </button>
              </div>
            </div>
          </div>
        )}
            <div className="info-row">
              <span className="label">Assigned To:</span>
              <span className="value">
                {ticket.assignedTo ? `${ticket.assignedTo.name} (${ticket.assignedTo.email})` : 'Unassigned'}
              </span>
            </div>

            <div className="info-row">
              <span className="label">Created At:</span>
              <span className="value">{new Date(ticket.createdAt).toLocaleString()}</span>
            </div>

            <div className="info-row">
              <span className="label">Updated At:</span>
              <span className="value">{new Date(ticket.updatedAt).toLocaleString()}</span>
            </div>
          </div>
        )}
      </div>

      {/* Internal Comments Section (For Managers/Admins) */}
      {(userRole === ROLES.MANAGER || userRole === ROLES.ADMIN || userRole === ROLES.SUPERADMIN || userRole === ROLES.TICKET_RESOLVER) && (
        <div className="ticket-card">
          <div className="card-header">
            <h3>💬 Internal Comments (Staff Only)</h3>
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => setShowCommentBox(!showCommentBox)}
            >
              {showCommentBox ? 'Cancel' : 'Add Comment'}
            </button>
          </div>

          {showCommentBox && (
            <div className="comment-box">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Type your internal comment here (visible to managers/admins only)..."
                rows="4"
                className="comment-textarea"
              />
              <button className="btn btn-primary" onClick={handleAddComment}>
                Post Internal Comment
              </button>
            </div>
          )}

          <div className="comments-list">
            {comments.length === 0 ? (
              <p className="no-comments">No internal comments yet</p>
            ) : (
              comments.map(comment => (
                <div key={comment.commentId} className="comment-item">
                  <div className="comment-header">
                    <div className="comment-author">
                      <div className="author-avatar">
                        {comment.createdBy?.name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <div className="author-info">
                        <span className="author-name">{comment.createdBy?.name}</span>
                        <span className="author-role">{comment.createdBy?.role?.roleName}</span>
                      </div>
                    </div>
                    <span className="comment-time">
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="comment-content">
                    {comment.content}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* User Communication Section (Resolver ↔ User) */}
      <div className="ticket-card">
        <div className="card-header">
          <h3>💬 {userRole === ROLES.TICKET_RESOLVER ? 'Communication with User' : 'Messages'}</h3>
          {(userRole === ROLES.TICKET_RESOLVER || userRole === ROLES.USER || userRole === ROLES.GUEST) && (
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => setShowUserCommentBox(!showUserCommentBox)}
            >
              {showUserCommentBox ? 'Cancel' : 'Add Message'}
            </button>
          )}
        </div>

        {showUserCommentBox && (
          <div className="comment-box">
            <textarea
              value={userCommentText}
              onChange={(e) => setUserCommentText(e.target.value)}
              placeholder={userRole === ROLES.TICKET_RESOLVER ? "Type your message to the ticket creator..." : "Type your message to the resolver..."}
              rows="4"
              className="comment-textarea"
            />
            <button className="btn btn-primary" onClick={handleAddUserComment}>
              Send Message
            </button>
          </div>
        )}

        <div className="comments-list">
          {userComments.length === 0 ? (
            <p className="no-comments">No messages yet</p>
          ) : (
            userComments.map(comment => (
              <div key={comment.commentId} className="comment-item">
                <div className="comment-header">
                  <div className="comment-author">
                    <div className="author-avatar">
                      {comment.createdBy?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="author-info">
                      <span className="author-name">{comment.createdBy?.name}</span>
                      <span className="author-role">{comment.createdBy?.role?.roleName}</span>
                    </div>
                  </div>
                  <span className="comment-time">
                    {new Date(comment.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="comment-content">
                  {comment.content}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Activity Timeline */}
      <ActivityTimeline ticketId={id} />
    </div>
  );
};

export default TicketDetails;
