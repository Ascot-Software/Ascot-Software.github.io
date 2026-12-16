# Ascot Software

The Ascot Software website: a single page with an animated forest scene, served at
[ascotsoftware.com](https://ascotsoftware.com).

## Stack

- Vite for local development and production builds
- Three.js for the scene
- Plain HTML and CSS for the page

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Pushing to `main` builds the site and deploys it to GitHub Pages.

## The forest scene

The scene is drawn in code. Nothing is loaded from an image, so it stays sharp at any size.

| File | What it holds |
| --- | --- |
| `src/forest/index.js` | Renderer, camera, resize and the animation loop |
| `src/forest/layout.js` | Every layer of the scene, back to front: where it sits, how deep, how it sways |
| `src/forest/painters/` | Canvas 2D painters for the sky, mountains, trees and ground |
| `src/forest/sprites.js` | Turns a painted layer, the sunbeams and the dust motes into Three.js meshes |
| `src/forest/shaders.js` | Sway, sunbeam and dust mote shaders |
| `src/forest/config.js` | Frame size, loop length, sun position and the colour palette |

How it works:

- **Layers.** Each entry in `layout.js` is painted once onto its own canvas and placed at its
  `depth` in front of a perspective camera. Layers are drawn in list order.
- **Coordinates.** Painters work in a 1880 × 1000 frame, x to the right and y down. A layer is
  scaled by its depth, so it lines up with the frame whatever its distance.
- **Sway.** A layer's `sway` settings bend it in the vertex shader. Movement grows with distance
  from `anchor`, so a tree stays fixed at its base and a branch at the trunk.
- **Loop.** Every animated value is a sine of a whole multiple of one angle that turns once per
  `LOOP_SECONDS`, so the last frame matches the first.
- **Screen sizes.** The frame covers the viewport. Wide screens crop the top and bottom, narrow
  screens crop the sides.
- **Reduced motion.** The scene renders one still frame when the visitor asks for less motion.

## Public assets

Files in `public/` are served as-is from the site root: `public/favicon.svg` is `/favicon.svg`.
