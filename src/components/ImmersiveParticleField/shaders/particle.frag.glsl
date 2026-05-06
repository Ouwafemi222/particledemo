precision highp float;

varying vec3 vColor;
varying float vBright;
varying float vDissolve;
varying float vRadial;
varying float vFeature;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float r = length(uv);
  if (r > 0.5) discard;

  float volumetric = smoothstep(1.85, 0.56, vRadial);
  volumetric = mix(0.3, 0.92, volumetric);

  float core = 1.0 - smoothstep(0.0, 0.14, r);
  float glow = exp(-r * r * 8.2);
  float halo = 1.0 - smoothstep(0.06, 0.48, r);
  float rim = smoothstep(0.42, 0.2, r) * (1.0 - core);

  float alpha =
    (glow * 0.34 + pow(halo, 1.08) * 0.82 + rim * 0.14) * vBright * volumetric;
  alpha *= mix(1.0, 0.72, vDissolve);

  float ang = atan(uv.y, uv.x);
  vec3 col = vColor * (0.78 + core * 0.34 + volumetric * 0.08);
  col = mix(col, col * vec3(1.12, 1.02, 1.08), vFeature * 0.5);
  col.r *= 1.0 + 0.04 * sin(ang * 3.0);
  col.g *= 1.0 + 0.02 * sin(ang * 2.0 + 0.8);
  col.b *= 1.0 + 0.05 * sin(ang * 2.5 + 1.2);

  gl_FragColor = vec4(col, alpha * 0.8);
}
