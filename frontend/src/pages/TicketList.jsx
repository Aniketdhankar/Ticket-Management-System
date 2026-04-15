import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getAllTickets } from '../services/ticketService';
import { ROLES, STATUS, PRIORITY } from '../utils/constants';
import { getPriorityColor, getStatusColor } from '../utils/helpers';
import './TicketList.css';

const TicketList = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  
  const { user } = useAuth();
  const { error: showError } = useToast();
  const navigate = useNavigate();
  const userRole = user?.role?.roleName;

  useEffect(() => {
    fetchTickets();
  }, [page]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const data = await getAllTickets(page, 10);
      setTickets(data.content || []);
      setTotalPages(data.totalPages || 0);
      setError('');
    } catch (err) {
      setError(err.message);
      showError(err.message || 'Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || ticket.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Separate tickets into open and closed
  const openTickets = filteredTickets.filter(ticket => ticket.status !== STATUS.CLOSED);
  const closedTickets = filteredTickets.filter(ticket => ticket.status === STATUS.CLOSED);

  const canCreateTicket = () => {
    // Only SUPERADMIN, USER, and GUEST can create tickets
    return userRole === ROLES.SUPERADMIN || userRole === ROLES.USER || userRole === ROLES.GUEST;
  };

  if (loading) {
    return (
      <div className="ticket-list-container">
        <div className="loading-skeleton">
          <div className="skeleton-header"></div>
          <div className="skeleton-filters"></div>
          <div className="skeleton-table">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="skeleton-row"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ticket-list-container">
        <div className="error-state">
          <svg className="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3>Error Loading Tickets</h3>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={fetchTickets}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="ticket-list-container">
      <div className="header">
        <h1>🎫 Tickets</h1>
        {canCreateTicket() && (
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/tickets/new')}
          >
            <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Ticket
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="filters-section">
        <div className="search-box">
          <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search tickets by title or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-group">
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="ALL">All Status</option>
            <option value={STATUS.OPEN}>Open</option>
            <option value={STATUS.IN_PROGRESS}>In Progress</option>
            <option value={STATUS.PENDING_APPROVAL}>Pending Approval</option>
            <option value={STATUS.CLOSED}>Closed</option>
          </select>

          <select 
            value={priorityFilter} 
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="filter-select"
          >
            <option value="ALL">All Priority</option>
            <option value={PRIORITY.LOW}>Low</option>
            <option value={PRIORITY.MEDIUM}>Medium</option>
            <option value={PRIORITY.HIGH}>High</option>
            <option value={PRIORITY.CRITICAL}>Critical</option>
          </select>
        </div>
      </div>

      {filteredTickets.length === 0 ? (
        <div className="empty-state">
          <svg className="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <h3>No Tickets Found</h3>
          <p>
            {searchTerm || statusFilter !== 'ALL' || priorityFilter !== 'ALL'
              ? 'Try adjusting your search or filters'
              : 'Get started by creating your first ticket'}
          </p>
          {canCreateTicket() && !searchTerm && statusFilter === 'ALL' && priorityFilter === 'ALL' && (
            <button className="btn btn-primary" onClick={() => navigate('/tickets/new')}>
              Create First Ticket
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Open Tickets Table */}
          {openTickets.length > 0 && (
            <div className="tickets-section">
              <h2 className="section-title">
                <svg style={{ width: '1.5rem', height: '1.5rem', display: 'inline', marginRight: '0.5rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Open Tickets ({openTickets.length})
              </h2>
              <div className="table-container">
                <table className="ticket-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Department</th>
                      <th>Source</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Created By</th>
                      <th>Assigned To</th>
                      <th>Created At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {openTickets.map((ticket) => (
                      <tr key={ticket.ticketId} className="ticket-row">
                        <td className="font-semibold">#{ticket.ticketId}</td>
                        <td className="ticket-title">{ticket.title}</td>
                        <td>{ticket.category?.name || <span className="text-gray-400">N/A</span>}</td>
                        <td>{ticket.department?.name || <span className="text-gray-400">N/A</span>}</td>
                        <td>
                          <span className="source-badge" style={{
                            backgroundColor: ticket.source === 'CHATBOT' ? '#e3f2fd' : '#f5f5f5',
                            color: ticket.source === 'CHATBOT' ? '#1976d2' : '#333'
                          }}>
                            {ticket.source || 'CUSTOMER_PORTAL'}
                          </span>
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{ backgroundColor: getPriorityColor(ticket.priority) }}
                          >
                            {ticket.priority}
                          </span>
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{ backgroundColor: getStatusColor(ticket.status) }}
                          >
                            {ticket.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td>{ticket.createdBy?.name || 'N/A'}</td>
                        <td>{ticket.assignedTo?.name || <span className="text-gray-400">Unassigned</span>}</td>
                        <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-view"
                            onClick={() => navigate(`/tickets/${ticket.ticketId}`)}
                          >
                            <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Closed Tickets Table */}
          {closedTickets.length > 0 && (
            <div className="tickets-section" style={{ marginTop: '2rem' }}>
              <h2 className="section-title">
                <svg style={{ width: '1.5rem', height: '1.5rem', display: 'inline', marginRight: '0.5rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Closed Tickets ({closedTickets.length})
              </h2>
              <div className="table-container">
                <table className="ticket-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Department</th>
                      <th>Source</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Created By</th>
                      <th>Assigned To</th>
                      <th>Created At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {closedTickets.map((ticket) => (
                      <tr key={ticket.ticketId} className="ticket-row closed-ticket">
                        <td className="font-semibold">#{ticket.ticketId}</td>
                        <td className="ticket-title">{ticket.title}</td>
                        <td>{ticket.category?.name || <span className="text-gray-400">N/A</span>}</td>
                        <td>{ticket.department?.name || <span className="text-gray-400">N/A</span>}</td>
                        <td>
                          <span className="source-badge" style={{
                            backgroundColor: ticket.source === 'CHATBOT' ? '#e3f2fd' : '#f5f5f5',
                            color: ticket.source === 'CHATBOT' ? '#1976d2' : '#333'
                          }}>
                            {ticket.source || 'CUSTOMER_PORTAL'}
                          </span>
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{ backgroundColor: getPriorityColor(ticket.priority) }}
                          >
                            {ticket.priority}
                          </span>
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{ backgroundColor: getStatusColor(ticket.status) }}
                          >
                            {ticket.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td>{ticket.createdBy?.name || 'N/A'}</td>
                        <td>{ticket.assignedTo?.name || <span className="text-gray-400">Unassigned</span>}</td>
                        <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-view"
                            onClick={() => navigate(`/tickets/${ticket.ticketId}`)}
                          >
                            <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-sm"
                onClick={() => setPage(page - 1)}
                disabled={page === 0}
              >
                ← Previous
              </button>
              <span className="page-info">
                Page <strong>{page + 1}</strong> of <strong>{totalPages}</strong>
              </span>
              <button
                className="btn btn-sm"
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages - 1}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TicketList;
