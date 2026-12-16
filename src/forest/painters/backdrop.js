import { TONES } from "../config.js";
import { glow, horizontalGradient, lerp, verticalGradient } from "./brush.js";
import { paintFir, paintFoliage } from "./trees.js";

export function paintSky(ctx) {
  ctx.fillStyle = verticalGradient(ctx, -60, 760, [
    [0, "#d3ebe3"],
    [0.4, "#d6ece1"],
    [0.75, "#cbe4dd"],
    [1, "#c2dfd8"],
  ]);
  ctx.fillRect(-80, -80, 2040, 880);
  glow(ctx, 1530, -240, 1150, "#fff3c4", 0.75);
  glow(ctx, 1190, 110, 420, "#fdf6d4", 0.95);
  glow(ctx, 1560, 120, 380, "#f6dc8c", 0.8);
}

function roughen(rng, keys, roughness, spacing = 16) {
  const points = [];
  for (let i = 0; i < keys.length - 1; i++) {
    const [x0, y0] = keys[i];
    const [x1, y1] = keys[i + 1];
    const steps = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / spacing));
    for (let k = 0; k < steps; k++) {
      const amount = k / steps;
      const jitter = k === 0 ? 0 : rng.range(-roughness, roughness);
      points.push([lerp(x0, x1, amount), lerp(y0, y1, amount) + jitter]);
    }
  }
  points.push(keys[keys.length - 1]);
  return points;
}

function paintRidge(
  ctx,
  rng,
  { keys, floor, top, bottom, lightTone, shadeTone, haze, roughness = 5 },
) {
  const line = roughen(rng, keys, roughness);
  const path = new Path2D();
  path.moveTo(line[0][0], floor);
  for (const point of line) path.lineTo(point[0], point[1]);
  path.lineTo(line[line.length - 1][0], floor);
  path.closePath();

  const crest = Math.min(...keys.map((key) => key[1]));
  ctx.fillStyle = verticalGradient(ctx, crest, floor, [
    [0, top],
    [1, bottom],
  ]);
  ctx.fill(path);

  ctx.save();
  ctx.clip(path);
  for (let i = 1; i < line.length - 1; i++) {
    const isPeak = line[i][1] < line[i - 1][1] && line[i][1] <= line[i + 1][1];
    if (!isPeak) continue;
    const [px, py] = line[i];
    const run = rng.range(70, 150);
    const facet = new Path2D();
    facet.moveTo(px, py - 4);
    for (const point of line.slice(i)) {
      if (point[0] > px + run) break;
      facet.lineTo(point[0], point[1] - 4);
    }
    facet.lineTo(px + run * 0.9, py + run * 0.75);
    facet.lineTo(px + run * 0.55, py + run * 0.5);
    facet.lineTo(px + run * 0.4, py + run * 0.95);
    facet.lineTo(px + run * 0.12, py + run * 0.35);
    facet.closePath();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = lightTone;
    ctx.fill(facet);

    const shadow = new Path2D();
    shadow.moveTo(px, py - 4);
    shadow.lineTo(px + run * 0.12, py + run * 0.35);
    shadow.lineTo(px - run * 0.1, py + run * 0.9);
    shadow.lineTo(px - run * 0.5, py + run * 0.8);
    for (let k = i; k >= 0 && line[k][0] > px - run * 0.6; k--)
      shadow.lineTo(line[k][0], line[k][1]);
    shadow.closePath();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = shadeTone;
    ctx.fill(shadow);
  }
  ctx.globalAlpha = 1;
  if (haze) {
    ctx.fillStyle = verticalGradient(ctx, haze.from, haze.to, [
      [0, `${haze.color}00`],
      [1, haze.color],
    ]);
    ctx.fillRect(line[0][0], haze.from, line[line.length - 1][0] - line[0][0], floor - haze.from);
  }
  ctx.restore();
}

export function paintFarMountains(ctx, rng) {
  paintRidge(ctx, rng, {
    keys: [
      [380, 370],
      [560, 322],
      [690, 272],
      [800, 240],
      [905, 200],
      [960, 188],
      [1010, 214],
      [1075, 250],
      [1150, 232],
      [1250, 276],
      [1420, 300],
    ],
    floor: 640,
    top: "#b3dbe1",
    bottom: "#d9ede5",
    lightTone: "#e4f3ea",
    shadeTone: "#8fc0cc",
    haze: { from: 300, to: 470, color: "#dcefe6" },
    roughness: 4,
  });
  paintRidge(ctx, rng, {
    keys: [
      [380, 300],
      [520, 284],
      [600, 262],
      [650, 266],
      [705, 288],
      [765, 300],
      [840, 352],
      [900, 384],
      [960, 420],
      [1040, 476],
      [1130, 540],
    ],
    floor: 700,
    top: "#76abb1",
    bottom: "#b6d6cf",
    lightTone: "#a9d2d0",
    shadeTone: "#5a939c",
    haze: { from: 380, to: 560, color: "#cfe5da" },
    roughness: 5,
  });
}

export function paintNearRidge(ctx, rng) {
  paintRidge(ctx, rng, {
    keys: [
      [640, 600],
      [730, 552],
      [806, 508],
      [880, 468],
      [950, 432],
      [1005, 404],
      [1040, 392],
      [1085, 416],
      [1140, 404],
      [1215, 370],
      [1290, 404],
      [1380, 438],
      [1480, 452],
    ],
    floor: 800,
    top: "#62a09d",
    bottom: "#a3cbc2",
    lightTone: "#a7cbb4",
    shadeTone: "#44807f",
    haze: { from: 470, to: 700, color: "#c2ddd0" },
    roughness: 5,
  });
  glow(ctx, 1010, 640, 300, "#d7ebdd", 0.7);
}

const HILL_KEYS = [
  [380, 318],
  [470, 330],
  [560, 368],
  [628, 404],
  [700, 456],
  [780, 520],
  [860, 584],
  [940, 642],
  [1052, 716],
  [1130, 768],
  [1230, 812],
];

function hillSurface(x) {
  for (let i = 0; i < HILL_KEYS.length - 1; i++) {
    const [x0, y0] = HILL_KEYS[i];
    const [x1, y1] = HILL_KEYS[i + 1];
    if (x >= x0 && x <= x1) return lerp(y0, y1, (x - x0) / (x1 - x0));
  }
  return x < HILL_KEYS[0][0] ? HILL_KEYS[0][1] : HILL_KEYS[HILL_KEYS.length - 1][1];
}

export function paintHill(ctx, rng) {
  const floor = 900;
  const path = new Path2D();
  path.moveTo(HILL_KEYS[0][0], floor);
  for (const [x, y] of HILL_KEYS) path.lineTo(x, y);
  path.lineTo(HILL_KEYS[HILL_KEYS.length - 1][0], floor);
  path.closePath();
  ctx.fillStyle = verticalGradient(ctx, 320, floor, [
    [0, "#4f8c70"],
    [0.4, "#447f69"],
    [0.7, "#356b5f"],
    [1, "#2a5549"],
  ]);
  ctx.fill(path);

  const trees = [];
  for (let i = 0; i < 520; i++) {
    const x = rng.range(390, 1220);
    const surface = hillSurface(x);
    const depth = Math.pow(rng(), 1.5) * (floor - surface);
    trees.push({ x, y: surface + depth - 4, depth, radius: rng.range(8, 15) });
  }
  trees.sort((a, b) => a.y - b.y);
  for (const tree of trees) {
    const ridge = Math.max(0, 1 - tree.depth / 70);
    const low = Math.min(1, tree.depth / 260);
    const { x, y, radius } = tree;
    ctx.fillStyle = low > 0.6 ? "#2c5a4f" : low > 0.3 ? "#377163" : "#3f7b65";
    ctx.beginPath();
    ctx.moveTo(x, y - radius * 1.7);
    ctx.lineTo(x + radius * 0.75, y + radius * 0.6);
    ctx.lineTo(x - radius * 0.75, y + radius * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = ridge > 0.35 ? "#8fb089" : low > 0.5 ? "#417a6c" : "#5d977a";
    ctx.globalAlpha = ridge > 0.35 ? 0.9 : 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y - radius * 1.7);
    ctx.lineTo(x + radius * 0.75, y + radius * 0.6);
    ctx.lineTo(x + radius * 0.1, y + radius * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = verticalGradient(ctx, 640, floor, [
    [0, "#7fb9ad00"],
    [1, "#7fb9ad"],
  ]);
  ctx.globalAlpha = 0.85;
  ctx.fillRect(820, 640, 430, floor - 640);
  ctx.globalAlpha = 1;
  glow(ctx, 1000, 800, 220, "#8fc4b6", 0.8);
}

function paintWallTrunk(ctx, { x, width, top, bottom, stops }) {
  ctx.fillStyle = horizontalGradient(ctx, x, x + width, stops);
  ctx.fillRect(x, top, width, bottom - top);
}

export function paintForestWallLeft(ctx, rng) {
  ctx.fillStyle = verticalGradient(ctx, -60, 900, [
    [0, "#12382e"],
    [0.28, "#15332a"],
    [0.48, "#21493b"],
    [0.62, "#29574c"],
    [0.8, "#2f645c"],
    [0.92, "#2a5a50"],
    [1, "#22443a"],
  ]);
  ctx.fillRect(-80, -80, 720, 1000);

  const firs = [
    { x: 40, top: 120, base: 880, halfWidth: 120, tiers: 33 },
    { x: 330, top: 250, base: 860, halfWidth: 84, tiers: 30 },
    { x: 520, top: 300, base: 860, halfWidth: 78, tiers: 27 },
    { x: 205, top: 420, base: 870, halfWidth: 62, tiers: 24 },
    { x: 450, top: 500, base: 870, halfWidth: 56, tiers: 21 },
  ];
  for (const fir of firs) {
    paintFir(ctx, rng, { ...fir, tones: TONES.firWall, lit: 0.15, outline: 2 });
  }

  paintWallTrunk(ctx, {
    x: 362,
    width: 28,
    top: -60,
    bottom: 720,
    stops: [
      [0, "#25423a"],
      [0.6, "#3c5c50"],
      [1, "#2c4a41"],
    ],
  });
  paintWallTrunk(ctx, {
    x: 96,
    width: 20,
    top: -60,
    bottom: 760,
    stops: [
      [0, "#1c3a32"],
      [1, "#2c4f45"],
    ],
  });

  paintFoliage(ctx, rng, {
    x: 420,
    y: 330,
    radiusX: 62,
    radiusY: 150,
    puff: 30,
    count: 26,
    tones: TONES.sage,
    lit: 0.6,
    outline: 2,
  });
  paintFoliage(ctx, rng, {
    x: 300,
    y: 560,
    radiusX: 90,
    radiusY: 60,
    puff: 26,
    count: 14,
    tones: TONES.canopyFar,
    lit: 0.5,
    outline: 2,
  });

  ctx.fillStyle = verticalGradient(ctx, 620, 900, [
    [0, "#4a7d7200"],
    [1, "#4a7d72"],
  ]);
  ctx.globalAlpha = 0.6;
  ctx.fillRect(-80, 620, 720, 280);
  ctx.globalAlpha = 1;
}

export function paintForestWallRight(ctx, rng) {
  ctx.fillStyle = verticalGradient(ctx, -60, 900, [
    [0, "#f2d880"],
    [0.2, "#e5cc70"],
    [0.33, "#aba25b"],
    [0.45, "#5f7943"],
    [0.58, "#37553a"],
    [0.75, "#2f5746"],
    [1, "#34584a"],
  ]);
  ctx.fillRect(1360, -80, 620, 1000);

  const firs = [
    { x: 1840, top: 150, base: 880, halfWidth: 130, tiers: 33 },
    { x: 1470, top: 360, base: 860, halfWidth: 70, tiers: 27 },
    { x: 1690, top: 430, base: 870, halfWidth: 76, tiers: 24 },
    { x: 1610, top: 560, base: 870, halfWidth: 46, tiers: 18 },
  ];
  for (const fir of firs) {
    paintFir(ctx, rng, { ...fir, tones: TONES.firWallWarm, lit: 0.45, outline: 2 });
  }

  ctx.fillStyle = verticalGradient(ctx, 600, 900, [
    [0, "#6a916a00"],
    [1, "#6a916a"],
  ]);
  ctx.globalAlpha = 0.55;
  ctx.fillRect(1360, 600, 620, 300);
  ctx.globalAlpha = 1;
}
