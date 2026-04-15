# Backend Documentation - Spring Boot Application

## 🎯 Overview

The backend is built with **Spring Boot 3.2.5** and follows a layered architecture pattern with clear separation of concerns.

**What is the Backend?** Think of it as the "brain" of your application - it handles all the logic, talks to the database, and sends data to the frontend.

---

## 📁 Package Structure

```
com.example.ticketmanagement/
├── config/              # Configuration classes (setup files)
├── controller/          # REST API endpoints (receives requests from frontend)
├── entity/              # JPA entities (database table models)
├── repository/          # Data access layer (talks to database)
├── service/             # Business logic layer (the real work happens here)
└── util/                # Utility classes (helper tools)
```

---

## 🔧 Configuration Layer

### CorsConfig.java
**Purpose:** Enable cross-origin requests from React frontend

**Why needed?** Browsers block requests from different origins (ports) for security. This tells the browser "it's okay to accept requests from localhost:3000"

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:3000")  // Frontend URL
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);  // Essential for session cookies
    }
}
```

**Key Points:**
- `allowedOrigins` must match frontend URL exactly
- `allowCredentials(true)` allows session cookies to be sent
- Without this, browser blocks cross-origin requests

### SuperAdminInitializer.java
**Purpose:** Initialize database with roles and default superadmin user

**Why needed?** When the app starts for the first time, we need basic roles (SUPERADMIN, ADMIN, etc.) and a default admin account to log in.

```java
@Component
public class SuperAdminInitializer implements CommandLineRunner {
    @Override
    public void run(String... args) {
        // 1. Create roles if not exist
        // 2. Create default superadmin user
    }
}
```

**Execution:** Runs automatically when Spring Boot starts

---

## 🎮 Controller Layer

Controllers handle HTTP requests and return responses. They use `@RestController` annotation.

### AuthController.java

```java
@RestController
public class AuthController {
    
    @PostMapping("/login")
    public User login(@RequestBody User user, HttpServletRequest request) {
        // 1. Invalidate old session
        // 2. Create new session
        // 3. Validate credentials
        // 4. Store user in session
        // 5. Return user object
    }
    
    @PostMapping("/logout")
    public String logout(HttpSession session) {
        // Invalidate session
    }
}
```

**Flow:**
1. Receives login credentials
2. Creates HTTP session
3. Authenticates user via AuthService
4. Stores user object in session with key "LOGGED_IN_USER"
5. Browser automatically receives session cookie (JSESSIONID)

### UserController.java

```java
@RestController
@RequestMapping("/users")
public class UserController {
    
    // Helper method used by all endpoints
    private User getLoggedInUser(HttpSession session) {
        User user = (User) session.getAttribute("LOGGED_IN_USER");
        if (user == null) {
            throw new RuntimeException("User not logged in");
        }
        return user;
    }
    
    @GetMapping
    public ResponseEntity<?> getAll(HttpSession session) {
        User loggedInUser = getLoggedInUser(session);
        // Service handles authorization
    }
    
    @PostMapping
    public ResponseEntity<?> create(@RequestBody User user, HttpSession session)
    
    @PutMapping("/{userid}")
    public ResponseEntity<?> update(@PathVariable Long userid, ...)
    
    @DeleteMapping("/{userid}")
    public ResponseEntity<?> delete(@PathVariable Long userid, ...)
}
```

**Session Flow:**
```
Request → getLoggedInUser() → Check session → Get user → Pass to service
```

### TicketController.java

```java
@RestController
@RequestMapping("/tickets")
public class TicketController {
    
    @GetMapping
    public ResponseEntity<?> getAllTickets(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        HttpSession session
    ) {
        User loggedInUser = getLoggedInUser(session);
        Page<Ticket> tickets = ticketService.getAllTickets(loggedInUser, page, size);
        return ResponseEntity.ok(tickets);
    }
    
    @PostMapping
    public ResponseEntity<?> createTicket(...)
    
    @PutMapping("/{ticketId}")
    public ResponseEntity<?> updateTicket(...)
    
    @DeleteMapping("/{ticketId}")
    public ResponseEntity<?> deleteTicket(...)
}
```

**Pagination:**
- Uses Spring Data's `Page<T>` interface
- Default: page=0, size=10
- Returns metadata: totalPages, totalElements, etc.

---

## 💼 Service Layer

Services contain business logic and authorization rules.

### AuthService.java

```java
@Service
public class AuthService {
    
    public Optional<User> login(String email, String password) {
        // 1. Find user by email
        User user = userRepo.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        // 2. Verify password using BCrypt
        if (!PasswordUtil.checkPassword(password, user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }
        
        // 3. Return user
        return Optional.of(user);
    }
}
```

**Security:**
- Passwords never compared as plain text
- BCrypt.checkpw() is used for verification
- Takes ~100ms intentionally (prevents brute-force)

### UserService.java

**Authorization Logic:**

```java
public User create(User newUser, User loggedInUser) {
    String loggedInRole = loggedInUser.getRole().getRoleName();
    String newUserRole = newUser.getRole().getRoleName();
    
    // Rule 1: Cannot create user with role >= own role
    if (roleLevel(newUserRole) >= roleLevel(loggedInRole)) {
        throw new RuntimeException("Cannot create user with equal or higher role");
    }
    
    // Rule 2: Hash password before saving
    String hashedPassword = PasswordUtil.hashPassword(newUser.getPassword());
    newUser.setPassword(hashedPassword);
    
    // Rule 3: Set audit fields
    newUser.setCreatedAt(LocalDateTime.now());
    newUser.setCreatedBy(loggedInUser.getUserid());
    
    return userRepo.save(newUser);
}
```

**Role Levels:**
```java
private int roleLevel(String role) {
    return switch (role) {
        case "SUPERADMIN" -> 5;
        case "ADMIN" -> 4;
        case "MANAGER" -> 3;
        case "TICKET_RESOLVER" -> 2;
        case "USER" -> 1;
        default -> 0;
    };
}
```

### TicketService.java

**Complex Authorization Example:**

```java
public Ticket updateTicket(Long ticketId, Ticket updates, User loggedInUser) {
    Ticket existing = ticketRepo.findById(ticketId)
        .orElseThrow(() -> new RuntimeException("Ticket not found"));
    
    String role = loggedInUser.getRole().getRoleName();
    
    switch (role) {
        case "USER":
            // Can only update own tickets
            if (!existing.getCreatedBy().getUserid().equals(loggedInUser.getUserid())) {
                throw new RuntimeException("Can only update your own tickets");
            }
            // Can only update: title, description, priority
            if (updates.getTitle() != null) existing.setTitle(updates.getTitle());
            break;
            
        case "TICKET_RESOLVER":
            // Can only update assigned tickets
            if (!existing.getAssignedTo().getUserid().equals(loggedInUser.getUserid())) {
                throw new RuntimeException("Can only update assigned tickets");
            }
            // Can only update: status
            if (updates.getStatus() != null) existing.setStatus(updates.getStatus());
            break;
            
        case "ADMIN":
        case "MANAGER":
            // Can update all fields including assignment
            // ... update logic
            break;
    }
    
    existing.setUpdatedAt(LocalDateTime.now());
    return ticketRepo.save(existing);
}
```

---

## 🗄️ Repository Layer

Repositories extend `JpaRepository` for database operations.

### UserRepository.java

```java
public interface UserRepository extends JpaRepository<User, Long> {
    
    // Spring Data JPA auto-generates SQL:
    // SELECT * FROM users WHERE email = ?
    Optional<User> findByEmail(String email);
}
```

### TicketRepository.java

```java
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    
    // Custom queries for role-based filtering
    Page<Ticket> findByCreatedBy(User createdBy, Pageable pageable);
    Page<Ticket> findByAssignedTo(User assignedTo, Pageable pageable);
}
```

**How it works:**
- Spring Data JPA parses method names
- Generates SQL automatically
- `findByCreatedBy` → `WHERE created_by = ?`
- `Pageable` adds `LIMIT` and `OFFSET`

---

## 📦 Entity Layer

Entities are JPA models mapped to database tables.

### User.java

```java
@Entity
@Table(name = "users")
public class User {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userid;
    
    @Column(nullable = false)
    private String name;
    
    @Column(unique = true, nullable = false)
    private String email;
    
    @Column(nullable = false)
    private String password;  // BCrypt hash (60 chars)
    
    @ManyToOne
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;
    
    private LocalDateTime createdAt;
    private Long createdBy;
    
    // Getters and setters...
}
```

**Annotations:**
- `@Entity` - Marks as JPA entity
- `@Table` - Maps to database table
- `@Id` - Primary key
- `@GeneratedValue` - Auto-increment
- `@ManyToOne` - Foreign key relationship
- `@Column` - Column constraints

### Ticket.java

```java
@Entity
@Table(name = "tickets")
public class Ticket {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long ticketId;
    
    @Column(nullable = false)
    private String title;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;
    
    @ManyToOne
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;
    
    @ManyToOne
    @JoinColumn(name = "assigned_to")
    private User assignedTo;
    
    // Enums
    public enum Priority {
        LOW, MEDIUM, HIGH, CRITICAL
    }
    
    public enum Status {
        OPEN, IN_PROGRESS, RESOLVED, CLOSED
    }
}
```

**Enums:**
- `@Enumerated(EnumType.STRING)` stores enum name (not ordinal)
- Stored as VARCHAR in database
- Type-safe in Java code

---

## 🛠️ Utility Layer

### PasswordUtil.java

```java
public class PasswordUtil {
    
    // Hash password using BCrypt
    public static String hashPassword(String plainPassword) {
        return BCrypt.hashpw(plainPassword, BCrypt.gensalt());
    }
    
    // Verify password
    public static boolean checkPassword(String plainPassword, String hashedPassword) {
        return BCrypt.checkpw(plainPassword, hashedPassword);
    }
}
```

**BCrypt Benefits:**
- Automatic salt generation
- Slow by design (100ms)
- Adaptive - can increase rounds as hardware improves

---

## 🔄 Request Flow Example

### Creating a User

```
1. Frontend
   POST http://localhost:8080/users
   Cookie: JSESSIONID=ABC123
   Body: { name: "John", email: "john@test.com", ... }
   
2. Controller (UserController)
   ↓ @PostMapping
   ↓ Get session user
   ↓ Call service.create(newUser, loggedInUser)
   
3. Service (UserService)
   ↓ Validate: role level check
   ↓ Hash password
   ↓ Set audit fields
   ↓ Call repository.save()
   
4. Repository (UserRepository)
   ↓ JPA translates to SQL
   ↓ INSERT INTO users (name, email, ...) VALUES (?, ?, ...)
   
5. Database (MySQL)
   ↓ Execute INSERT
   ↓ Generate userid (auto-increment)
   ↓ Return saved entity
   
6. Response flows back
   Repository → Service → Controller
   ↓ Return ResponseEntity
   
7. Frontend receives
   201 Created
   { userid: 5, name: "John", ... }
```

---

## 🔐 Security Features

### Session Management
- Sessions stored in memory (default)
- Session timeout: 30 minutes
- Session ID in cookie (JSESSIONID)
- Validated on every request

### Password Security
- BCrypt hashing (10 rounds by default)
- Salts auto-generated
- Never stored or transmitted in plain text

### Authorization
- Role-based at service layer
- Checked before every operation
- Hierarchical permissions

### Error Handling
- Never expose sensitive data in errors
- Generic error messages to client
- Detailed logs on server

---

## 📊 Database Interaction

### Hibernate/JPA

**Entity → SQL Mapping:**

```java
// Java code
User user = new User();
user.setName("John");
user.setEmail("john@test.com");
userRepo.save(user);

// Generated SQL
INSERT INTO users (name, email, password, role_id, created_at)
VALUES ('John', 'john@test.com', '...', 1, NOW());
```

**Query Methods:**

```java
// Method name
Optional<User> findByEmail(String email);

// Generated SQL
SELECT * FROM users WHERE email = ? LIMIT 1;
```

---

## 🧪 Testing Endpoints

### Using cURL

```bash
# Login
curl -X POST http://localhost:8080/login \
  -H "Content-Type: application/json" \
  -d '{"email":"superadmin","password":"superadmin@123"}' \
  -c cookies.txt

# Get Users (with session cookie)
curl -X GET http://localhost:8080/users \
  -b cookies.txt

# Create Ticket
curl -X POST http://localhost:8080/tickets \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"title":"Test","priority":"HIGH"}'
```

---

## 🆕 NEW FEATURES (Recent Updates)

### 1. Guest Login System

**What is it?** Allows users to quickly access the system without full registration by providing just name and email.

**Files Added/Modified:**
- `AuthController.java` - Added `/guest-login` endpoint
- `AuthService.java` - Added `loginAsGuest(name, email)` method
- `TicketService.java` - Added GUEST role support
- `UserService.java` - Added GUEST role to role hierarchy

**How it Works:**
1. User clicks "Continue as Guest" on login page
2. Frontend shows modal asking for name and email
3. Backend creates/retrieves guest user with GUEST role
4. Guest can view and create their own tickets (limited permissions)

**Guest Permissions:**
- ✅ Create tickets (auto-assigned MEDIUM priority)
- ✅ View their own tickets only
- ✅ Update title/description of their tickets
- ✅ Add comments to their tickets
- ❌ Cannot assign tickets
- ❌ Cannot change ticket status
- ❌ Cannot view other users' tickets

**Backend Endpoint:**
```java
@PostMapping("/guest-login")
public User guestLogin(@RequestBody User guestData, HttpServletRequest request) {
    // Validate name and email are provided
    if (guestData.getName() == null || guestData.getName().trim().isEmpty()) {
        throw new RuntimeException("Name is required for guest login");
    }
    if (guestData.getEmail() == null || guestData.getEmail().trim().isEmpty()) {
        throw new RuntimeException("Email is required for guest login");
    }
    
    // Create/retrieve guest user with GUEST role
    User guestUser = service.loginAsGuest(guestData.getName(), guestData.getEmail())
        .orElseThrow(() -> new RuntimeException("Guest login failed"));
    
    // Store in session
    session.setAttribute("LOGGED_IN_USER", guestUser);
    return guestUser;
}
```

**Database:**
- Guest users are stored in `users` table with `role_id = 6` (GUEST)
- Each unique email gets one guest record
- Returning guests automatically get their previous account

---

### 2. Comment System

**What is it?** Allows ticket resolvers and managers to communicate about tickets through threaded comments.

**Why needed?** Ticket resolvers need to ask questions or provide updates to managers without changing ticket status.

**Files Added:**
- `Comment.java` - Entity for comment data
- `CommentRepository.java` - Data access for comments
- `CommentController.java` - REST API for comments
- `create_comments_table.sql` - Database table creation

**Database Table:**
```sql
CREATE TABLE comments (
    comment_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets(ticket_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(userid) ON DELETE CASCADE
);
```

**Comment Entity:**
```java
@Entity
@Table(name = "comments")
public class Comment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long commentId;
    
    @ManyToOne
    @JoinColumn(name = "ticket_id", nullable = false)
    private Ticket ticket;
    
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User createdBy;
    
    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;
    
    private LocalDateTime createdAt;
}
```

**API Endpoints:**

1. **Add Comment** - `POST /tickets/{ticketId}/comments`
   ```java
   @PostMapping
   public ResponseEntity<?> addComment(
       @PathVariable Long ticketId,
       @RequestBody CommentRequest request,
       HttpSession session
   ) {
       User loggedInUser = getLoggedInUser(session);
       // Validate user can comment on this ticket
       // TICKET_RESOLVER: only assigned tickets
       // USER/GUEST: only own tickets
       // MANAGER/ADMIN/SUPERADMIN: any ticket
   }
   ```

2. **Get Comments** - `GET /tickets/{ticketId}/comments`
   ```java
   @GetMapping
   public ResponseEntity<?> getComments(
       @PathVariable Long ticketId,
       HttpSession session
   ) {
       // Returns list of comments ordered by created_at DESC
       List<Comment> comments = commentRepo
           .findByTicket_TicketIdOrderByCreatedAtDesc(ticketId);
       return ResponseEntity.ok(comments);
   }
   ```

**Comment Permissions:**

| Role | Can Comment On |
|------|----------------|
| TICKET_RESOLVER | Assigned tickets only |
| USER | Own tickets only |
| GUEST | Own tickets only |
| MANAGER/ADMIN/SUPERADMIN | Any ticket |

**Use Case Example:**
```
1. Manager creates ticket and assigns to Resolver
2. Resolver starts working, encounters issue
3. Resolver adds comment: "Need database credentials to proceed"
4. Manager sees comment, adds reply with credentials
5. Resolver continues work
6. Resolver marks as PENDING_APPROVAL with comment: "Ready for review"
7. Manager approves and closes ticket
```

---

### 3. Updated Role System

**Current Roles (with levels):**

| Role | Level | Description |
|------|-------|-------------|
| SUPERADMIN | 5 | Full system control, can create users |
| ADMIN | 4 | Manage tickets, users, assignments |
| MANAGER | 3 | Manage tickets, assign resolvers, close tickets |
| TICKET_RESOLVER | 2 | Work on assigned tickets, update status |
| USER | 1 | Create and view own tickets |
| GUEST | 0 | Limited access - view/create own tickets |

**Role Hierarchy in Code:**
```java
private int roleLevel(String role) {
    return switch (role) {
        case "SUPERADMIN" -> 5;
        case "ADMIN" -> 4;
        case "MANAGER" -> 3;
        case "TICKET_RESOLVER" -> 2;
        case "USER" -> 1;
        case "GUEST" -> 0;
        default -> 0;
    };
}
```

**Database Setup:**
```sql
INSERT INTO roles (role_id, role_name) VALUES 
(1, 'SUPERADMIN'),
(2, 'ADMIN'),
(3, 'MANAGER'),
(4, 'TICKET_RESOLVER'),
(5, 'USER'),
(6, 'GUEST');
```

---

## 📝 Configuration Properties

### application.properties

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/ticket_db2
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=update    # Auto-create/update tables
spring.jpa.show-sql=true                 # Log SQL queries

# Server
server.port=8080
```

---

## 🎯 Best Practices Implemented

1. **Separation of Concerns** - Each layer has single responsibility
2. **DRY Principle** - Common logic in service layer
3. **Security First** - Never trust client input
4. **RESTful API** - Standard HTTP methods and status codes
5. **Error Handling** - Try-catch blocks with meaningful messages
6. **Clean Code** - Descriptive names, comments where needed
7. **Role-Based Access Control** - Every action is authorized
8. **Session Management** - Secure user authentication via HTTP sessions

---

## 🚀 Complete API Endpoint List

### Authentication
- `POST /login` - Login with email/password
- `POST /logout` - Logout and clear session
- `POST /register` - Register new USER
- `POST /guest-login` - Quick guest access

### Tickets
- `GET /tickets` - Get all tickets (paginated, role-filtered)
- `GET /tickets/{id}` - Get specific ticket
- `POST /tickets` - Create new ticket
- `PUT /tickets/{id}` - Update ticket
- `DELETE /tickets/{id}` - Delete ticket (SUPERADMIN only)
- `PUT /tickets/{id}/assign/{resolverId}` - Assign ticket
- `PUT /tickets/{id}/status` - Update ticket status
- `GET /tickets/{id}/status` - Get ticket status
- `GET /tickets/dashboard/stats` - Get statistics for dashboard

### Users
- `GET /users` - Get all users (role-based filtering)
- `GET /users/{id}` - Get specific user
- `POST /users` - Create new user (SUPERADMIN only)
- `PUT /users/{id}` - Update user
- `DELETE /users/{id}` - Delete user
- `GET /users/resolvers` - Get all ticket resolvers

### Comments (NEW)
- `POST /tickets/{ticketId}/comments` - Add comment to ticket
- `GET /tickets/{ticketId}/comments` - Get all comments for ticket

---

**This backend provides a secure, scalable foundation for the ticket management system with full support for guest access and team collaboration through comments.**
