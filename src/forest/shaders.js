export const MAX_REGIONS = 16;

const FRAME_POINT = `
  uniform vec2 uFrame;
  uniform float uUnits;

  vec2 framePoint(vec3 local) {
    return vec2(local.x * uUnits + uFrame.x * 0.5, uFrame.y * 0.5 - local.y * uUnits);
  }

  vec2 frameUv(vec2 point) {
    return vec2(point.x / uFrame.x, 1.0 - point.y / uFrame.y);
  }
`;

export const imageVertex = `
  ${FRAME_POINT}
  uniform float uTheta;
  uniform int uCount;
  uniform vec4 uShape[${MAX_REGIONS}];
  uniform vec4 uSpan[${MAX_REGIONS}];
  uniform vec4 uMotion[${MAX_REGIONS}];
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec2 at = framePoint(position);
    vec2 offset = vec2(0.0);
    for (int i = 0; i < ${MAX_REGIONS}; i++) {
      if (i >= uCount) break;
      vec4 shape = uShape[i];
      vec4 span = uSpan[i];
      vec4 motion = uMotion[i];
      float across = abs(at.x - shape.x);
      float height = (shape.y - at.y) / (shape.y - shape.z);
      float weight =
        pow(clamp(height, 0.0, 1.0), shape.w) *
        (1.0 - smoothstep(1.0, 1.12, height)) *
        smoothstep(span.x, span.y, across) *
        (1.0 - smoothstep(span.z, span.w, across));
      float gust = 0.62 + 0.38 * sin(uTheta + motion.z * 0.37);
      float bend =
        0.65 * sin(uTheta * motion.w + motion.z) +
        0.35 * sin(uTheta * (motion.w * 2.0 + 1.0) + motion.z * 1.9);
      float ripple = motion.z + (at.x * 40.0 + at.y * 62.0) / uFrame.y;
      float rate = motion.w + 6.0;
      offset.x += weight * (motion.x * bend * gust + motion.y * sin(uTheta * rate + ripple));
      offset.y += weight * (
        motion.y * 0.6 * cos(uTheta * (rate + 1.0) + ripple * 1.3) +
        motion.x * 0.12 * abs(bend) * gust
      );
    }
    vec3 point = position + vec3(offset.x, -offset.y, 0.0) / uUnits;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
  }
`;

export const imageFragment = `
  uniform sampler2D uMap;
  varying vec2 vUv;

  void main() {
    gl_FragColor = texture2D(uMap, vUv);
  }
`;

export const raysVertex = `
  ${FRAME_POINT}
  varying vec2 vPoint;

  void main() {
    vPoint = framePoint(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const raysFragment = `
  ${FRAME_POINT}
  uniform sampler2D uMap;
  uniform float uTheta;
  uniform float uStrength;
  varying vec2 vPoint;

  const vec2 ACROSS = vec2(0.79, 0.61);

  void main() {
    float lane = dot(vPoint, ACROSS) / uFrame.y;
    float drift = 0.006 * vPoint.y * sin(uTheta + 0.7);
    vec3 beams = texture2D(uMap, frameUv(vPoint + ACROSS * drift)).rgb;
    float shimmer =
      0.8 +
      0.14 * sin(lane * 14.0 - uTheta * 2.0) +
      0.08 * sin(lane * 33.0 + uTheta * 5.0 + 1.0);
    float breath = 0.92 + 0.08 * sin(uTheta * 3.0 + 2.0);
    gl_FragColor = vec4(beams * shimmer * breath * uStrength, 0.0);
  }
`;

export const motesVertex = `
  ${FRAME_POINT}
  uniform sampler2D uMap;
  uniform float uTheta;
  uniform float uPixelsPerUnit;
  attribute vec4 aSeed;
  attribute float aSize;
  varying float vAlpha;

  void main() {
    float turn = 6.2831853;
    vec3 point = position;
    point.x += 0.34 * sin(uTheta + aSeed.x * turn) + 0.14 * sin(uTheta * 3.0 + aSeed.y * turn);
    point.y += 0.22 * sin(uTheta * 2.0 + aSeed.z * turn) + 0.1 * cos(uTheta + aSeed.w * turn);
    vec3 beams = texture2D(uMap, frameUv(framePoint(point))).rgb;
    float lit = max(beams.r, beams.g);
    float twinkle = 0.55 + 0.45 * sin(uTheta * (4.0 + floor(aSeed.x * 5.0)) + aSeed.y * turn);
    vAlpha = (0.06 + 0.94 * smoothstep(0.03, 0.4, lit)) * twinkle;
    vec4 view = modelViewMatrix * vec4(point, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = aSize * uPixelsPerUnit / -view.z;
  }
`;

export const motesFragment = `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    float falloff = 1.0 - smoothstep(0.0, 0.5, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(uColor * falloff * falloff * vAlpha, 0.0);
  }
`;
