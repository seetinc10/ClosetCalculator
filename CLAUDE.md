# CLAUDE.md

This file provides guidance for AI assistants working on this codebase.

## Project Overview

ClosetCalculator is a web-based closet design tool that generates optimized closet layouts from user-provided dimensions. It's a stateless single-page application with all calculations performed client-side.

**Live site:** c10design.com

## Tech Stack

- **Backend:** Flask 3.0 (Python 3.11+), Gunicorn
- **Frontend:** Vanilla JavaScript, Bootstrap 5 dark theme, SVG rendering
- **Deployment:** Railway, Replit

## Project Structure

```
├── app.py              # Flask app setup and routes
├── main.py             # Entry point (runs Flask app)
├── templates/
│   └── index.html      # Single page template
└── static/
    ├── css/style.css   # Component and responsive styles
    └── js/
        ├── closet.js   # ClosetCalculator class - core calculation logic
        └── layout.js   # DOM handlers, SVG rendering, download functions
```

## Key Files

- **closet.js** - Contains the `ClosetCalculator` class with all dimension calculations, bay distribution, and optimization suggestion logic
- **layout.js** - Handles form submission, SVG generation, and file downloads (PNG + TXT)
- **style.css** - Dark theme styling, responsive breakpoints, SVG component colors

## Development Commands

```bash
# Install dependencies
pip install -r requirements.txt

# Run development server (debug mode)
python main.py

# Run production server
gunicorn --bind 0.0.0.0:5000 main:app
```

The app runs on port 5000.

## Architecture Notes

1. **Stateless** - No database, no user sessions, no persistent storage
2. **Client-side calculations** - All math happens in browser via `ClosetCalculator` class
3. **SVG rendering** - Closet diagrams rendered as scalable SVG elements
4. **Responsive** - Different scaling for mobile (<576px) vs desktop

## Industry Standard Constants (in closet.js)

- Min/Max bay width: 18" / 32"
- Max shelf span: 36" (center support added if exceeded)
- Max drawer width: 24"
- Max/preferred rod span: 48" / 36"
- Material thickness: 0.75" (3/4")
- Min shelf spacing: 12"

## Common Tasks

### Modifying layout calculations
Edit `static/js/closet.js` - the `calculateLayout()` method handles bay distribution and component placement.

### Changing visual appearance
Edit `static/css/style.css` for colors/sizing, or `static/js/layout.js` for SVG rendering logic.

### Adding new component types
1. Add constants to `closet.js`
2. Add rendering logic in `layout.js` (see existing `drawShelf`, `drawRod`, `drawDrawer` functions)
3. Update optimization suggestions if applicable

## Environment Variables

| Variable | Purpose | Default |
|----------|---------|---------|
| `FLASK_SECRET_KEY` | Flask session key | `"closet-layout-key"` |
