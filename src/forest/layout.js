import backgroundTrees from "./layers/background-trees.webp";
import edgeTrunks from "./layers/edge-trunks.webp";
import ground from "./layers/ground.webp";
import midTrees from "./layers/mid-trees.webp";
import mountains from "./layers/mountains.webp";
import sunbeams from "./layers/sunbeams.webp";

const FREE = [-2, -1];

const tree = (axis, top, base, reach, phase, harmonic) => ({
  axis,
  top,
  base,
  hold: FREE,
  reach: [reach * 0.72, reach],
  power: 2,
  sway: 2.2,
  flutter: 0.25,
  phase,
  harmonic,
});

const limbs = (axis, top, base, hold, reach, phase, harmonic, sway = 1.6) => ({
  axis,
  top,
  base,
  hold,
  reach: [reach * 0.85, reach],
  power: 1,
  sway,
  flutter: 0.35,
  phase,
  harmonic,
});

const undergrowth = (axis, top, base, reach, phase, sway = 0.5) => ({
  axis,
  top,
  base,
  hold: FREE,
  reach: [reach * 0.6, reach],
  power: 1.5,
  sway,
  flutter: 0.35,
  phase,
  harmonic: 4,
});

export const LAYERS = [
  { kind: "image", depth: 60, image: mountains },
  {
    kind: "image",
    depth: 20,
    image: backgroundTrees,
    sway: [
      limbs(102, 71, 151, [12, 35], 84, 0.4, 2),
      tree(140, 36, 261, 30, 2.9, 3),
      tree(38, 88, 216, 40, 1.3, 3),
      tree(180, 173, 276, 22, 4.4, 4),
      tree(210, 151, 281, 36, 5.1, 3),
      tree(252, 178, 291, 30, 0.9, 4),
      tree(402, 146, 311, 34, 3.6, 3),
      limbs(442, 101, 161, [9, 25], 85, 2.2, 2),
      tree(470, 166, 301, 16, 5.7, 4),
      tree(498, 168, 301, 22, 1.8, 4),
      tree(570, -10, 308, 78, 4.9, 2),
      tree(650, 41, 261, 45, 0.2, 3),
      undergrowth(50, 211, 281, 110, 3.1),
      undergrowth(635, 201, 306, 70, 5.3),
    ],
  },
  {
    kind: "image",
    depth: 11,
    image: midTrees,
    sway: [
      limbs(195, 81, 150, [30, 60], 170, 1.1, 2),
      limbs(505, 60, 125, [26, 50], 105, 3.9, 3, 1.1),
    ],
  },
  {
    kind: "image",
    depth: 10,
    image: ground,
    sway: [undergrowth(78, 296, 351, 60, 2.4, 1), undergrowth(610, 321, 342, 25, 0.7, 0.6)],
  },
  { kind: "image", depth: 7, image: edgeTrunks },
  {
    kind: "sunbeams",
    depth: 9,
    image: sunbeams,
    strength: 0.9,
    motes: { count: 130, seed: 20261216, size: [2, 5.5], bounds: [150, 0, 686, 340] },
  },
];
