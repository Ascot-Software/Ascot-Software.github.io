import { Group, LinearSRGBColorSpace, PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { FRAME, LOOP_SECONDS, REFERENCE_DISTANCE, UNITS_PER_WORLD } from "./config.js";
import { LAYERS } from "./layout.js";
import { createMotes, createRays, createSprite } from "./sprites.js";

const TAU = Math.PI * 2;
const OVERSCAN = 1.035;
const MAX_PIXEL_RATIO = 2;
const GROUND_BIAS = 0.62;
const HALF_HEIGHT = FRAME.height / UNITS_PER_WORLD / 2;

function buildScene(shared) {
  const scene = new Scene();
  LAYERS.forEach((layer, order) => {
    const scale = layer.depth / REFERENCE_DISTANCE;
    const group = new Group();
    group.position.z = -layer.depth;
    group.scale.setScalar(scale);
    const object =
      layer.kind === "rays"
        ? createRays(layer, shared)
        : layer.kind === "motes"
          ? createMotes(layer, shared, scale)
          : createSprite(layer, shared);
    object.renderOrder = order;
    group.add(object);
    scene.add(group);
  });
  return scene;
}

export function createForest(canvas) {
  const renderer = new WebGLRenderer({ canvas, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor("#1c3328");

  const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
  const shared = {
    theta: { value: 0 },
    pixelsPerUnit: { value: 1 },
    resolution: Math.min(
      1.5,
      Math.max(
        0.7,
        (window.innerHeight * pixelRatio) / FRAME.height,
        (window.innerWidth * pixelRatio) / FRAME.width,
      ),
    ),
  };
  const scene = buildScene(shared);

  const slope = HALF_HEIGHT / REFERENCE_DISTANCE / OVERSCAN;
  const camera = new PerspectiveCamera(
    (Math.atan(slope) * 360) / Math.PI,
    FRAME.width / FRAME.height,
    0.1,
    400,
  );

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const shown = {
      width: Math.min(FRAME.width, FRAME.height * aspect),
      height: Math.min(FRAME.height, FRAME.width / aspect),
    };
    camera.setViewOffset(
      FRAME.width,
      FRAME.height,
      (FRAME.width - shown.width) * 0.5,
      (FRAME.height - shown.height) * GROUND_BIAS,
      shown.width,
      shown.height,
    );
    shared.pixelsPerUnit.value =
      (height * pixelRatio) / (2 * slope * (shown.height / FRAME.height));
  };

  const render = (milliseconds) => {
    const theta = ((milliseconds / 1000 / LOOP_SECONDS) % 1) * TAU;
    shared.theta.value = theta;
    camera.position.set(
      0.05 * Math.sin(theta),
      0.025 * Math.sin(theta * 2 + 0.6),
      0.07 * Math.sin(theta + 1.3),
    );
    renderer.render(scene, camera);
  };

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const frame = (milliseconds) => {
    render(milliseconds);
    if (!still) requestAnimationFrame(frame);
  };

  window.addEventListener("resize", () => {
    resize();
    if (still) render(0);
  });
  resize();
  requestAnimationFrame(frame);
}
