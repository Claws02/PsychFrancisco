// Custom GLSL: animated ocean, atmospheric sky dome, and the Vision / Sniffer screen grade.
import * as THREE from 'three';

const NOISE = /* glsl */ `
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
               mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
    return v;
  }
`;

// ---------------------------------------------------------------- Ocean
// Gerstner waves in the vertex shader; depth gradient, shoreline foam, crest foam,
// fresnel sky reflection and a sharp sun glint in the fragment shader.
export function createOceanMaterial({ shoreZ = -39 } = {}) {
  return new THREE.ShaderMaterial({
    fog: true,
    transparent: false,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime: { value: 0 },
        uShoreZ: { value: shoreZ },
        uShallow: { value: new THREE.Color('#38c3c0') },
        uDeep: { value: new THREE.Color('#0f3d63') },
        uSky: { value: new THREE.Color('#9fd2e3') },
        uSunDir: { value: new THREE.Vector3(-0.4, 0.6, -0.6).normalize() },
        uSunColor: { value: new THREE.Color('#fff2d6') },
        uSunStrength: { value: 1.0 },
        uNight: { value: 0 },
        uWaveScale: { value: 1 }
      }
    ]),
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWaveScale;
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying float vCrest;
      #include <fog_pars_vertex>

      vec3 gerstner(vec2 p, vec2 dir, float steep, float len, float speed, inout vec3 tangent, inout vec3 binormal) {
        float k = 6.28318 / len;
        float c = sqrt(9.8 / k);
        vec2 d = normalize(dir);
        float f = k * (dot(d, p) - c * uTime * speed);
        float a = steep / k;
        tangent += vec3(-d.x * d.x * (steep * sin(f)), d.x * (steep * cos(f)), -d.x * d.y * (steep * sin(f)));
        binormal += vec3(-d.x * d.y * (steep * sin(f)), d.y * (steep * cos(f)), -d.y * d.y * (steep * sin(f)));
        return vec3(d.x * (a * cos(f)), a * sin(f), d.y * (a * cos(f)));
      }

      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vec3 tangent = vec3(1.0, 0.0, 0.0);
        vec3 binormal = vec3(0.0, 0.0, 1.0);
        vec3 disp = vec3(0.0);
        disp += gerstner(world.xz, vec2(0.3, 1.0), 0.085 * uWaveScale, 22.0, 0.55, tangent, binormal);
        disp += gerstner(world.xz, vec2(-0.6, 0.8), 0.065 * uWaveScale, 13.0, 0.6, tangent, binormal);
        disp += gerstner(world.xz, vec2(0.9, 0.4), 0.05 * uWaveScale, 7.5, 0.7, tangent, binormal);
        world.xyz += disp;
        vCrest = disp.y;
        vNormal = normalize(cross(binormal, tangent));
        vWorld = world.xyz;
        vec4 mvPosition = viewMatrix * world;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uShoreZ;
      uniform vec3 uShallow;
      uniform vec3 uDeep;
      uniform vec3 uSky;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunStrength;
      uniform float uNight;
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying float vCrest;
      #include <fog_pars_fragment>
      ${NOISE}

      void main() {
        float depth = clamp((uShoreZ - vWorld.z) / 45.0, 0.0, 1.0);
        vec3 water = mix(uShallow, uDeep, smoothstep(0.0, 1.0, pow(depth, 0.7)));

        // ripple normal detail
        vec2 rp = vWorld.xz * 0.6 + vec2(uTime * 0.35, uTime * 0.21);
        vec3 n = normalize(vNormal + vec3(vnoise(rp) - 0.5, 0.0, vnoise(rp + 7.3) - 0.5) * 0.35);

        vec3 viewDir = normalize(cameraPosition - vWorld);
        float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 4.0);
        vec3 col = mix(water, uSky, fresnel * 0.65);

        // sun (or moon) glint
        vec3 r = reflect(-viewDir, n);
        float spec = pow(max(dot(r, normalize(uSunDir)), 0.0), mix(180.0, 60.0, uNight));
        col += uSunColor * spec * uSunStrength * 1.6;

        // shoreline foam band that breathes with the surf
        float shoreDist = vWorld.z - uShoreZ; // 0 at the sand, negative out to sea
        float surf = sin(uTime * 1.3 + vWorld.x * 0.05) * 0.6;
        float band = smoothstep(-3.2 + surf, 0.2, shoreDist);
        float foamNoise = fbm(vWorld.xz * 0.9 + vec2(0.0, uTime * 0.4));
        float shoreFoam = band * smoothstep(0.35, 0.75, foamNoise + band * 0.4);
        // crest foam on the tallest waves
        float crest = smoothstep(0.18, 0.36, vCrest) * smoothstep(0.45, 0.7, fbm(vWorld.xz * 1.4 - uTime * 0.2));
        float foam = clamp(shoreFoam + crest * 0.7, 0.0, 1.0);
        vec3 foamCol = mix(vec3(0.95, 0.98, 0.97), vec3(0.45, 0.55, 0.7), uNight);
        col = mix(col, foamCol, foam);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `
  });
}

// ---------------------------------------------------------------- Sky dome
// Gradient sky, sun disc + glow (god-ray tint), moon, stars, two layers of drifting clouds.
export function createSkyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: { value: 0 },
      uZenith: { value: new THREE.Color('#5aa8d6') },
      uHorizon: { value: new THREE.Color('#f1dcb2') },
      uSunDir: { value: new THREE.Vector3(0, 0.5, -1).normalize() },
      uSunColor: { value: new THREE.Color('#ffe0a6') },
      uMoonDir: { value: new THREE.Vector3(0, 0.5, 1).normalize() },
      uNight: { value: 0 },
      uCloudCover: { value: 0.45 },
      uCloudTint: { value: new THREE.Color('#ffffff') }
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww; // always at the far plane
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uMoonDir;
      uniform float uNight;
      uniform float uCloudCover;
      uniform vec3 uCloudTint;
      varying vec3 vDir;
      ${NOISE}

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, -0.2, 1.0);
        vec3 col = mix(uHorizon, uZenith, pow(smoothstep(-0.05, 0.75, h), 0.65));

        // sun disc + warm atmospheric glow (stronger near the horizon = god-ray tint)
        vec3 s = normalize(uSunDir);
        float sd = max(dot(d, s), 0.0);
        float horizonBoost = 1.0 - smoothstep(0.0, 0.45, s.y);
        col += uSunColor * (pow(sd, 8.0) * (0.25 + horizonBoost * 0.5) + pow(sd, 64.0) * 0.6) * (1.0 - uNight);
        col = mix(col, uSunColor * 1.8, smoothstep(0.9985, 0.9995, sd) * (1.0 - uNight) * step(-0.02, s.y));

        // stars + moon at night
        if (uNight > 0.01) {
          vec3 sp = floor(d * 380.0);
          float star = step(0.9965, hash12(sp.xy + sp.z * 3.1)) * smoothstep(0.05, 0.3, h);
          float twinkle = 0.6 + 0.4 * sin(uTime * 3.0 + hash12(sp.zx) * 40.0);
          col += vec3(star * twinkle) * uNight;
          vec3 m = normalize(uMoonDir);
          float md = max(dot(d, m), 0.0);
          col = mix(col, vec3(0.93, 0.95, 1.0), smoothstep(0.9993, 0.9997, md) * uNight);
          col += vec3(0.35, 0.45, 0.7) * pow(md, 40.0) * 0.35 * uNight;
        }

        // two cloud layers projected onto a flat sky plane, drifting with the sea breeze
        if (d.y > 0.0) {
          vec2 uv = d.xz / (d.y + 0.18);
          float c1 = fbm(uv * 1.4 + vec2(uTime * 0.012, uTime * 0.004));
          float c2 = fbm(uv * 3.1 - vec2(uTime * 0.02, 0.0));
          float cover = smoothstep(1.0 - uCloudCover, 1.0 - uCloudCover + 0.3, c1 * 0.75 + c2 * 0.35);
          float lit = 0.75 + 0.25 * smoothstep(0.0, 0.6, dot(normalize(vec3(uv.x, 1.0, uv.y)), s));
          vec3 cloud = uCloudTint * lit + uSunColor * pow(sd, 6.0) * 0.4 * (1.0 - uNight);
          col = mix(col, cloud, cover * smoothstep(0.0, 0.12, d.y) * 0.92);
        }

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}

// ---------------------------------------------------------------- Vision / Sniffer grade
// Full-screen pass: desaturate, tint, vignette, chromatic aberration and a gold flash.
export const VisionGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVision: { value: 0 }, // Shawn: gold, desaturated, aberration
    uSniffer: { value: 0 }, // Gus: teal, soft vignette
    uFlash: { value: 0 }, // one-shot freeze-frame flash (phase 3)
    uTime: { value: 0 },
    uAspect: { value: 1 }
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uVision;
    uniform float uSniffer;
    uniform float uFlash;
    uniform float uTime;
    uniform float uAspect;
    varying vec2 vUv;
    void main() {
      float fx = max(uVision, uSniffer);
      vec2 c = vUv - 0.5;
      c.x *= uAspect;
      float r = length(c);
      vec2 off = (vUv - 0.5) * 0.006 * uVision * (0.4 + r);
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - off).b;
      float gray = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 gold = vec3(gray) * vec3(1.12, 0.98, 0.72);
      vec3 teal = mix(col, vec3(gray) * vec3(0.72, 1.08, 1.02), 0.55);
      col = mix(col, gold, uVision * 0.78);
      col = mix(col, teal, uSniffer);
      float vig = smoothstep(0.35, 0.95, r);
      col *= 1.0 - vig * fx * 0.65;
      col += vec3(1.0, 0.85, 0.45) * uFlash;
      gl_FragColor = vec4(col, 1.0);
    }
  `
};
