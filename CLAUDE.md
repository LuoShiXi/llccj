# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a React Router v7 application built with Vite, featuring image manipulation tools including an image collage maker and video editing capabilities. The app uses SPA mode (SSR disabled) and is configured with TypeScript, TailwindCSS v4, and Fabric.js for canvas operations.

## Development Commands

```bash
# Install dependencies
npm install

# Start development server (runs on http://0.0.0.0:5173)
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Type checking
npm run typecheck

# Linting (configured with ESLint + TypeScript + React)
# Note: ESLint config is in eslint.config.js (flat config format)
```

## Architecture

### Layout Structure
The app uses a strict flex layout to prevent overflow:
- `root.tsx`: 100vh container with `overflow: hidden`
  - `GlobalHeader`: Fixed header with app title and description
  - `Outlet`: Flex-1 container with `overflow: hidden` for page content
- `ImageCollage.jsx`: Uses `h-full w-full` with grid layout `[340px_1fr_340px]`
  - Left panel (340px): Image library with upload and selection
  - Center: Canvas area with PuzzleCanvas component
  - Right panel (340px): Download button and operation guide

**Important**: All containers use precise overflow control. Never add `overflow: auto` or allow content to exceed viewport height.

### Routing System
- Uses React Router v7 file-based routing configured in `app/routes.ts`
- SPA mode enabled (`ssr: false` in `react-router.config.ts`)
- Build output goes to `dist/` directory (not default `build/`)
- Routes are defined programmatically, not using file-system conventions

### Canvas-Based Image Processing
The application has two main canvas-powered features:

1. **Image Collage (`ImageCollage.jsx` + `PuzzleCanvas.jsx`)**
   - Uses Fabric.js for canvas manipulation
   - `ImageCollage.jsx` manages image library and selection UI
   - `PuzzleCanvas.jsx` handles the canvas logic, drag-and-drop, cropping, and export
   - Images are positioned on canvas with aspect ratio controls (1:1, 16:9, 9:16, 4:3, 3:4)
   - High-resolution export functionality using offscreen canvas rendering
   - Canvas scaling and zoom support (0.1x to 5x)
   - **Incremental update strategy**: Only adds new images, keeps existing images and their positions

2. **Video Editor (`lvideo.jsx`)**
   - Uses `@webav/av-canvas`, `@webav/av-cliper`, and `@webav/av-recorder` for video processing
   - Handles media streams, sprites, and recording
   - Resource cleanup is critical - always stop tracks and release streams

### Key Architectural Patterns

**Incremental Canvas Updates** (Critical for preserving image positions):
- PuzzleCanvas uses an incremental update strategy instead of clearing and reloading all images
- When images prop changes, it compares current vs new images and only adds/removes the difference
- `loadedImagesRef` tracks images currently on canvas
- `positionedPiecesRef` stores image positions permanently (survives re-renders)
- This prevents interrupting drag operations and losing image positions

**Preventing Re-render Issues**:
- `ImageCollage` uses `useMemo` with deep comparison for `selectedImageUrls` to maintain stable array reference
- `handlePuzzleComplete` callback is wrapped in `useCallback` to prevent new function references
- These optimizations prevent PuzzleCanvas from re-rendering during drag operations

**Canvas State Management**: PuzzleCanvas maintains several refs to avoid unnecessary re-renders:
- `fabricCanvasRef`: The Fabric.js canvas instance
- `positionedPiecesRef`: Tracks image positions (survives incremental updates)
- `loadedImagesRef`: Tracks currently loaded images on canvas
- `originalImagesRef`: Preserves original image data for quality

**Image Quality Preservation**:
- Object caching is disabled during scaling operations to maintain quality
- High-res export uses a separate offscreen canvas at native resolution
- Canvas rendering explicitly sets `quality: 1.0`

**Component Communication**:
- `PuzzleCanvas` exposes `exportHighResImage()` via `useImperativeHandle`
- Parent components access canvas methods through refs

### Path Aliases
- `~/*` maps to `./app/*` (configured in both vite.config.ts and tsconfig.json)
- Used throughout for imports like `~/components/*` and `~/static/*`

### Styling
- TailwindCSS v4 with `@tailwindcss/vite` plugin
- Global styles in `app/static/css/app.css`
- Some dynamic styles injected via `GlobalStyles` component in PuzzleCanvas

## Important Notes

### Layout Rules
- **Never add scrollbars to root layout** - content must fit within viewport
- Use precise overflow control: `overflow: hidden` on containers, `overflow-y-auto` only on scrollable regions
- Desktop-first design - mobile responsiveness is not a priority
- Three-column layout with fixed side panels (340px each)

### Canvas Image Position Persistence
When modifying PuzzleCanvas or ImageCollage:
- **Never clear canvas completely** unless absolutely necessary
- Use incremental updates (add/remove specific images)
- Always preserve `positionedPiecesRef` during updates
- Image ID is based on URL only (not index) for stable identification
- Save positions on every `object:moved` event, not just when snapped to grid

### Canvas Image Quality
When modifying PuzzleCanvas:
- Always maintain `objectCaching: false` during quality-critical operations
- Use `renderAll({ quality: 1.0 })` for high-quality rendering
- High-res export logic is in the `exportHighResImage()` function
- Canvas scaling ratio issues were recently fixed (see commit: 9e96a83)

### Resource Management
For video-related features:
- Always call `cleanupResources()` in useEffect cleanup
- Stop all MediaStream tracks when components unmount
- Pause AVCanvas before cleanup

### Development Environment
- Vite dev server uses polling for file watching (WSL compatibility)
- Server exposed on `0.0.0.0` for external access
- Port 5173 is the default

### TypeScript/JavaScript Mix
- Project accepts both `.tsx/.ts` and `.jsx/.js` files
- TypeScript strict mode enabled
- ESLint configured for both TS and JSX files in `app/` directory
