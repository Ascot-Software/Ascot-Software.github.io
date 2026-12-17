import backgroundTrees from "./layers/background-trees.webp";
import edgeTrunkLeft from "./layers/edge-trunk-left.webp";
import edgeTrunkRight from "./layers/edge-trunk-right.webp";
import ground from "./layers/ground.webp";
import leftBranches from "./layers/left-branches.webp";
import midTrunkLeft from "./layers/mid-trunk-left.webp";
import midTrunkRight from "./layers/mid-trunk-right.webp";
import mountains from "./layers/mountains.webp";
import rightBranches from "./layers/right-branches.webp";
import sunbeams from "./layers/sunbeams.webp";
import sunlitFir from "./layers/sunlit-fir.webp";
import { FRAME } from "./config.js";

const FULL_FRAME = [0, 0, FRAME.width, FRAME.height];
const FREE = [-2, -1];

const tree = (axis, top, base, reach, phase, harmonic) => ({
  axis,
  top,
  base,
  hold: FREE,
  reach: [reach * 0.72, reach],
  power: 2,
  sway: 8.5,
  flutter: 1,
  phase,
  harmonic,
});

const limbs = (axis, bottom, hold, reach, phase, harmonic, sway) => ({
  axis,
  top: -400,
  base: bottom,
  hold,
  reach: [reach * 0.85, reach],
  power: 0.15,
  sway,
  flutter: 1.6,
  phase,
  harmonic,
});

const undergrowth = (axis, top, base, reach, phase, sway = 2) => ({
  axis,
  top,
  base,
  hold: FREE,
  reach: [reach * 0.6, reach],
  power: 1.5,
  sway,
  flutter: 1.4,
  phase,
  harmonic: 4,
});

const TALL_FIR = tree(2260, -40, 1300, 320, 4.9, 2);

export const LAYERS = [
  { kind: "image", depth: 60, image: mountains, bounds: FULL_FRAME },
  {
    kind: "image",
    depth: 20,
    image: backgroundTrees,
    bounds: [0, 0, 2720, 1345],
    sway: [
      tree(90, 600, 960, 80, 1.3, 3),
      tree(216, 580, 960, 84, 3.4, 4),
      tree(556, 250, 1070, 104, 2.9, 3),
      tree(714, 690, 1200, 110, 5.1, 3),
      tree(854, 820, 1200, 70, 4.4, 4),
      tree(996, 784, 1260, 110, 0.9, 4),
      tree(1600, 644, 1320, 104, 3.6, 3),
      tree(1858, 730, 1280, 46, 5.7, 4),
      tree(1950, 690, 1280, 56, 1.8, 4),
      TALL_FIR,
      tree(2600, 530, 1120, 120, 0.2, 3),
      undergrowth(150, 940, 1200, 190, 3.1),
      undergrowth(700, 1020, 1220, 240, 1.6),
      undergrowth(2460, 980, 1260, 280, 5.3),
    ],
  },
  { kind: "image", depth: 20, image: sunlitFir, bounds: [1947, 0, 2513, 970], sway: [TALL_FIR] },
  {
    kind: "image",
    depth: 11,
    image: rightBranches,
    bounds: [1337, 0, 1918, 573],
    sway: [limbs(1910, 640, [20, 380], 700, 3.9, 3, 8)],
  },
  {
    kind: "image",
    depth: 11,
    image: ground,
    bounds: [0, 1155, 2720, 1530],
    sway: [undergrowth(436, 1240, 1390, 90, 2.4, 3)],
  },
  { kind: "image", depth: 11, image: midTrunkLeft, bounds: [458, 0, 1104, 1300] },
  { kind: "image", depth: 11, image: midTrunkRight, bounds: [1767, 0, 2216, 1333] },
  {
    kind: "image",
    depth: 11,
    image: leftBranches,
    bounds: [297, 0, 1365, 448],
    sway: [limbs(776, 480, [80, 220], 640, 1.1, 2, 9)],
  },
  { kind: "image", depth: 7, image: edgeTrunkLeft, bounds: [0, 0, 569, 1530] },
  { kind: "image", depth: 7, image: edgeTrunkRight, bounds: [1971, 0, 2720, 1530] },
  {
    kind: "sunbeams",
    depth: 9,
    image: sunbeams,
    strength: 0.88,
    motes: { count: 130, seed: 20261216, size: [8, 22], bounds: [600, 0, 2720, 1400] },
  },
];
