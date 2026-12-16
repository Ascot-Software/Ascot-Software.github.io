import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { FRAME, SUN, UNITS_PER_WORLD } from "./config.js";
import { createRng } from "./rng.js";
import {
  motesFragment,
  motesVertex,
  raysFragment,
  raysVertex,
  spriteFragment,
  spriteVertex,
} from "./shaders.js";

const MAX_TEXTURE_SIZE = 4096;

const toWorld = ({ x, y, width, height }) => ({
  x: (x + width / 2 - FRAME.width / 2) / UNITS_PER_WORLD,
  y: (FRAME.height / 2 - (y + height / 2)) / UNITS_PER_WORLD,
  width: width / UNITS_PER_WORLD,
  height: height / UNITS_PER_WORLD,
});

const frameUniforms = () => ({
  uSun: { value: new Vector2(SUN.x, SUN.y) },
  uFrame: { value: new Vector2(FRAME.width, FRAME.height) },
  uUnits: { value: UNITS_PER_WORLD },
});

export function createSprite(
  { bounds, paint, seed, sway = {}, detail = 1 },
  { theta, resolution },
) {
  const scale = Math.min(
    resolution * detail,
    MAX_TEXTURE_SIZE / bounds.width,
    MAX_TEXTURE_SIZE / bounds.height,
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(bounds.width * scale);
  canvas.height = Math.ceil(bounds.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, -bounds.x * scale, -bounds.y * scale);
  paint(ctx, createRng(seed));

  const texture = new CanvasTexture(canvas);
  texture.premultiplyAlpha = true;

  const world = toWorld(bounds);
  const segments = sway.segments ?? [1, 1];
  const geometry = new PlaneGeometry(world.width, world.height, segments[0], segments[1]);
  const material = new ShaderMaterial({
    vertexShader: spriteVertex,
    fragmentShader: spriteFragment,
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uMap: { value: texture },
      uTheta: theta,
      uAnchor: { value: new Vector2(...(sway.anchor ?? [0.5, 0])) },
      uFalloff: { value: new Vector2(...(sway.falloff ?? [0, 1])) },
      uPower: { value: sway.power ?? 1.5 },
      uSway: { value: sway.sway ?? 0 },
      uFlutter: { value: sway.flutter ?? 0 },
      uPhase: { value: sway.phase ?? 0 },
      uHarmonics: { value: new Vector3(...(sway.harmonics ?? [3, 7, 9])) },
    },
  });
  const mesh = new Mesh(geometry, material);
  mesh.position.set(world.x, world.y, 0);
  return mesh;
}

export function createRays({ bounds, strength, haze }, { theta }) {
  const world = toWorld(bounds);
  const geometry = new PlaneGeometry(world.width, world.height);
  geometry.translate(world.x, world.y, 0);
  const material = new ShaderMaterial({
    vertexShader: raysVertex,
    fragmentShader: raysFragment,
    transparent: true,
    premultipliedAlpha: true,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      ...frameUniforms(),
      uTheta: theta,
      uStrength: { value: strength },
      uHaze: { value: haze },
      uColor: { value: new Color(1, 0.86, 0.54) },
    },
  });
  return new Mesh(geometry, material);
}

export function createMotes({ bounds, count, seed, size }, { theta, pixelsPerUnit }, layerScale) {
  const rng = createRng(seed);
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const point = toWorld({
      x: rng.range(bounds.x, bounds.x + bounds.width),
      y: rng.range(bounds.y, bounds.y + bounds.height),
      width: 0,
      height: 0,
    });
    positions.set([point.x, point.y, rng.range(-1.2, 1.2)], i * 3);
    seeds.set([rng(), rng(), rng(), rng()], i * 4);
    sizes[i] = (rng.range(size[0], size[1]) / UNITS_PER_WORLD) * layerScale;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new BufferAttribute(seeds, 4));
  geometry.setAttribute("aSize", new BufferAttribute(sizes, 1));
  const material = new ShaderMaterial({
    vertexShader: motesVertex,
    fragmentShader: motesFragment,
    transparent: true,
    premultipliedAlpha: true,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      ...frameUniforms(),
      uTheta: theta,
      uPixelsPerUnit: pixelsPerUnit,
      uColor: { value: new Color(1, 0.95, 0.78) },
    },
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return points;
}
