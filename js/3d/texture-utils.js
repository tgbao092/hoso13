// Shared WebP/Canvas texture helpers for 3D rooms (reuses public/3d/ assets, 0 new images).
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Vector4 } from '@babylonjs/core/Maths/math.vector';

// Scene-scoped URL/variant cache keeps one InternalTexture alive per URL until scene disposal.
const sceneTextureCaches = new WeakMap();

function getSceneTextureCache(scene) {
  if (!scene || typeof scene !== 'object') return null;
  let cache = sceneTextureCaches.get(scene);
  if (cache) return cache;
  cache = { pinnedInternals: new Map(), variants: new Map() };
  sceneTextureCaches.set(scene, cache);
  scene.onDisposeObservable?.addOnce(() => {
    sceneTextureCaches.delete(scene);
    const variants = [...cache.variants.values()];
    const internals = [...cache.pinnedInternals.values()];
    cache.variants.clear();
    cache.pinnedInternals.clear();
    for (const entry of variants) entry.tex?.dispose?.();
    for (const internalTex of internals) internalTex?.dispose?.();
  });
  return cache;
}

export function loadTex(
  scene,
  url,
  {
    wrapU = Texture.WRAP_ADDRESSMODE,
    wrapV = Texture.WRAP_ADDRESSMODE,
    uScale = 1,
    vScale = 1,
    uOffset = 0,
    vOffset = 0,
  } = {},
  trackList = null
) {
  const cache = getSceneTextureCache(scene);
  if (!cache) {
    const tex = new Texture(url, scene);
    tex.wrapU = wrapU;
    tex.wrapV = wrapV;
    tex.uScale = uScale;
    tex.vScale = vScale;
    tex.uOffset = uOffset;
    tex.vOffset = vOffset;
    if (Array.isArray(trackList)) trackList.push(tex);
    return tex;
  }

  const key = `${url}|${wrapU}|${wrapV}|${uScale}|${vScale}|${uOffset}|${vOffset}`;
  let entry = cache.variants.get(key);
  if (entry && (!entry.tex || !entry.tex.getInternalTexture?.())) {
    cache.variants.delete(key);
    entry = null;
  }
  if (!entry) {
    const tex = new Texture(url, scene);
    tex.wrapU = wrapU;
    tex.wrapV = wrapV;
    tex.uScale = uScale;
    tex.vScale = vScale;
    tex.uOffset = uOffset;
    tex.vOffset = vOffset;

    const internalTex = tex.getInternalTexture?.();
    if (internalTex && !cache.pinnedInternals.has(url)) {
      internalTex.incrementReferences();
      cache.pinnedInternals.set(url, internalTex);
      internalTex.onErrorObservable?.addOnce(() => {
        if (cache.pinnedInternals.get(url) === internalTex) {
          cache.pinnedInternals.delete(url);
          internalTex.dispose();
        }
      });
    }

    entry = { tex, refCount: 0, pinned: false };
    cache.variants.set(key, entry);
    tex.onDisposeObservable?.addOnce(() => {
      if (cache.variants.get(key) === entry) cache.variants.delete(key);
    });
  }

  if (Array.isArray(trackList)) {
    entry.refCount += 1;
    let released = false;
    trackList.push({
      dispose() {
        if (released) return;
        released = true;
        entry.refCount = Math.max(0, entry.refCount - 1);
        if (!entry.pinned && entry.refCount === 0) {
          if (cache.variants.get(key) === entry) cache.variants.delete(key);
          entry.tex.dispose();
        }
      },
    });
  } else {
    entry.pinned = true;
  }
  return entry.tex;
}

// World-space box UVs (in meters) for CreateBox(..., { wrap: true, faceUV }).
export function makeWorldBoxUVs(size, tileW, tileH, { vMin = 0, vMax = null, uOffset = 0 } = {}) {
  const v0 = vMin;
  const v1 = vMax !== null ? vMax : vMin + size.y / tileH;
  const fb = new Vector4(uOffset, v0, uOffset + size.x / tileW, v1);
  const lr = new Vector4(uOffset, v0, uOffset + size.z / tileW, v1);
  const tb = new Vector4(0, 0, size.x / tileW, size.z / tileW);
  return [fb, fb, lr, lr, tb, tb];
}

function drawDefaultPaperFallback(ctx, w, h) {
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.68);
  grad.addColorStop(0, '#ebe0c0');
  grad.addColorStop(0.75, '#d5c294');
  grad.addColorStop(1, '#b09866');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

// Draws Canvas 2D content immediately on a fallback paper fill, then re-composites over baseUrl once loaded.
export function createPaperTexture(
  scene,
  name,
  {
    width,
    height,
    draw,
    drawFallback = null,
    isDisposed = null,
    baseUrl = './3d/auditorium/aud_program_paper.webp',
    tint = null,
  },
  trackList = null
) {
  const tex = new DynamicTexture(name, { width, height }, scene, true);
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  if (Array.isArray(trackList)) trackList.push(tex);

  const paintFallback = drawFallback || drawDefaultPaperFallback;
  const initCtx = tex.getContext();
  initCtx.clearRect(0, 0, width, height);
  paintFallback(initCtx, width, height);
  if (tint) {
    initCtx.fillStyle = tint;
    initCtx.fillRect(0, 0, width, height);
  }
  draw(initCtx, width, height);
  tex.update(true);

  if (typeof Image !== 'undefined' && baseUrl) {
    const img = new Image();
    const cleanup = () => {
      img.onload = null;
      img.onerror = null;
    };
    img.onload = () => {
      cleanup();
      if (isDisposed?.()) return;
      const ctx = tex.getContext();
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      if (tint) {
        ctx.fillStyle = tint;
        ctx.fillRect(0, 0, width, height);
      }
      draw(ctx, width, height);
      tex.update(true);
    };
    img.onerror = cleanup;
    img.src = baseUrl;
  }

  return tex;
}

function makeSeededRand(seed) {
  let s = (Number(seed) || 1) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic Canvas 2D noise texture for damp plaster, metal grain, or powdery decals.
export function createNoiseSurfaceTexture(
  scene,
  name,
  {
    width = 256,
    height = 256,
    baseHex = null,
    alpha = false,
    stainColors = [],
    speckCount = 220,
    streakCount = 12,
    seed = 13,
    wrapU = Texture.MIRROR_ADDRESSMODE,
    wrapV = Texture.MIRROR_ADDRESSMODE,
    customDraw = null,
  } = {},
  trackList = null
) {
  const tex = new DynamicTexture(name, { width, height }, scene, true);
  tex.hasAlpha = Boolean(alpha);
  tex.wrapU = wrapU;
  tex.wrapV = wrapV;
  if (Array.isArray(trackList)) trackList.push(tex);

  const ctx = tex.getContext();
  if (baseHex) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, width, height);
  } else {
    ctx.clearRect(0, 0, width, height);
  }

  const rand = makeSeededRand(seed);

  if (stainColors.length > 0) {
    const blotchCount = Math.max(6, Math.round((width + height) / 42));
    for (let i = 0; i < blotchCount; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = (0.14 + rand() * 0.28) * Math.min(width, height);
      const color = stainColors[i % stainColors.length];
      const grad = ctx.createRadialGradient(x, y, r * 0.08, x, y, r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  for (let i = 0; i < streakCount; i++) {
    const cx = rand() * width;
    const y0 = rand() * height * 0.4;
    const h = (0.28 + rand() * 0.5) * height;
    const rx = 6 + rand() * 18;
    const color = stainColors.length > 0 ? stainColors[i % stainColors.length] : 'rgba(20, 28, 34, 0.14)';
    ctx.save();
    ctx.translate(cx, y0 + h * 0.5);
    ctx.scale(rx, h * 0.5);
    const sg = ctx.createRadialGradient(0, -0.15, 0.05, 0, 0, 1);
    sg.addColorStop(0, color);
    sg.addColorStop(0.55, color);
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (let i = 0; i < speckCount; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 0.8 + rand() * 2.1;
    const dark = rand() > 0.35;
    ctx.fillStyle = dark
      ? `rgba(12, 16, 20, ${(0.08 + rand() * 0.14).toFixed(3)})`
      : `rgba(210, 224, 232, ${(0.05 + rand() * 0.1).toFixed(3)})`;
    ctx.fillRect(x, y, r, r);
  }

  if (customDraw) customDraw(ctx, width, height, rand);
  tex.update(true);
  return tex;
}

// Maps one or more CreateBox(..., { wrap: true, faceUV }) faces to [0,0,1,1] and others to sideRect.
// Face indices: 0=+Z, 1=-Z, 2=+X, 3=-X, 4=+Y (top), 5=-Y (bottom).
export function boxFaceUV(activeFaces, sideRect = [0.03, 0.03, 0.12, 0.12]) {
  const active = Array.isArray(activeFaces) ? activeFaces : [activeFaces];
  const side = new Vector4(...sideRect);
  const full = new Vector4(0, 0, 1, 1);
  return [0, 1, 2, 3, 4, 5].map((i) => (active.includes(i) ? full : side));
}
