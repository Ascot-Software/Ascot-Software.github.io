# Ascot Software

The Ascot Software website: a single page with an animated forest scene and a list of what we're
working on, served at
[ascotsoftware.com](https://ascotsoftware.com).

## Stack

- Vite for local development and production builds
- Three.js for the scene
- Plain HTML and CSS for the page
- Barlow Condensed for the mission text, served from the site through `@fontsource/barlow-condensed`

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

The scene is a painting split into depth layers, animated in WebGL.

| File                    | What it holds                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------- |
| `src/forest/index.js`   | Renderer, camera, resize and the animation loop                                         |
| `src/forest/layout.js`  | Every layer of the scene, back to front: its image, where it sits, how deep, what sways |
| `src/forest/layers/`    | The layer images: mountains, background trees, foliage, ground, four trunks, sunbeams   |
| `src/forest/sprites.js` | Turns a layer image, the sunbeams and the dust motes into Three.js meshes               |
| `src/forest/shaders.js` | Sway, sunbeam and dust mote shaders                                                     |
| `src/forest/config.js`  | Frame size and loop length                                                              |

How it works:

- **Layers.** Each entry in `layout.js` is an image placed at its `depth` in front of a perspective
  camera. Layers are drawn in list order.
- **Coordinates.** Positions are pixels of the 2720 × 1530 frame, x to the right and y down. Each
  image is cropped to its artwork, and `bounds` says where that crop sits in the frame. A layer is
  scaled by its depth, so it lines up with the frame whatever its distance.
- **Sway.** A layer's `sway` list names the regions that move: a tree bends from `base` up to
  `top`, and `hold` keeps the part near `axis` still while the foliage further out moves. `reach`
  is how far from `axis` the region extends. Trunks have no regions, so they stay still.
- **Sunbeams.** The beam image is screened over the scene and shimmers. Dust motes drift through
  it and brighten where the beams are.
- **Loop.** Every animated value is a sine of a whole multiple of one angle that turns once per
  `LOOP_SECONDS`, so the last frame matches the first.
- **Screen sizes.** The frame covers the viewport. Wide screens crop the top and bottom, narrow
  screens crop the sides.
- **Scrolling.** As the page scrolls down its first screen, the camera lowers and moves forward, so
  near layers rise faster than far ones. The forward move keeps every layer's bottom edge in place.
- **Loading.** A full-screen layer in `index.html` covers the page while the scene loads. Its
  mountain mark is one SVG line that draws, holds, then erases from its start, in a loop. The layer
  fades out when the scene is ready or fails to load, and after 15 seconds if the script never
  runs. It is hidden when scripts are off.
- **Reduced motion.** The scene renders one still frame when the visitor asks for less motion, and
  does not move with scrolling. The loading mark is shown complete and still.

To replace the artwork, export each layer at the same framing, crop it to its artwork and
overwrite the file in `src/forest/layers/`. Update its `bounds` in `layout.js` when the crop moves.

## Public assets

Files in `public/` are served as-is from the site root: `public/favicon.svg` is `/favicon.svg`.
