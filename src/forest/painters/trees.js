import { OUTLINE, SUN } from "../config.js";
import { createRng } from "../rng.js";
import {
  TAU,
  clamp,
  horizontalGradient,
  leafLobesFor,
  leafyBlob,
  lerp,
  verticalGradient,
} from "./brush.js";

export function paintTrunk(ctx, rng, options) {
  const {
    top,
    base,
    topLeft,
    topRight,
    baseLeft,
    baseRight,
    taper = 0.1,
    flare = 6,
    toes = 0,
    toeDepth = 18,
    stops,
    barkDark = OUTLINE,
    barkLight = "#d9b56a",
    lightBand = [0.55, 0.95],
    strokeDensity = 1,
    outline = 4,
    moss = null,
    rim = null,
    dapple = null,
    groundShade = null,
  } = options;
  const height = base - top;
  const wobble = [0, 1].map(() => [
    rng.range(1.5, 4),
    rng.range(4, 9),
    rng() * TAU,
    rng.range(0.8, 2.2),
    rng.range(11, 19),
    rng() * TAU,
  ]);
  const edge = (t, side) => {
    const [a1, f1, p1, a2, f2, p2] = wobble[side];
    const from = side === 0 ? topLeft : topRight;
    const to = side === 0 ? baseLeft : baseRight;
    const spread = taper * t + (1 - taper) * Math.pow(Math.max(t, 0), flare);
    return from + (to - from) * spread + a1 * Math.sin(t * f1 + p1) + a2 * Math.sin(t * f2 + p2);
  };
  const at = (t, across) => [lerp(edge(t, 0), edge(t, 1), across), top + t * height];

  const steps = 48;
  const path = new Path2D();
  const leftEdge = new Path2D();
  const rightEdge = new Path2D();
  for (let i = 0; i <= steps; i++) {
    const left = at(i / steps, 0);
    const right = at(i / steps, 1);
    if (i === 0) {
      path.moveTo(left[0], left[1]);
      leftEdge.moveTo(left[0], left[1]);
      rightEdge.moveTo(right[0], right[1]);
    } else {
      path.lineTo(left[0], left[1]);
      leftEdge.lineTo(left[0], left[1]);
      rightEdge.lineTo(right[0], right[1]);
    }
  }
  for (let i = 0; i < toes; i++) {
    const middle = at(1, (i + 0.5) / toes);
    const end = at(1, (i + 1) / toes);
    const lift = i < toes - 1 ? toeDepth * 0.4 : 0;
    path.quadraticCurveTo(
      middle[0],
      middle[1] + toeDepth * rng.range(0.9, 1.9),
      end[0],
      end[1] - lift,
    );
  }
  for (let i = steps; i >= 0; i--) {
    const right = at(i / steps, 1);
    path.lineTo(right[0], right[1]);
  }
  path.closePath();

  ctx.fillStyle = horizontalGradient(ctx, topLeft, topRight, stops);
  ctx.fill(path);

  ctx.save();
  ctx.clip(path);

  const width = topRight - topLeft;
  const furrows = Math.round((width / 22) * strokeDensity);
  for (let i = 0; i < furrows; i++) {
    const across = rng();
    ctx.beginPath();
    for (let k = 0; k <= 16; k++) {
      const point = at(k / 16, across + 0.02 * Math.sin(k * 0.9 + i));
      if (k === 0) ctx.moveTo(point[0], point[1]);
      else ctx.lineTo(point[0], point[1]);
    }
    ctx.lineWidth = rng.range(5, 12);
    ctx.strokeStyle = barkDark;
    ctx.globalAlpha = rng.range(0.1, 0.22);
    ctx.stroke();
  }

  const strokes = Math.round(((width * height) / 700) * strokeDensity);
  ctx.lineCap = "round";
  for (let i = 0; i < strokes; i++) {
    const across = rng();
    const from = rng.range(-0.1, 0.98);
    const length = rng.range(0.05, 0.26);
    const drift = rng.range(-0.025, 0.025);
    const inLight = across > lightBand[0] && across < lightBand[1];
    const light = inLight && rng.chance(0.45);
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) {
      const t = clamp(from + (length * k) / 8, 0, 1.02);
      const point = at(t, across + (drift * k) / 8 + 0.006 * Math.sin(k * 1.7 + i));
      if (k === 0) ctx.moveTo(point[0], point[1]);
      else ctx.lineTo(point[0], point[1]);
    }
    ctx.lineWidth = rng.range(1.4, 4.2);
    ctx.strokeStyle = light ? barkLight : barkDark;
    ctx.globalAlpha = light ? rng.range(0.25, 0.55) : rng.range(0.3, 0.75);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  if (dapple) {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < dapple.count; i++) {
      const center = at(rng.range(dapple.from ?? 0, dapple.to ?? 0.85), 0.5);
      const angle = Math.atan2(center[1] - SUN.y, center[0] - SUN.x);
      const thickness = rng.range(14, 46);
      ctx.save();
      ctx.translate(center[0], center[1]);
      ctx.rotate(angle);
      const band = ctx.createLinearGradient(0, -thickness, 0, thickness);
      band.addColorStop(0, `${dapple.color}00`);
      band.addColorStop(0.5, dapple.color);
      band.addColorStop(1, `${dapple.color}00`);
      ctx.fillStyle = band;
      ctx.globalAlpha = dapple.strength * rng.range(0.5, 1);
      ctx.fillRect(-700, -thickness, 1400, thickness * 2);
      ctx.restore();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  if (groundShade) {
    const shade = ctx.createLinearGradient(0, groundShade.from, 0, groundShade.to);
    shade.addColorStop(0, `${groundShade.color}00`);
    shade.addColorStop(1, groundShade.color);
    ctx.globalAlpha = groundShade.strength;
    ctx.fillStyle = shade;
    ctx.fillRect(
      Math.min(topLeft, baseLeft) - 80,
      groundShade.from,
      2400,
      base - groundShade.from + 80,
    );
    ctx.globalAlpha = 1;
  }

  if (moss) {
    const mossTop = top + moss.from * height;
    ctx.fillStyle = verticalGradient(ctx, mossTop, base, [
      [0, `${moss.tones.shade}00`],
      [0.55, moss.tones.shade],
      [1, moss.tones.deep],
    ]);
    ctx.globalAlpha = moss.cover ?? 0.7;
    ctx.fillRect(Math.min(topLeft, baseLeft) - 80, mossTop, 2400, base - mossTop + 80);
    for (let i = 0; i < moss.count; i++) {
      const climb = Math.pow(rng(), 0.4);
      const across = rng.range(moss.across?.[0] ?? 0, moss.across?.[1] ?? 1);
      const point = at(lerp(moss.from, 1.02, climb), across);
      const radius = rng.range(9, 20) * (moss.scale ?? 1) * (0.55 + climb * 0.6);
      const tone = rng();
      const lit = (moss.lit ?? 0.5) * (0.35 + across * 0.65);
      ctx.fillStyle =
        tone < lit * 0.3 ? moss.tones.lit : tone < lit ? moss.tones.mid : moss.tones.shade;
      ctx.fill(leafyBlob(point[0], point[1], radius, rng, { lobes: 9, squash: 0.6, sharp: 0.5 }));
    }
    ctx.globalAlpha = 1;
  }

  if (rim) {
    ctx.lineWidth = rim.width * 2;
    ctx.strokeStyle = rim.color;
    ctx.globalAlpha = rim.strength;
    ctx.stroke(rim.side === "left" ? leftEdge : rightEdge);
    ctx.globalAlpha = 1;
  }

  ctx.restore();

  ctx.lineJoin = "round";
  ctx.lineWidth = outline;
  ctx.strokeStyle = barkDark;
  ctx.stroke(path);
}

export function paintBranch(ctx, points, startWidth, endWidth, { fill, light, outline = OUTLINE }) {
  const left = [];
  const right = [];
  for (let i = 0; i < points.length; i++) {
    const before = points[Math.max(i - 1, 0)];
    const after = points[Math.min(i + 1, points.length - 1)];
    const dx = after[0] - before[0];
    const dy = after[1] - before[1];
    const length = Math.hypot(dx, dy) || 1;
    const half = lerp(startWidth, endWidth, i / (points.length - 1)) / 2;
    left.push([points[i][0] + (dy / length) * half, points[i][1] - (dx / length) * half]);
    right.push([points[i][0] - (dy / length) * half, points[i][1] + (dx / length) * half]);
  }
  const path = new Path2D();
  path.moveTo(left[0][0], left[0][1]);
  for (const point of left.slice(1)) path.lineTo(point[0], point[1]);
  for (const point of right.reverse()) path.lineTo(point[0], point[1]);
  path.closePath();
  ctx.lineJoin = "round";
  ctx.fillStyle = fill;
  ctx.fill(path);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = outline;
  ctx.stroke(path);
  if (light) {
    ctx.beginPath();
    ctx.moveTo(left[0][0], left[0][1] + startWidth * 0.3);
    for (const point of left.slice(1)) ctx.lineTo(point[0], point[1] + endWidth * 0.3);
    ctx.lineWidth = Math.max(1.5, endWidth * 0.35);
    ctx.strokeStyle = light;
    ctx.globalAlpha = 0.7;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

export function paintFoliage(ctx, rng, options) {
  const { x, y, radiusX, radiusY, puff, count, tones, lit = 0.5, outline = 2.5 } = options;
  const squash = 0.72;
  const leaf = (item, radius, shapeRng, dx = 0, dy = 0) =>
    leafyBlob(item.x + dx * item.radius, item.y + dy * item.radius, radius, shapeRng, {
      lobes: leafLobesFor(radius),
      depth: 0.3,
      squash,
      sharp: 0.7,
    });
  const puffs = [];
  for (let i = 0; i < count; i++) {
    const angle = rng() * TAU;
    const spread = Math.sqrt(rng());
    const nx = Math.cos(angle) * spread;
    const ny = Math.sin(angle) * spread;
    puffs.push({
      x: x + nx * radiusX,
      y: y + ny * radiusY,
      radius: puff * (1.25 - 0.5 * spread) * rng.range(0.8, 1.2),
      light: nx * 0.55 - ny * 0.85 + rng.range(-0.3, 0.3),
      seed: rng.seed(),
    });
  }
  puffs.sort((a, b) => a.y - b.y);

  ctx.fillStyle = tones.outline;
  for (const item of puffs) ctx.fill(leaf(item, item.radius + outline, createRng(item.seed)));

  for (const item of puffs) {
    const { radius } = item;
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = tones.outline;
    ctx.fill(leaf(item, radius + 1.4, createRng(item.seed)));
    ctx.globalAlpha = 1;
    ctx.fillStyle = tones.deep;
    ctx.fill(leaf(item, radius, createRng(item.seed)));
    ctx.fillStyle = tones.shade;
    ctx.fill(leaf(item, radius * 0.8, rng, 0.06, -0.12));
    if (item.light > 0.4 - lit * 1.1) {
      ctx.fillStyle = tones.mid;
      ctx.fill(leaf(item, radius * 0.54, rng, 0.14, -0.2));
    }
    if (item.light > 0.95 - lit * 1.1) {
      ctx.fillStyle = tones.lit;
      ctx.fill(leaf(item, radius * 0.3, rng, 0.22, -0.27));
    }
  }
}

export function paintFir(ctx, rng, options) {
  const {
    x,
    top,
    base,
    halfWidth,
    tiers,
    tones,
    lit = 0.5,
    outline = 2,
    trunk = null,
    spread = 0.85,
    ragged = 0.2,
  } = options;
  const height = base - top;

  if (trunk) {
    const trunkTop = top + height * (trunk.from ?? 0.3);
    const trunkHeight = base + (trunk.below ?? 0) - trunkTop;
    ctx.fillStyle = horizontalGradient(ctx, x - trunk.width / 2, x + trunk.width / 2, trunk.stops);
    ctx.fillRect(x - trunk.width / 2, trunkTop, trunk.width, trunkHeight);
    ctx.lineWidth = outline;
    ctx.strokeStyle = tones.outline;
    ctx.strokeRect(x - trunk.width / 2, trunkTop, trunk.width, trunkHeight);
  }

  const bough = (item, radius, shapeRng, dx = 0, dy = 0) =>
    leafyBlob(item.x + dx * item.radius, item.y + dy * item.radius, radius, shapeRng, {
      lobes: leafLobesFor(radius * 0.8),
      depth: 0.36,
      squash: 0.7,
      sharp: 0.85,
    });

  const largest = (height / tiers) * 2;
  const rows = [];
  for (let y = base - largest * 0.45; y > top + 2;) {
    const half = halfWidth * Math.pow((y - top) / height, spread);
    const radius = Math.max(3, Math.min(half * 0.85, largest));
    rows.push({ y, half, radius });
    y -= radius * 0.8;
  }

  for (const { y, half, radius } of rows) {
    const count = Math.max(1, Math.round(half / (radius * 0.6))) | 1;
    const boughs = [];
    for (let k = 0; k < count; k++) {
      const across = count === 1 ? 0 : (k / (count - 1)) * 2 - 1;
      const reach = Math.max(0, half - radius * 0.55) * rng.range(1 - ragged, 1.05);
      boughs.push({
        x: x + across * reach,
        y: y + Math.abs(across) * radius * 0.5 + rng.range(-0.12, 0.12) * radius,
        radius: radius * rng.range(0.85, 1.1),
        across,
        seed: rng.seed(),
      });
    }
    ctx.fillStyle = tones.outline;
    for (const item of boughs) {
      ctx.fill(bough(item, item.radius + outline, createRng(item.seed)));
    }
    for (const item of boughs) {
      ctx.fillStyle = tones.deep;
      ctx.fill(bough(item, item.radius, createRng(item.seed)));
      ctx.fillStyle = tones.shade;
      ctx.fill(bough(item, item.radius * 0.78, rng, 0.08, -0.14));
      if (lit > 0.15 && item.across > -0.25) {
        ctx.fillStyle = tones.mid;
        ctx.fill(bough(item, item.radius * 0.5, rng, 0.15, -0.22));
      }
      if (item.across > 0.25 && rng.chance(lit)) {
        ctx.fillStyle = tones.lit;
        ctx.fill(bough(item, item.radius * 0.28, rng, 0.22, -0.3));
      }
    }
  }
}

export function paintTuft(ctx, rng, { x, base, width, height, blades, tones, lit = 0.4 }) {
  const items = [];
  for (let i = 0; i < blades; i++) {
    const offset = rng.range(-0.5, 0.5);
    const shade = rng();
    items.push({
      offset,
      shade,
      length: height * rng.range(0.45, 1) * (1 - Math.abs(offset) * 0.7),
    });
  }
  items.sort((a, b) => a.shade - b.shade);
  ctx.lineJoin = "round";
  for (const item of items) {
    const root = x + item.offset * width;
    const lean = rng.range(-0.3, 0.3) * item.length + item.offset * width * 0.5;
    const half = rng.range(2.5, 5.5);
    const path = new Path2D();
    path.moveTo(root - half, base);
    path.quadraticCurveTo(
      root - half * 0.5 + lean * 0.25,
      base - item.length * 0.6,
      root + lean,
      base - item.length,
    );
    path.quadraticCurveTo(root + half + lean * 0.4, base - item.length * 0.5, root + half, base);
    path.closePath();
    const litEdge = 1 - lit;
    ctx.fillStyle =
      item.shade > litEdge
        ? tones.lit
        : item.shade > litEdge * 0.6
          ? tones.mid
          : item.shade > litEdge * 0.25
            ? tones.shade
            : tones.deep;
    ctx.fill(path);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = tones.outline;
    ctx.globalAlpha = 0.7;
    ctx.stroke(path);
    ctx.globalAlpha = 1;
  }
}
