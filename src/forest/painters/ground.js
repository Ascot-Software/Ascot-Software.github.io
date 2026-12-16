import { OUTLINE, TONES } from "../config.js";
import { createRng } from "../rng.js";
import {
  glow,
  horizontalGradient,
  leafyBlob,
  lerp,
  lobesFor,
  smoothLine,
  verticalGradient,
} from "./brush.js";
import { paintTuft } from "./trees.js";

const CREST = [
  [-100, 812],
  [120, 800],
  [300, 806],
  [430, 822],
  [560, 836],
  [700, 842],
  [840, 850],
  [960, 856],
  [1040, 854],
  [1160, 842],
  [1300, 826],
  [1450, 818],
  [1600, 822],
  [1760, 830],
  [1980, 826],
];

const PATH_LEFT = [
  [992, 858],
  [984, 872],
  [950, 892],
  [884, 918],
  [808, 958],
  [748, 1000],
  [690, 1060],
];

const PATH_RIGHT = [
  [1040, 856],
  [1052, 872],
  [1046, 894],
  [1040, 922],
  [1066, 960],
  [1100, 1000],
  [1136, 1060],
];

const LIT_PATCHES = [
  { x: 560, y: 884, radiusX: 170, radiusY: 26, count: 16 },
  { x: 830, y: 896, radiusX: 110, radiusY: 22, count: 12 },
  { x: 905, y: 936, radiusX: 78, radiusY: 18, count: 8 },
  { x: 640, y: 950, radiusX: 90, radiusY: 16, count: 7 },
  { x: 1250, y: 918, radiusX: 150, radiusY: 26, count: 14 },
  { x: 1170, y: 872, radiusX: 96, radiusY: 14, count: 8 },
  { x: 1120, y: 972, radiusX: 70, radiusY: 14, count: 6 },
];

function crestHeight(x) {
  for (let i = 0; i < CREST.length - 1; i++) {
    const [x0, y0] = CREST[i];
    const [x1, y1] = CREST[i + 1];
    if (x >= x0 && x <= x1) return lerp(y0, y1, (x - x0) / (x1 - x0));
  }
  return CREST[0][1];
}

function pathSpan(y) {
  const edge = (points) => {
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      if (y >= y0 && y <= y1) return lerp(x0, x1, (y - y0) / (y1 - y0));
    }
    return y < points[0][1] ? points[0][0] : points[points.length - 1][0];
  };
  return [edge(PATH_LEFT), edge(PATH_RIGHT)];
}

function patchLight(x, y) {
  let light = 0;
  for (const patch of LIT_PATCHES) {
    const dx = (x - patch.x) / (patch.radiusX * 1.2);
    const dy = (y - patch.y) / (patch.radiusY * 1.6);
    light = Math.max(light, 1 - Math.hypot(dx, dy));
  }
  return light;
}

function paintRock(ctx, rng, { x, y, width, height, mossLit }) {
  const corners = 10;
  const dome = [];
  for (let i = 0; i <= corners; i++) {
    const angle = Math.PI + (i / corners) * Math.PI;
    const reach = i === 0 || i === corners ? 1 : rng.range(0.9, 1.08);
    dome.push([x + Math.cos(angle) * (width / 2) * reach, y + Math.sin(angle) * height * reach]);
  }
  const path = new Path2D();
  path.moveTo(x - width / 2, y + 10);
  smoothLine(path, dome, { move: false });
  path.lineTo(x + width / 2, y + 10);
  path.closePath();

  ctx.fillStyle = horizontalGradient(ctx, x - width / 2, x + width / 2, [
    [0, TONES.rock.shade],
    [0.5, TONES.rock.mid],
    [1, TONES.rock.light],
  ]);
  ctx.fill(path);

  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = TONES.rock.shade;
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.moveTo(x - width / 2 - 10, y + 12);
  ctx.lineTo(x - width * 0.36, y - height * 0.6);
  ctx.lineTo(x - width * 0.1, y - height * 0.15);
  ctx.lineTo(x + width * 0.02, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  const drape = (level, tone, from = -0.6, to = 0.6) => {
    const fringe = new Path2D();
    const drops = Math.round(((to - from) * width) / 44);
    fringe.moveTo(x + from * width, y - height * 2);
    fringe.lineTo(x + to * width, y - height * 2);
    fringe.lineTo(x + to * width, y - height * level);
    for (let i = drops - 1; i >= 0; i--) {
      const end = x + lerp(from, to, i / drops) * width;
      const start = x + lerp(from, to, (i + 1) / drops) * width;
      fringe.quadraticCurveTo(
        (start + end) / 2,
        y - height * (level - rng.range(0.04, 0.3)),
        end,
        y - height * (level + rng.range(-0.05, 0.05)),
      );
    }
    fringe.closePath();
    ctx.fillStyle = tone;
    ctx.fill(fringe);
  };
  drape(0.4, TONES.moss.deep);
  drape(0.47, TONES.moss.shade);
  drape(0.7, TONES.moss.mid, -0.26, 0.6);
  if (mossLit > 0.5) drape(0.9, TONES.moss.lit, -0.06, 0.5);
  ctx.restore();

  ctx.lineJoin = "round";
  ctx.lineWidth = 3;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke(path);
}

export function paintGround(ctx, rng) {
  const floor = 1100;
  const shape = new Path2D();
  shape.moveTo(CREST[0][0], floor);
  smoothLine(shape, CREST, { move: false });
  shape.lineTo(CREST[CREST.length - 1][0], floor);
  shape.closePath();

  ctx.fillStyle = verticalGradient(ctx, 800, 1040, [
    [0, "#3b5632"],
    [0.3, "#33501f"],
    [1, "#2a431b"],
  ]);
  ctx.fill(shape);

  ctx.save();
  ctx.clip(shape);

  for (let i = 0; i < 46; i++) {
    const x = rng.range(-60, 1940);
    const y = rng.range(crestHeight(x) + 16, 1040);
    const radius = rng.range(40, 110);
    ctx.fillStyle = rng.chance(0.5) ? "#3f5e22" : "#27401c";
    ctx.globalAlpha = rng.range(0.5, 0.9);
    ctx.fill(leafyBlob(x, y, radius, rng, { lobes: lobesFor(radius), squash: 0.22 }));
  }
  ctx.globalAlpha = 1;

  for (const patch of LIT_PATCHES) {
    for (const [tone, scale] of [
      [TONES.moss.shade, 1.15],
      [TONES.moss.mid, 0.9],
      [TONES.moss.lit, 0.62],
      [TONES.moss.bright, 0.3],
    ]) {
      const patchRng = createRng(patch.x * 7 + patch.y);
      for (let i = 0; i < patch.count; i++) {
        const angle = patchRng() * Math.PI * 2;
        const spread = Math.sqrt(patchRng());
        const x = patch.x + Math.cos(angle) * spread * patch.radiusX * scale;
        const y = patch.y + Math.sin(angle) * spread * patch.radiusY * scale;
        const radius = patchRng.range(26, 54) * (0.5 + scale * 0.5);
        if (tone === TONES.moss.bright && i % 2) continue;
        ctx.fillStyle = tone;
        ctx.fill(leafyBlob(x, y, radius, rng, { lobes: lobesFor(radius), squash: 0.26 }));
      }
    }
  }

  const trail = new Path2D();
  smoothLine(trail, PATH_LEFT);
  smoothLine(trail, [...PATH_RIGHT].reverse(), { move: false });
  trail.closePath();
  ctx.fillStyle = verticalGradient(ctx, 856, 1010, [
    [0, TONES.path.far],
    [0.35, "#c0a966"],
    [1, TONES.path.near],
  ]);
  ctx.fill(trail);

  ctx.save();
  ctx.clip(trail);
  for (const [y, thickness, strength] of [
    [884, 5, 0.35],
    [912, 9, 0.5],
    [946, 14, 0.55],
    [988, 20, 0.6],
  ]) {
    const [from, to] = pathSpan(y);
    ctx.fillStyle = TONES.path.shade;
    ctx.globalAlpha = strength;
    ctx.fill(
      leafyBlob(lerp(from, to, rng.range(0.25, 0.6)), y, (to - from) * 0.62, rng, {
        lobes: 9,
        squash: (thickness / (to - from)) * 1.6,
      }),
    );
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 70; i++) {
    const y = lerp(866, 1000, Math.pow(rng(), 0.7));
    const [from, to] = pathSpan(y);
    const size = lerp(1.2, 4, (y - 866) / 134);
    ctx.fillStyle = rng.chance(0.5) ? TONES.path.fleck : "#7d6a3a";
    ctx.globalAlpha = rng.range(0.4, 0.8);
    ctx.beginPath();
    ctx.ellipse(rng.range(from, to), y, size * rng.range(1, 2.4), size * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  ctx.restore();

  for (let i = 0; i < 420; i++) {
    const x = rng.range(-60, 1940);
    const depth = Math.pow(rng(), 0.8);
    const y = lerp(crestHeight(x) + 4, 1010, depth);
    const [from, to] = pathSpan(y);
    if (y > 862 && x > from + 12 && x < to - 12) continue;
    const scale = lerp(0.45, 1.25, depth);
    const light = patchLight(x, y);
    paintTuft(ctx, rng, {
      x,
      base: y,
      width: 34 * scale,
      height: 26 * scale,
      blades: 5,
      tones:
        light > 0.25
          ? { ...TONES.grass, shade: TONES.moss.mid, mid: TONES.moss.lit, lit: TONES.moss.bright }
          : TONES.grass,
      lit: light > 0.25 ? 0.6 : 0.25,
    });
  }

  paintRock(ctx, rng, { x: 765, y: 834, width: 110, height: 44, mossLit: 0.55 });
  paintRock(ctx, rng, { x: 498, y: 926, width: 232, height: 88, mossLit: 0.75 });
  paintRock(ctx, rng, { x: 1448, y: 906, width: 220, height: 96, mossLit: 0.9 });

  for (const [x, y, count] of [
    [498, 930, 9],
    [1448, 910, 9],
    [765, 838, 5],
  ]) {
    for (let i = 0; i < count; i++) {
      paintTuft(ctx, rng, {
        x: x + rng.range(-130, 130) * (count / 9),
        base: y + rng.range(2, 12),
        width: 40,
        height: 34,
        blades: 6,
        tones: TONES.grass,
        lit: 0.4,
      });
    }
  }

  ctx.save();
  ctx.clip(shape);
  ctx.globalCompositeOperation = "multiply";
  glow(ctx, 40, 1040, 520, "#1a2a1c", 0.85);
  glow(ctx, 1840, 1040, 560, "#1a2a1c", 0.85);
  ctx.restore();
}
