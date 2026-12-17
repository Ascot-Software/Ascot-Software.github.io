import { Group, LinearSRGBColorSpace, PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { FRAME, LOOP_SECONDS, REFERENCE_DISTANCE, UNITS_PER_WORLD } from "./config.js";
import { LAYERS } from "./layout.js";
import { createImage, createSunbeams, loadTexture } from "./sprites.js";

const TAU = Math.PI * 2;
const OVERSCAN = 1.035;
const MAX_PIXEL_RATIO = 2;
const GROUND_BIAS = 0.62;
const HALF_HEIGHT = FRAME.height / UNITS_PER_WORLD / 2;
const SCROLL_DROP = 0.4;
const SCROLL_PUSH = (SCROLL_DROP * REFERENCE_DISTANCE) / HALF_HEIGHT;

async function buildScene(shared) {
  const textures = await Promise.all(LAYERS.map((layer) => loadTexture(layer.image)));
  const scene = new Scene();
  LAYERS.forEach((layer, order) => {
    const scale = layer.depth / REFERENCE_DISTANCE;
    const group = new Group();
    group.position.z = -layer.depth;
    group.scale.setScalar(scale);
    group.renderOrder = order;
    const create = layer.kind === "sunbeams" ? createSunbeams : createImage;
    group.add(...create(layer, textures[order], shared, scale));
    scene.add(group);
  });
  return scene;
}

export async function createForest(canvas, scrolled) {
  const renderer = new WebGLRenderer({ canvas, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor("#1c3328");

  const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
  const shared = {
    theta: { value: 0 },
    pixelsPerUnit: { value: 1 },
  };
  const scene = await buildScene(shared);

  const slope = HALF_HEIGHT / REFERENCE_DISTANCE / OVERSCAN;
  const camera = new PerspectiveCamera(
    (Math.atan(slope) * 360) / Math.PI,
    FRAME.width / FRAME.height,
    0.1,
    400,
  );

  let size = {};
  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === size.width && height === size.height) return;
    size = { width, height };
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

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const render = (milliseconds) => {
    const theta = ((milliseconds / 1000 / LOOP_SECONDS) % 1) * TAU;
    shared.theta.value = theta;
    const lowered = still ? 0 : scrolled();
    camera.position.set(
      0.05 * Math.sin(theta),
      0.025 * Math.sin(theta * 2 + 0.6) - SCROLL_DROP * lowered,
      0.07 * Math.sin(theta + 1.3) - SCROLL_PUSH * lowered,
    );
    renderer.render(scene, camera);
  };

  const frame = (milliseconds) => {
    render(milliseconds);
    if (!still) requestAnimationFrame(frame);
  };

  window.addEventListener("resize", () => {
    resize();
    if (still) render(0);
  });
  resize();
  requestAnimationFrame((milliseconds) => {
    frame(milliseconds);
    canvas.dataset.ready = "";
  });
}
