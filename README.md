# ClosetCalculator

A web-based closet design tool that generates optimized closet layouts based on your dimensions. Input width, height, and depth measurements, and get a professional layout with bays, shelves, hanging rods, and drawers following industry-standard dimensions.

**Live Demo:** [closetcalculator.up.railway.app](https://closetcalculator.up.railway.app)

## Features

- **Smart Layout Generation** - Automatically calculates optimal bay distribution based on closet width
- **Industry-Standard Dimensions** - Uses professional closet design standards for structural integrity
- **Component Variety** - Generates shelves, single/double hanging rods, and drawer stacks
- **Optimization Suggestions** - Provides recommendations for maximizing storage
- **Export Options** - Download layout as PNG image with specifications text file
- **Responsive Design** - Works on desktop and mobile devices
- **Randomized Layouts** - Regenerate button creates new configurations with same dimensions

## Quick Start

### Prerequisites

- Python 3.11+

### Installation

```bash
# Clone the repository
git clone https://github.com/seetinc10/ClosetCalculator.git
cd ClosetCalculator

# Install dependencies
pip install -r requirements.txt

# Run the application
python main.py
```

Open your browser to `http://localhost:5000`

### Production Deployment

```bash
gunicorn --bind 0.0.0.0:5000 main:app
```

## Usage

1. Enter your closet dimensions:
   - **Width** (minimum 18 inches)
   - **Height** (minimum 48 inches)
   - **Depth** (minimum 16 inches)

2. Click **Generate Layout** to create an optimized design

3. Click **Regenerate** to see alternative configurations

4. Click **Download** to save:
   - PNG image of the layout diagram
   - TXT file with specifications and suggestions

## Design Standards

The calculator uses industry-standard dimensions:

| Component | Specification |
|-----------|--------------|
| Bay Width | 18" - 32" |
| Shelf Span | Max 36" (center support added for wider spans) |
| Drawer Width | Max 24" |
| Rod Span | Max 48", preferred 36" |
| Material Thickness | 3/4" |
| Shelf Spacing | Minimum 12" |

## Tech Stack

- **Backend:** Flask, Gunicorn
- **Frontend:** Vanilla JavaScript, Bootstrap 5, SVG
- **Deployment:** Railway / Replit

## Project Structure

```
├── app.py              # Flask application
├── main.py             # Entry point
├── templates/
│   └── index.html      # Main page
└── static/
    ├── css/style.css   # Styling
    └── js/
        ├── closet.js   # Calculation logic
        └── layout.js   # Rendering & UI
```

## License

MIT License
