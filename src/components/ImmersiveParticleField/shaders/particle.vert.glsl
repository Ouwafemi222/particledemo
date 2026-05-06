uniform float uTime;
uniform float uMorph;
uniform float uDissolve;
uniform float uFormed;
uniform vec3 uMouse;
uniform float uMouseForce;

attribute vec3 aTarget;
attribute float aSize;
attribute float aJitter;
attribute float aPhase;
attribute float aFeature;

varying vec3 vColor;
varying float vBright;
varying float vDissolve;
varying float vRadial;
varying float vFeature;

void main() {
  float t = uTime;

  float m = clamp(uMorph + (aPhase - 0.5) * 0.42, 0.0, 1.0);
  m = smoothstep(0.0, 1.0, smoothstep(0.0, 1.0, m));
  float d = clamp(uDissolve + (aPhase - 0.5) * 0.72, 0.0, 1.0);
  d = smoothstep(0.0, 1.0, smoothstep(0.0, 1.0, d));

  vec3 p = mix(position, aTarget, m);

  float pulse = 1.0 + 0.022 * sin(t * 0.52 + aPhase * 6.2831853);
  p.y += sin(t * 0.9 + aPhase * 6.2831853) * 0.02;
  p *= mix(pulse, 1.0 + 0.012 * sin(t * 0.72 + aPhase * 4.0), m);

  float n1 = sin(p.x * 3.4 + p.y * 2.1 + t * 0.58 + aPhase * 4.5);
  float n2 = sin(p.y * 2.9 + p.z * 2.4 + t * 0.54 + aPhase * 3.8);
  float n3 = sin(p.z * 3.1 + p.x * 2.2 + t * 0.62 + aPhase * 5.2);
  vec3 shimmer = vec3(n1, n2, n3) * (0.015 + 0.03 * aJitter) * (1.0 - d * 0.45);

  float burst = pow(d, 1.2);
  vec3 scatterDir = normalize(position + vec3(aJitter - 0.5, aPhase - 0.5, n2 * 0.6));
  p += scatterDir * burst * (0.14 + 1.15 * aJitter);

  vec3 mouseDelta = p - uMouse;
  float mouseDist = length(mouseDelta);
  float mouseFalloff = smoothstep(0.95, 0.0, mouseDist);
  p += normalize(mouseDelta + vec3(1e-4)) * mouseFalloff * 0.22 * uMouseForce;

  p += shimmer;

  vRadial = length(p);

  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float dist = max(0.1, -mvPosition.z);
  float px = (154.0 * (0.36 + 0.64 * aSize) + 24.0 * aJitter) / dist;
  px *= 1.0 + d * 0.28;
  gl_PointSize = clamp(px, 0.9, 72.0);

  float hue = 0.5 + 0.5 * sin(aPhase * 7.2 + p.y * 2.5 + t * 0.08);
  vec3 cloudDeep = vec3(0.42, 0.14, 0.82);
  vec3 cloudBlue = vec3(0.28, 0.62, 1.0);
  vec3 cloudMag = vec3(0.95, 0.22, 0.72);
  vec3 skullHot = vec3(1.0, 0.18, 0.72);
  vec3 skullCore = vec3(0.72, 0.38, 1.0);

  vec3 cloudCol = mix(mix(cloudDeep, cloudBlue, hue), cloudMag, 0.35 + 0.25 * aJitter);
  vec3 skullCol = mix(skullHot, skullCore, hue);
  float formW = clamp(m * (1.0 - d * 0.7), 0.0, 1.0);
  vColor = mix(cloudCol, skullCol, pow(formW, 0.68));
  vColor *= 1.0 + uFormed * 0.14;
  vFeature = aFeature * formW;

  float coreBoost = smoothstep(1.55, 0.42, vRadial);
  vBright =
    mix(0.82, 0.36, d) * (0.3 + 0.7 * aSize) * (1.0 + uFormed * 0.08) * (0.64 + 0.36 * coreBoost);
  vBright *= 1.0 + vFeature * 0.32;
  vDissolve = d;
}
