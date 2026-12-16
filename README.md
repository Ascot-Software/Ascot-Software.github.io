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

The scene is a painting split into depth layers, animated in WebGL.

| File                    | What it holds                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------- |
| `src/forest/index.js`   | Renderer, camera, resize and the animation loop                                         |
| `src/forest/layout.js`  | Every layer of the scene, back to front: its image, how deep it sits, what sways        |
| `src/forest/layers/`    | The layer images: mountains, background trees, mid trees, ground, edge trunks, sunbeams |
| `src/forest/sprites.js` | Turns a layer image, the sunbeams and the dust motes into Three.js meshes               |
| `src/forest/shaders.js` | Sway, sunbeam and dust mote shaders                                                     |
| `src/forest/config.js`  | Frame size and loop length                                                              |

How it works:

- **Layers.** Each entry in `layout.js` is a full-frame image placed at its `depth` in front of a
  perspective camera. Layers are drawn in list order.
- **Coordinates.** Positions are pixels of the 686 × 364 layer images, x to the right and y down.
  A layer is scaled by its depth, so it lines up with the frame whatever its distance.
- **Sway.** A layer's `sway` list names the regions that move: a tree bends from `base` up to
  `top`, and `hold` keeps a trunk still while the foliage beside it moves. `reach` is how far from
  `axis` the region extends.
- **Sunbeams.** The beam image is screened over the scene and shimmers. Dust motes drift through
  it and brighten where the beams are.
- **Loop.** Every animated value is a sine of a whole multiple of one angle that turns once per
  `LOOP_SECONDS`, so the last frame matches the first.
- **Screen sizes.** The frame covers the viewport. Wide screens crop the top and bottom, narrow
  screens crop the sides.
- **Reduced motion.** The scene renders one still frame when the visitor asks for less motion.

To replace the artwork, export each layer at the same framing and overwrite the files in
`src/forest/layers/`. Larger images work as they are; set `FRAME` in `config.js` to the new size
and scale the positions in `layout.js` to match.

## Public assets

Files in `public/` are served as-is from the site root: `public/favicon.svg` is `/favicon.svg`.
