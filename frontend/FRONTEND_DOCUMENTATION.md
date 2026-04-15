# Frontend Documentation - React Application

## 🎯 Overview

The frontend is built with **React 18** and **Vite 5**, providing a fast, modern user interface with client-side routing and state management.

**Think of it as:** The "face" of your application - everything users see and interact with in their web browser.

**Tech Stack:**
- **React 18**: Library for building user interfaces (the UI framework)
- **Vite 5**: Super-fast build tool (like a turbo-charged compiler)
- **React Router**: Handles different pages/URLs (like a GPS for your app)
- **Axios**: Makes requests to backend (like a messenger between frontend and backend)

---

## 📁 Project Structure

```
frontend/
├── public/                  # Static assets (images, icons - unchanged files)
├── src/                     # Source code (where you write code)
│   ├── components/          # Reusable UI pieces (like LEGO blocks)
│   │   ├── Navbar.jsx           → Top navigation bar (used on every page)
│   │   ├── ProtectedRoute.jsx   → Blocks unauthorized users
│   │   └── RoleBasedRender.jsx  → Shows/hides UI based on user role
│   │
│   ├── context/             # Global app state (shared data)
│   │   └── AuthContext.jsx      → Who is logged in? (user info)
│   │
│   ├── pages/               # Full page screens (one per URL/route)
│   │   ├── Login.jsx            → /login - Login screen
│   │   ├── Dashboard.jsx        → / - Home page
│   │   ├── TicketList.jsx       → /tickets - All tickets
│   │   ├── TicketForm.jsx       → /tickets/new - Create ticket
│   │   ├── TicketDetails.jsx    → /tickets/:id - View/edit ticket
│   │   ├── UserList.jsx         → /users - All users
│   │   └── UserForm.jsx         → /users/new - Create user
│   │
│   ├── services/            # Backend communication (API calls)
│   │   ├── api.js               → Base setup (where is backend?)
│   │   ├── authService.js       → Login/logout functions
│   │   ├── ticketService.js     → Ticket CRUD operations
│   │   └── userService.js       → User CRUD operations
│   │
│   ├── utils/               # Helper tools & settings
│   │   ├── constants.js         → Fixed values (roles, priorities, URLs)
│   │   └── helpers.js           → Utility functions (formatting, checks)
│   │
│   ├── App.jsx              # Main container (sets up routes)
│   ├── main.jsx             # Starting point (React kicks off here)
│   └── index.css            # Global styles (colors, fonts)
│
├── package.json             # Dependencies list (what libraries we use)
└── vite.config.js          # Vite settings (build configuration)
```

**Folder Purposes (Simple Analogy):**
- **components/** = Furniture (reusable in different rooms)
- **context/** = Electricity (available throughout the house)
- **pages/** = Rooms (kitchen, bedroom, bathroom)
- **services/** = Plumbing (connects to water supply outside)
- **utils/** = Toolbox (hammers, screwdrivers, measuring tape)

---

## 🎨 Component Architecture

**What is a Component?** Think of it as a building block - like a LEGO piece. You combine many small pieces to build something big!

### Component Hierarchy (How Things Stack Up)

```
App.jsx (The House)
│
├── AuthProvider (Electricity System)
│   │   Provides: Who is logged in? What's their role?
│   │   Used by: EVERY component can access this
│   │
│   ├── Navbar (Front Door + Sign)
│   │   Shows: Logo, menu, user name, logout button
│   │   Visible: On every page (except login)
│   │
│   └── Routes (Hallway to Different Rooms)
│       │
│       ├── Login (Guest Entrance)
│       │   No protection needed
│       │
│       └── ProtectedRoute (Security Guard)
│           Checks: Are you logged in? Do you have permission?
│           │
│           ├── Dashboard (Living Room)
│           │   Who can enter: Everyone logged in
│           │
│           ├── UserList (Manager's Office)
│           │   Who can enter: ADMIN, MANAGER, SUPERADMIN only
│           │
│           ├── UserForm (HR Office)
│           │   Who can enter: ADMIN, MANAGER, SUPERADMIN only
│           │
│           ├── TicketList (Help Desk)
│           │   Who can enter: Everyone logged in
│           │
│           ├── TicketForm (Complaint Form Counter)
│           │   Who can enter: USER, MANAGER, ADMIN, SUPERADMIN
│           │
│           └── TicketDetails (Case File Room)
│               Who can enter: Everyone logged in
                               (but what you see depends on your role)
```

**Key Concepts:**
- **App.jsx** = Main container holding everything
- **AuthProvider** = Shares login info with everyone
- **Navbar** = Navigation menu (shows on all pages)
- **ProtectedRoute** = Security guard checking IDs
- **Pages** = Different screens users can visit

---

## 🗂️ Core Files Explained (For Beginners)

### main.jsx - Where Everything Starts

**What it does:** This is like turning on the lights in your house. React starts here!

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

// This is where React "wakes up" and starts working
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>         {/* Helps catch bugs during development */}
    <BrowserRouter>          {/* Enables URL routing (/login, /tickets, etc.) */}
      <App />                {/* Your main application component */}
    </BrowserRouter>
  </React.StrictMode>
);
```

**Simple Explanation:**
1. Find the `<div id="root">` in your HTML
2. Put your React app inside it
3. Enable routing so /login shows Login page, /tickets shows Tickets, etc.
4. Start the app!

**Think of it as:** Plugging in and turning on your computer.

### App.jsx - The Main Controller

**What it does:** Sets up all the routes (which URL shows which page) and wraps everything in AuthProvider.

**Think of it as:** A building's floor plan + directory sign showing which room is where.

```jsx
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
// ... other imports

function App() {
  return (
    <AuthProvider>              {/* Share login info with everyone */}
      <div className="app">
        <Navbar />              {/* Navigation bar on all pages */}
        
        <div className="content">
          <Routes>              {/* Define URL → Page mapping */}
            
            {/* Public route - anyone can access */}
            <Route path="/login" element={<Login />} />
            
            {/* Protected routes - must be logged in */}
            <Route path="/" element={
              <ProtectedRoute>       {/* Security guard checks if logged in */}
                <Dashboard />        {/* Show Dashboard if authorized */}
              </ProtectedRoute>
            } />
            
            <Route path="/users" element={
              <ProtectedRoute>
                <UserList />
              </ProtectedRoute>
            } />
            
            <Route path="/tickets" element={
              <ProtectedRoute>
                <TicketList />
              </ProtectedRoute>
            } />
            
            {/* ... more routes */}
          </Routes>
        </div>
      </div>
    </AuthProvider>
  );
}
```

**Step-by-Step Flow:**
```
1. User visits http://localhost:3000/tickets
   ↓
2. App.jsx looks at Routes
   ↓
3. Finds: path="/tickets"
   ↓
4. Checks: Is ProtectedRoute happy?
   ↓
5. ProtectedRoute asks: "Are you logged in?"
   ↓
6. If YES → Show TicketList page
   If NO  → Redirect to /login
```

**Routing Explained Simply:**
- **Route** = A rule: "If URL is X, show component Y"
- **ProtectedRoute** = Bouncer checking IDs
- **element={\<Component /\>}** = What to show
## 🔐 Authentication System (How Login Works)

**The Big Picture:** We need to remember who's logged in, even when they move between pages. That's what AuthContext does!

### AuthContext.jsx - The Memory Keeper

**What it does:** Stores and shares login information across the entire app.

**Why we need it:** Without this, every page would ask "Who are you?" separately. With it, we remember once and share everywhere!

**Think of it as:** Your ID card that you carry everywhere in the building. Everyone can check it without asking you to re-login.

```jsx
import { createContext, useContext, useState, useEffect } from 'react';

// Step 1: Create a "shared box" for storing user info
const AuthContext = createContext(null);

// Step 2: The Provider - shares the box with everyone
export const AuthProvider = ({ children }) => {
  // This stores WHO is logged in
  const [user, setUser] = useState(null);        // null = nobody logged in
  const [loading, setLoading] = useState(true);   // Are we checking?

  // Step 3: When app starts, check if user was already logged in
  useEffect(() => {
    const storedUser = localStorage.getItem('user');  // Check browser storage
    if (storedUser) {
      setUser(JSON.parse(storedUser));  // Found saved user info!
    }
    setLoading(false);  // Done checking
  }, []);  // [] means "run once when app starts"

  // Step 4: Function to LOGIN (save user info)
  const login = (userData) => {
    setUser(userData);                              // Remember in state
    localStorage.setItem('user', JSON.stringify(userData));  // Save in browser
  };

  // Step 5: Function to LOGOUT (forget user info)
  const logout = () => {
    setUser(null);                    // Forget from state
    localStorage.removeItem('user');  // Delete from browser
  };

  // Helper functions
  const getRole = () => user?.role?.roleName || null;
  const isAuthenticated = () => !!user;  // !! converts to true/false

  // Step 6: Pack everything in a box to share
  const value = {
    user,              // WHO is logged in
    login,             // Function to login
    logout,            // Function to logout
    getRole,           // Get user's role
    isAuthenticated,   // Check if anyone logged in
    loading            // Are we still checking?
  };

  // Step 7: Share the box with all child components
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Step 8: Easy way for components to access the box
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;  // Returns the box content
};
```

**Key Concepts Explained:**

### What is localStorage?
**Simple:** A storage space in your browser (like a filing cabinet). Data stays even after you close the browser!

**Why use it?**
- When you refresh the page, React forgets everything
- localStorage remembers data permanently
- We save user info so you don't re-login on every refresh

**Storage:**
```
Browser's localStorage (Permanent storage)
┌────────────────────────────────────┐
│ Key: "user"                        │
│ Value: {                           │
│   "userid": 3,                     │
│   "name": "John User",             │
│   "email": "user@example.com",     │
│   "role": {                        │
│     "roleName": "USER"             │
│   }                                │
│ }                                  │
└────────────────────────────────────┘
```

### Context API Benefits (Why Not Props?)

**❌ Without Context (Props Drilling - BAD!):**
```jsx
<App user={user}>
  <Navbar user={user}>
    <UserMenu user={user}>
      <UserName user={user} />  {/* Passed through 4 levels! */}
    </UserMenu>
  </Navbar>
</App>
```

**✅ With Context (GOOD!):**
```jsx
<AuthProvider>  {/* Shares user with everyone */}
  <App>
    <Navbar>
      <UserMenu>
        <UserName />  {/* const { user } = useAuth(); - Direct access! */}
      </UserMenu>
    </Navbar>
  </App>
</AuthProvider>
```

**Think of it as:**
- **Props** = Passing a note from person to person
- **Context** = Announcement over loudspeaker - everyone hears it!

---

## 🛡️ Protected Routes (Security Guards)

**What is it?** A component that checks "Are you allowed to see this page?" before showing it.

**Think of it as:** A bouncer at a club checking your ID before letting you in.

### ProtectedRoute.jsx

```jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();  // Get login status

  // Still checking if user is logged in? Show loading...
  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  // Not logged in? Go to login page!
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  // Logged in? Show the protected content!
  return children;
};
```

**How It Works (Step by Step):**

```
User visits /users (protected page)
   ↓
1. ProtectedRoute wraps UserList
   ↓
2. Check: loading? 
   YES → Show "Loading..."
   NO  → Continue to step 3
   ↓
3. Check: isAuthenticated()?
   NO  → Redirect to /login
   YES → Show UserList page
```

**Real-World Example:**

```jsx
// In App.jsx
<Route path="/users" element={
  <ProtectedRoute>       {/* Guard checking */}
    <UserList />         {/* Protected content */}
  </ProtectedRoute>
} />
```

**Conversation:**
```
ProtectedRoute: "Hey, do we have a logged-in user?"
AuthContext: "Yes! John is logged in."
ProtectedRoute: "Great! Show them the UserList."

--- OR ---

ProtectedRoute: "Hey, do we have a logged-in user?"
AuthContext: "Nope, nobody here."
ProtectedRoute: "Sorry, redirect to /login!"
```

---

## 🔌 API Communication (Talking to Backend)

**The Big Picture:** Frontend needs to talk to backend to get/save data. We use Axios (like a messenger) to send requests.

**Connection Setup:**
```
Frontend (Port 3000)  ←→  Backend (Port 8080)
    React                  Spring Boot
```

### services/api.js - The Messenger Configuration

**What it does:** Sets up Axios so it knows:
- Where is the backend? (URL)
- How to send cookies? (for sessions)
- What format to use? (JSON)

**Think of it as:** Setting up a phone - entering the contact number, choosing ringtone, etc.

```jsx
import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,             // http://localhost:8080
  withCredentials: true,             // Send cookies with requests
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercept responses to handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const message = typeof error.response.data === 'string' 
        ? error.response.data 
        : error.response.data?.message || 'An error occurred';
      return Promise.reject(new Error(message));
    }
    return Promise.reject(error);
  }
);

export default api;
```

**Key Settings:**
- `withCredentials: true` - **Critical!** Sends session cookies
- `baseURL` - All requests prefixed with this
- Error interceptor - Standardizes error messages

### services/authService.js

```jsx
import api from './api';

export const login = async (email, password) => {
  const response = await api.post('/login', { email, password });
  return response.data;  // Returns user object
};

export const logout = async () => {
  const response = await api.post('/logout');
  return response.data;
};
```

**How login works:**

```
1. User enters credentials
   ↓
2. authService.login(email, password)
   ↓
3. api.post('/login', {email, password})
   ↓
4. Axios sends:
   POST http://localhost:8080/login
   Body: {"email":"...","password":"..."}
   ↓
5. Backend responds:
   200 OK
   Set-Cookie: JSESSIONID=ABC123
   Body: { userid, name, email, role }
   ↓
6. Browser stores cookie automatically
   ↓
7. Frontend receives user data
   ↓
8. AuthContext.login(userData)
   ↓
9. Stores in localStorage
   ↓
10. All future requests include:
    Cookie: JSESSIONID=ABC123
```

### services/userService.js

```jsx
import api from './api';

export const getAllUsers = async () => {
  const response = await api.get('/users');
  return response.data;
};

export const createUser = async (userData) => {
  const response = await api.post('/users', userData);
  return response.data;
};

export const updateUser = async (userid, userData) => {
  const response = await api.put(`/users/${userid}`, userData);
  return response.data;
};

export const deleteUser = async (userid) => {
  const response = await api.delete(`/users/${userid}`);
  return response.data;
};
```

**Every request automatically includes:**
- `Cookie: JSESSIONID=...` (from `withCredentials: true`)
- `Content-Type: application/json` header
- `http://localhost:8080` prefix

---

## 📄 Page Components

### Login.jsx

```jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as loginService } from '../services/authService';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Call backend
      const userData = await loginService(email, password);
      
      // Store in context + localStorage
      login(userData);
      
      // Redirect to dashboard
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
    </form>
  );
};
```

**State Management:**
- `email`, `password` - Controlled inputs
- `error` - Display error messages
- `loading` - Show loading spinner

### UserList.jsx

```jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAllUsers } from '../services/userService';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { user } = useAuth();
  const navigate = useNavigate();

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="user-list">
      <h1>Users</h1>
      <table>
        {users.map(user => (
          <tr key={user.userid}>
            <td>{user.name}</td>
            <td>{user.email}</td>
            <td>{user.role.roleName}</td>
          </tr>
        ))}
      </table>
    </div>
  );
};
```

**useEffect Flow:**
```
Component mounts
  ↓
useEffect runs
  ↓
fetchUsers() called
  ↓
getAllUsers() API call
  ↓
setUsers(data)
  ↓
Component re-renders with data
```

### TicketList.jsx - With Pagination

```jsx
const TicketList = () => {
  const [tickets, setTickets] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    fetchTickets();
  }, [page]);  // Re-fetch when page changes

  const fetchTickets = async () => {
    const data = await getAllTickets(page, 10);
    setTickets(data.content);         // Array of tickets
    setTotalPages(data.totalPages);   // Pagination metadata
  };

  return (
    <div>
      {/* Ticket table */}
      
      {/* Pagination controls */}
      <button 
        disabled={page === 0} 
        onClick={() => setPage(page - 1)}
      >
        Previous
      </button>
      
      <span>Page {page + 1} of {totalPages}</span>
      
      <button 
        disabled={page >= totalPages - 1}
        onClick={() => setPage(page + 1)}
      >
        Next
      </button>
    </div>
  );
};
```

---

## 🧩 Reusable Components

### Navbar.jsx

```jsx
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { logout as logoutService } from '../services/authService';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutService();  // Call backend
    logout();               // Clear context
    navigate('/login');     // Redirect
  };

  if (!isAuthenticated()) {
    return null;  // Don't show navbar on login page
  }

  return (
    <nav className="navbar">
      <h2>🎫 Ticket Management</h2>
      <div className="nav-links">
        <Link to="/">Dashboard</Link>
        <Link to="/tickets">Tickets</Link>
        <Link to="/users">Users</Link>
      </div>
      <div className="user-info">
        <span>{user.name} ({user.role.roleName})</span>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
};
```

### RoleBasedRender.jsx

```jsx
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../utils/helpers';

const RoleBasedRender = ({ allowedRoles, children }) => {
  const { user } = useAuth();
  
  if (!user || !hasPermission(user.role.roleName, allowedRoles)) {
    return null;
  }
  
  return children;
};

// Usage:
<RoleBasedRender allowedRoles={['ADMIN', 'SUPERADMIN']}>
  <button onClick={deleteUser}>Delete</button>
</RoleBasedRender>
```

---

## 🛠️ Utility Functions

### utils/constants.js

```jsx
export const ROLES = {
  SUPERADMIN: 'SUPERADMIN',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  TICKET_RESOLVER: 'TICKET_RESOLVER',
  USER: 'USER'
};

export const PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL'
};

export const STATUS = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED'
};

export const API_BASE_URL = 'http://localhost:8080';
```

### utils/helpers.js

```jsx
// Check if user has permission
export const hasPermission = (userRole, allowedRoles) => {
  return allowedRoles.includes(userRole);
};

// Get role level for comparison
export const getRoleLevel = (role) => {
  const levels = {
    'SUPERADMIN': 5,
    'ADMIN': 4,
    'MANAGER': 3,
    'TICKET_RESOLVER': 2,
    'USER': 1
  };
  return levels[role] || 0;
};

// Format date
export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString();
};

// Get priority color
export const getPriorityColor = (priority) => {
  const colors = {
    'LOW': '#28a745',
    'MEDIUM': '#ffc107',
    'HIGH': '#fd7e14',
    'CRITICAL': '#dc3545'
  };
  return colors[priority] || '#6c757d';
};
```

---

## 🎨 Styling Approach

### CSS Organization

```
src/
├── index.css          # Global styles, CSS reset
├── App.css            # App-level layout
└── pages/
    ├── Login.css      # Page-specific styles
    ├── UserList.css
    └── ...
```

### Example: Login.css

```css
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

.error-message {
  background-color: #f8d7da;
  color: #721c24;
  padding: 0.75rem;
  border-radius: 4px;
  margin-bottom: 1rem;
}
```

---

## 🔄 Data Flow Example

### Creating a Ticket

```
1. User fills TicketForm.jsx
   ↓
2. handleSubmit() called
   ↓
3. ticketService.createTicket(ticketData)
   ↓
4. api.post('/tickets', ticketData)
   ↓
5. Axios sends:
   POST http://localhost:8080/tickets
   Cookie: JSESSIONID=ABC123
   Body: { title, description, priority }
   ↓
6. Backend creates ticket
   ↓
7. Response: 201 Created
   Body: { ticketId, title, ... }
   ↓
8. Frontend receives response
   ↓
9. navigate('/tickets')
   ↓
10. TicketList.jsx mounts
   ↓
11. useEffect → fetchTickets()
   ↓
12. Shows new ticket in list
```

---

## 🧪 Development Tools

### React DevTools
- View component tree
- Inspect props and state
- Track re-renders

### Browser DevTools
- **Network tab** - Monitor API requests
- **Application → Cookies** - Check JSESSIONID
- **Console** - Debug errors
- **Sources** - Set breakpoints

---

## 🚀 Build & Deployment

### Development
```bash
npm run dev
```
- Starts Vite dev server
- Hot module replacement (HMR)
- Runs on http://localhost:3000

### Production Build
```bash
npm run build
```
- Creates optimized bundle in `dist/`
- Minifies JavaScript and CSS
- Tree-shaking removes unused code

---

## ⚡ Performance Optimizations

1. **Vite** - Faster than webpack
2. **React.lazy()** - Code splitting (if needed)
3. **useMemo()** - Memoize expensive calculations
4. **useCallback()** - Prevent unnecessary re-renders
5. **Pagination** - Load data in chunks

---

## 🐛 Common Issues & Solutions

### CORS Errors
**Problem:** Network tab shows CORS error
**Solution:** Check backend CorsConfig allows `http://localhost:3000`

### Session Not Working
**Problem:** "User not logged in" errors
**Solution:** Verify `withCredentials: true` in api.js

### User Data Lost on Refresh
**Problem:** Redirect to login on page refresh
**Solution:** Check localStorage is being loaded in AuthContext

### Routes Not Working
**Problem:** 404 on direct URL access
**Solution:** Ensure BrowserRouter wraps App in main.jsx

---

## 📚 Key React Concepts Used

### Hooks
- `useState` - Component state
- `useEffect` - Side effects (API calls, etc.)
- `useContext` - Access global state
- `useNavigate` - Programmatic navigation

### Context API
- Provides global state
- Avoids prop drilling
- AuthContext for user data

### React Router
- `BrowserRouter` - Enable routing
- `Routes` & `Route` - Define routes
- `Link` - Navigation links
- `Navigate` - Redirects
- `useNavigate` - Programmatic navigation

---

## 🆕 NEW FEATURES (Recent Updates)

### 1. Guest Login with Name & Email Collection

**What is it?** Quick access for users who don't want to create full accounts. They provide just name and email.

**Files Modified:**
- `Login.jsx` - Added guest login modal
- `authService.js` - Added `guestLogin(name, email)` function
- `constants.js` - Added `GUEST: 'GUEST'` to ROLES
- `helpers.js` - Added GUEST role with level 0

**User Journey:**
1. User on login page sees "Continue as Guest" button
2. Clicks it → modal appears asking for name and email
3. Enters info and submits
4. Backend creates guest account and logs them in
5. Guest can now create/view their own tickets

**Code Implementation in Login.jsx:**

```jsx
// State for guest modal
const [showGuestModal, setShowGuestModal] = useState(false);
const [guestData, setGuestData] = useState({ name: '', email: '' });

// Handle guest login button click
const handleGuestLogin = () => {
  setShowGuestModal(true);
};

// Submit guest credentials
const handleGuestSubmit = async (e) => {
  e.preventDefault();
  
  // Validate fields
  if (!guestData.name.trim() || !guestData.email.trim()) {
    alert('Please provide both name and email');
    return;
  }
  
  try {
    // Call backend
    const response = await authService.guestLogin(
      guestData.name, 
      guestData.email
    );
    
    // Update context
    login(response);
    setShowGuestModal(false);
    navigate('/');
  } catch (error) {
    alert('Guest login failed: ' + error.message);
  }
};
```

**Guest Modal UI:**
- Modern glassmorphism design matching main login
- Name input with user icon
- Email input with email icon
- Submit and Cancel buttons
- Backdrop closes on click outside

**Guest Permissions (Frontend Checks):**
- ✅ Can access: Dashboard, Ticket List, Ticket Create, Ticket Details (own only)
- ❌ Cannot access: User List, User Form (blocked by ProtectedRoute)
- ❌ Cannot see: Assign button, Status change buttons
- ✅ Can see: Edit title/description button (own tickets)

---

### 2. Redesigned Register Page

**What Changed?** Complete UI overhaul to match professional modern design of Login page.

**Before:** Basic form with minimal styling  
**After:** Full-screen gradient, icon inputs, hover effects, professional layout

**New Features:**
- Gradient background (`from-blue-500 via-purple-500 to-pink-500`)
- Icon inputs (user, envelope, phone, lock icons)
- Animated focus states
- Matching button style with Login page
- Auto-login after successful registration
- Error handling with alerts

**Register.jsx Key Sections:**

```jsx
// Modern gradient container
<div className="min-h-screen flex items-center justify-center 
     bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-4">
  
  {/* Glassmorphism card */}
  <div className="bg-white/95 backdrop-blur-sm rounded-2xl 
       shadow-2xl p-8 w-full max-w-md">
    
    {/* Icon inputs */}
    <div className="relative">
      <svg className="absolute left-3 top-1/2 transform -translate-y-1/2">
        {/* User Icon */}
      </svg>
      <input 
        className="w-full pl-10 pr-4 py-3 rounded-lg border-2 
                   focus:border-purple-500 transition-all"
        placeholder="Full Name"
      />
    </div>
    
    {/* Gradient button */}
    <button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 
                       hover:from-purple-700 hover:to-pink-700 
                       text-white font-bold py-3 rounded-lg">
      Register
    </button>
  </div>
</div>
```

**Auto-Login After Registration:**
```jsx
const handleRegister = async (e) => {
  e.preventDefault();
  
  try {
    // Register user
    const response = await authService.register(formData);
    
    // Auto-login immediately
    login(response);
    alert('Registration successful! You are now logged in.');
    navigate('/');
  } catch (error) {
    alert('Registration failed: ' + error.message);
  }
};
```

**Styling Improvements:**
- Input fields with left icons (visual consistency)
- Focus state border color changes (purple → pink gradient)
- Hover effects on button (darker gradient)
- Responsive padding and spacing
- Already have account? link with purple hover color

---

### 3. Comment System UI

**What is it?** In-app messaging for ticket collaboration between resolvers and managers.

**Files Added/Modified:**
- `commentService.js` - NEW service for comment API calls
- `TicketDetails.jsx` - Added comment section UI
- `TicketDetails.css` - Added comment styling

**commentService.js:**
```javascript
import api from './api';

const commentService = {
  // Add comment to ticket
  addComment: async (ticketId, content) => {
    const response = await api.post(
      `/tickets/${ticketId}/comments`,
      { content }
    );
    return response.data;
  },
  
  // Get all comments for ticket
  getComments: async (ticketId) => {
    const response = await api.get(`/tickets/${ticketId}/comments`);
    return response.data;
  }
};

export default commentService;
```

**Comment UI in TicketDetails.jsx:**

```jsx
// State for comments
const [comments, setComments] = useState([]);
const [newComment, setNewComment] = useState('');
const [isLoadingComments, setIsLoadingComments] = useState(false);

// Load comments on mount
useEffect(() => {
  fetchComments();
}, [ticketId]);

const fetchComments = async () => {
  setIsLoadingComments(true);
  try {
    const data = await commentService.getComments(ticketId);
    setComments(data);
  } catch (error) {
    console.error('Failed to load comments:', error);
  } finally {
    setIsLoadingComments(false);
  }
};

// Add new comment
const handleAddComment = async (e) => {
  e.preventDefault();
  
  if (!newComment.trim()) {
    alert('Comment cannot be empty');
    return;
  }
  
  try {
    await commentService.addComment(ticketId, newComment);
    setNewComment(''); // Clear input
    fetchComments(); // Reload comments
  } catch (error) {
    alert('Failed to add comment: ' + error.message);
  }
};
```

**Comment Section JSX:**
```jsx
<div className="comments-section">
  <h3>💬 Comments</h3>
  
  {/* Add comment form */}
  <form onSubmit={handleAddComment} className="comment-form">
    <textarea
      value={newComment}
      onChange={(e) => setNewComment(e.target.value)}
      placeholder="Write a comment..."
      rows={3}
    />
    <button type="submit">Add Comment</button>
  </form>
  
  {/* Comments list */}
  <div className="comments-list">
    {comments.length === 0 ? (
      <p>No comments yet. Be the first to comment!</p>
    ) : (
      comments.map(comment => (
        <div key={comment.commentId} className="comment-card">
          {/* Avatar */}
          <div className="comment-avatar">
            {comment.createdBy.name.charAt(0).toUpperCase()}
          </div>
          
          {/* Comment content */}
          <div className="comment-content">
            <div className="comment-header">
              <strong>{comment.createdBy.name}</strong>
              <span className="role-badge">
                {comment.createdBy.role.roleName}
              </span>
              <span className="comment-time">
                {new Date(comment.createdAt).toLocaleString()}
              </span>
            </div>
            <p>{comment.content}</p>
          </div>
        </div>
      ))
    )}
  </div>
</div>
```

**Comment Styling (TicketDetails.css):**
```css
.comments-section {
  margin-top: 2rem;
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.comment-form textarea {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #ddd;
  border-radius: 6px;
  font-family: inherit;
  resize: vertical;
}

.comment-card {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  margin-bottom: 1rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.comment-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.2rem;
}

.role-badge {
  background: #e3f2fd;
  color: #1976d2;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}
```

**Who Can Comment:**
- TICKET_RESOLVER: On assigned tickets
- USER/GUEST: On their own tickets
- MANAGER/ADMIN/SUPERADMIN: On any ticket

**Use Cases:**
1. Resolver needs clarification → adds comment asking manager
2. Manager provides feedback → adds comment with instructions
3. Resolver updates progress → adds comment "50% complete"
4. Manager approves work → adds comment "Looks good!"

---

### 4. Fixed Navigation (Users Button)

**Problem:** Users button in Navbar wasn't working for Managers/Admins.

**Root Cause:** RoleBasedRender component was wrapping the Link, causing routing issues.

**Solution:** Removed RoleBasedRender and used direct role check.

**Navbar.jsx Before:**
```jsx
<RoleBasedRender allowedRoles={['ADMIN', 'MANAGER', 'SUPERADMIN']}>
  <Link to="/users">Users</Link>
</RoleBasedRender>
```

**Navbar.jsx After:**
```jsx
const userRole = user?.role?.roleName;

{(userRole === ROLES.ADMIN || 
  userRole === ROLES.MANAGER || 
  userRole === ROLES.SUPERADMIN) && (
  <Link to="/users" className="nav-link">
    <span className="nav-icon">👥</span>
    Users
  </Link>
)}
```

**Why This Works:**
- Direct conditional rendering (&&)
- No wrapper component interfering with routing
- Same permission check, simpler implementation
- userRole variable for cleaner code

---

### 5. Enhanced Ticket Assignment & Status Controls

**Changes in TicketDetails.jsx:**

**Assign Ticket Button:**
- **Before:** Only MANAGER could assign
- **After:** MANAGER, ADMIN, SUPERADMIN can all assign

```jsx
const canAssign = () => {
  const role = user?.role?.roleName;
  return role === 'MANAGER' || role === 'ADMIN' || role === 'SUPERADMIN';
};
```

**Close Ticket Button:**
- Always visible for authorized roles (no hiding)
- Shows for MANAGER, ADMIN, SUPERADMIN
- Changes ticket status to RESOLVED

**Edit Ticket Button:**
- **Added:** GUEST users can edit their own tickets
- GUEST can update title and description
- Cannot change priority or status

```jsx
const canEdit = () => {
  const role = user?.role?.roleName;
  
  // Owner can always edit
  if (ticket.user?.userid === user?.userid) return true;
  
  // Higher roles can edit any ticket
  return ['MANAGER', 'ADMIN', 'SUPERADMIN'].includes(role);
};
```

**Status Change Buttons:**
- In Progress (TICKET_RESOLVER on assigned tickets)
- Pending Approval (TICKET_RESOLVER → MANAGER review)
- Resolved (MANAGER/ADMIN/SUPERADMIN closes ticket)

---

### 6. Updated Role Constants

**constants.js:**
```javascript
export const ROLES = {
  SUPERADMIN: 'SUPERADMIN',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  TICKET_RESOLVER: 'TICKET_RESOLVER',
  USER: 'USER',
  GUEST: 'GUEST'  // NEW
};
```

**helpers.js:**
```javascript
export const getRoleLevel = (roleName) => {
  const levels = {
    SUPERADMIN: 5,
    ADMIN: 4,
    MANAGER: 3,
    TICKET_RESOLVER: 2,
    USER: 1,
    GUEST: 0  // NEW - lowest permission level
  };
  return levels[roleName] || 0;
};
```

**Usage in Authorization Checks:**
```javascript
// Check if user can do something
const canPerformAction = (requiredRole) => {
  const userLevel = getRoleLevel(user.role.roleName);
  const requiredLevel = getRoleLevel(requiredRole);
  return userLevel >= requiredLevel;
};

// Example: Only MANAGER+ can assign tickets
if (canPerformAction('MANAGER')) {
  // Show assign button
}
```

---

## 🎯 Complete Feature Matrix

| Feature | Guest | User | Resolver | Manager | Admin | SuperAdmin |
|---------|-------|------|----------|---------|-------|------------|
| View own tickets | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View all tickets | ❌ | ❌ | Assigned | ✅ | ✅ | ✅ |
| Create ticket | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Edit own ticket | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Edit any ticket | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Assign ticket | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Change status | ❌ | ❌ | Assigned | ✅ | ✅ | ✅ |
| Close ticket | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Comment on own | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Comment on assigned | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| Comment on any | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| View users | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Create users | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Delete users | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 🚦 Getting Started (For Beginners)

### Prerequisites
- Node.js 18+ installed
- Backend running on http://localhost:8080
- MySQL database set up

### Installation & Running

```bash
# 1. Navigate to frontend folder
cd frontend

# 2. Install dependencies (first time only)
npm install

# 3. Start development server
npm run dev

# 4. Open browser
# Go to: http://localhost:3000
```

### First Login Options

**Option 1: Use SuperAdmin**
- Email: `superadmin@example.com`
- Password: `superadmin123`
- Full access to everything

**Option 2: Guest Login**
- Click "Continue as Guest"
- Enter any name and email
- Limited access (own tickets only)

**Option 3: Register New User**
- Click "Don't have an account? Register"
- Fill form (automatically logged in after)
- Role: USER (can create/view own tickets)

---

## 🔧 Environment Configuration

**vite.config.js:**
```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
});
```

**api.js (Base Configuration):**
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080',
  withCredentials: true,  // IMPORTANT: Send cookies
  headers: {
    'Content-Type': 'application/json'
  }
});

export default api;
```

**Why `withCredentials: true`?**
- Sends session cookie (JSESSIONID) with every request
- Without it, backend thinks you're not logged in
- Required for session-based authentication

---

## 📊 Data Flow Diagram

```
User Action (Click Button)
    ↓
Event Handler (handleSubmit)
    ↓
Service Function (ticketService.createTicket)
    ↓
API Call (axios.post)
    ↓
Backend Endpoint (POST /tickets)
    ↓
Database Operation (save ticket)
    ↓
Response (200 OK + ticket data)
    ↓
Update State (setTicket)
    ↓
Re-render UI (show new data)
```

---

**This frontend provides a beautiful, user-friendly interface with full support for guest access, team collaboration, and modern UI/UX best practices.**
