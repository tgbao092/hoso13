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

// --- Room 13 cracked mirror & Phuc Beat-2 shadow textures (pure Canvas 2D, no ctx.filter) ---

// Opaque tarnished silver-teal mirror backing (sits deepest inside the recessed frame cavity).
export function createRoom13MirrorBackingTexture(scene, name, trackList = null) {
  const w = 512;
  const h = 440;
  const tex = new DynamicTexture(name, { width: w, height: h }, scene, true);
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  if (Array.isArray(trackList)) trackList.push(tex);
  const ctx = tex.getContext();
  const rand = makeSeededRand(1301);

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.36, 20, w * 0.5, h * 0.5, w * 0.72);
  bg.addColorStop(0, '#3a596a');
  bg.addColorStop(0.42, '#243c4c');
  bg.addColorStop(0.76, '#142431');
  bg.addColorStop(1, '#09121a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Overhead cold ceiling shaft wash entering top-center of mirror reflection
  const shaft = ctx.createRadialGradient(w * 0.5, h * 0.04, 14, w * 0.5, h * 0.24, w * 0.52);
  shaft.addColorStop(0, 'rgba(176, 222, 240, 0.28)');
  shaft.addColorStop(0.45, 'rgba(116, 168, 192, 0.12)');
  shaft.addColorStop(1, 'rgba(116, 168, 192, 0)');
  ctx.fillStyle = shaft;
  ctx.fillRect(0, 0, w, h);

  // Dim recessed room/doorframe silhouette in the mirror reflection
  ctx.save();
  for (let pass = 0; pass < 3; pass++) {
    const pad = pass * 6;
    ctx.strokeStyle = `rgba(14, 24, 32, ${(0.22 - pass * 0.05).toFixed(3)})`;
    ctx.lineWidth = 10 + pass * 8;
    ctx.strokeRect(w * 0.23 - pad, h * 0.14 - pad * 0.5, w * 0.54 + pad * 2, h * 0.86);
  }
  const innerWall = ctx.createLinearGradient(0, h * 0.14, 0, h);
  innerWall.addColorStop(0, 'rgba(96, 136, 156, 0.14)');
  innerWall.addColorStop(0.55, 'rgba(54, 84, 102, 0.08)');
  innerWall.addColorStop(1, 'rgba(14, 24, 32, 0.18)');
  ctx.fillStyle = innerWall;
  ctx.fillRect(w * 0.25, h * 0.16, w * 0.5, h * 0.82);

  // Subtle reflected wainscot horizon line
  const wsGrad = ctx.createLinearGradient(0, h * 0.62, 0, h * 0.72);
  wsGrad.addColorStop(0, 'rgba(12, 20, 28, 0)');
  wsGrad.addColorStop(0.45, 'rgba(12, 20, 28, 0.28)');
  wsGrad.addColorStop(1, 'rgba(10, 16, 22, 0.42)');
  ctx.fillStyle = wsGrad;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);
  ctx.restore();

  // Tarnished dark silver-backing blotches around perimeter
  for (let i = 0; i < 36; i++) {
    const edge = i % 4;
    const bx = edge === 0 ? rand() * 72 : edge === 1 ? w - rand() * 72 : rand() * w;
    const by = edge === 2 ? rand() * 68 : edge === 3 ? h - rand() * 76 : rand() * h;
    const r = 18 + rand() * 44;
    const g = ctx.createRadialGradient(bx, by, 2, bx, by, r);
    g.addColorStop(0, 'rgba(7, 13, 19, 0.46)');
    g.addColorStop(1, 'rgba(7, 13, 19, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(bx - r, by - r, r * 2, r * 2);
  }

  // Fine aged silver-glass grain
  for (let i = 0; i < 320; i++) {
    const gx = rand() * w;
    const gy = rand() * h;
    const bright = rand() > 0.55;
    ctx.fillStyle = bright
      ? `rgba(182, 214, 228, ${(0.03 + rand() * 0.05).toFixed(3)})`
      : `rgba(8, 14, 20, ${(0.05 + rand() * 0.08).toFixed(3)})`;
    ctx.fillRect(gx, gy, 1.5, 1.5);
  }

  ctx.strokeStyle = 'rgba(6, 12, 18, 0.72)';
  ctx.lineWidth = 28;
  ctx.strokeRect(0, 0, w, h);

  tex.update(true);
  return tex;
}

// Transparent front glass layer: frosted tarnished border + sheen + razor-fine shattered glass cracks IN FRONT of Phuc.
export function createRoom13MirrorCrackGlassTexture(scene, name, trackList = null) {
  const w = 1024;
  const h = 880;
  const tex = new DynamicTexture(name, { width: w, height: h }, scene, true);
  tex.hasAlpha = true;
  tex.getAlphaFromRGB = false;
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  if (Array.isArray(trackList)) trackList.push(tex);
  const ctx = tex.getContext();
  const rand = makeSeededRand(1302);
  ctx.clearRect(0, 0, w, h);

  // Subtle diagonal glass specular sheen
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(-0.42);
  const sheen = ctx.createLinearGradient(-w, 0, w, 0);
  sheen.addColorStop(0, 'rgba(188, 228, 246, 0)');
  sheen.addColorStop(0.41, 'rgba(188, 228, 246, 0.015)');
  sheen.addColorStop(0.5, 'rgba(210, 240, 252, 0.085)');
  sheen.addColorStop(0.59, 'rgba(176, 218, 238, 0.015)');
  sheen.addColorStop(1, 'rgba(188, 228, 246, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-w, -h, w * 2, h * 2);
  ctx.restore();

  // Frosted milky condensation / tarnish along frame rim & lower edge
  const frostTop = ctx.createLinearGradient(0, 0, 0, h * 0.22);
  frostTop.addColorStop(0, 'rgba(136, 174, 194, 0.24)');
  frostTop.addColorStop(0.55, 'rgba(110, 148, 168, 0.06)');
  frostTop.addColorStop(1, 'rgba(110, 148, 168, 0)');
  ctx.fillStyle = frostTop;
  ctx.fillRect(0, 0, w, h * 0.24);

  const frostBot = ctx.createLinearGradient(0, h, 0, h * 0.68);
  frostBot.addColorStop(0, 'rgba(134, 172, 192, 0.32)');
  frostBot.addColorStop(0.42, 'rgba(116, 156, 178, 0.14)');
  frostBot.addColorStop(1, 'rgba(116, 156, 178, 0)');
  ctx.fillStyle = frostBot;
  ctx.fillRect(0, h * 0.66, w, h * 0.34);

  const frostLeft = ctx.createLinearGradient(0, 0, w * 0.14, 0);
  frostLeft.addColorStop(0, 'rgba(118, 156, 176, 0.22)');
  frostLeft.addColorStop(1, 'rgba(118, 156, 176, 0)');
  ctx.fillStyle = frostLeft;
  ctx.fillRect(0, 0, w * 0.16, h);

  const frostRight = ctx.createLinearGradient(w, 0, w * 0.86, 0);
  frostRight.addColorStop(0, 'rgba(118, 156, 176, 0.22)');
  frostRight.addColorStop(1, 'rgba(118, 156, 176, 0)');
  ctx.fillStyle = frostRight;
  ctx.fillRect(w * 0.84, 0, w * 0.16, h);

  // Subtle dusty glass specks across perimeter and lower mist
  for (let i = 0; i < 260; i++) {
    const gx = rand() * w;
    const gy = rand() * h;
    const edgeWeight = Math.max(
      Math.abs(gx / w - 0.5) * 2,
      Math.max(0, (gy / h - 0.55) / 0.45)
    );
    const a = (0.02 + rand() * 0.08) * (0.28 + edgeWeight * 0.85);
    ctx.fillStyle = `rgba(196, 226, 240, ${a.toFixed(3)})`;
    ctx.fillRect(gx, gy, 1.2 + rand() * 1.4, 1.2 + rand() * 1.4);
  }

  // Dark inner glass vignette right against wood frame
  ctx.strokeStyle = 'rgba(7, 14, 20, 0.52)';
  ctx.lineWidth = 22;
  ctx.strokeRect(0, 0, w, h);

  // Organic jagged diagonal crack network slicing cleanly across Phuc's left shoulder & mid-back
  const pt = (u, v) => [u * w, v * h];
  const cracks = [
    // Primary diagonal fracture: upper-left -> left shoulder -> mid-back -> right flank -> lower-right
    {
      main: true,
      pts: [
        pt(0.03, 0.20),
        pt(0.11, 0.255),
        pt(0.19, 0.30),
        pt(0.27, 0.355),
        pt(0.34, 0.392),
        pt(0.395, 0.435),
        pt(0.445, 0.482),
        pt(0.505, 0.532),
        pt(0.565, 0.592),
        pt(0.625, 0.648),
        pt(0.71, 0.708),
        pt(0.82, 0.782),
        pt(0.955, 0.855),
      ],
    },
    // Upper-left fork dropping down to join right at Phuc's left shoulder
    {
      main: false,
      pts: [
        pt(0.24, 0.025),
        pt(0.285, 0.115),
        pt(0.315, 0.215),
        pt(0.36, 0.325),
        pt(0.395, 0.435),
      ],
    },
    // Lower-right steep branch splitting below right flank
    {
      main: false,
      pts: [
        pt(0.625, 0.648),
        pt(0.665, 0.735),
        pt(0.715, 0.822),
        pt(0.75, 0.905),
        pt(0.785, 0.975),
      ],
    },
    // Secondary right-edge split from mid-right fracture
    {
      main: false,
      pts: [pt(0.625, 0.648), pt(0.735, 0.676), pt(0.84, 0.695), pt(0.945, 0.725)],
    },
    // Fine left-side splinter
    {
      main: false,
      pts: [pt(0.27, 0.355), pt(0.215, 0.422), pt(0.15, 0.468), pt(0.105, 0.515)],
    },
    // Short hairline near shoulder junction
    {
      main: false,
      pts: [pt(0.395, 0.435), pt(0.435, 0.39), pt(0.475, 0.352)],
    },
  ];

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Fine fractured mirror hairlines (1024px anti-aliased — realistic glass refraction, never thick black wires!)
  const extraHairlines = [
    { main: false, pts: [pt(0.395, 0.435), pt(0.35, 0.47), pt(0.29, 0.505)] },
    { main: false, pts: [pt(0.395, 0.435), pt(0.45, 0.455), pt(0.51, 0.44)] },
    { main: false, pts: [pt(0.625, 0.648), pt(0.585, 0.71), pt(0.555, 0.775)] },
  ];
  const allCracks = [...cracks, ...extraHairlines];

  const strokeTaperedPoly = (pts, baseWidth, color, ox = 0, oy = 0) => {
    ctx.strokeStyle = color;
    for (let i = 0; i < pts.length - 1; i++) {
      const t = (i + 0.5) / (pts.length - 1);
      const midWeight = 0.55 + 0.55 * Math.sin(t * Math.PI);
      ctx.lineWidth = Math.max(0.6, baseWidth * midWeight);
      ctx.beginPath();
      ctx.moveTo(pts[i][0] + ox, pts[i][1] + oy);
      ctx.lineTo(pts[i + 1][0] + ox, pts[i + 1][1] + oy);
      ctx.stroke();
    }
  };

  for (const crack of allCracks) {
    // Subtle translucent glass-depth refraction shadow
    strokeTaperedPoly(
      crack.pts,
      crack.main ? 2.8 : 1.7,
      crack.main ? 'rgba(6, 15, 22, 0.28)' : 'rgba(6, 15, 22, 0.18)',
      0.8,
      0.9
    );
    // Razor-fine dark silvered-glass fracture line
    strokeTaperedPoly(
      crack.pts,
      crack.main ? 1.55 : 0.95,
      crack.main ? 'rgba(8, 18, 26, 0.62)' : 'rgba(10, 22, 32, 0.46)',
      0,
      0
    );
    // Delicate silver-ice specular glint along upper bevel of fractured glass
    strokeTaperedPoly(
      crack.pts,
      crack.main ? 1.1 : 0.75,
      crack.main ? 'rgba(218, 242, 255, 0.58)' : 'rgba(198, 228, 244, 0.36)',
      -1.1,
      -0.9
    );
  }

  // Subtle crystalline glint right at the main shoulder-junction fracture node
  const jx = 0.395 * w;
  const jy = 0.435 * h;
  const glint = ctx.createRadialGradient(jx, jy, 1, jx, jy, 15);
  glint.addColorStop(0, 'rgba(228, 246, 255, 0.42)');
  glint.addColorStop(0.4, 'rgba(154, 206, 230, 0.12)');
  glint.addColorStop(1, 'rgba(154, 206, 230, 0)');
  ctx.fillStyle = glint;
  ctx.beginPath();
  ctx.arc(jx, jy, 15, 0, Math.PI * 2);
  ctx.fill();

  tex.update(true);
  return tex;
}

// Cold misty halo & ghostly recessed doorway aura placed ~0.026 m deeper behind phuc_mirror_core.
export function createPhucMirrorHaloTexture(scene, name, trackList = null) {
  const w = 512;
  const h = 512;
  const tex = new DynamicTexture(name, { width: w, height: h }, scene, true);
  tex.hasAlpha = true;
  tex.getAlphaFromRGB = false;
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  if (Array.isArray(trackList)) trackList.push(tex);
  const ctx = tex.getContext();
  const rand = makeSeededRand(1303);
  ctx.clearRect(0, 0, w, h);

  // Soft ghostly recessed doorway/corridor frame behind Phuc for figure-ground separation
  ctx.save();
  const doorW = w * 0.48;
  const doorX = (w - doorW) * 0.5;
  const doorGrad = ctx.createLinearGradient(0, h * 0.08, 0, h * 0.94);
  doorGrad.addColorStop(0, 'rgba(142, 192, 214, 0.24)');
  doorGrad.addColorStop(0.32, 'rgba(116, 166, 188, 0.30)');
  doorGrad.addColorStop(0.68, 'rgba(92, 138, 160, 0.22)');
  doorGrad.addColorStop(1, 'rgba(84, 126, 148, 0.08)');
  for (let i = 0; i < 3; i++) {
    const exp = i * 16;
    ctx.globalAlpha = 0.52 - i * 0.14;
    ctx.fillStyle = doorGrad;
    ctx.fillRect(doorX - exp, h * 0.08 - exp * 0.2, doorW + exp * 2, h * 0.84);
  }
  ctx.restore();

  // Overhead cool light halo behind Phuc's head and upper shoulders
  const upperHalo = ctx.createRadialGradient(w * 0.5, h * 0.34, 18, w * 0.5, h * 0.42, w * 0.44);
  upperHalo.addColorStop(0, 'rgba(176, 222, 240, 0.46)');
  upperHalo.addColorStop(0.38, 'rgba(128, 178, 200, 0.26)');
  upperHalo.addColorStop(0.72, 'rgba(86, 132, 156, 0.10)');
  upperHalo.addColorStop(1, 'rgba(86, 132, 156, 0)');
  ctx.fillStyle = upperHalo;
  ctx.fillRect(0, 0, w, h);

  // Ghostly doorway vertical jamb shadows inside the halo (echoes room13_beat2.png)
  for (const side of [-1, 1]) {
    const jx = w * 0.5 + side * w * 0.21;
    const jGrad = ctx.createLinearGradient(jx - 18, 0, jx + 18, 0);
    jGrad.addColorStop(0, 'rgba(20, 34, 44, 0)');
    jGrad.addColorStop(0.5, 'rgba(20, 34, 44, 0.26)');
    jGrad.addColorStop(1, 'rgba(20, 34, 44, 0)');
    ctx.fillStyle = jGrad;
    ctx.fillRect(jx - 18, h * 0.10, 36, h * 0.78);
  }

  // Dense lower icy mist cloud so Phuc's legs visibly dissolve into mist
  const mistPuffs = [
    [0.5, 0.82, 0.42, 0.18, 0.32],
    [0.32, 0.86, 0.28, 0.15, 0.22],
    [0.68, 0.86, 0.28, 0.15, 0.22],
    [0.5, 0.72, 0.34, 0.14, 0.14],
  ];
  for (const [ux, uy, rx, ry, alpha] of mistPuffs) {
    ctx.save();
    ctx.translate(ux * w, uy * h);
    ctx.scale(rx * w, ry * h);
    const mg = ctx.createRadialGradient(0, 0, 0.08, 0, 0, 1);
    mg.addColorStop(0, `rgba(156, 198, 216, ${alpha})`);
    mg.addColorStop(0.55, `rgba(126, 168, 188, ${(alpha * 0.45).toFixed(3)})`);
    mg.addColorStop(1, 'rgba(126, 168, 188, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Subtle floating dust motes in the cold light
  for (let i = 0; i < 140; i++) {
    const dx = w * (0.14 + rand() * 0.72);
    const dy = h * (0.10 + rand() * 0.78);
    const r = 0.7 + rand() * 1.6;
    ctx.fillStyle = `rgba(202, 234, 248, ${(0.04 + rand() * 0.11).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft perimeter alpha mask so halo edges never show a hard box at oblique angles
  ctx.globalCompositeOperation = 'destination-in';
  const hMask = ctx.createLinearGradient(0, 0, w, 0);
  hMask.addColorStop(0, 'rgba(255,255,255,0)');
  hMask.addColorStop(0.14, 'rgba(255,255,255,0.82)');
  hMask.addColorStop(0.26, 'rgba(255,255,255,1)');
  hMask.addColorStop(0.74, 'rgba(255,255,255,1)');
  hMask.addColorStop(0.86, 'rgba(255,255,255,0.82)');
  hMask.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hMask;
  ctx.fillRect(0, 0, w, h);

  const vMask = ctx.createLinearGradient(0, 0, 0, h);
  vMask.addColorStop(0, 'rgba(255,255,255,0)');
  vMask.addColorStop(0.10, 'rgba(255,255,255,0.88)');
  vMask.addColorStop(0.22, 'rgba(255,255,255,1)');
  vMask.addColorStop(0.82, 'rgba(255,255,255,0.92)');
  vMask.addColorStop(0.94, 'rgba(255,255,255,0.28)');
  vMask.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = vMask;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';

  tex.update(true);
  return tex;
}

// 512x1024 back-turned silhouette of Phuc in a tailored blazer (mapped to 0.64m x 1.01m plane; no ctx.filter).
export function createPhucMirrorCoreTexture(scene, name, trackList = null, { planeW = 0.64, planeH = 1.01 } = {}) {
  const w = 512;
  const h = 1024;
  const tex = new DynamicTexture(name, { width: w, height: h }, scene, true);
  tex.hasAlpha = true;
  tex.getAlphaFromRGB = false;
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  if (Array.isArray(trackList)) trackList.push(tex);
  const ctx = tex.getContext();
  const rand = makeSeededRand(1304);
  ctx.clearRect(0, 0, w, h);

  const pxX = w / planeW;
  const pxY = h / planeH;
  const cx = w * 0.5;
  const X = (m) => cx + m * pxX;
  const Y = (m) => m * pxY;

  // --- Anatomical Bezier path builders (back-turned, upright, calm — matching room13_beat2.png) ---
  const traceHead = (c, expand = 0) => {
    const e = expand;
    c.beginPath();
    c.moveTo(X(0), Y(0.178 - e));
    c.bezierCurveTo(X(0.052 + e), Y(0.178 - e), X(0.068 + e), Y(0.214), X(0.065 + e), Y(0.258));
    c.bezierCurveTo(X(0.061 + e), Y(0.296), X(0.046 + e), Y(0.324 + e * 0.5), X(0.034 + e * 0.5), Y(0.336 + e * 0.5));
    c.lineTo(X(-0.034 - e * 0.5), Y(0.336 + e * 0.5));
    c.bezierCurveTo(X(-0.046 - e), Y(0.324 + e * 0.5), X(-0.061 - e), Y(0.296), X(-0.065 - e), Y(0.258));
    c.bezierCurveTo(X(-0.068 - e), Y(0.214), X(-0.052 - e), Y(0.178 - e), X(0), Y(0.178 - e));
    c.closePath();
  };

  const traceEars = (c, expand = 0) => {
    for (const s of [-1, 1]) {
      c.beginPath();
      c.ellipse(
        X(s * (0.065 + expand * 0.3)),
        Y(0.266),
        (0.011 + expand * 0.4) * pxX,
        (0.020 + expand * 0.4) * pxY,
        s * 0.16,
        0,
        Math.PI * 2
      );
      c.closePath();
    }
  };

  const traceNeck = (c, expand = 0) => {
    const e = expand;
    c.beginPath();
    c.moveTo(X(-0.038 - e), Y(0.320));
    c.lineTo(X(0.038 + e), Y(0.320));
    c.quadraticCurveTo(X(0.041 + e), Y(0.354), X(0.048 + e), Y(0.384));
    c.lineTo(X(-0.048 - e), Y(0.384));
    c.quadraticCurveTo(X(-0.041 - e), Y(0.354), X(-0.038 - e), Y(0.320));
    c.closePath();
  };

  // Tailored blazer torso (natural sloping shoulders -> tapered waist -> clean hip-level hem)
  const traceBlazerBody = (c, expand = 0) => {
    const e = expand;
    c.beginPath();
    c.moveTo(X(-0.050 - e * 0.3), Y(0.378 - e * 0.3));
    c.quadraticCurveTo(X(0), Y(0.370 - e * 0.4), X(0.050 + e * 0.3), Y(0.378 - e * 0.3));
    // Natural sloping trapezius & softly structured blazer shoulder
    c.bezierCurveTo(X(0.098 + e * 0.3), Y(0.392 - e * 0.3), X(0.156 + e * 0.5), Y(0.412 - e * 0.2), X(0.184 + e * 0.4), Y(0.440));
    c.bezierCurveTo(X(0.186 + e * 0.3), Y(0.472), X(0.158 + e * 0.25), Y(0.496), X(0.140 + e * 0.2), Y(0.520));
    // Tapered blazer back & hip flare (preserves slender natural gap beside inner sleeves)
    c.bezierCurveTo(X(0.132 + e * 0.15), Y(0.578), X(0.126 + e * 0.15), Y(0.634), X(0.131 + e * 0.15), Y(0.692));
    c.bezierCurveTo(X(0.136 + e * 0.15), Y(0.724), X(0.139 + e * 0.15), Y(0.742), X(0.134 + e * 0.15), Y(0.752 + e * 0.15));
    // Soft hip-length blazer hem
    c.quadraticCurveTo(X(0), Y(0.760 + e * 0.2), X(-0.134 - e * 0.15), Y(0.752 + e * 0.15));
    c.bezierCurveTo(X(-0.139 - e * 0.15), Y(0.742), X(-0.136 - e * 0.15), Y(0.724), X(-0.131 - e * 0.15), Y(0.692));
    c.bezierCurveTo(X(-0.126 - e * 0.15), Y(0.634), X(-0.132 - e * 0.15), Y(0.578), X(-0.140 - e * 0.2), Y(0.520));
    c.bezierCurveTo(X(-0.158 - e * 0.25), Y(0.496), X(-0.186 - e * 0.3), Y(0.472), X(-0.184 - e * 0.4), Y(0.440));
    c.bezierCurveTo(X(-0.156 - e * 0.5), Y(0.412 - e * 0.2), X(-0.098 - e * 0.3), Y(0.392 - e * 0.3), X(-0.050 - e * 0.3), Y(0.378 - e * 0.3));
    c.closePath();
  };

  // Sleeves hanging naturally down the sides with a slender, realistic vertical air slit beside waist/hips
  const traceSleeve = (c, side, expand = 0) => {
    const s = side;
    const e = expand;
    c.beginPath();
    c.moveTo(X(s * (0.140 - e * 0.15)), Y(0.416 - e * 0.2));
    c.bezierCurveTo(X(s * (0.178 + e * 0.4)), Y(0.418 - e * 0.2), X(s * (0.202 + e * 0.5)), Y(0.448), X(s * (0.209 + e * 0.5)), Y(0.498));
    // Natural fabric drape down upper arm & tapered forearm to blazer cuff
    c.bezierCurveTo(X(s * (0.214 + e * 0.5)), Y(0.568), X(s * (0.206 + e * 0.4)), Y(0.648), X(s * (0.198 + e * 0.35)), Y(0.718));
    c.lineTo(X(s * (0.193 + e * 0.35)), Y(0.758 + e * 0.15));
    c.quadraticCurveTo(X(s * 0.173), Y(0.764 + e * 0.15), X(s * (0.153 - e * 0.12)), Y(0.756 + e * 0.15));
    // Inner sleeve edge leaves a clean ~0.018–0.024 m gap from waist/hip (±0.126..0.136)
    c.bezierCurveTo(X(s * (0.155 - e * 0.12)), Y(0.690), X(s * (0.154 - e * 0.12)), Y(0.614), X(s * (0.148 - e * 0.12)), Y(0.534));
    c.quadraticCurveTo(X(s * (0.142 - e * 0.12)), Y(0.488), X(s * (0.140 - e * 0.15)), Y(0.416 - e * 0.2));
    c.closePath();
  };

  // Relaxed hands hanging slightly below blazer cuffs (visible beside upper thighs like room13_beat2.png)
  const traceHand = (c, side, expand = 0) => {
    const s = side;
    const e = expand;
    c.beginPath();
    c.moveTo(X(s * (0.158 - e * 0.15)), Y(0.754));
    c.lineTo(X(s * (0.189 + e * 0.25)), Y(0.756));
    c.bezierCurveTo(X(s * (0.192 + e * 0.3)), Y(0.788), X(s * (0.186 + e * 0.3)), Y(0.824 + e * 0.25), X(s * 0.171), Y(0.834 + e * 0.25));
    c.bezierCurveTo(X(s * (0.157 - e * 0.2)), Y(0.824 + e * 0.25), X(s * (0.154 - e * 0.15)), Y(0.788), X(s * (0.158 - e * 0.15)), Y(0.754));
    c.closePath();
  };

  // Straight-cut dark trousers below blazer hem with clear parting gap between legs
  const traceTrouserLeg = (c, side, expand = 0) => {
    const s = side;
    const e = expand;
    c.beginPath();
    c.moveTo(X(s * (0.122 + e * 0.25)), Y(0.742));
    c.lineTo(X(s * (0.008 - e * 0.08)), Y(0.742));
    c.bezierCurveTo(X(s * (0.011 - e * 0.08)), Y(0.806), X(s * (0.015 - e * 0.08)), Y(0.878), X(s * (0.019 - e * 0.08)), Y(0.962));
    c.lineTo(X(s * (0.112 + e * 0.25)), Y(0.962));
    c.bezierCurveTo(X(s * (0.116 + e * 0.25)), Y(0.880), X(s * (0.119 + e * 0.25)), Y(0.810), X(s * (0.122 + e * 0.25)), Y(0.742));
    c.closePath();
  };

  const fillFullSilhouette = (c, style, expand = 0) => {
    c.fillStyle = style;
    for (const s of [-1, 1]) {
      traceTrouserLeg(c, s, expand);
      c.fill();
      traceHand(c, s, expand);
      c.fill();
    }
    traceBlazerBody(c, expand);
    c.fill();
    for (const s of [-1, 1]) {
      traceSleeve(c, s, expand);
      c.fill();
    }
    traceNeck(c, expand);
    c.fill();
    traceEars(c, expand);
    c.fill();
    traceHead(c, expand);
    c.fill();
  };

  // Pass 1: Soft multi-layered translucent shadow feathering (no ctx.filter; keeps arm-waist gap crisp)
  ctx.save();
  ctx.shadowColor = 'rgba(12, 18, 24, 0.40)';
  ctx.shadowBlur = 9;
  fillFullSilhouette(ctx, 'rgba(18, 25, 31, 0.24)', 0.003);
  ctx.shadowBlur = 4.5;
  fillFullSilhouette(ctx, 'rgba(20, 28, 35, 0.42)', 0.0012);
  ctx.restore();

  // Pass 2: Rich moody cool slate-charcoal body (#1b2329 - #28323a, grounded and never flat #000000)
  const bodyGrad = ctx.createLinearGradient(0, Y(0.17), 0, Y(0.96));
  bodyGrad.addColorStop(0.0, '#1d252c');
  bodyGrad.addColorStop(0.28, '#263038');
  bodyGrad.addColorStop(0.56, '#1f2830');
  bodyGrad.addColorStop(0.76, '#1b2329');
  bodyGrad.addColorStop(1.0, '#182026');
  ctx.save();
  ctx.shadowColor = 'rgba(14, 20, 26, 0.35)';
  ctx.shadowBlur = 2.5;
  fillFullSilhouette(ctx, bodyGrad, 0);
  ctx.restore();

  // Pass 3: Interior tailoring, hair taper, subtle shoulder-blade drapes & trouser separation (clipped inside silhouette)
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  // Subtle cool overhead diffuse shading on upper back / shoulder blades (kept dark & moody)
  const backSheen = ctx.createRadialGradient(X(0), Y(0.44), 10, X(0), Y(0.50), 0.22 * pxX);
  backSheen.addColorStop(0, 'rgba(64, 86, 100, 0.16)');
  backSheen.addColorStop(0.55, 'rgba(42, 58, 70, 0.08)');
  backSheen.addColorStop(1, 'rgba(22, 30, 38, 0)');
  ctx.fillStyle = backSheen;
  ctx.fillRect(0, Y(0.36), w, Y(0.42));

  // Neat short dark hair cap on back of head tapering cleanly at the nape
  const hairGrad = ctx.createLinearGradient(0, Y(0.175), 0, Y(0.322));
  hairGrad.addColorStop(0, '#1b242c');
  hairGrad.addColorStop(0.55, '#151d24');
  hairGrad.addColorStop(1, '#11181e');
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.moveTo(X(0), Y(0.175));
  ctx.bezierCurveTo(X(0.056), Y(0.176), X(0.068), Y(0.214), X(0.064), Y(0.258));
  ctx.bezierCurveTo(X(0.055), Y(0.288), X(0.042), Y(0.304), X(0.031), Y(0.314));
  ctx.quadraticCurveTo(X(0), Y(0.308), X(-0.031), Y(0.314));
  ctx.bezierCurveTo(X(-0.042), Y(0.304), X(-0.055), Y(0.288), X(-0.064), Y(0.258));
  ctx.bezierCurveTo(X(-0.068), Y(0.214), X(-0.056), Y(0.176), X(0), Y(0.175));
  ctx.closePath();
  ctx.fill();

  // Slightly cooler shadowed nape tone between hairline and collar
  const napeGrad = ctx.createLinearGradient(0, Y(0.308), 0, Y(0.378));
  napeGrad.addColorStop(0, 'rgba(16, 22, 28, 0.50)');
  napeGrad.addColorStop(0.55, 'rgba(54, 70, 82, 0.28)');
  napeGrad.addColorStop(1, 'rgba(18, 25, 32, 0.45)');
  ctx.fillStyle = napeGrad;
  ctx.fillRect(X(-0.048), Y(0.308), 0.096 * pxX, 0.072 * pxY);

  // Subtle blazer back tailoring: center-back spine seam + soft shoulder-blade drape & armhole creases
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(10, 15, 20, 0.44)';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(X(0), Y(0.392));
  ctx.lineTo(X(0), Y(0.746));
  ctx.stroke();

  for (const s of [-1, 1]) {
    ctx.strokeStyle = 'rgba(11, 17, 23, 0.34)';
    ctx.lineWidth = 8;
    ctx.shadowColor = 'rgba(9, 14, 20, 0.38)';
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.moveTo(X(s * 0.130), Y(0.440));
    ctx.quadraticCurveTo(X(s * 0.114), Y(0.532), X(s * 0.104), Y(0.642));
    ctx.stroke();

    // Faint fabric highlight ridge beside spine & shoulder blade
    ctx.shadowBlur = 8;
    ctx.strokeStyle = 'rgba(78, 104, 120, 0.13)';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(X(s * 0.064), Y(0.432));
    ctx.quadraticCurveTo(X(s * 0.058), Y(0.542), X(s * 0.054), Y(0.672));
    ctx.stroke();

    // Subtle sleeve crease shadow
    ctx.strokeStyle = 'rgba(10, 15, 20, 0.34)';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(X(s * 0.175), Y(0.478));
    ctx.quadraticCurveTo(X(s * 0.179), Y(0.598), X(s * 0.172), Y(0.734));
    ctx.stroke();
  }
  ctx.shadowBlur = 0;

  // Tailored blazer hem underside shadow separating jacket from trousers
  const hemShadow = ctx.createLinearGradient(0, Y(0.744), 0, Y(0.784));
  hemShadow.addColorStop(0, 'rgba(9, 14, 19, 0.64)');
  hemShadow.addColorStop(0.5, 'rgba(10, 16, 22, 0.30)');
  hemShadow.addColorStop(1, 'rgba(10, 16, 22, 0)');
  ctx.fillStyle = hemShadow;
  ctx.fillRect(X(-0.148), Y(0.746), 0.296 * pxX, 0.042 * pxY);

  // Subtle horizontal hem rim whisper
  ctx.strokeStyle = 'rgba(106, 140, 160, 0.14)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(X(-0.128), Y(0.749));
  ctx.quadraticCurveTo(X(0), Y(0.757), X(0.128), Y(0.749));
  ctx.stroke();

  // Subtle vertical crease along straight-cut trousers
  for (const s of [-1, 1]) {
    ctx.strokeStyle = 'rgba(66, 90, 106, 0.11)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(X(s * 0.066), Y(0.774));
    ctx.lineTo(X(s * 0.064), Y(0.935));
    ctx.stroke();
  }

  // Pass 4: Directional top-down cold rim light (gradient-faded so it reads as overhead light, not a vector outline!)
  const strokeGradRim = (drawPath, grad, widthPx, blurPx, shadowAlpha) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = `rgba(156, 210, 232, ${shadowAlpha.toFixed(3)})`;
    ctx.shadowBlur = blurPx;
    ctx.strokeStyle = grad;
    ctx.lineWidth = widthPx;
    drawPath();
    ctx.stroke();
    ctx.restore();
  };

  // Head crown rim (brightest at top crown, fading smoothly down temples)
  const headRimGrad = ctx.createLinearGradient(0, Y(0.175), 0, Y(0.270));
  headRimGrad.addColorStop(0.0, 'rgba(206, 236, 250, 0.62)');
  headRimGrad.addColorStop(0.45, 'rgba(166, 210, 230, 0.28)');
  headRimGrad.addColorStop(1.0, 'rgba(130, 178, 200, 0.0)');
  const headRimPath = () => {
    ctx.beginPath();
    ctx.moveTo(X(-0.062), Y(0.258));
    ctx.bezierCurveTo(X(-0.066), Y(0.212), X(-0.046), Y(0.178), X(0), Y(0.178));
    ctx.bezierCurveTo(X(0.046), Y(0.178), X(0.066), Y(0.212), X(0.062), Y(0.258));
  };
  strokeGradRim(headRimPath, headRimGrad, 5.2, 8, 0.34);
  strokeGradRim(headRimPath, headRimGrad, 2.0, 2, 0.22);

  // Subtle blazer collar top rim
  const collarGrad = ctx.createLinearGradient(X(-0.052), 0, X(0.052), 0);
  collarGrad.addColorStop(0.0, 'rgba(148, 194, 216, 0.08)');
  collarGrad.addColorStop(0.5, 'rgba(182, 222, 240, 0.28)');
  collarGrad.addColorStop(1.0, 'rgba(148, 194, 216, 0.08)');
  strokeGradRim(() => {
    ctx.beginPath();
    ctx.moveTo(X(-0.052), Y(0.380));
    ctx.quadraticCurveTo(X(0), Y(0.371), X(0.052), Y(0.380));
  }, collarGrad, 2.4, 4, 0.18);

  // Shoulder & outer sleeve rim (strongest along top shoulder ridge, tapering softly down outer arm)
  const shoulderRimGrad = ctx.createLinearGradient(0, Y(0.382), 0, Y(0.750));
  shoulderRimGrad.addColorStop(0.0, 'rgba(196, 230, 246, 0.56)');
  shoulderRimGrad.addColorStop(0.22, 'rgba(170, 214, 234, 0.36)');
  shoulderRimGrad.addColorStop(0.52, 'rgba(140, 188, 210, 0.16)');
  shoulderRimGrad.addColorStop(0.85, 'rgba(120, 168, 192, 0.06)');
  shoulderRimGrad.addColorStop(1.0, 'rgba(110, 158, 182, 0.0)');

  const flankRimGrad = ctx.createLinearGradient(0, Y(0.520), 0, Y(0.745));
  flankRimGrad.addColorStop(0.0, 'rgba(136, 182, 204, 0.04)');
  flankRimGrad.addColorStop(0.45, 'rgba(154, 198, 218, 0.15)');
  flankRimGrad.addColorStop(1.0, 'rgba(136, 182, 204, 0.05)');

  for (const s of [-1, 1]) {
    const shoulderArmPath = () => {
      ctx.beginPath();
      ctx.moveTo(X(s * 0.050), Y(0.380));
      ctx.bezierCurveTo(X(s * 0.118), Y(0.398), X(s * 0.175), Y(0.418), X(s * 0.197), Y(0.452));
      ctx.bezierCurveTo(X(s * 0.212), Y(0.496), X(s * 0.209), Y(0.592), X(s * 0.196), Y(0.730));
    };
    strokeGradRim(shoulderArmPath, shoulderRimGrad, 5.5, 9, 0.28);
    strokeGradRim(shoulderArmPath, shoulderRimGrad, 2.0, 2.5, 0.18);

    // Subtle cool grazing rim on blazer waist flanks (helps separate arm-waist slit gently)
    strokeGradRim(() => {
      ctx.beginPath();
      ctx.moveTo(X(s * 0.138), Y(0.528));
      ctx.bezierCurveTo(X(s * 0.128), Y(0.600), X(s * 0.128), Y(0.668), X(s * 0.134), Y(0.742));
    }, flankRimGrad, 1.8, 3, 0.10);

    // Faint grazing rim on outer trouser thigh fading into lower mist
    const legRimGrad = ctx.createLinearGradient(0, Y(0.755), 0, Y(0.890));
    legRimGrad.addColorStop(0.0, 'rgba(146, 188, 208, 0.14)');
    legRimGrad.addColorStop(1.0, 'rgba(130, 174, 196, 0.0)');
    strokeGradRim(() => {
      ctx.beginPath();
      ctx.moveTo(X(s * 0.120), Y(0.755));
      ctx.lineTo(X(s * 0.115), Y(0.885));
    }, legRimGrad, 1.8, 3, 0.08);
  }

  // Pass 5: Cool damp mist veil + fine old-glass grain embedded over lower hips/trousers
  const lowerMist = ctx.createLinearGradient(0, Y(0.68), 0, Y(0.96));
  lowerMist.addColorStop(0, 'rgba(138, 178, 198, 0)');
  lowerMist.addColorStop(0.45, 'rgba(138, 178, 198, 0.14)');
  lowerMist.addColorStop(0.80, 'rgba(154, 192, 210, 0.30)');
  lowerMist.addColorStop(1, 'rgba(164, 202, 218, 0.44)');
  ctx.fillStyle = lowerMist;
  ctx.fillRect(0, Y(0.66), w, Y(0.34));

  for (let i = 0; i < 420; i++) {
    const gx = X((rand() - 0.5) * 0.46);
    const gy = Y(0.18 + rand() * 0.78);
    const lowerBoost = Math.max(0, (gy / h - 0.56) / 0.44);
    const a = (0.025 + rand() * 0.07) * (0.40 + lowerBoost * 0.95);
    ctx.fillStyle =
      rand() > 0.34
        ? `rgba(182, 214, 230, ${a.toFixed(3)})`
        : `rgba(10, 16, 22, ${(a * 0.9).toFixed(3)})`;
    ctx.fillRect(gx, gy, 1.4, 1.4);
  }
  ctx.restore();

  // Pass 6: Delicate translucent mist wisps across the lower legs (outside silhouette too)
  const wispSpecs = [
    [0.0, 0.87, 0.24, 0.08, 0.18],
    [-0.08, 0.91, 0.18, 0.065, 0.14],
    [0.09, 0.90, 0.18, 0.065, 0.14],
  ];
  for (const [mx, my, rx, ry, alpha] of wispSpecs) {
    ctx.save();
    ctx.translate(X(mx), Y(my));
    ctx.scale(rx * pxX, ry * pxY);
    const wg = ctx.createRadialGradient(0, 0, 0.08, 0, 0, 1);
    wg.addColorStop(0, `rgba(150, 192, 212, ${alpha})`);
    wg.addColorStop(0.6, `rgba(126, 170, 190, ${(alpha * 0.4).toFixed(3)})`);
    wg.addColorStop(1, 'rgba(126, 170, 190, 0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Pass 7: Smooth vertical & horizontal alpha dissolution (trousers clearly legible then melt into mist -> alpha = 0)
  ctx.globalCompositeOperation = 'destination-in';
  const vFade = ctx.createLinearGradient(0, 0, 0, h);
  vFade.addColorStop(0.0, 'rgba(255,255,255,0)');
  vFade.addColorStop(0.06, 'rgba(255,255,255,1)');
  vFade.addColorStop(0.80, 'rgba(255,255,255,1)');
  vFade.addColorStop(0.86, 'rgba(255,255,255,0.78)');
  vFade.addColorStop(0.915, 'rgba(255,255,255,0.34)');
  vFade.addColorStop(0.955, 'rgba(255,255,255,0.06)');
  vFade.addColorStop(0.985, 'rgba(255,255,255,0)');
  vFade.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = vFade;
  ctx.fillRect(0, 0, w, h);

  const hFade = ctx.createLinearGradient(0, 0, w, 0);
  hFade.addColorStop(0.0, 'rgba(255,255,255,0)');
  hFade.addColorStop(0.09, 'rgba(255,255,255,1)');
  hFade.addColorStop(0.91, 'rgba(255,255,255,1)');
  hFade.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = hFade;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';

  tex.update(true);
  return tex;
}
