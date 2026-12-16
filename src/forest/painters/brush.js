export const TAU = Math.PI * 2;

export const lerp = (from, to, amount) => from + (to - from) * amount;
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function smoothLine(path, points, { move = true } = {}) {
  if (move) path.moveTo(points[0][0], points[0][1]);
  else path.lineTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length - 1; i++) {
    const point = points[i];
    const next = points[i + 1];
    path.quadraticCurveTo(point[0], point[1], (point[0] + next[0]) / 2, (point[1] + next[1]) / 2);
  }
  const end = points[points.length - 1];
  path.lineTo(end[0], end[1]);
}

export function leafyBlob(
  x,
  y,
  radius,
  rng,
  { lobes = 9, depth = 0.24, squash = 1, sharp = 0 } = {},
) {
  const path = new Path2D();
  const step = TAU / lobes;
  const start = rng() * TAU;
  const rim = (angle, reach) => [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach * squash];
  const first = rim(start - step / 2, radius * (1 - depth));
  path.moveTo(first[0], first[1]);
  for (let i = 0; i < lobes; i++) {
    const angle = start + i * step;
    const reach = radius * rng.range(0.86, 1.06);
    const tip = rim(angle + rng.range(-0.12, 0.12) * step, reach);
    const shoulder = reach * lerp(1.02, 0.8, sharp);
    const lead = rim(angle - step * 0.34, shoulder);
    const trail = rim(angle + step * 0.34, shoulder);
    const pinch =
      i === lobes - 1 ? first : rim(angle + step / 2, radius * (1 - depth * rng.range(0.7, 1.2)));
    path.quadraticCurveTo(lead[0], lead[1], tip[0], tip[1]);
    path.quadraticCurveTo(trail[0], trail[1], pinch[0], pinch[1]);
  }
  path.closePath();
  return path;
}

export function lobesFor(radius) {
  return clamp(Math.round(radius / 5), 6, 13);
}

export function leafLobesFor(radius) {
  return clamp(Math.round(radius / 3), 8, 20);
}

export function verticalGradient(ctx, top, bottom, stops) {
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

export function horizontalGradient(ctx, left, right, stops) {
  const gradient = ctx.createLinearGradient(left, 0, right, 0);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

export function glow(ctx, x, y, radius, color, alpha = 1) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, `${color}00`);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}
