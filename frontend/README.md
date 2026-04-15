# Ticket Management Frontend

A modern React frontend application built with Vite for the Ticket Management System.

## Tech Stack

- **React 18** - UI library
- **Vite 5** - Build tool and dev server
- **React Router 6** - Client-side routing
- **Axios** - HTTP client for API calls
- **Context API** - Global state management for authentication

## Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Navbar.jsx       # Navigation bar with role-based links
│   │   ├── ProtectedRoute.jsx  # Route guard for authentication
│   │   └── RoleBasedRender.jsx # Component to show/hide based on role
│   ├── context/             # React Context providers
│   │   └── AuthContext.jsx  # Authentication state management
│   ├── pages/               # Application screens
│   │   ├── Login.jsx        # Login page
│   │   ├── Dashboard.jsx    # Home page after login
│   │   ├── UserList.jsx     # User management list
│   │   ├── UserForm.jsx     # Create/Edit user form
│   │   ├── TicketList.jsx   # Ticket listing with pagination
│   │   ├── TicketForm.jsx   # Create ticket form
│   │   └── TicketDetails.jsx # View/Edit ticket details
│   ├── services/            # API service layer
│   │   ├── api.js           # Axios instance configuration
│   │   ├── authService.js   # Authentication API calls
│   │   ├── userService.js   # User management API calls
│   │   └── ticketService.js # Ticket management API calls
│   ├── utils/               # Utility functions and constants
│   │   ├── constants.js     # Roles, statuses, priorities
│   │   └── helpers.js       # Helper functions (permissions, formatting)
│   ├── App.jsx              # Main app component with routing
│   ├── App.css              # Global styles
│   └── main.jsx             # React entry point
├── index.html               # HTML template
├── package.json             # Dependencies
└── vite.config.js           # Vite configuration with proxy
```

## Features

### Authentication
- ✅ Session-based login
- ✅ User data stored in localStorage
- ✅ Automatic session persistence
- ✅ Protected routes requiring authentication

### Role-Based Access Control
- ✅ Different UI permissions based on user role
- ✅ Role-specific navigation items
- ✅ Conditional rendering of actions/buttons
- ✅ Route-level access restrictions

### User Management (Admin/Manager/SuperAdmin)
- ✅ View all users (with lower roles)
- ✅ Create new users
- ✅ Edit user details (name, phone)
- ✅ Delete users (with role hierarchy check)
- ✅ Role-based filtering

### Ticket Management
- ✅ Create tickets (all roles except TICKET_RESOLVER)
- ✅ View tickets (role-based filtering)
  - USER: Own tickets only
  - TICKET_RESOLVER: Assigned tickets
  - ADMIN/MANAGER/SUPERADMIN: All tickets
- ✅ Update tickets (role-based permissions)
  - USER: Title, description, priority
  - TICKET_RESOLVER: Status only
  - ADMIN/MANAGER: All fields + assignment
- ✅ Delete tickets (SUPERADMIN only)
- ✅ Pagination support

## Installation & Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The app will run on **http://localhost:3000**

### 3. Build for Production

```bash
npm run build
```

### 4. Preview Production Build

```bash
npm run preview
```

## Configuration

### API Proxy (vite.config.js)

The development server proxies API requests to the backend:

```javascript
proxy: {
  '/login': 'http://localhost:8080',
  '/logout': 'http://localhost:8080',
  '/users': 'http://localhost:8080',
  '/ticket': 'http://localhost:8080',
  '/tickets': 'http://localhost:8080'
}
```

This allows making API calls without CORS issues during development.

### Backend Connection

- **Development**: Uses Vite proxy (frontend:3000 → backend:8080)
- **Production**: Update `API_BASE_URL` in `src/utils/constants.js`

## Usage Guide

### Login

1. Navigate to http://localhost:3000
2. Use default credentials:
   - Email: `superadmin`
   - Password: `superadmin@123`

### Role-Specific Features

#### USER
- Create and view own tickets
- Update ticket details (title, description, priority)
- Cannot see other users' tickets

#### TICKET_RESOLVER
- View assigned tickets only
- Update ticket status (OPEN → IN_PROGRESS → RESOLVED → CLOSED)
- Cannot create tickets

#### ADMIN/MANAGER
- View and manage all tickets
- Assign tickets to TICKET_RESOLVERs
- Create and manage users (lower roles only)
- Full ticket CRUD (except delete)

#### SUPERADMIN
- Complete system access
- Manage all users and roles
- Delete tickets
- All permissions

## API Integration

### Authentication

```javascript
// Login
POST /login
Body: { email, password }
Response: "Login successful as ROLE_NAME"

// Logout
POST /logout
Response: "Logged out successfully"
```

### User Management

```javascript
// Get all users
GET /users

// Get user by ID
GET /users/{id}

// Create user
POST /users
Body: { name, email, phone, password, role: { roleName } }

// Update user
PUT /users/{id}
Body: { name, phone }

// Delete user
DELETE /users/{id}
```

### Ticket Management

```javascript
// Get all tickets (paginated)
GET /tickets?page=0&size=10

// Get ticket by ID
GET /ticket/{id}

// Create ticket
POST /ticket
Body: { title, description, priority }

// Update ticket
PUT /ticket/{id}
Body: { title, description, priority, status, assignedTo }

// Delete ticket
DELETE /ticket/{id}
```

## Security Features

✅ **Session-based authentication** with cookies  
✅ **localStorage** persistence for user data  
✅ **Protected routes** - redirect to login if not authenticated  
✅ **Role-based rendering** - hide unauthorized UI elements  
✅ **Client-side validation** - prevent invalid data submission  
✅ **Error handling** - user-friendly error messages

## Development Notes

### State Management
- **AuthContext**: Manages user authentication state globally
- **localStorage**: Persists user data across sessions
- **Session cookies**: Backend manages session (JSESSIONID)

### Routing Strategy
- Public route: `/login`
- Protected routes: All other routes require authentication
- Role-restricted routes: `/users/*` (ADMIN/MANAGER/SUPERADMIN only)

### Component Design
- **Functional components** with React Hooks
- **Controlled forms** for input handling
- **Conditional rendering** based on user role
- **Reusable components** for common UI patterns

## Troubleshooting

### CORS Issues
- Ensure backend is running on port 8080
- Vite proxy is configured correctly
- Backend allows credentials (`withCredentials: true`)

### Session Not Persisting
- Check browser cookies (JSESSIONID should be set)
- Verify `withCredentials: true` in Axios config
- Ensure backend session configuration is correct

### Login Not Working
- Verify backend is running
- Check network tab for API response
- Ensure credentials match database records

## Future Enhancements

- 🔄 Real-time updates with WebSocket
- 📧 Email notifications
- 🔍 Advanced search and filtering
- 📊 Analytics dashboard
- 📱 Mobile responsive design improvements
- 🌙 Dark mode theme
- 🔐 JWT token authentication (replace sessions)

## Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## License

MIT License - Free to use and modify
