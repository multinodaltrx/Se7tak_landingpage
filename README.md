# Three.js Landing Page

A full-screen Three.js scene as a landing page background.

## Features

- ✅ Three.js Scene with PerspectiveCamera
- ✅ WebGLRenderer with black background
- ✅ Automatic window resize handling
- ✅ Animated placeholder cube to verify render loop
- ✅ Full-screen background setup

## Quick Start

### Option 1: Using CDN (No installation needed)
Simply open `index.html` in a browser with a local server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve
```

Then visit `http://localhost:8000`

### Option 2: Using Vite (Recommended for development)
1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Structure

- `index.html` - HTML page with full-screen canvas container
- `main.js` - Three.js scene setup and animation loop
- `package.json` - Project dependencies and scripts

## Customize

- Modify the cube in `main.js` to add your own 3D objects
- Adjust camera position and field of view
- Change background color via `renderer.setClearColor()`
