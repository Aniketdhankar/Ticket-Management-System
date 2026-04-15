import { useState, useEffect } from 'react';
import { getTicketAuditLogs } from '../services/auditLogService';
import './ActivityTimeline.css';

const ActivityTimeline = ({ ticketId }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchActivities();
  }, [ticketId]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const logs = await getTicketAuditLogs(ticketId);
      setActivities(logs);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load activity log');
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (action) => {
    switch (action) {
      case 'TICKET_CREATED':
        return (
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        );
      case 'STATUS_CHANGED':
        return (
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        );
      case 'TICKET_ASSIGNED':
        return (
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        );
      case 'PRIORITY_CHANGED':
        return (
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );
      case 'TICKET_UPDATED':
        return (
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        );
      case 'COMMENT_ADDED':
        return (
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        );
      default:
        return (
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  const getActivityColor = (action) => {
    switch (action) {
      case 'TICKET_CREATED':
        return '#10B981';
      case 'STATUS_CHANGED':
        return '#3B82F6';
      case 'TICKET_ASSIGNED':
        return '#8B5CF6';
      case 'PRIORITY_CHANGED':
        return '#F59E0B';
      case 'COMMENT_ADDED':
        return '#06B6D4';
      case 'TICKET_UPDATED':
        return '#6366F1';
      default:
        return '#6B7280';
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  if (loading) {
    return (
      <div className="activity-timeline">
        <h3>Activity Timeline</h3>
        <div className="timeline-loading">Loading activities...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="activity-timeline">
        <h3>Activity Timeline</h3>
        <div className="timeline-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="activity-timeline">
      <h3>Activity Timeline</h3>
      {activities.length === 0 ? (
        <div className="timeline-empty">No activity yet</div>
      ) : (
        <div className="timeline-list">
          {activities.map((activity) => (
            <div key={activity.auditId} className="timeline-item">
              <div 
                className="timeline-icon" 
                style={{ backgroundColor: getActivityColor(activity.action) }}
              >
                {getActivityIcon(activity.action)}
              </div>
              <div className="timeline-content">
                <div className="timeline-header">
                  <span className="timeline-user">{activity.user.name}</span>
                  <span className="timeline-time">{formatTimestamp(activity.timestamp)}</span>
                </div>
                <div className="timeline-description">{activity.description}</div>
                {activity.oldValue && activity.newValue && (
                  <div className="timeline-changes">
                    <span className="old-value">{activity.oldValue}</span>
                    <svg style={{ width: '1rem', height: '1rem', margin: '0 0.5rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                    <span className="new-value">{activity.newValue}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActivityTimeline;
