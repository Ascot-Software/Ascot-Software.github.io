const BEAMS = `
  uniform vec2 uSun;

  float beamIntensity(vec2 point, float theta) {
    vec2 fromSun = point - uSun;
    float angle = atan(fromSun.x, fromSun.y);
    float reach = length(fromSun);
    float bands = 0.5 + 0.5 * (
      0.5 * sin(angle * 19.0 + 0.4 + 0.5 * sin(theta)) +
      0.3 * sin(angle * 43.0 + 2.1 + 0.7 * sin(theta * 2.0 + 1.0)) +
      0.2 * sin(angle * 83.0 + 4.0 + 0.9 * sin(theta * 3.0 + 2.0))
    );
    float beams = smoothstep(0.4, 0.88, bands);
    float fan = smoothstep(-1.32, -0.98, angle) * (1.0 - smoothstep(-0.22, 0.12, angle));
    float falloff = smoothstep(120.0, 430.0, reach) * (1.0 - smoothstep(880.0, 1500.0, reach));
    float shimmer = 0.78 + 0.22 * sin(theta * 3.0 + angle * 13.0);
    return beams * fan * falloff * shimmer;
  }
`;

const DESIGN_POINT = `
  uniform vec2 uFrame;
  uniform float uUnits;

  vec2 designPoint(vec3 local) {
    return vec2(local.x * uUnits + uFrame.x * 0.5, uFrame.y * 0.5 - local.y * uUnits);
  }
`;

export const spriteVertex = `
  uniform float uTheta;
  uniform vec2 uAnchor;
  uniform vec2 uFalloff;
  uniform float uPower;
  uniform float uSway;
  uniform float uFlutter;
  uniform float uPhase;
  uniform vec3 uHarmonics;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 point = position;
    float weight = pow(clamp(length((uv - uAnchor) * uFalloff), 0.0, 1.0), uPower);
    float gust = 0.62 + 0.38 * sin(uTheta + uPhase * 0.37);
    float bend =
      0.65 * sin(uTheta * uHarmonics.x + uPhase) +
      0.35 * sin(uTheta * uHarmonics.y + uPhase * 1.9);
    float ripple = uPhase + position.x * 2.3 + position.y * 3.1;
    point.x += weight * (uSway * bend * gust + uFlutter * sin(uTheta * uHarmonics.z + ripple));
    point.y += weight * (
      uFlutter * 0.6 * cos(uTheta * (uHarmonics.z + 1.0) + ripple * 1.3) -
      uSway * 0.12 * abs(bend) * gust
    );
    gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
  }
`;

export const spriteFragment = `
  uniform sampler2D uMap;
  varying vec2 vUv;

  void main() {
    gl_FragColor = texture2D(uMap, vUv);
  }
`;

export const raysVertex = `
  ${DESIGN_POINT}
  varying vec2 vPoint;

  void main() {
    vPoint = designPoint(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const raysFragment = `
  ${BEAMS}
  uniform float uTheta;
  uniform float uStrength;
  uniform float uHaze;
  uniform vec3 uColor;
  varying vec2 vPoint;

  void main() {
    float beams = beamIntensity(vPoint, uTheta);
    float breath = 0.9 + 0.1 * sin(uTheta * 2.0);
    float haze = exp(-length(vPoint - uSun) / 520.0);
    gl_FragColor = vec4(uColor * (beams * uStrength * breath + haze * uHaze), 0.0);
  }
`;

export const motesVertex = `
  ${BEAMS}
  ${DESIGN_POINT}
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
    float lit = beamIntensity(designPoint(point), uTheta);
    float twinkle = 0.55 + 0.45 * sin(uTheta * (4.0 + floor(aSeed.x * 5.0)) + aSeed.y * turn);
    vAlpha = (0.12 + 0.88 * smoothstep(0.04, 0.45, lit)) * twinkle;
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
