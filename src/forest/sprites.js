import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  CustomBlending,
  Mesh,
  OneFactor,
  OneMinusDstColorFactor,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  Vector4,
} from "three";
import { FRAME, UNITS_PER_WORLD } from "./config.js";
import { createRng } from "./rng.js";
import {
  MAX_REGIONS,
  imageFragment,
  imageVertex,
  motesFragment,
  motesVertex,
  raysFragment,
  raysVertex,
} from "./shaders.js";

const SWAY_CELL = 28;
const loader = new TextureLoader();

const frameUniforms = () => ({
  uFrame: { value: new Vector2(FRAME.width, FRAME.height) },
  uUnits: { value: UNITS_PER_WORLD },
});

const layerMaterial = (settings) =>
  new ShaderMaterial({
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
    ...settings,
  });

export async function loadTexture(url) {
  const texture = await loader.loadAsync(url);
  texture.premultiplyAlpha = true;
  return texture;
}

function framePlane([left, top, right, bottom], cell) {
  const width = right - left;
  const height = bottom - top;
  const geometry = new PlaneGeometry(
    width / UNITS_PER_WORLD,
    height / UNITS_PER_WORLD,
    cell ? Math.ceil(width / cell) : 1,
    cell ? Math.ceil(height / cell) : 1,
  );
  return geometry.translate(
    (left + right - FRAME.width) / 2 / UNITS_PER_WORLD,
    (FRAME.height - top - bottom) / 2 / UNITS_PER_WORLD,
    0,
  );
}

export function createImage({ bounds, sway = [] }, texture, { theta }) {
  const pack = (pick) =>
    Array.from(
      { length: MAX_REGIONS },
      (_, index) => new Vector4(...(sway[index] ? pick(sway[index]) : [0, 0, 0, 0])),
    );
  const material = layerMaterial({
    vertexShader: imageVertex,
    fragmentShader: imageFragment,
    uniforms: {
      ...frameUniforms(),
      uMap: { value: texture },
      uTheta: theta,
      uCount: { value: sway.length },
      uShape: { value: pack((region) => [region.axis, region.base, region.top, region.power]) },
      uSpan: { value: pack((region) => [...region.hold, ...region.reach]) },
      uMotion: {
        value: pack((region) => [region.sway, region.flutter, region.phase, region.harmonic]),
      },
    },
  });
  return [new Mesh(framePlane(bounds, sway.length ? SWAY_CELL : 0), material)];
}

function createRays({ strength }, texture, { theta }) {
  const material = layerMaterial({
    vertexShader: raysVertex,
    fragmentShader: raysFragment,
    blending: CustomBlending,
    blendSrc: OneMinusDstColorFactor,
    blendDst: OneFactor,
    uniforms: {
      ...frameUniforms(),
      uMap: { value: texture },
      uTheta: theta,
      uStrength: { value: strength },
    },
  });
  return new Mesh(framePlane([0, 0, FRAME.width, FRAME.height]), material);
}

function createMotes({ bounds, count, seed, size }, texture, { theta, pixelsPerUnit }, scale) {
  const rng = createRng(seed);
  const [left, top, right, bottom] = bounds;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions.set(
      [
        (rng.range(left, right) - FRAME.width / 2) / UNITS_PER_WORLD,
        (FRAME.height / 2 - rng.range(top, bottom)) / UNITS_PER_WORLD,
        rng.range(-1.2, 1.2),
      ],
      i * 3,
    );
    seeds.set([rng(), rng(), rng(), rng()], i * 4);
    sizes[i] = (rng.range(size[0], size[1]) / UNITS_PER_WORLD) * scale;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new BufferAttribute(seeds, 4));
  geometry.setAttribute("aSize", new BufferAttribute(sizes, 1));
  const material = layerMaterial({
    vertexShader: motesVertex,
    fragmentShader: motesFragment,
    blending: AdditiveBlending,
    uniforms: {
      ...frameUniforms(),
      uMap: { value: texture },
      uTheta: theta,
      uPixelsPerUnit: pixelsPerUnit,
      uColor: { value: new Color(1, 0.9, 0.62) },
    },
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return points;
}

export function createSunbeams(layer, texture, shared, scale) {
  return [createRays(layer, texture, shared), createMotes(layer.motes, texture, shared, scale)];
}
