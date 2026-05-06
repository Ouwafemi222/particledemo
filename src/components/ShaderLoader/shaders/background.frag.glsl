precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uAccent;
uniform vec3 uBase;
uniform float uTransparent;
uniform float uIntensity;

varying vec2 vUv;

/* ---------- Small helpers ---------- */
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

/* Simplex noise — 3D, analytic derivatives-friendly sampling layout */
float simplexNoise3(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(
    permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) +
    i.x + vec4(0.0, i1.x, i2.x, 1.0)
  );

  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm =
    taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm(vec3 p, int octaves) {
  float amp = 0.55;
  float sum = 0.0;
  float freq = 1.0;
  float weight = 0.0;
  for (int i = 0; i < 8; i++) {
    if (i >= octaves) break;
    float n = simplexNoise3(p * freq);
    n = n * 0.5 + 0.5;
    sum += n * amp;
    weight += amp;
    freq *= 2.07;
    amp *= 0.52;
  }
  return sum / max(weight, 1e-4);
}

float nLightField(vec2 q, vec2 par, float tim) {
  return fbm(vec3(q * 0.95 + par, tim * 0.052), 3);
}

void main() {
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);

  float t = uTime;
  float pulseSlow = sin(t * 0.24 + simplexNoise3(vec3(p * 0.28, t * 0.015)) * 0.55);
  float pulse = 0.91 + 0.09 * pulseSlow;

  /* Slow cinematic flow — separate drift axes to avoid grid-like motion */
  vec3 flowA = vec3(p * 1.02, t * 0.036);
  vec3 flowB = vec3(p * 1.58 + vec2(7.1, -4.3), t * 0.031);

  /* Primary domain warp — restrained so edges stay stable */
  vec2 warp =
    vec2(
      fbm(flowA + vec3(0.0, 2.1, 0.0), 4) - 0.5,
      fbm(flowB + vec3(3.7, 0.0, 0.0), 4) - 0.5
    ) *
    (0.017 * pulse * uIntensity);

  vec2 uvw = p + warp;

  /* Time-based UV distortion — low frequency, phase-staggered */
  float distortPhase = fbm(vec3(uvw * 0.52, t * 0.048), 3);
  vec2 uvDist =
    uvw +
    vec2(
      sin(t * 0.088 + uvw.y * 1.65 + distortPhase * 6.2831853),
      cos(t * 0.076 + uvw.x * 1.48 + distortPhase * 4.71238898)
    ) *
    (0.014 * pulse * uIntensity);

  /* Layered depth — second pass at higher frequency + parallax offset */
  vec2 para = vec2(0.028, -0.018) * sin(t * 0.055 + distortPhase * 1.85);
  float fieldA = fbm(vec3(uvDist * 0.92 + para, t * 0.042), 4);
  float fieldB = fbm(vec3(uvDist * 2.28 - para * 1.55 + vec2(9.2, -6.1), t * 0.034), 3);

  float combined = fieldA * 0.7 + fieldB * 0.36;
  float mixLayers = smoothstep(0.24, 0.76, combined);
  float organic = mixLayers;

  /* Contrast shaping — gentle shoulder, no harsh clipping */
  organic = pow(clamp(organic, 0.0, 1.0), 0.86);
  organic = smoothstep(0.1, 0.94, organic);

  /* Radial falloff mask — soft vignette */
  float r = length(uv - 0.5);
  float radial = smoothstep(0.9, 0.26, r);
  radial = mix(0.82, 1.0, radial);

  /* Fake normal — lighter FBM for gradients only (fewer octaves) */
  float e = 0.0048 * uIntensity;
  float hx =
    nLightField(uvDist + vec2(e, 0.0), para, t) - nLightField(uvDist - vec2(e, 0.0), para, t);
  float hy =
    nLightField(uvDist + vec2(0.0, e), para, t) - nLightField(uvDist - vec2(0.0, e), para, t);
  vec3 N = normalize(vec3(-hx, -hy, 2.2));
  vec3 L = normalize(vec3(0.35, 0.6, 0.72));
  float ndl = clamp(dot(N, L), 0.0, 1.0);
  float rim = pow(1.0 - clamp(dot(N, vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 2.2);

  float lightTerm = mix(0.12, 1.0, ndl) + rim * 0.22;

  float lum = clamp(organic * radial * lightTerm, 0.0, 1.0);
  lum = smoothstep(0.02, 0.995, lum);
  lum *= uIntensity;

  vec3 col = mix(uBase, uAccent, lum);

  /* Micro-variation in saturation toward highlights */
  col = mix(col, col * vec3(1.02, 1.04, 1.08), lum * lum * 0.32);

  float alpha = 1.0;
  if (uTransparent > 0.5) {
    /* Overlay: soft alpha from structured energy (not raw noise) */
    float aShape = smoothstep(0.08, 0.95, combined * 0.55 + lum * 0.45);
    alpha = clamp(aShape * 0.88 + lum * 0.18, 0.0, 1.0);
  }

  gl_FragColor = vec4(col, alpha);
}
