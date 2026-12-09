export const OBSIDIAN_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHold;
  uniform vec2 uPointer;
  uniform float uQuality;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;
  varying float vDisplacement;

  // Compact Ashima-style 3D Simplex Noise (mathematically stable)
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 0.142857142857;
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

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  float evalDisplacement(vec3 p, float speed, float amp, bool useNoise) {
    float harmonic = sin(p.x * 2.2 + speed) * cos(p.y * 2.0 - speed * 0.8) * 0.35;
    float noiseVal = useNoise
      ? snoise(p * 1.35 + vec3(speed * 0.45, -speed * 0.3, speed * 0.25))
      : sin(p.z * 2.6 + speed * 1.1) * 0.5;

    // Gentle cursor-aligned bulge
    vec2 pointerDir = clamp(uPointer, -1.0, 1.0);
    float pointerInfluence = dot(normalize(p.xy + vec2(0.0001)), pointerDir) * 0.22;

    return (noiseVal * 0.72 + harmonic + pointerInfluence) * amp;
  }

  void main() {
    float speed = uTime * (0.52 + uHold * 1.15);
    float amp = 0.032 + uHold * 0.032;
    bool fullNoise = uQuality > 0.8;
    bool midNoise = uQuality > 0.3;

    float d = evalDisplacement(position, speed, amp, midNoise);

    // Finite-difference normal perturbation (desktop evaluates full 3D noise; tablet/mobile uses fast harmonic gradient)
    float eps = 0.03;
    float dBase = fullNoise ? d : evalDisplacement(position, speed, amp, false);
    float dx = evalDisplacement(position + vec3(eps, 0.0, 0.0), speed, amp, fullNoise) - dBase;
    float dy = evalDisplacement(position + vec3(0.0, eps, 0.0), speed, amp, fullNoise) - dBase;
    float dz = evalDisplacement(position + vec3(0.0, 0.0, eps), speed, amp, fullNoise) - dBase;
    vec3 grad = vec3(dx, dy, dz) / eps;

    vec3 displaced = position + normal * d;
    vec3 perturbedNormal = normalize(normal - grad * 0.45);

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * perturbedNormal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    vDisplacement = d;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const OBSIDIAN_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHold;
  uniform vec2 uPointer;
  uniform float uQuality;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;
  varying float vDisplacement;

  // Cosine thin-film interference palette tuned to Violet -> Electric Blue -> Cyan
  vec3 thinFilmIridescence(float cosTheta, float shift) {
    vec3 a = vec3(0.18, 0.20, 0.34);
    vec3 b = vec3(0.32, 0.34, 0.46);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.55, 0.78, 0.92);
    return a + b * cos(6.28318 * (c * (cosTheta * 1.15 + shift) + d));
  }

  // Procedural studio softbox environment reflection (zero external HDR fetch)
  vec3 sampleStudioEnv(vec3 refl, vec2 pointer) {
    vec3 keyDir = normalize(vec3(0.55 + pointer.x * 0.25, 0.85, 0.55));
    vec3 rimCyanDir = normalize(vec3(0.85, 0.15, -0.55));
    vec3 rimVioletDir = normalize(vec3(-0.85, -0.35, 0.35));
    vec3 kickerAmberDir = normalize(vec3(-0.3, 0.65, -0.7));

    float keyBand = smoothstep(0.62, 0.98, dot(refl, keyDir));
    float cyanBand = smoothstep(0.35, 0.95, dot(refl, rimCyanDir));
    float violetBand = smoothstep(0.25, 0.92, dot(refl, rimVioletDir));
    float amberBand = smoothstep(0.75, 0.99, dot(refl, kickerAmberDir));

    // Horizon chrome gradient
    float horizon = exp(-abs(refl.y) * 5.0);

    vec3 env = vec3(0.018, 0.025, 0.048);
    env += vec3(0.88, 0.93, 1.0) * keyBand * 1.15;
    env += vec3(0.13, 0.83, 0.93) * cyanBand * 0.85;
    env += vec3(0.55, 0.36, 0.96) * violetBand * 0.78;
    env += vec3(0.96, 0.62, 0.04) * amberBand * 0.28;
    env += vec3(0.14, 0.22, 0.38) * horizon * 0.45;
    return env;
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);
    vec3 R = reflect(-V, N);

    float NdotV = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - NdotV, 3.0);

    // Liquid obsidian-chrome base
    vec3 obsidianBase = vec3(0.016, 0.022, 0.044);
    vec3 studioRefl = sampleStudioEnv(R, uPointer);

    // Thin-film interference modulated by surface ripple and overclock hold
    float filmShift = vDisplacement * 3.8 + uTime * 0.04 + uHold * 0.16;
    vec3 iridescence = thinFilmIridescence(1.0 - NdotV, filmShift);

    // Controlled studio specular lights
    vec3 keyLight = normalize(vec3(3.5, 4.5, 4.0));
    vec3 rimLight = normalize(vec3(-4.0, 1.2, -3.5));

    vec3 H1 = normalize(keyLight + V);
    vec3 H2 = normalize(rimLight + V);

    float specKey = pow(max(dot(N, H1), 0.0), mix(46.0, 76.0, uQuality));
    float specRim = pow(max(dot(N, H2), 0.0), 30.0);

    // Palette blend: rich ultraviolet / electric blue core + crisp cyan rim
    vec3 violetTint = vec3(0.545, 0.361, 0.965);
    vec3 electricBlue = vec3(0.18, 0.48, 0.98);
    vec3 cyanRim = vec3(0.133, 0.827, 0.933);
    vec3 limeAck = vec3(0.639, 0.902, 0.208);

    vec3 color = mix(obsidianBase, studioRefl, 0.40 + fresnel * 0.38);
    color += iridescence * (0.24 + fresnel * 0.42);

    // Subtle interior electric blue / violet depth
    float coreSheen = pow(NdotV, 1.8) * 0.26;
    color += mix(violetTint, electricBlue, 0.5 + 0.5 * sin(vWorldPos.y * 1.4 + uTime * 0.35)) * coreSheen;

    // Specular chrome highlights
    color += vec3(0.92, 0.96, 1.0) * specKey * 0.65;
    color += cyanRim * specRim * 0.52;

    // Crisp cyan Fresnel edge + controlled overclock lime energy pulse
    vec3 edgeColor = mix(cyanRim, limeAck, uHold * 0.48);
    color += edgeColor * fresnel * (0.76 + uHold * 0.52);

    // Soft shoulder compression so bloom stays refined, never blown-out
    color = color / (vec3(1.0) + color * 0.32);

    gl_FragColor = vec4(color, 1.0);
  }
`;
