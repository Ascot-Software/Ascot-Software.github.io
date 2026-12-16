import { TONES } from "./config.js";
import {
  paintFarMountains,
  paintForestWallLeft,
  paintForestWallRight,
  paintHill,
  paintNearRidge,
  paintSky,
} from "./painters/backdrop.js";
import { paintGround } from "./painters/ground.js";
import { paintBranch, paintFir, paintFoliage, paintTrunk, paintTuft } from "./painters/trees.js";

const box = (left, top, right, bottom) => ({
  x: left,
  y: top,
  width: right - left,
  height: bottom - top,
});

const FULL_FRAME = box(-80, -80, 1960, 1080);

const BARK = { fill: "#3a3626", light: "#a58a4e" };

function fir(depth, seed, spec, sway) {
  const below = spec.trunk?.below ?? 0;
  return {
    depth,
    seed,
    bounds: box(
      spec.x - spec.halfWidth - 14,
      spec.top - 12,
      spec.x + spec.halfWidth + 14,
      spec.base + below + 8,
    ),
    paint: (ctx, rng) => paintFir(ctx, rng, spec),
    sway: {
      anchor: [0.5, 0],
      falloff: [0, 1],
      power: 1.8,
      flutter: 0.004,
      segments: [6, 18],
      ...sway,
    },
  };
}

function foliage(depth, seed, spec, attach, sway) {
  const pad = spec.puff * 1.6 + 8;
  const bounds = box(
    spec.x - spec.radiusX - pad,
    spec.y - spec.radiusY - pad,
    spec.x + spec.radiusX + pad,
    spec.y + spec.radiusY + pad,
  );
  return {
    depth,
    seed,
    bounds,
    paint: (ctx, rng) => paintFoliage(ctx, rng, spec),
    sway: {
      anchor: [(attach[0] - bounds.x) / bounds.width, 1 - (attach[1] - bounds.y) / bounds.height],
      falloff: [1.15, 1.15],
      power: 1.3,
      sway: 0.035,
      flutter: 0.011,
      harmonics: [3, 7, 9],
      segments: [16, 12],
      ...sway,
    },
  };
}

function undergrowth(
  depth,
  seed,
  { x, base, width, height, tones = TONES.grass, lit = 0.35 },
  sway,
) {
  return {
    depth,
    seed,
    bounds: box(
      x - width / 2 - height * 0.5,
      base - height - 8,
      x + width / 2 + height * 0.5,
      base + 8,
    ),
    paint: (ctx, rng) => {
      const clumps = Math.max(2, Math.round(width / 45));
      for (let i = 0; i < clumps; i++) {
        paintTuft(ctx, rng, {
          x: x + rng.range(-0.5, 0.5) * width * 0.8,
          base: base + rng.range(-4, 4),
          width: width / clumps + 26,
          height: height * rng.range(0.6, 1),
          blades: 9,
          tones,
          lit,
        });
      }
    },
    sway: {
      anchor: [0.5, 0],
      falloff: [0, 1],
      power: 1.5,
      sway: 0.02,
      flutter: 0.007,
      harmonics: [5, 11, 13],
      segments: [8, 6],
      ...sway,
    },
  };
}

const BIG_FIR_TRUNK = {
  width: 12,
  from: 0.5,
  below: 6,
  stops: [
    [0, "#2b2a20"],
    [1, "#5a4d33"],
  ],
};

export const LAYERS = [
  {
    depth: 70,
    seed: 1,
    bounds: box(-80, -80, 1960, 800),
    detail: 0.3,
    paint: (ctx) => paintSky(ctx),
  },
  { depth: 48, seed: 11, bounds: box(380, 150, 1420, 700), paint: paintFarMountains },
  { depth: 36, seed: 12, bounds: box(640, 340, 1480, 800), paint: paintNearRidge },
  { depth: 26, seed: 13, bounds: box(370, 280, 1250, 900), paint: paintHill },
  { depth: 22, seed: 14, bounds: box(-80, -80, 590, 900), paint: paintForestWallLeft },
  { depth: 22, seed: 15, bounds: box(1360, -80, 1960, 900), paint: paintForestWallRight },

  fir(
    19,
    21,
    {
      x: 1277,
      top: 456,
      base: 740,
      halfWidth: 40,
      tiers: 20,
      tones: TONES.firHazy,
      lit: 0.6,
      outline: 1.6,
    },
    { sway: 0.014, phase: 2.2, harmonics: [3, 5, 9] },
  ),
  fir(
    19,
    22,
    {
      x: 790,
      top: 716,
      base: 872,
      halfWidth: 22,
      tiers: 13,
      tones: TONES.firDistant,
      lit: 0.2,
      outline: 1.6,
    },
    { sway: 0.008, phase: 0.3, harmonics: [4, 7, 10] },
  ),
  fir(
    19,
    23,
    {
      x: 838,
      top: 690,
      base: 876,
      halfWidth: 27,
      tiers: 14,
      tones: TONES.firDistant,
      lit: 0.25,
      outline: 1.6,
    },
    { sway: 0.009, phase: 1.1, harmonics: [3, 8, 10] },
  ),
  fir(
    19,
    24,
    {
      x: 892,
      top: 732,
      base: 878,
      halfWidth: 20,
      tiers: 13,
      tones: TONES.firDistant,
      lit: 0.25,
      outline: 1.6,
    },
    { sway: 0.008, phase: 1.9, harmonics: [4, 7, 11] },
  ),
  fir(
    19,
    25,
    {
      x: 940,
      top: 706,
      base: 880,
      halfWidth: 24,
      tiers: 14,
      tones: TONES.firDistant,
      lit: 0.3,
      outline: 1.6,
    },
    { sway: 0.009, phase: 2.6, harmonics: [3, 7, 10] },
  ),
  fir(
    19,
    26,
    {
      x: 986,
      top: 748,
      base: 880,
      halfWidth: 17,
      tiers: 12,
      tones: TONES.firDistant,
      lit: 0.3,
      outline: 1.6,
    },
    { sway: 0.007, phase: 3.4, harmonics: [4, 9, 11] },
  ),

  fir(
    16,
    31,
    {
      x: 697,
      top: 488,
      base: 800,
      halfWidth: 54,
      tiers: 20,
      tones: TONES.firShaded,
      lit: 0.3,
      trunk: { ...BIG_FIR_TRUNK, width: 9 },
    },
    { sway: 0.02, phase: 0.8, harmonics: [3, 7, 9] },
  ),
  fir(
    16,
    32,
    {
      x: 1100,
      top: 392,
      base: 868,
      halfWidth: 96,
      tiers: 26,
      tones: TONES.fir,
      lit: 0.7,
      trunk: BIG_FIR_TRUNK,
    },
    { sway: 0.028, phase: 2.9, harmonics: [2, 5, 9] },
  ),

  {
    depth: 13,
    seed: 41,
    bounds: box(200, -80, 330, 860),
    paint: (ctx, rng) =>
      paintTrunk(ctx, rng, {
        top: -60,
        base: 850,
        topLeft: 236,
        topRight: 288,
        baseLeft: 224,
        baseRight: 300,
        flare: 8,
        outline: 3,
        stops: [
          [0, "#39413a"],
          [0.45, "#555a4b"],
          [0.8, "#8f8058"],
          [1, "#5c5b46"],
        ],
        lightBand: [0.6, 0.95],
        barkLight: "#b3a070",
      }),
  },
  {
    depth: 12.5,
    seed: 42,
    bounds: box(1380, -80, 1700, 870),
    paint: (ctx, rng) =>
      paintFir(ctx, rng, {
        x: 1562,
        top: -90,
        base: 640,
        halfWidth: 150,
        tiers: 24,
        tones: TONES.pine,
        lit: 0.75,
        spread: 0.7,
        ragged: 0.45,
        trunk: {
          width: 40,
          from: 0,
          below: 215,
          stops: [
            [0, "#4d4732"],
            [0.5, "#6f6444"],
            [1, "#4a4433"],
          ],
        },
      }),
    sway: {
      anchor: [0.5, 0.25],
      falloff: [1.9, 0.9],
      power: 1.4,
      sway: 0.02,
      flutter: 0.009,
      phase: 4.1,
      harmonics: [3, 6, 8],
      segments: [14, 20],
    },
  },

  { kind: "rays", depth: 12.2, bounds: FULL_FRAME, strength: 0.22, haze: 0.12 },

  { depth: 11, seed: 51, bounds: box(-100, 770, 1980, 1080), paint: paintGround },

  {
    depth: 11,
    seed: 52,
    bounds: box(1040, -80, 1300, 880),
    paint: (ctx, rng) => {
      paintBranch(
        ctx,
        [
          [1200, 304],
          [1150, 296],
          [1092, 300],
        ],
        12,
        5,
        BARK,
      );
      paintBranch(
        ctx,
        [
          [1202, 150],
          [1160, 128],
          [1110, 120],
        ],
        11,
        5,
        BARK,
      );
      paintTrunk(ctx, rng, {
        top: -60,
        base: 838,
        topLeft: 1198,
        topRight: 1246,
        baseLeft: 1168,
        baseRight: 1272,
        flare: 10,
        toes: 3,
        toeDepth: 10,
        outline: 3,
        stops: [
          [0, "#584f38"],
          [0.4, "#8a7650"],
          [0.75, "#b59a62"],
          [1, "#7c6a45"],
        ],
        lightBand: [0.35, 0.95],
        dapple: { count: 7, color: "#ffe9a6", strength: 0.4 },
        groundShade: { from: 640, to: 850, color: "#2b3420", strength: 0.6 },
      });
    },
    sway: {
      anchor: [0.5, 0],
      falloff: [0, 1],
      power: 2.2,
      sway: 0.006,
      phase: 1.4,
      harmonics: [2, 5, 9],
      segments: [2, 12],
    },
  },
  foliage(
    10.9,
    53,
    {
      x: 1085,
      y: 300,
      radiusX: 96,
      radiusY: 34,
      puff: 26,
      count: 20,
      tones: TONES.canopy,
      lit: 0.5,
    },
    [1196, 300],
    { phase: 0.9 },
  ),
  foliage(
    10.9,
    54,
    {
      x: 1066,
      y: 104,
      radiusX: 118,
      radiusY: 88,
      puff: 36,
      count: 38,
      tones: TONES.canopySunlit,
      lit: 0.7,
    },
    [1206, 130],
    { phase: 2.3 },
  ),

  {
    depth: 11,
    seed: 61,
    bounds: box(1190, -80, 1560, 900),
    paint: (ctx, rng) =>
      paintTrunk(ctx, rng, {
        top: -60,
        base: 846,
        topLeft: 1312,
        topRight: 1436,
        baseLeft: 1222,
        baseRight: 1524,
        taper: 0.08,
        flare: 7,
        toes: 4,
        toeDepth: 8,
        stops: [
          [0, "#6b5236"],
          [0.25, "#96723f"],
          [0.55, "#ba8c4b"],
          [0.8, "#a67c45"],
          [1, "#6d5435"],
        ],
        lightBand: [0.15, 0.9],
        barkLight: "#f0cc7c",
        dapple: { count: 10, color: "#f2c66c", strength: 0.38 },
        groundShade: { from: 560, to: 860, color: "#2c3320", strength: 0.75 },
        moss: { tones: TONES.moss, from: 0.8, count: 150, lit: 0.6 },
      }),
  },

  foliage(
    10.9,
    62,
    {
      x: 232,
      y: 44,
      radiusX: 170,
      radiusY: 66,
      puff: 38,
      count: 34,
      tones: TONES.canopyFar,
      lit: 0.3,
    },
    [400, 60],
    { phase: 5.2, sway: 0.025 },
  ),
  {
    depth: 11,
    seed: 63,
    bounds: box(240, -80, 820, 910),
    paint: (ctx, rng) => {
      paintBranch(
        ctx,
        [
          [610, 250],
          [672, 212],
          [742, 168],
        ],
        26,
        9,
        BARK,
      );
      paintBranch(
        ctx,
        [
          [622, 226],
          [690, 270],
          [730, 300],
          [752, 322],
        ],
        15,
        4,
        BARK,
      );
      paintBranch(
        ctx,
        [
          [626, 396],
          [660, 410],
          [684, 428],
        ],
        9,
        3,
        BARK,
      );
      paintBranch(
        ctx,
        [
          [462, 256],
          [400, 242],
          [336, 236],
        ],
        20,
        7,
        { ...BARK, light: null },
      );
      paintBranch(
        ctx,
        [
          [458, 168],
          [404, 146],
          [352, 134],
        ],
        18,
        7,
        { ...BARK, light: null },
      );
      paintTrunk(ctx, rng, {
        top: -60,
        base: 850,
        topLeft: 446,
        topRight: 628,
        baseLeft: 318,
        baseRight: 742,
        taper: 0.05,
        flare: 7,
        toes: 4,
        toeDepth: 9,
        stops: [
          [0, "#222921"],
          [0.4, "#343829"],
          [0.58, "#5e5536"],
          [0.7, "#a0854a"],
          [0.88, "#b5984f"],
          [1, "#7d6a3e"],
        ],
        lightBand: [0.6, 0.97],
        barkLight: "#e4c574",
        dapple: { count: 6, color: "#ffe2a0", strength: 0.32, from: 0.25, to: 0.8 },
        groundShade: { from: 640, to: 860, color: "#2a3a1c", strength: 0.6 },
        moss: { tones: TONES.moss, from: 0.7, count: 240, lit: 0.55, scale: 1.2 },
      });
    },
  },
  foliage(
    10.8,
    64,
    {
      x: 300,
      y: 236,
      radiusX: 104,
      radiusY: 36,
      puff: 27,
      count: 22,
      tones: TONES.canopyFar,
      lit: 0.45,
    },
    [432, 238],
    { phase: 4.4 },
  ),
  foliage(
    10.8,
    65,
    {
      x: 318,
      y: 124,
      radiusX: 150,
      radiusY: 74,
      puff: 38,
      count: 38,
      tones: TONES.canopy,
      lit: 0.3,
    },
    [470, 140],
    { phase: 3.6 },
  ),
  foliage(
    10.8,
    66,
    {
      x: 540,
      y: 30,
      radiusX: 236,
      radiusY: 70,
      puff: 40,
      count: 44,
      tones: TONES.canopy,
      lit: 0.4,
    },
    [540, 80],
    { phase: 2.8, sway: 0.028 },
  ),
  foliage(
    10.8,
    68,
    {
      x: 700,
      y: 76,
      radiusX: 120,
      radiusY: 58,
      puff: 38,
      count: 22,
      tones: TONES.canopy,
      lit: 0.55,
    },
    [640, 110],
    { phase: 2.2 },
  ),
  foliage(
    10.8,
    67,
    {
      x: 792,
      y: 132,
      radiusX: 138,
      radiusY: 92,
      puff: 38,
      count: 42,
      tones: TONES.canopy,
      lit: 0.78,
    },
    [650, 160],
    { phase: 1.7 },
  ),

  undergrowth(10.6, 71, { x: 370, base: 862, width: 170, height: 56 }, { phase: 0.4 }),
  undergrowth(10.6, 78, { x: 540, base: 868, width: 180, height: 46, lit: 0.45 }, { phase: 0.9 }),
  undergrowth(10.6, 72, { x: 710, base: 864, width: 150, height: 50, lit: 0.5 }, { phase: 1.3 }),
  undergrowth(10.6, 73, { x: 1236, base: 856, width: 140, height: 50, lit: 0.5 }, { phase: 2.2 }),
  undergrowth(10.6, 79, { x: 1380, base: 862, width: 180, height: 44, lit: 0.55 }, { phase: 2.7 }),
  undergrowth(10.6, 74, { x: 1520, base: 856, width: 150, height: 54 }, { phase: 3.1 }),
  undergrowth(10.4, 75, { x: 640, base: 1000, width: 190, height: 84, lit: 0.55 }, { phase: 4 }),
  undergrowth(10.4, 76, { x: 1190, base: 1004, width: 200, height: 88, lit: 0.5 }, { phase: 4.9 }),
  undergrowth(10.4, 77, { x: 900, base: 1012, width: 110, height: 60, lit: 0.6 }, { phase: 5.6 }),

  { kind: "rays", depth: 9.2, bounds: FULL_FRAME, strength: 0.22, haze: 0.06 },
  { kind: "motes", depth: 9, seed: 81, bounds: box(560, 80, 1560, 900), count: 150, size: [5, 13] },

  {
    depth: 7.2,
    seed: 91,
    bounds: box(-140, -80, 520, 1090),
    paint: (ctx, rng) =>
      paintTrunk(ctx, rng, {
        top: -60,
        base: 1090,
        topLeft: -130,
        topRight: 186,
        baseLeft: -170,
        baseRight: 432,
        taper: 0.25,
        flare: 4.4,
        outline: 5,
        stops: [
          [0, "#15170f"],
          [0.3, "#1f201a"],
          [0.55, "#3f3728"],
          [0.8, "#574736"],
          [1, "#3a3022"],
        ],
        lightBand: [0.55, 0.95],
        barkLight: "#8c7650",
        strokeDensity: 0.8,
        groundShade: { from: 480, to: 1040, color: "#10140f", strength: 0.75 },
        moss: {
          tones: TONES.moss,
          from: 0.62,
          count: 170,
          lit: 0.3,
          across: [0.45, 1],
          scale: 1.4,
          cover: 0.45,
        },
      }),
  },
  {
    depth: 7.2,
    seed: 92,
    bounds: box(1180, -80, 2000, 1090),
    paint: (ctx, rng) =>
      paintTrunk(ctx, rng, {
        top: -60,
        base: 1090,
        topLeft: 1662,
        topRight: 2000,
        baseLeft: 1215,
        baseRight: 2040,
        taper: 0,
        flare: 7,
        outline: 5,
        stops: [
          [0, "#6f5d3b"],
          [0.1, "#75673f"],
          [0.3, "#4a4030"],
          [0.5, "#3a3327"],
          [0.7, "#222722"],
          [1, "#141d1b"],
        ],
        lightBand: [0, 0.3],
        barkLight: "#b39a5c",
        strokeDensity: 0.8,
        rim: { side: "left", color: "#c9ac62", width: 7, strength: 0.5 },
        groundShade: { from: 520, to: 1040, color: "#10140f", strength: 0.7 },
        moss: {
          tones: TONES.moss,
          from: 0.7,
          count: 190,
          lit: 0.5,
          across: [0, 0.5],
          scale: 1.5,
          cover: 0.45,
        },
      }),
  },
  undergrowth(
    6.8,
    93,
    { x: 360, base: 1030, width: 240, height: 120, lit: 0.15 },
    { phase: 0.7, sway: 0.03 },
  ),
  undergrowth(
    6.8,
    94,
    { x: 1380, base: 1034, width: 260, height: 130, lit: 0.2 },
    { phase: 3.9, sway: 0.03 },
  ),
];
