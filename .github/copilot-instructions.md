# Room Scheduler - AI Agent Instructions

## Project Architecture

This is a **Flask-based Room Scheduling System** with a modular frontend architecture:

- **Backend**: Flask app (`app.py`) with JWT authentication and SQLite database
- **Frontend**: Bootstrap 5 + vanilla JavaScript with modular components
- **Database**: SQLite (`scheduler.db`) managed through `database.py`
- **Authentication**: JWT tokens with role-based access (admin/teacher)

## Key Architectural Patterns

### Modular Sidebar System
- Use `static/js/sidebar.js` - a class-based component that dynamically generates navigation based on user roles
- Sidebar items are defined in `getMenuItems()` method with role-specific configurations
- Never hardcode sidebar HTML in templates - always use the `Sidebar` class

### Module Loading Pattern
```javascript
// Load modules dynamically via main.js
loadModule('users') // Loads modules/users.html + modules/users.js
```
- Each module consists of `.html` (Bootstrap 5 markup) + `.js` (functionality)
- Module JS files expose global functions via `window.modulenameInit`
- Always wrap module content in Bootstrap containers with fade-in animations

### Bootstrap 5 Integration
- **Required CDN**: Bootstrap 5.3.2 CSS/JS + Bootstrap Icons 1.11.1
- **Theme**: Custom gradient sidebar (`--sidebar-bg: linear-gradient(135deg, #667eea 0%, #764ba2 100%)`)
- **Components**: Use modals for forms, cards for data display, badges for status
- **Responsive**: Mobile-first with collapsible sidebar and backdrop overlay

### API Communication
```javascript
// Use api.js wrappers with automatic JWT injection
import { Post, Get, Put, Delete } from "./api.js";
const data = await Post("/admin/users/list");
```

## Development Workflows

### Adding New Modules
1. Create `modules/modulename.html` with Bootstrap 5 markup
2. Create `modules/modulename.js` with `window.modulenameInit` export
3. Add menu item to appropriate role in `sidebar.js` `getMenuItems()`
4. Use consistent error handling with `showError()` and `showSuccess()` utilities

### Form Patterns
- Use Bootstrap modals for create/edit operations
- Implement loading states with `spinner-border` and disabled buttons
- Show success messages with auto-dismissing alerts
- Handle validation errors with `alert-danger` styling

### Authentication Flow
- Login stores `token`, `refresh`, `role`, `username` in localStorage
- All API calls auto-attach JWT via axios interceptors
- Use `requireAuth(role)` for page-level protection
- Role-based redirects: admin → `admin.html`, teacher → `teacher.html`

## File Organization

```
templates/          # Jinja2 templates with Bootstrap 5 layout
├── admin.html     # Admin dashboard with sidebar integration
├── teacher.html   # Teacher dashboard with sidebar integration  
├── login.html     # Standalone login with gradient background
└── index.html     # Route dispatcher

static/
├── css/
│   ├── bootstrap-sidebar.css  # Custom sidebar + Bootstrap enhancements
│   ├── admin.css             # Module-specific Bootstrap extensions
│   └── login.css             # Login page styling (legacy - now Bootstrap)
└── js/
    ├── sidebar.js    # Modular sidebar class - ALWAYS USE THIS
    ├── main.js       # Auth + module loading core functions
    └── api.js        # Axios wrapper with JWT injection

modules/            # Dynamic loadable modules
├── users.html      # Bootstrap modal-based user management
├── users.js        # CRUD operations with Bootstrap interactions
├── rooms.html      # Room management interface
└── rooms.js        # Room operations (example implementation)
```

## Critical Conventions

- **Never hardcode navigation** - always extend `sidebar.js` menu items
- **Bootstrap classes only** - avoid custom CSS except in theme files
- **Consistent error handling** - use `showError()` and `showSuccess()` patterns
- **Mobile-first responsive** - test sidebar collapse/expand on mobile breakpoints
- **JWT security** - all API routes require authentication headers

## Integration Points

- **Backend Routes**: `/api/auth/*`, `/api/admin/*`, `/api/teacher/*` 
- **Database**: SQLite with `users`, `rooms` tables (extend via `database.py`)
- **Static Assets**: Served at `/static/*` and `/modules/*` routes
- **Authentication**: JWT validation in Flask route decorators

When extending this system, follow the established patterns for consistency and maintainability.