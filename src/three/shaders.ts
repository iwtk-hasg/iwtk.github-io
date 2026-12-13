// ============================================================================
//  Custom GLSL Shaders — Original Obsidian-Cobalt-Champagne Liquid Orb,
//  Silky Mathematical Wave Sheet & Crisp Minimal Deep-Space Starfield
// ============================================================================

const SIMPLEX_NOISE_3D = /* glsl */ `
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}

float snoise(vec3 v){
  const vec2  C = vec2(1.0/6.0, 1.0/3.0);
  const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + 1.0 * C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;

  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 1.0/7.0;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;

  vec3 p0 = vec3(a0.xy,h.x);
  vec3 p1 = vec3(a0.zw,h.y);
  vec3 p2 = vec3(a1.xy,h.z);
  vec3 p3 = vec3(a1.zw,h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
`;

export const SCULPTURE_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uTurbulence;
uniform float uPulseTime;
uniform float uScrollVelocity;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vViewDir;
varying float vElevation;
varying float vPulseWave;

${SIMPLEX_NOISE_3D}

float calcDisplacement(vec3 p) {
  vec3 q = vec3(
    snoise(p * 0.92 + vec3(uTime * 0.18, uTime * 0.14, -uTime * 0.12)),
    snoise(p * 0.92 + vec3(-uTime * 0.15, uTime * 0.19, uTime * 0.13) + 4.2),
    snoise(p * 0.92 + vec3(uTime * 0.12, -uTime * 0.16, uTime * 0.17) + 8.7)
  );
  float n1 = snoise(p * 1.05 + q * 0.44 + vec3(uTime * 0.2, -uTime * 0.14, uTime * 0.16));
  float n2 = snoise(p * 2.15 - vec3(uTime * 0.26, uTime * 0.18, -uTime * 0.22)) * 0.34;
  float baseDisp = (n1 + n2) * (0.24 * uTurbulence);

  float wave = 0.0;
  if (uPulseTime >= 0.0 && uPulseTime < 3.6) {
    float dist = length(p - vec3(0.0, 0.28, 1.18));
    float ring = sin(dist * 6.8 - uPulseTime * 10.5);
    float envelope = exp(-uPulseTime * 1.65) * exp(-abs(dist - uPulseTime * 1.4) * 1.7);
    wave = ring * envelope * 0.2;
  }

  return baseDisp + wave;
}

void main() {
  vec3 pos = position;
  vec3 norm = normalize(normal);

  float twistAngle = pos.y * clamp(uScrollVelocity * 0.055, -0.32, 0.32);
  float c = cos(twistAngle);
  float s = sin(twistAngle);
  pos.xz = mat2(c, -s, s, c) * pos.xz;
  norm.xz = mat2(c, -s, s, c) * norm.xz;

  vec3 upRef = abs(norm.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 tangent = normalize(cross(upRef, norm));
  vec3 bitangent = normalize(cross(norm, tangent));
  float eps = 0.022;

  float d0 = calcDisplacement(pos);
  float dT = calcDisplacement(pos + tangent * eps);
  float dB = calcDisplacement(pos + bitangent * eps);

  vec3 displaced = pos + norm * d0;
  vec3 pT = (pos + tangent * eps) + norm * dT;
  vec3 pB = (pos + bitangent * eps) + norm * dB;
  vec3 perturbedNormal = normalize(cross(pT - displaced, pB - displaced));
  if (dot(perturbedNormal, norm) < 0.0) perturbedNormal = -perturbedNormal;

  vElevation = d0;

  float waveGlow = 0.0;
  if (uPulseTime >= 0.0 && uPulseTime < 3.6) {
    float dist = length(pos - vec3(0.0, 0.28, 1.18));
    waveGlow = exp(-uPulseTime * 1.75) * exp(-pow((dist - uPulseTime * 1.4) * 2.0, 2.0));
  }
  vPulseWave = waveGlow;

  vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
  vWorldPos = worldPosition.xyz;
  vNormal = normalize(mat3(modelMatrix) * perturbedNormal);
  vViewDir = normalize(cameraPosition - worldPosition.xyz);

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

export const SCULPTURE_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
uniform float uChromatic;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uRimColor;
uniform vec2 uPointer;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vViewDir;
varying float vElevation;
varying float vPulseWave;

vec3 subtleIridescence(float angle, float shift) {
  float t = angle * 6.28318 + shift;
  return vec3(
    0.58 + 0.32 * cos(t + 0.0),
    0.58 + 0.32 * cos(t + 1.9),
    0.64 + 0.32 * cos(t + 3.8)
  );
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);
  vec3 R = reflect(-V, N);

  float NdotV = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(1.0 - NdotV, 2.55);
  float sharpFresnel = pow(1.0 - NdotV, 5.4);

  float studioTop = smoothstep(0.32, 0.92, R.y) * 0.36;
  float studioStrip = exp(-pow(R.x * 2.8 - uPointer.x * 1.1, 2.0)) * smoothstep(-0.2, 0.7, R.y) * 0.22;

  vec3 keyLightDir = normalize(vec3(2.2 + uPointer.x * 1.5, 2.8 + uPointer.y * 1.3, 3.4));
  vec3 fillLightDir = normalize(vec3(-2.8 - uPointer.x, -1.6, 1.8));
  vec3 backLightDir = normalize(vec3(0.3, 2.4, -3.0));

  float keyDiff = max(dot(N, keyLightDir), 0.0);
  float fillDiff = max(dot(N, fillLightDir), 0.0);

  vec3 H1 = normalize(keyLightDir + V);
  vec3 H2 = normalize(fillLightDir + V);
  vec3 H3 = normalize(backLightDir + V);

  float specSharp = pow(max(dot(N, H1), 0.0), 105.0);
  float specBroad = pow(max(dot(N, H1), 0.0), 16.0) * 0.28;
  float fillSpec = pow(max(dot(N, H2), 0.0), 34.0) * 0.32;
  float backRim = pow(max(dot(N, H3), 0.0), 20.0) * 0.42;

  // Original obsidian base + refined cobalt-indigo & champagne rim glow!
  float ridge = smoothstep(-0.2, 0.28, vElevation);
  vec3 baseColor = mix(uColorA, uColorB * 0.62, ridge * 0.72 + keyDiff * 0.36);

  vec3 irid = subtleIridescence(1.0 - NdotV + vElevation * 0.8, uTime * 0.24 + vWorldPos.y * 0.35);
  vec3 rimTint = mix(uRimColor, mix(uRimColor, irid, 0.45), uChromatic);

  vec3 color = baseColor;
  color += uColorB * fillDiff * 0.32;
  color += mix(uColorB, vec3(0.96, 0.98, 1.0), 0.7) * (studioTop + studioStrip);
  color += rimTint * fresnel * 0.95;
  color += vec3(1.0, 0.98, 0.96) * sharpFresnel * 0.56;
  color += mix(vec3(1.0), uRimColor, 0.32) * (specSharp * 1.2 + specBroad);
  color += uColorB * (fillSpec + backRim);

  color += mix(uRimColor, vec3(1.0), 0.6) * vPulseWave * 1.35;

  float ao = smoothstep(-0.38, 0.16, vElevation) * 0.42 + 0.58;
  color *= ao;

  gl_FragColor = vec4(color, 1.0);
}
`;

export const SILK_WAVE_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uWaveAmp;

varying vec2 vUv;
varying float vHeight;
varying vec3 vNormal;
varying vec3 vViewDir;

float waveHeight(vec2 p, float t) {
  float r = length(p * vec2(0.7, 0.95));
  float saddle = sin(p.x * 1.25 + t * 0.9) * cos(p.y * 1.35 - t * 0.7) * 0.34;
  float ridge = exp(-r * r * 0.45) * 0.55 - 0.18;
  float micro = sin(p.x * 2.6 - p.y * 2.1 + t * 1.25) * 0.07;
  return (saddle + ridge + micro) * uWaveAmp;
}

void main() {
  vUv = uv;
  vec3 pos = position;
  float h0 = waveHeight(pos.xz, uTime);
  float eps = 0.06;
  float hx = waveHeight(pos.xz + vec2(eps, 0.0), uTime);
  float hz = waveHeight(pos.xz + vec2(0.0, eps), uTime);

  pos.y += h0;
  vHeight = h0;

  vec3 n = normalize(vec3(h0 - hx, eps, h0 - hz));
  vec4 wp = modelMatrix * vec4(pos, 1.0);
  vNormal = normalize(mat3(modelMatrix) * n);
  vViewDir = normalize(cameraPosition - wp.xyz);

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const SILK_WAVE_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
uniform vec3 uColorLow;
uniform vec3 uColorHigh;

varying vec2 vUv;
varying float vHeight;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  vec2 centered = (vUv - 0.5) * 2.0;
  float edgeMask = 1.0 - smoothstep(0.42, 0.98, length(centered));
  if (edgeMask <= 0.005) discard;

  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);
  float fresnel = pow(1.0 - abs(dot(N, V)), 2.2);

  float level = fract(vHeight * 12.0 - uTime * 0.12);
  float contour = smoothstep(0.075, 0.014, abs(level - 0.5));

  vec2 g = abs(fract(vUv * 18.0 - 0.5) - 0.5);
  float gridLine = smoothstep(0.04, 0.008, min(g.x, g.y)) * 0.24;

  float t = smoothstep(-0.35, 0.55, vHeight);
  vec3 base = mix(uColorLow, uColorHigh, t);
  vec3 col = base * (0.26 + fresnel * 0.65) + vec3(0.95, 0.96, 1.0) * (contour * 0.68 + gridLine);

  float alpha = edgeMask * (0.12 + fresnel * 0.3 + contour * 0.45 + gridLine * 0.3);
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.78));
}
`;

export const CORRIDOR_STAR_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform float uScrollVelocity;
uniform vec2 uPointer;

attribute float aScale;
attribute float aPhase;
attribute float aColorMix;

varying float vAlpha;
varying float vColorMix;

void main() {
  vec3 pos = position;

  float angle = uTime * 0.022 * (0.45 + aColorMix * 0.55);
  float c = cos(angle);
  float s = sin(angle);
  pos.xy = mat2(c, -s, s, c) * pos.xy;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float depthDist = max(-mvPosition.z, 0.6);
  float velocityBoost = 1.0 + min(abs(uScrollVelocity) * 0.09, 0.85);

  gl_PointSize = clamp(aScale * (30.0 / depthDist) * uPixelRatio * velocityBoost, 1.1, 18.0);

  float nearFade = smoothstep(-0.8, -4.0, mvPosition.z);
  float farFade = 1.0 - smoothstep(-32.0, -64.0, mvPosition.z);
  float twinkle = 0.66 + 0.34 * sin(uTime * 1.15 + aPhase * 6.2831);

  vAlpha = nearFade * farFade * twinkle * 0.88;
  vColorMix = aColorMix;
}
`;

export const CORRIDOR_STAR_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uColorB;
uniform vec3 uRimColor;

varying float vAlpha;
varying float vColorMix;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float dist = length(uv);
  if (dist > 0.5) discard;

  float core = exp(-dist * dist * 44.0);
  float halo = exp(-dist * 5.4) * 0.46;
  float intensity = core + halo;

  vec3 tint = mix(uColorB, uRimColor, vColorMix);
  vec3 finalColor = mix(tint, vec3(0.98, 0.99, 1.0), core * 0.82);

  gl_FragColor = vec4(finalColor, intensity * vAlpha);
}
`;
