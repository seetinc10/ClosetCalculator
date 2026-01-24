# ClosetCalculator

## Overview

ClosetCalculator is a web-based tool that generates closet layout designs based on user-provided dimensions. Users input width, height, and depth measurements (in inches), and the application calculates and renders an optimized closet layout with bays, shelves, rods, and drawers following industry-standard dimensions for structural integrity and usability.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Single-page application** served via Flask templates
- **Bootstrap dark theme** for UI styling (loaded from CDN)
- **Vanilla JavaScript** for all client-side logic (no frameworks)
- **SVG-based rendering** for closet layout visualization

### Application Structure
```
├── app.py              # Flask app initialization and routes
├── main.py             # Application entry point
├── templates/
│   └── index.html      # Main (and only) page template
└── static/
    ├── css/style.css   # Custom styles for closet components
    └── js/
        ├── closet.js   # ClosetCalculator class with layout logic
        └── layout.js   # DOM event handlers and rendering
```

### Core Logic Pattern
- **ClosetCalculator class** handles all dimension calculations
- Industry-standard constants define component sizes (bay widths, shelf spans, rod lengths)
- Randomized bay width generation within acceptable ranges for variety
- Client-side validation before layout generation

### Key Design Decisions

1. **Client-side calculations**: All closet layout math happens in the browser, keeping the server simple and reducing latency
2. **Stateless backend**: Flask serves static assets and the HTML template only; no database or session storage needed
3. **SVG for diagrams**: Scalable vector graphics allow clean rendering and easy download functionality
4. **Responsive design**: Bootstrap grid with mobile-first approach; separate mobile measurement styles

## External Dependencies

### Backend
- **Flask**: Python web framework for serving the application
- **Gunicorn**: Production WSGI server (implied by Replit Flask setup)

### Frontend (CDN-loaded)
- **Bootstrap 5**: UI component library with dark theme variant

### Environment Variables
- `FLASK_SECRET_KEY`: Optional secret key for Flask sessions (falls back to default)