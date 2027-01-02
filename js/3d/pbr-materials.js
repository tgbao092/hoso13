// Procedural HDR indoor IBL cubemaps, PBR material synthesis (Sobel normal + multi-scale roughness/AO),
// and RoomPBRMaterial drop-in upgrade for all 7 rooms (zero external assets, 100% offline).
import { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { RawCubeTexture } from '@babylonjs/core/Materials/Textures/rawCubeTexture';
import { Constants } from '@babylonjs/core/Engines/constants';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { CubeMapToSphericalPolynomialTools } from '@babylonjs/core/Misc/HighDynamicRange/cubemapToSphericalPolynomial';
import '@babylonjs/core/Materials/Textures/baseTexture.polynomial';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function makeSeededRand(seed) {
  let s = (Number(seed) || 13) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2D(ix, iy, seed) {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  h = (h ^ (h >>> 13)) | 0;
  h = Math.imul(h, 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2D(x, y, period, seed) {
  const gx = ((x % period) + period) % period;
  const gy = ((y % period) + period) % period;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const x1 = (x0 + 1) % period;
  const y1 = (y0 + 1) % period;
  const fx = gx - x0;
  const fy = gy - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const n00 = hash2D(x0, y0, seed);
  const n10 = hash2D(x1, y0, seed);
  const n01 = hash2D(x0, y1, seed);
  const n11 = hash2D(x1, y1, seed);
  return (n00 * (1 - u) + n10 * u) * (1 - v) + (n01 * (1 - u) + n11 * u) * v;
}

function fbmTileable(u, v, baseFreq, octaves, seed) {
  let val = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = baseFreq;
  for (let o = 0; o < octaves; o++) {
    val += amp * valueNoise2D(u * freq, v * freq, freq, seed + o * 97);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return val / norm;
}

// --- 1. Procedural HDR Indoor Theater Environment Cubemaps (IBL for metals, glass, wood sheen) ---

function evaluateTheaterEnvDir(dx, dy, dz, mode) {
  const len = Math.hypot(dx, dy, dz) || 1;
  const x = dx / len;
  const y = dy / len;
  const z = dz / len;

  if (mode === 'cold') {
    // Room 13 / 00:13 Echo: cold 9000K icy ceiling shaft, damp slate-teal walls, deep abyssal shadows
    const up = clamp(y, 0, 1);
    const down = clamp(-y, 0, 1);
    const horiz = 1 - Math.abs(y);
    let r = 0.045 * horiz + 0.03 * down + 0.09 * up;
    let g = 0.095 * horiz + 0.055 * down + 0.21 * up;
    let b = 0.145 * horiz + 0.08 * down + 0.30 * up;

    // Cold overhead lamp shaft hotspot
    const topHot = Math.pow(clamp(y, 0, 1), 10);
    r += topHot * 1.45;
    g += topHot * 2.55;
    b += topHot * 3.4;

    // Cracked mirror ghostly east reflection rim (+X)
    const mirrorGlow = Math.pow(clamp(x * 0.92 + y * 0.15, 0, 1), 6);
    r += mirrorGlow * 0.42;
    g += mirrorGlow * 0.78;
    b += mirrorGlow * 1.05;

    // Subtle cool corridor glow (-X)
    const westRim = Math.pow(clamp(-x * 0.9 + y * 0.2, 0, 1), 8);
    r += westRim * 0.18;
    g += westRim * 0.36;
    b += westRim * 0.48;
    return [r, g, b];
  }

  // Warm Haunted Theater (00:13 midnight after rain): 2700K tungsten pools vs 7500K cool midnight slate shadows
  const up = clamp(y, 0, 1);
  const down = clamp(-y, 0, 1);
  const horiz = 1 - Math.abs(y);

  // Base cool nocturnal shadow lift in upper corners + rich warm mahogany/carpet bounce on mid/lower walls
  let r = 0.18 * horiz + 0.16 * down + 0.095 * up;
  let g = 0.145 * horiz + 0.115 * down + 0.105 * up;
  let b = 0.125 * horiz + 0.085 * down + 0.145 * up;

  // Primary warm tungsten ceiling pendant hotspot (HDR > 1 so brass & glass glint!)
  const overhead = Math.pow(clamp(y * 0.96 + z * 0.24, 0, 1), 10);
  r += overhead * 3.6;
  g += overhead * 2.38;
  b += overhead * 1.10;

  // Secondary warm practical sconces / stage glow along +/-Z and sides
  const frontWarm = Math.pow(clamp(z * 0.85 + y * 0.30, 0, 1), 4);
  r += frontWarm * 0.92;
  g += frontWarm * 0.56;
  b += frontWarm * 0.24;

  const sideAmberL = Math.pow(clamp(-x * 0.82 + y * 0.28 + z * 0.2, 0, 1), 5);
  r += sideAmberL * 0.68;
  g += sideAmberL * 0.42;
  b += sideAmberL * 0.18;

  const sideAmberR = Math.pow(clamp(x * 0.82 + y * 0.28 - z * 0.15, 0, 1), 5);
  r += sideAmberR * 0.58;
  g += sideAmberR * 0.36;
  b += sideAmberR * 0.16;

  // Cool midnight blue moonlight tint from rear/upper doorway crevices (Prompt 8 warm/cool contrast)
  const coolBack = Math.pow(clamp(-z * 0.85 + y * 0.3, 0, 1), 4);
  r += coolBack * 0.07;
  g += coolBack * 0.13;
  b += coolBack * 0.22;

  // Subtle crimson theater carpet/curtain bounce below
  const carpetBounce = Math.pow(down, 1.8) * (0.55 + 0.45 * Math.abs(z));
  r += carpetBounce * 0.22;
  g += carpetBounce * 0.075;
  b += carpetBounce * 0.055;

  return [r, g, b];
}

// Face order for WebGL / Babylon RawCubeTexture: +X, -X, +Y, -Y, +Z, -Z
function faceUVToDir(face, u, v) {
  switch (face) {
    case 0: return [1, -v, -u];   // +X
    case 1: return [-1, -v, u];   // -X
    case 2: return [u, 1, v];     // +Y
    case 3: return [u, -1, -v];   // -Y
    case 4: return [u, -v, 1];    // +Z
    case 5: return [-u, -v, -1];  // -Z
    default: return [0, 1, 0];
  }
}

export function createTheaterEnvironment(scene, mode = 'warm', size = 64) {
  const engine = scene.getEngine();
  const caps = engine.getCaps();
  // Use UNSIGNED_BYTE RGBA8 cubemap (4x less GPU bandwidth on Intel Iris Xe vs RGBA32F while preserving rich IBL!)
  const useFloat = false;
  void caps;

  const faces = [];
  const floatFacesForSP = [];

  for (let face = 0; face < 6; face++) {
    const floatRgb = new Float32Array(size * size * 3);
    const out = useFloat ? new Float32Array(size * size * 4) : new Uint8Array(size * size * 4);

    for (let y = 0; y < size; y++) {
      const v = ((y + 0.5) / size) * 2 - 1;
      for (let x = 0; x < size; x++) {
        const u = ((x + 0.5) / size) * 2 - 1;
        const [dx, dy, dz] = faceUVToDir(face, u, v);
        const [r, g, b] = evaluateTheaterEnvDir(dx, dy, dz, mode);
        const i3 = (y * size + x) * 3;
        floatRgb[i3] = r;
        floatRgb[i3 + 1] = g;
        floatRgb[i3 + 2] = b;

        const i4 = (y * size + x) * 4;
        if (useFloat) {
          out[i4] = r;
          out[i4 + 1] = g;
          out[i4 + 2] = b;
          out[i4 + 3] = 1.0;
        } else {
          // Tone-compress HDR softly for fallback UnsignedByte devices
          out[i4] = Math.round(clamp(Math.pow(r / (1 + r * 0.35), 1 / 2.2), 0, 1) * 255);
          out[i4 + 1] = Math.round(clamp(Math.pow(g / (1 + g * 0.35), 1 / 2.2), 0, 1) * 255);
          out[i4 + 2] = Math.round(clamp(Math.pow(b / (1 + b * 0.35), 1 / 2.2), 0, 1) * 255);
          out[i4 + 3] = 255;
        }
      }
    }
    faces.push(out);
    floatFacesForSP.push(floatRgb);
  }

  const tex = new RawCubeTexture(
    scene,
    faces,
    size,
    Constants.TEXTUREFORMAT_RGBA,
    useFloat ? Constants.TEXTURETYPE_FLOAT : Constants.TEXTURETYPE_UNSIGNED_BYTE,
    true,
    false,
    Texture.TRILINEAR_SAMPLINGMODE
  );
  tex.name = `theater_env_${mode}`;
  tex.gammaSpace = !useFloat;
  tex.level = 1.0;

  try {
    const sp = CubeMapToSphericalPolynomialTools.ConvertCubeMapToSphericalPolynomial({
      size,
      right: floatFacesForSP[0],
      left: floatFacesForSP[1],
      up: floatFacesForSP[2],
      down: floatFacesForSP[3],
      front: floatFacesForSP[4],
      back: floatFacesForSP[5],
      format: Constants.TEXTUREFORMAT_RGB,
      type: Constants.TEXTURETYPE_FLOAT,
      gammaSpace: false,
    });
    if (sp) tex.sphericalPolynomial = sp;
  } catch {
    // Graceful fallback: Babylon evaluates irradiance directly from cubemap mipmaps
  }

  return tex;
}

// --- 2. Scene-Scoped Procedural PBR Map Cache (Sobel Normal + Multi-Scale Roughness/AO + Wood/Metal/Glass) ---

const scenePbrCache = new WeakMap();

function getPbrCache(scene) {
  let cache = scenePbrCache.get(scene);
  if (cache) return cache;
  cache = {
    sharedTextures: new Map(),
    derivedFromUrl: new Map(),
  };
  scenePbrCache.set(scene, cache);
  scene.onDisposeObservable?.addOnce(() => {
    scenePbrCache.delete(scene);
    for (const tex of cache.sharedTextures.values()) tex?.dispose?.();
    for (const entry of cache.derivedFromUrl.values()) {
      entry.normal?.dispose?.();
      entry.orm?.dispose?.();
    }
    cache.sharedTextures.clear();
    cache.derivedFromUrl.clear();
  });
  return cache;
}

// Shared multi-scale roughness/AO noise maps (Prompt 12: every surface has macro + micro roughness breakup ±0.18–0.25)
export function getSharedOrmTexture(scene, profile = 'matte') {
  const cache = getPbrCache(scene);
  const key = `orm_${profile}`;
  if (cache.sharedTextures.has(key)) return cache.sharedTextures.get(key);

  const size = 256;
  const tex = new DynamicTexture(`pbr_${key}`, { width: size, height: size }, scene, true);
  tex.wrapU = Texture.WRAP_ADDRESSMODE;
  tex.wrapV = Texture.WRAP_ADDRESSMODE;
  tex.gammaSpace = false;

  const ctx = tex.getContext();
  const imgData = ctx.createImageData(size, size);
  const d = imgData.data;

  const configs = {
    wood: { rBase: 0.50, rVar: 0.24, metal: 0.0, aoMin: 0.72, grainStretch: 6, seed: 101 },
    wood_polished: { rBase: 0.34, rVar: 0.22, metal: 0.0, aoMin: 0.76, grainStretch: 7, seed: 107 },
    plaster: { rBase: 0.84, rVar: 0.16, metal: 0.0, aoMin: 0.68, grainStretch: 1, seed: 203 },
    brass: { rBase: 0.30, rVar: 0.18, metal: 0.92, aoMin: 0.75, grainStretch: 4, seed: 309 },
    iron: { rBase: 0.44, rVar: 0.22, metal: 0.88, aoMin: 0.66, grainStretch: 3, seed: 419 },
    steel: { rBase: 0.36, rVar: 0.20, metal: 0.90, aoMin: 0.70, grainStretch: 5, seed: 521 },
    velvet: { rBase: 0.88, rVar: 0.10, metal: 0.0, aoMin: 0.72, grainStretch: 2, seed: 617 },
    leather: { rBase: 0.42, rVar: 0.22, metal: 0.0, aoMin: 0.70, grainStretch: 1, seed: 719 },
    glass: { rBase: 0.10, rVar: 0.14, metal: 0.04, aoMin: 0.92, grainStretch: 1, seed: 823 },
    paper: { rBase: 0.86, rVar: 0.12, metal: 0.0, aoMin: 0.84, grainStretch: 1, seed: 929 },
    matte: { rBase: 0.72, rVar: 0.20, metal: 0.0, aoMin: 0.76, grainStretch: 1, seed: 997 },
  };
  const cfg = configs[profile] || configs.matte;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Macro blotches (large wear/dust patches) + micro grain/scratches
      const macro = fbmTileable(u, v, 3, 3, cfg.seed);
      const micro = fbmTileable(u * cfg.grainStretch, v, 12, 3, cfg.seed + 53);
      const fine = fbmTileable(u, v * cfg.grainStretch, 24, 2, cfg.seed + 131);

      const rough = clamp(cfg.rBase + (macro - 0.5) * cfg.rVar + (micro - 0.5) * (cfg.rVar * 0.55), 0.04, 0.98);
      const ao = clamp(cfg.aoMin + (1 - cfg.aoMin) * (0.45 + 0.55 * macro * 0.7 + 0.3 * fine), 0.45, 1.0);
      const metal = cfg.metal > 0.5
        ? clamp(cfg.metal - Math.max(0, 0.42 - macro) * 0.28, 0.55, 1.0) // oxidized/dusty pits lose slight metalness
        : cfg.metal;

      const idx = (y * size + x) * 4;
      d[idx] = Math.round(ao * 255);      // R = Ambient Occlusion
      d[idx + 1] = Math.round(rough * 255); // G = Roughness
      d[idx + 2] = Math.round(metal * 255); // B = Metallic
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  tex.update(true);
  cache.sharedTextures.set(key, tex);
  return tex;
}

// Shared procedural normal maps for solid-color wood, brushed metal, fabric weave, plaster (Prompts 11, 14, 16, 19)
export function getSharedNormalTexture(scene, profile = 'wood') {
  const cache = getPbrCache(scene);
  const key = `norm_${profile}`;
  if (cache.sharedTextures.has(key)) return cache.sharedTextures.get(key);

  const size = 256;
  const tex = new DynamicTexture(`pbr_${key}`, { width: size, height: size }, scene, true);
  tex.wrapU = Texture.WRAP_ADDRESSMODE;
  tex.wrapV = Texture.WRAP_ADDRESSMODE;
  tex.gammaSpace = false;

  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      let h = 0.5;
      if (profile === 'wood') {
        const warp = fbmTileable(u, v, 4, 2, 31) * 0.14;
        const rings = Math.sin((u * 14 + warp * 12) * Math.PI * 2) * 0.5 + 0.5;
        const fibers = fbmTileable(u * 4, v, 16, 3, 73);
        const plankSeam = (Math.abs((u * 4) % 1 - 0.5) > 0.485) ? -0.45 : 0;
        h = rings * 0.35 + fibers * 0.65 + plankSeam;
      } else if (profile === 'metal') {
        const brush = fbmTileable(u, v * 6, 16, 3, 191);
        const pitting = fbmTileable(u, v, 8, 2, 241);
        h = brush * 0.7 + pitting * 0.3;
      } else if (profile === 'velvet') {
        const weave = (Math.sin(u * 128 * Math.PI) * Math.sin(v * 128 * Math.PI)) * 0.25;
        const nap = fbmTileable(u, v, 12, 3, 313);
        h = 0.5 + weave + (nap - 0.5) * 0.6;
      } else {
        // plaster / leather / stucco
        h = fbmTileable(u, v, 6, 4, 409);
      }
      height[y * size + x] = h;
    }
  }

  const strength = profile === 'wood' ? 2.6 : profile === 'metal' ? 1.5 : profile === 'velvet' ? 1.8 : 2.2;
  const ctx = tex.getContext();
  const imgData = ctx.createImageData(size, size);
  const d = imgData.data;

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (height[y * size + xp] - height[y * size + xm]) * strength;
      const dy = (height[yp * size + x] - height[ym * size + x]) * strength;
      const invLen = 1 / Math.hypot(dx, dy, 1);
      const idx = (y * size + x) * 4;
      d[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  tex.update(true);
  cache.sharedTextures.set(key, tex);
  return tex;
}

// Rich procedural directional mahogany/oak wood albedo texture for formerly untextured brown boxes (Prompt 16)
export function getSharedWoodAlbedoTexture(scene, tone = 'mahogany') {
  const cache = getPbrCache(scene);
  const key = `wood_albedo_${tone}`;
  if (cache.sharedTextures.has(key)) return cache.sharedTextures.get(key);

  const size = 256;
  const tex = new DynamicTexture(`pbr_${key}`, { width: size, height: size }, scene, true);
  tex.wrapU = Texture.WRAP_ADDRESSMODE;
  tex.wrapV = Texture.WRAP_ADDRESSMODE;

  const palettes = {
    mahogany: { c0: [82, 48, 31], c1: [132, 80, 52], seam: [32, 19, 12] },
    walnut: { c0: [70, 48, 34], c1: [116, 80, 56], seam: [28, 18, 13] },
    aged_oak: { c0: [94, 68, 45], c1: [146, 108, 72], seam: [38, 27, 18] },
    dark_teak: { c0: [56, 39, 29], c1: [94, 66, 48], seam: [22, 15, 11] },
  };
  const pal = palettes[tone] || palettes.mahogany;
  const ctx = tex.getContext();
  const imgData = ctx.createImageData(size, size);
  const d = imgData.data;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const plankIdx = Math.floor(u * 4);
      const localU = (u * 4) % 1;
      const plankShift = (hash2D(plankIdx, 7, 42) - 0.5) * 0.16;
      const warp = fbmTileable(u, v, 3, 3, 55 + plankIdx * 17) * 0.22;
      const ring = Math.sin((localU * 9 + warp * 8) * Math.PI * 2) * 0.5 + 0.5;
      const grain = fbmTileable(u * 8, v, 14, 3, 89);
      const age = fbmTileable(u, v, 4, 2, 143);
      let t = clamp(ring * 0.42 + grain * 0.43 + age * 0.15 + plankShift, 0, 1);

      const isSeam = localU < 0.025 || localU > 0.975;
      const r = isSeam ? pal.seam[0] : pal.c0[0] + (pal.c1[0] - pal.c0[0]) * t;
      const g = isSeam ? pal.seam[1] : pal.c0[1] + (pal.c1[1] - pal.c0[1]) * t;
      const b = isSeam ? pal.seam[2] : pal.c0[2] + (pal.c1[2] - pal.c0[2]) * t;
      const idx = (y * size + x) * 4;
      d[idx] = Math.round(clamp(r, 0, 255));
      d[idx + 1] = Math.round(clamp(g, 0, 255));
      d[idx + 2] = Math.round(clamp(b, 0, 255));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  tex.update(true);
  cache.sharedTextures.set(key, tex);
  return tex;
}

// Synthesize Sobel normal + luminance-driven ORM map asynchronously once a WebP texture loads
// (Gives real 3D relief to peeling plaster walls, wainscot carvings, ceilings, seats, and floors!)
function synthesizeDerivedMapsFromImage(scene, url, profile) {
  const cache = getPbrCache(scene);
  const key = `${url}|${profile}`;
  if (cache.derivedFromUrl.has(key)) return cache.derivedFromUrl.get(key);

  const size = 256;
  const ormTex = new DynamicTexture(`orm_src_${key.slice(-24)}`, { width: size, height: size }, scene, true);
  ormTex.wrapU = Texture.WRAP_ADDRESSMODE;
  ormTex.wrapV = Texture.WRAP_ADDRESSMODE;
  ormTex.gammaSpace = false;

  const needNormal =
    profile === 'plaster' ||
    profile === 'wainscot' ||
    profile === 'ceiling' ||
    profile === 'velvet_seat' ||
    profile === 'carpet';
  const normalTex = needNormal
    ? new DynamicTexture(`norm_src_${key.slice(-24)}`, { width: size, height: size }, scene, true)
    : null;
  if (normalTex) {
    normalTex.wrapU = Texture.WRAP_ADDRESSMODE;
    normalTex.wrapV = Texture.WRAP_ADDRESSMODE;
    normalTex.gammaSpace = false;
  }

  // Immediate neutral initialization before Image decodes
  const initCtx = ormTex.getContext();
  initCtx.fillStyle = profile === 'floor' ? 'rgb(220,118,0)' : profile === 'leather' ? 'rgb(215,105,0)' : 'rgb(215,195,0)';
  initCtx.fillRect(0, 0, size, size);
  ormTex.update(true);

  if (normalTex) {
    const nctx = normalTex.getContext();
    nctx.fillStyle = 'rgb(128,128,255)';
    nctx.fillRect(0, 0, size, size);
    normalTex.update(true);
  }

  const entry = { orm: ormTex, normal: normalTex };
  cache.derivedFromUrl.set(key, entry);

  if (typeof Image !== 'undefined' && url) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (scene.isDisposed || ormTex.isDisposed?.()) return;
      const sampleCanvas = document.createElement('canvas');
      sampleCanvas.width = size;
      sampleCanvas.height = size;
      const sctx = sampleCanvas.getContext('2d');
      sctx.drawImage(img, 0, 0, size, size);
      const src = sctx.getImageData(0, 0, size, size).data;

      const lum = new Float32Array(size * size);
      for (let i = 0; i < size * size; i++) {
        lum[i] = (0.299 * src[i * 4] + 0.587 * src[i * 4 + 1] + 0.114 * src[i * 4 + 2]) / 255;
      }

      // Compute ORM from source luminance + multi-scale procedural wear noise (Prompt 12 & 15 & 27)
      const octx = ormTex.getContext();
      const oImg = octx.createImageData(size, size);
      const od = oImg.data;

      for (let y = 0; y < size; y++) {
        const v = y / size;
        for (let x = 0; x < size; x++) {
          const u = x / size;
          const l = lum[y * size + x];
          const macro = fbmTileable(u, v, 3, 3, 37);
          const micro = fbmTileable(u, v, 14, 2, 91);

          let rough = 0.72;
          let ao = clamp(0.56 + l * 0.55, 0.42, 1.0);
          let metal = 0.0;

          if (profile === 'floor') {
            // Worn hardwood: darker grooves = matte dusty + low AO; polished center planks = satin glossy (0.28..0.64)
            rough = clamp(0.68 - l * 0.34 + (macro - 0.5) * 0.24 + (micro - 0.5) * 0.10, 0.22, 0.90);
            ao = clamp(0.45 + l * 0.72, 0.35, 1.0);
          } else if (profile === 'plaster') {
            // Peeling plaster/brick: dark exposed masonry/cracks = matte rough 0.94, faded satin wallpaper = 0.66, damp streaks = 0.48
            const dampStreak = fbmTileable(u * 2.5, v * 0.5, 4, 2, 211);
            rough = clamp(0.88 - l * 0.20 + (macro - 0.5) * 0.20 - Math.max(0, dampStreak - 0.65) * 0.45, 0.42, 0.98);
            ao = clamp(0.48 + l * 0.62, 0.38, 1.0);
          } else if (profile === 'wainscot') {
            // Varnished antique wood paneling: raised moldings catch warm satin gleam, recessed grooves matte & occluded
            rough = clamp(0.62 - l * 0.26 + (macro - 0.5) * 0.22, 0.28, 0.88);
            ao = clamp(0.42 + l * 0.75, 0.32, 1.0);
          } else if (profile === 'leather') {
            // Tufted crimson padded doors: cushions satin-glossy 0.32, button dimples matte occluded
            rough = clamp(0.64 - l * 0.34 + (macro - 0.5) * 0.18, 0.24, 0.86);
            ao = clamp(0.40 + l * 0.78, 0.30, 1.0);
          } else if (profile === 'velvet_seat' || profile === 'curtain' || profile === 'carpet') {
            // Velvet / woven rug: matte core with subtle wear sheen variation
            rough = clamp(0.90 - l * 0.12 + (macro - 0.5) * 0.14, 0.68, 0.97);
            ao = clamp(0.50 + l * 0.65, 0.38, 1.0);
          } else if (profile === 'ceiling') {
            rough = clamp(0.86 + (macro - 0.5) * 0.16, 0.68, 0.97);
            ao = clamp(0.45 + l * 0.68, 0.35, 1.0);
          }

          const idx = (y * size + x) * 4;
          od[idx] = Math.round(ao * 255);
          od[idx + 1] = Math.round(rough * 255);
          od[idx + 2] = Math.round(metal * 255);
          od[idx + 3] = 255;
        }
      }
      octx.putImageData(oImg, 0, 0);
      ormTex.update(true);

      // Compute Sobel normal map (Prompt 15: peeling plaster rim thickness, wainscot bevels, brick mortar!)
      if (normalTex && !normalTex.isDisposed?.()) {
        const nctx = normalTex.getContext();
        const nImg = nctx.createImageData(size, size);
        const nd = nImg.data;
        const strength =
          profile === 'plaster' ? 4.2 :
          profile === 'wainscot' ? 3.4 :
          profile === 'ceiling' ? 2.8 :
          profile === 'carpet' ? 2.2 : 2.0;

        for (let y = 0; y < size; y++) {
          const ym = (y - 1 + size) % size;
          const yp = (y + 1) % size;
          for (let x = 0; x < size; x++) {
            const xm = (x - 1 + size) % size;
            const xp = (x + 1) % size;
            // 3x3 Sobel kernel for smooth anti-aliased edge relief
            const tl = lum[ym * size + xm], tc = lum[ym * size + x], tr = lum[ym * size + xp];
            const ml = lum[y * size + xm],                           mr = lum[y * size + xp];
            const bl = lum[yp * size + xm], bc = lum[yp * size + x], br = lum[yp * size + xp];
            const gx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * strength * 0.25;
            const gy = (bl + 2 * bc + br - (tl + 2 * tc + tr)) * strength * 0.25;
            const inv = 1 / Math.hypot(gx, gy, 1);
            const idx = (y * size + x) * 4;
            nd[idx] = Math.round((-gx * inv * 0.5 + 0.5) * 255);
            nd[idx + 1] = Math.round((-gy * inv * 0.5 + 0.5) * 255);
            nd[idx + 2] = Math.round((inv * 0.5 + 0.5) * 255);
            nd[idx + 3] = 255;
          }
        }
        nctx.putImageData(nImg, 0, 0);
        normalTex.update(true);
      }
    };
    img.src = url;
  }

  return entry;
}

function classifyTextureUrl(url, matName = '') {
  const u = String(url || '').toLowerCase();
  const n = String(matName || '').toLowerCase();
  if (u.includes('floor_planks') || u.includes('stage_floor')) return 'floor';
  if (u.includes('plaster_damask') || u.includes('plaster_upper')) return 'plaster';
  if (u.includes('wainscot')) return 'wainscot';
  if (u.includes('door_padded')) return 'leather';
  if (u.includes('curtain_velvet')) return 'curtain';
  if (u.includes('seat_velvet')) return 'velvet_seat';
  if (u.includes('carpet')) return 'carpet';
  if (u.includes('ceiling')) return 'ceiling';
  if (n.includes('metal') || n.includes('mesh') || n.includes('rack') || n.includes('grille')) return 'metal';
  return null;
}

function attachOrmMap(mat, ormTex, { aoStrength = 0.85, roughness = 1.0, metallic = 1.0, uvRef = null } = {}) {
  mat.metallicTexture = ormTex;
  mat.useRoughnessFromMetallicTextureAlpha = false;
  mat.useRoughnessFromMetallicTextureGreen = true;
  mat.useMetallnessFromMetallicTextureBlue = true;
  mat.useAmbientOcclusionFromMetallicTextureRed = true;
  mat.ambientTextureStrength = aoStrength;
  mat.roughness = roughness;
  mat.metallic = metallic;
  if (uvRef && ormTex) {
    // Shared ORM stays unit-tiled cleanly without mutating cached textures
  }
}

// --- 3. Semantic Smart PBR Classifier for Untextured & Textured Room Materials ---

export function applySmartPbrPreset(mat, name = '', alpha = 1, hasEmissive = false) {
  const n = String(name || '').toLowerCase();

  // Invisible hitboxes / shadow decals / alpha planes: keep clean
  if (n.includes('seam_hit') || n.includes('hit_mat') || n.includes('shadow_mat') || n.includes('collider')) {
    mat.metallic = 0;
    mat.roughness = 0.95;
    mat.environmentIntensity = 0;
    return;
  }

  // Self-luminous bulbs, LEDs, glowing seams (Prompt 74: linear > 1 triggers soft Bloom)
  if (
    n.includes('bulb') ||
    n.includes('led') ||
    n.includes('status_locked') ||
    n.includes('status_solved') ||
    n.includes('seam_glow') ||
    n.includes('lamp_shade') ||
    n.includes('lamp_inner')
  ) {
    mat.metallic = 0.0;
    mat.roughness = 0.28;
    mat.environmentIntensity = 0.4;
    if (hasEmissive && !n.includes('lamp_shade')) {
      mat.emissiveIntensity = n.includes('bulb') || n.includes('led') ? 2.8 : 1.6;
    } else if (n.includes('lamp_shade') && hasEmissive) {
      mat.emissiveIntensity = 1.45;
    }
    return;
  }

  // Glass panes, observation windows, dusty vanity glass (Prompt 18: ultra-clean Fresnel glass without milky haze)
  // Guard: skip Room 13 unlit cracked mirror overlay (r13_mirror_glass_mat) and skipEmissiveBoost overlays!
  if (
    !n.includes('mirror_glass') &&
    !n.includes('vanity_glass') &&
    !mat.metadata?.skipEmissiveBoost &&
    (n.includes('glass') || (alpha < 0.45 && (n.includes('window') || n.includes('obs'))))
  ) {
    mat.albedoColor = new Color3(0.02, 0.03, 0.04);
    mat.metallic = 0.0;
    mat.roughness = 0.08;
    mat.indexOfRefraction = 1.52;
    mat.alpha = clamp(alpha < 1 ? Math.min(alpha, 0.14) : 0.07, 0.05, 0.16);
    mat.transparencyMode = PBRMaterial.PBRMATERIAL_ALPHABLEND;
    mat.disableDepthWrite = true;
    mat.environmentIntensity = 0.48;
    mat.clearCoat.isEnabled = true;
    mat.clearCoat.intensity = 0.28;
    mat.clearCoat.roughness = 0.06;
    return;
  }

  // Aged Brass / Gold hardware (Prompt 14 & 37: handles, clock bezel, hooks, padlock, plaque, bell, knobs)
  if (
    n.includes('brass') ||
    n.includes('gold') ||
    n.includes('handle') ||
    n.includes('knob') ||
    n.includes('padlock') ||
    n.includes('hook') ||
    n.includes('bell') ||
    n.includes('kickplate') ||
    n.includes('rim') ||
    n.includes('plaque') ||
    n.includes('tieband') ||
    n.includes('fader') ||
    n.includes('nosing')
  ) {
    mat.environmentIntensity = 1.25;
    mat.bumpTexture = getSharedNormalTexture(mat.getScene(), 'metal');
    mat.bumpTexture.level = 0.22;
    attachOrmMap(mat, getSharedOrmTexture(mat.getScene(), 'brass'), { aoStrength: 0.75, roughness: 1.0, metallic: 1.0 });
    return;
  }

  // Wrought Iron, Steel Mesh, Conduit, Mic Stand, Hardware, Rack, Console Metal (Prompt 14)
  if (
    n.includes('iron') ||
    n.includes('steel') ||
    n.includes('metal') ||
    n.includes('bar') ||
    n.includes('cage') ||
    n.includes('mesh') ||
    n.includes('rack') ||
    n.includes('mic_') ||
    n.includes('deck_') ||
    n.includes('stem') ||
    n.includes('grille') ||
    n.includes('pipe') ||
    n.includes('conduit') ||
    n.includes('beam') && n.includes('bs_') ||
    n.includes('breaker') ||
    n.includes('hinge') ||
    n.includes('reel') ||
    n.includes('lock_plate')
  ) {
    const isSteel = n.includes('steel') || n.includes('mesh') || n.includes('mic') || n.includes('deck') || n.includes('rack');
    mat.environmentIntensity = 1.15;
    mat.bumpTexture = getSharedNormalTexture(mat.getScene(), 'metal');
    mat.bumpTexture.level = 0.28;
    attachOrmMap(mat, getSharedOrmTexture(mat.getScene(), isSteel ? 'steel' : 'iron'), {
      aoStrength: 0.85,
      roughness: 1.0,
      metallic: 1.0,
    });
    return;
  }

  // Velvet, Curtains, Theater Seats, Carpets, Garments (Prompt 19: Sheen + micro-weave)
  if (
    n.includes('velvet') ||
    n.includes('curtain') ||
    n.includes('seat') ||
    n.includes('carpet') ||
    n.includes('rug') ||
    n.includes('garment') ||
    n.includes('cloth') ||
    n.includes('ribbon')
  ) {
    mat.metallic = 0.0;
    mat.roughness = 0.88;
    mat.environmentIntensity = 0.55;
    mat.sheen.isEnabled = true;
    mat.sheen.intensity = n.includes('carpet') || n.includes('rug') ? 0.28 : 0.62;
    mat.sheen.roughness = 0.48;
    mat.sheen.color = new Color3(0.92, 0.52, 0.48);
    attachOrmMap(mat, getSharedOrmTexture(mat.getScene(), 'velvet'), { aoStrength: 0.85, roughness: 1.0, metallic: 0.0 });
    return;
  }

  // Leather / Padded doors / Guest chair / Glossy Bakelite phone (Prompt 13 & 12)
  if (n.includes('leather') || n.includes('padded') || n.includes('phone') || n.includes('bakelite')) {
    const isHeroGloss = n.includes('phone') || n.includes('bakelite');
    mat.metallic = 0.0;
    mat.environmentIntensity = isHeroGloss ? 0.65 : 0.78;
    if (isHeroGloss) {
      mat.clearCoat.isEnabled = true;
      mat.clearCoat.intensity = 0.68;
      mat.clearCoat.roughness = 0.12;
    }
    attachOrmMap(mat, getSharedOrmTexture(mat.getScene(), 'leather'), { aoStrength: 0.72, roughness: 1.0, metallic: 0.0 });
    return;
  }

  // Paper / Documents / Blueprints / Schedules / Notices / Posters
  if (
    n.includes('paper') ||
    n.includes('plan') ||
    n.includes('letter') ||
    n.includes('notice') ||
    n.includes('program') ||
    n.includes('schedule') ||
    n.includes('photo') ||
    n.includes('ticket') && !n.includes('foyer_ticket') ||
    n.includes('log') ||
    n.includes('sheet') ||
    n.includes('book') ||
    n.includes('label') ||
    n.includes('clock_face')
  ) {
    mat.metallic = 0.0;
    mat.environmentIntensity = 0.45;
    attachOrmMap(mat, getSharedOrmTexture(mat.getScene(), 'paper'), { aoStrength: 0.55, roughness: 1.0, metallic: 0.0 });
    return;
  }

  // Varnished / Aged Wood furniture, ticket booth, frames, trims, cabinets, crates, doors (Prompt 16 & 13)
  if (
    n.includes('wood') ||
    n.includes('trim') ||
    n.includes('crown') ||
    n.includes('beam') ||
    n.includes('frame') ||
    n.includes('door') ||
    n.includes('ticket') ||
    n.includes('desk') ||
    n.includes('chair') ||
    n.includes('stool') ||
    n.includes('cabinet') ||
    n.includes('drawer') ||
    n.includes('crate') ||
    n.includes('shelf') ||
    n.includes('corbel') ||
    n.includes('ledge') ||
    n.includes('crest') ||
    n.includes('wainscot') ||
    n.includes('stage') ||
    n.includes('pilaster') ||
    n.includes('proscenium') ||
    n.includes('vanity') ||
    n.includes('console') ||
    n.includes('table') ||
    n.includes('shutter') ||
    n.includes('propbox') ||
    n.includes('tread')
  ) {
    const isDarkTrim = n.includes('trim') || n.includes('crown') || n.includes('beam') || n.includes('frame');
    const isPolished = !isDarkTrim && (n.includes('desk') || n.includes('ledge') || n.includes('ticket'));
    mat.metallic = 0.0;
    if (isDarkTrim) {
      // Matte dark walnut/espresso architectural moldings: never flare white under grazing ceiling pendants!
      mat.roughness = 0.84;
      mat.specularIntensity = 0.22;
      mat.environmentIntensity = 0.28;
      mat._needsFallbackWood = false;
      return;
    }
    mat.environmentIntensity = isPolished ? 0.62 : 0.50;
    attachOrmMap(mat, getSharedOrmTexture(mat.getScene(), isPolished ? 'wood_polished' : 'wood'), {
      aoStrength: 0.82,
      roughness: 1.0,
      metallic: 0.0,
    });
    // Mark candidate for fallback procedural wood grain if room doesn't assign its own diffuseTexture
    mat._needsFallbackWood = true;
    mat._woodTone = n.includes('dark') ? 'dark_teak' :
      n.includes('ticket') || n.includes('desk') ? 'mahogany' : 'walnut';
    return;
  }

  // Plaster / Walls / Ceiling / Debris / Chalk
  if (n.includes('wall') || n.includes('plaster') || n.includes('ceiling') || n.includes('debris') || n.includes('chalk')) {
    mat.metallic = 0.0;
    mat.environmentIntensity = 0.45;
    attachOrmMap(mat, getSharedOrmTexture(mat.getScene(), 'plaster'), { aoStrength: 0.88, roughness: 1.0, metallic: 0.0 });
    return;
  }

  // Default realistic matte dielectric with roughness breakup (never plastic)
  mat.metallic = 0.0;
  mat.environmentIntensity = 0.55;
  attachOrmMap(mat, getSharedOrmTexture(mat.getScene(), 'matte'), { aoStrength: 0.78, roughness: 1.0, metallic: 0.0 });
}

// --- 4. RoomPBRMaterial: True Babylon PBRMaterial with drop-in StandardMaterial property compatibility ---

export class RoomPBRMaterial extends PBRMaterial {
  constructor(name, scene) {
    super(name, scene);
    this.metallic = 0.0;
    this.roughness = 0.75;
    this.environmentIntensity = 0.65;
    this.directIntensity = 1.0;
    this.specularIntensity = 1.0;
    this.maxSimultaneousLights = 4;
    this.usePhysicalLightFalloff = true;
    this.useRadianceOcclusion = false;
    this.useHorizonOcclusion = false;
    this._needsFallbackWood = false;
    this._woodTone = 'mahogany';
    this._userHasAlbedoTex = false;
    this._origAlbedoBeforeFallback = null;
  }

  get diffuseColor() {
    return this.albedoColor;
  }
  set diffuseColor(val) {
    this.albedoColor = val;
  }

  get diffuseTexture() {
    return this.albedoTexture;
  }
  set diffuseTexture(tex) {
    this.albedoTexture = tex;
    this._userHasAlbedoTex = Boolean(tex);
    if (!tex) return;

    // Prompt 2: Color textures must be sRGB (gammaSpace = true)
    tex.gammaSpace = true;

    const url = tex.url || '';
    const profile = classifyTextureUrl(url, this.name);
    if (!profile) return;

    const scene = this.getScene();
    if (profile === 'metal') {
      this.environmentIntensity = 1.15;
      attachOrmMap(this, getSharedOrmTexture(scene, 'steel'), { aoStrength: 0.85, roughness: 1.0, metallic: 1.0 });
      return;
    }

    const derived = synthesizeDerivedMapsFromImage(scene, url, profile);
    if (derived?.orm) {
      attachOrmMap(this, derived.orm, {
        aoStrength: profile === 'floor' || profile === 'wainscot' ? 0.9 : 0.82,
        roughness: 1.0,
        metallic: 0.0,
      });
    }
    if (derived?.normal && !this.bumpTexture) {
      this.bumpTexture = derived.normal;
      this.bumpTexture.level =
        profile === 'plaster' ? 0.78 :
        profile === 'wainscot' ? 0.62 :
        profile === 'ceiling' ? 0.55 : 0.48;
    }

    // Skip architectural clearCoat on large room surfaces (saves 2nd GGX + IBL fetch on ~70% of screen pixels on Iris Xe!)
    if (profile === 'floor') {
      this.environmentIntensity = 0.72;
    } else if (profile === 'leather') {
      this.environmentIntensity = 0.88;
    } else if (profile === 'wainscot') {
      this.environmentIntensity = 0.82;
    } else if (profile === 'curtain' || profile === 'velvet_seat' || profile === 'carpet') {
      this.environmentIntensity = 0.76;
      this.sheen.isEnabled = true;
      this.sheen.intensity = profile === 'carpet' ? 0.34 : 0.72;
      this.sheen.roughness = 0.44;
      this.sheen.color = new Color3(0.95, 0.42, 0.38);
    } else if (profile === 'plaster') {
      this.environmentIntensity = 0.56;
    }
  }

  get useAlphaFromDiffuseTexture() {
    return this.useAlphaFromAlbedoTexture;
  }
  set useAlphaFromDiffuseTexture(val) {
    this.useAlphaFromAlbedoTexture = Boolean(val);
    if (val && (this.transparencyMode === null || this.transparencyMode === PBRMaterial.PBRMATERIAL_OPAQUE)) {
      this.transparencyMode = PBRMaterial.PBRMATERIAL_ALPHABLEND;
    }
  }

  get opacityTexture() {
    return super.opacityTexture;
  }
  set opacityTexture(tex) {
    super.opacityTexture = tex;
    if (tex && (this.transparencyMode === null || this.transparencyMode === PBRMaterial.PBRMATERIAL_OPAQUE)) {
      this.transparencyMode = PBRMaterial.PBRMATERIAL_ALPHABLEND;
    }
  }

  get specularColor() {
    return this._compatSpec || new Color3(0.04, 0.04, 0.04);
  }
  set specularColor(val) {
    this._compatSpec = val;
  }

  // Override bumpTexture setter to enforce Prompt 2 (normal maps are LINEAR, gammaSpace = false)
  get bumpTexture() {
    return super.bumpTexture;
  }
  set bumpTexture(tex) {
    if (tex) tex.gammaSpace = false;
    super.bumpTexture = tex;
  }

  // Override emissiveTexture setter so Room 13 unlit mirror/seam layers (which pass emissiveColor=#000000)
  // match StandardMaterial additive semantics cleanly instead of multiplying by black!
  get emissiveTexture() {
    return super.emissiveTexture;
  }
  set emissiveTexture(tex) {
    super.emissiveTexture = tex;
    if (tex) {
      tex.gammaSpace = true;
      const ec = this.emissiveColor;
      if (ec && ec.r + ec.g + ec.b < 0.01) {
        this.emissiveColor = new Color3(1, 1, 1);
      }
    }
  }

  get disableLighting() {
    return super.disableLighting;
  }
  set disableLighting(val) {
    const flag = Boolean(val);
    super.disableLighting = flag;
    this.unlit = flag;
    if (flag) {
      this.environmentIntensity = 0;
      if (this.clearCoat) this.clearCoat.isEnabled = false;
      if (this.sheen) this.sheen.isEnabled = false;
      if (this.emissiveTexture && this.emissiveColor && this.emissiveColor.r + this.emissiveColor.g + this.emissiveColor.b < 0.01) {
        this.emissiveColor = new Color3(1, 1, 1);
      }
    }
  }

  // Call once after room construction finishes to give untextured wood boxes real procedural wood grain + normal!
  finalizeUntexturedWood() {
    if (!this._needsFallbackWood || this._userHasAlbedoTex || this.albedoTexture || this.disableLighting) return;
    const scene = this.getScene();
    const woodAlbedo = getSharedWoodAlbedoTexture(scene, this._woodTone);
    this.albedoTexture = woodAlbedo;
    if (!this.bumpTexture) {
      const wn = getSharedNormalTexture(scene, 'wood');
      this.bumpTexture = wn;
      this.bumpTexture.level = 0.45;
    }
    // Lift dark flat wood tint gently so procedural wood grain reads clearly in shadow without chalkiness
    const c = this.albedoColor;
    if (c) {
      const isLedge = String(this.name || '').toLowerCase().includes('ledge');
      if (isLedge) {
        this.albedoColor = new Color3(
          clamp(c.r * 1.45 + 0.08, 0.22, 0.68),
          clamp(c.g * 1.35 + 0.05, 0.16, 0.50),
          clamp(c.b * 1.25 + 0.03, 0.12, 0.36)
        );
      } else {
        this.albedoColor = new Color3(
          clamp(c.r * 1.95 + 0.12, 0.24, 0.88),
          clamp(c.g * 1.85 + 0.09, 0.18, 0.72),
          clamp(c.b * 1.75 + 0.06, 0.14, 0.56)
        );
      }
    }
  }

  clone(name) {
    // Preserve shared procedural DynamicTexture references instead of letting Babylon super.clone() copy/corrupt them!
    const srcAlbedo = this.albedoTexture;
    const srcBump = this.bumpTexture;
    const srcMetallic = this.metallicTexture;
    const srcEmissive = this.emissiveTexture;
    const srcOpacity = this.opacityTexture;
    const cloned = super.clone(name, false);
    Object.setPrototypeOf(cloned, RoomPBRMaterial.prototype);
    if (srcAlbedo) cloned.albedoTexture = srcAlbedo;
    if (srcBump) cloned.bumpTexture = srcBump;
    if (srcMetallic) cloned.metallicTexture = srcMetallic;
    if (srcEmissive) cloned.emissiveTexture = srcEmissive;
    if (srcOpacity) cloned.opacityTexture = srcOpacity;
    cloned._needsFallbackWood = this._needsFallbackWood;
    cloned._woodTone = this._woodTone;
    cloned._userHasAlbedoTex = this._userHasAlbedoTex;
    return cloned;
  }
}

// --- 5. Character GLB PBR Enhancer (Prompt 32 & 58: Skin, Glossy Eyes, Hair, Fabric Weave, Real Shadows) ---

export function enhanceCharacterGlbMaterials(scene, materials, { maxLights = 4, alphaMaskMaterials = null, alphaCutOff = 0.35 } = {}) {
  const fabricOrm = getSharedOrmTexture(scene, 'velvet');
  const fabricNorm = getSharedNormalTexture(scene, 'velvet');
  const leatherOrm = getSharedOrmTexture(scene, 'leather');

  for (const mat of materials) {
    if (!mat || !('metallic' in mat || mat.getClassName?.().includes('PBR'))) continue;
    const lower = String(mat.name || '').toLowerCase();

    mat.maxSimultaneousLights = maxLights;
    mat.disableLighting = false;
    mat.usePhysicalLightFalloff = true;
    mat.useRadianceOcclusion = false;
    mat.useHorizonOcclusion = false;
    mat.environmentIntensity = 0.36;
    mat.directIntensity = 0.84;
    mat.specularIntensity = 0.65;
    // Clear any old flat self-emissive cutout hack!
    if (mat.emissiveTexture && mat.emissiveTexture === mat.albedoTexture) {
      mat.emissiveTexture = null;
    }
    if (mat.emissiveColor) mat.emissiveColor.set(0, 0, 0);

    if (lower.includes('eye') && !lower.includes('eyebrow') && !lower.includes('eyelash')) {
      // Prompt 58: Eyes have dedicated glossy layer catching main light glint
      mat.metallic = 0.0;
      mat.roughness = 0.12;
      mat.clearCoat.isEnabled = true;
      mat.clearCoat.intensity = 0.85;
      mat.clearCoat.roughness = 0.06;
      mat.environmentIntensity = 0.95;
    } else if (lower.includes('skin') || lower.includes('face') || lower.includes('head') || lower.includes('hand') || lower.includes('body')) {
      // Prompt 58: Natural matte-satin skin (prevents waxy shine under tungsten key or flashlight)
      mat.metallic = 0.0;
      mat.roughness = 0.66;
      mat.sheen.isEnabled = false;
      mat.environmentIntensity = 0.30;
      mat.directIntensity = 0.76;
      mat.specularIntensity = 0.28;
    } else if (lower.includes('hair') || lower.includes('eyebrow') || lower.includes('lash')) {
      // Prompt 59: Soft controlled hair catch keeping rich dark strands & preventing white hair clipping
      mat.metallic = 0.0;
      mat.roughness = 0.58;
      mat.sheen.isEnabled = true;
      mat.sheen.intensity = 0.06;
      mat.sheen.roughness = 0.52;
      mat.sheen.color = new Color3(0.24, 0.22, 0.20);
      mat.environmentIntensity = 0.30;
      mat.directIntensity = 0.74;
    } else if (lower.includes('shoe') || lower.includes('boot') || lower.includes('belt') || lower.includes('leather')) {
      mat.metallic = 0.0;
      mat.roughness = 0.38;
      mat.clearCoat.isEnabled = true;
      mat.clearCoat.intensity = 0.28;
      mat.clearCoat.roughness = 0.28;
      if (!mat.metallicTexture) attachOrmMap(mat, leatherOrm, { aoStrength: 0.55, roughness: 1.0, metallic: 0.0 });
    } else {
      // Clothing / Jacket / Shirt / Trousers / Ao dai: tactile fabric weave + clear shoulder/torso rim separation vs dark wainscot
      mat.metallic = 0.0;
      mat.roughness = 0.84;
      mat.environmentIntensity = 0.46;
      mat.sheen.isEnabled = true;
      mat.sheen.intensity = 0.26;
      mat.sheen.roughness = 0.56;
      mat.sheen.color = new Color3(0.46, 0.42, 0.36);
      if (!mat.bumpTexture) {
        mat.bumpTexture = fabricNorm;
        mat.bumpTexture.level = 0.32;
      }
      if (!mat.metallicTexture) {
        attachOrmMap(mat, fabricOrm, { aoStrength: 0.48, roughness: 1.0, metallic: 0.0 });
      }
    }

    if (Array.isArray(alphaMaskMaterials) && alphaMaskMaterials.length > 0) {
      const matched = alphaMaskMaterials.some((pat) =>
        pat instanceof RegExp ? pat.test(mat.name) : lower.includes(String(pat).toLowerCase())
      );
      if (matched) {
        mat.transparencyMode = PBRMaterial.PBRMATERIAL_ALPHATEST;
        mat.alphaCutOff = alphaCutOff;
        mat.needDepthPrePass = false;
      }
    }
  }
}
