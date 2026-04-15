import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getDashboardStats } from '../services/ticketService';
import { Card, CardHeader, CardTitle, CardBody } from '../components/Card';
import ChatbotWidget from '../components/ChatbotWidget';
import { ROLES } from '../utils/constants';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const userRole = user?.role?.roleName;

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderStatsCards = () => {
    if (loading) {
      return <div className="text-center text-gray-500">Loading statistics...</div>;
    }

    if (!stats) return null;

    // USER: My tickets, Open tickets, Closed tickets
    if (userRole === ROLES.USER) {
      return (
        <>
          <StatCard 
            title="My Tickets" 
            value={stats.stat1} 
            color="blue"
            icon="ticket"
          />
          <StatCard 
            title="Open Tickets" 
            value={stats.stat2} 
            color="yellow"
            icon="clock"
          />
          <StatCard 
            title="Closed Tickets" 
            value={stats.stat3} 
            color="green"
            icon="check"
          />
        </>
      );
    }

    // TICKET_RESOLVER: Assigned to me, In Progress, Unassigned tickets
    if (userRole === ROLES.TICKET_RESOLVER) {
      return (
        <>
          <StatCard 
            title="Assigned to Me" 
            value={stats.stat1} 
            color="blue"
            icon="user"
          />
          <StatCard 
            title="In Progress" 
            value={stats.stat2} 
            color="purple"
            icon="activity"
          />
          <StatCard 
            title="Unassigned Queue" 
            value={stats.stat4} 
            color="orange"
            icon="inbox"
          />
        </>
      );
    }

    // MANAGER: Total tickets, Pending approval, Unassigned tickets
    if (userRole === ROLES.MANAGER) {
      return (
        <>
          <StatCard 
            title="Total Tickets" 
            value={stats.stat1} 
            color="blue"
            icon="ticket"
          />
          <StatCard 
            title="Pending Approval" 
            value={stats.stat2} 
            color="yellow"
            icon="clock"
          />
          <StatCard 
            title="Unassigned Tickets" 
            value={stats.stat4} 
            color="red"
            icon="alert"
          />
        </>
      );
    }

    // ADMIN/SUPERADMIN: Total tickets, Pending approval, Unassigned, Total users
    if (userRole === ROLES.ADMIN || userRole === ROLES.SUPERADMIN) {
      return (
        <>
          <StatCard 
            title="Total Tickets" 
            value={stats.stat1} 
            color="blue"
            icon="ticket"
          />
          <StatCard 
            title="Pending Approval" 
            value={stats.stat2} 
            color="yellow"
            icon="clock"
          />
          <StatCard 
            title="Unassigned Tickets" 
            value={stats.stat4} 
            color="red"
            icon="alert"
          />
          <StatCard 
            title="Total Users" 
            value={stats.stat5} 
            color="green"
            icon="users"
          />
        </>
      );
    }

    return null;
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-inner">
        {/* Header */}
        <div className="dashboard-header">
          <h1 className="dashboard-title">
            Welcome back, {user?.name || 'User'}! 👋
          </h1>
          <p className="dashboard-subtitle">
            Manage your tickets and stay organized with your role: <span className="role-badge">{userRole}</span>
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="card-grid">
          {renderStatsCards()}
        </div>

        {/* Quick Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Tickets Card */}
          <Card hover>
            <CardHeader>
              <CardTitle>
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                </svg>
                Tickets
              </CardTitle>
            </CardHeader>
            <CardBody>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Manage and view all your tickets
              </p>
              <a href="/tickets" className="btn btn-primary">
                Go to Tickets
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>
            </CardBody>
          </Card>

          {/* Users Card - Only for MANAGER, ADMIN, SUPERADMIN */}
          {(userRole === ROLES.MANAGER || userRole === ROLES.ADMIN || userRole === ROLES.SUPERADMIN) && (
            <Card hover>
              <CardHeader>
                <CardTitle>
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Users
                </CardTitle>
              </CardHeader>
              <CardBody>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                  Manage users and permissions
                </p>
                <a href="/users" className="btn btn-primary">
                  Go to Users
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </a>
              </CardBody>
            </Card>
          )}

          {/* Profile Info Card */}
          <Card>
            <CardHeader>
              <CardTitle>
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Profile Info
              </CardTitle>
            </CardHeader>
            <CardBody>
              <div className="profile-info">
                <div className="info-row">
                  <span className="info-label">Name:</span>
                  <span className="info-value">{user?.name}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Email:</span>
                  <span className="info-value">{user?.email}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Role:</span>
                  <span className="badge badge-primary">{userRole}</span>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
      <ChatbotWidget />
    </div>
  );
};

const StatCard = ({ title, value, icon, color = 'blue' }) => {
  const colorClasses = {
    blue: 'linear-gradient(135deg, #3B82F6, #2563EB)',
    purple: 'linear-gradient(135deg, #8B5CF6, #7C3AED)',
    green: 'linear-gradient(135deg, #10B981, #059669)',
    yellow: 'linear-gradient(135deg, #F59E0B, #D97706)',
    red: 'linear-gradient(135deg, #EF4444, #DC2626)',
    orange: 'linear-gradient(135deg, #F97316, #EA580C)'
  };

  const icons = {
    ticket: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />,
    clock: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />,
    check: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />,
    user: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />,
    activity: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />,
    inbox: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />,
    alert: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />,
    users: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  };

  return (
    <Card className="stat-card">
      <div className="stat-icon" style={{ background: colorClasses[color] }}>
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          {icons[icon]}
        </svg>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{title}</div>
    </Card>
  );
};

export default Dashboard;
