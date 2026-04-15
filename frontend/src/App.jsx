import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import Dashboard from './pages/Dashboard';
import UserList from './pages/UserList';
import UserForm from './pages/UserForm';
import TicketList from './pages/TicketList';
import TicketForm from './pages/TicketForm';
import TicketDetails from './pages/TicketDetails';
import Analytics from './pages/Analytics';
import DepartmentList from './pages/DepartmentList';
import DepartmentForm from './pages/DepartmentForm';
import CategoryList from './pages/CategoryList';
import CategoryForm from './pages/CategoryForm';
import QueueList from './pages/QueueList';
import QueueForm from './pages/QueueForm';
import KnowledgeBaseList from './pages/KnowledgeBaseList';
import KnowledgeBaseForm from './pages/KnowledgeBaseForm';
import { ROLES } from './utils/constants';
import './App.css';

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <Routes>
        <Route 
          path="/login" 
          element={user ? <Navigate to="/" replace /> : <Login />} 
        />
        
        <Route 
          path="/register" 
          element={user ? <Navigate to="/" replace /> : <Register />} 
        />
        
        <Route 
          path="/verify-email" 
          element={<VerifyEmail />} 
        />
        
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* User Management Routes - MANAGER, ADMIN, SUPERADMIN */}
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={[ROLES.MANAGER, ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <UserList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users/new"
          element={
            <ProtectedRoute allowedRoles={[ROLES.MANAGER, ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <UserForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users/edit/:id"
          element={
            <ProtectedRoute allowedRoles={[ROLES.MANAGER, ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <UserForm />
            </ProtectedRoute>
          }
        />

        {/* Ticket Management Routes */}
        <Route
          path="/tickets"
          element={
            <ProtectedRoute>
              <TicketList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tickets/new"
          element={
            
            <ProtectedRoute allowedRoles={[ROLES.SUPERADMIN, ROLES.USER, ROLES.GUEST]}>
              <TicketForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tickets/:id"
          element={
            <ProtectedRoute>
              <TicketDetails />
            </ProtectedRoute>
          }
        />

        {/* Analytics Route - All authenticated users */}
        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <Analytics />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes - Departments, Queues, Categories, Knowledge Base */}
        {/* Department Management - ADMIN, SUPERADMIN */}
        <Route
          path="/admin/departments"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <DepartmentList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/departments/new"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <DepartmentForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/departments/edit/:id"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <DepartmentForm />
            </ProtectedRoute>
          }
        />

        {/* Category Management - ADMIN, SUPERADMIN */}
        <Route
          path="/admin/categories"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <CategoryList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/categories/new"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <CategoryForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/categories/edit/:id"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <CategoryForm />
            </ProtectedRoute>
          }
        />

        {/* Queue Management - ADMIN, SUPERADMIN */}
        <Route
          path="/admin/queues"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <QueueList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/queues/new"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <QueueForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/queues/edit/:id"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <QueueForm />
            </ProtectedRoute>
          }
        />

        {/* Knowledge Base Management - ADMIN, SUPERADMIN */}
        <Route
          path="/admin/knowledge"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <KnowledgeBaseList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/knowledge/new"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <KnowledgeBaseForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/knowledge/edit/:id"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPERADMIN]}>
              <KnowledgeBaseForm />
            </ProtectedRoute>
          }
        />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
