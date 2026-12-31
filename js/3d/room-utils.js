// Shared per-room 3D builders and resource trackers (no module-level mutable state or material cache).
import { Scene } from '@babylonjs/core/scene';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
// Bắt buộc để Babylon 9 gắn enableEdgesRendering lên AbstractMesh (không kéo barrel @babylonjs/core).
import '@babylonjs/core/Rendering/edgesRenderer';
import { createPaperTexture, makeWorldBoxUVs } from './texture-utils.js';

const DEFAULT_INK_HEX = '#14100d';
const DEFAULT_INK_EDGE_COLOR = Color4.FromHexString('#14100DFF');

function toColor3(color) {
  if (typeof color === 'string') return Color3.FromHexString(color);
  if (Array.isArray(color)) return new Color3(color[0], color[1], color[2]);
  return color;
}

export function applyInkEdges(mesh, width = 0.72, epsilon = 0.95, color = DEFAULT_INK_EDGE_COLOR) {
  mesh.enableEdgesRendering(epsilon);
  mesh.edgesWidth = width;
  mesh.edgesColor = color;
  return mesh;
}

export function tagInteractable(mesh, interactId, label, promptText = null) {
  mesh.isPickable = true;
  mesh.metadata = promptText ? { interactId, label, promptText } : { interactId, label };
  return mesh;
}

export function saveRoomAtmosphere(scene) {
  const prevFogMode = scene.fogMode;
  const prevFogDensity = scene.fogDensity;
  const prevFogColor = scene.fogColor ? scene.fogColor.clone() : null;
  const prevClearColor = scene.clearColor ? scene.clearColor.clone() : null;
  return {
    apply({ fogDensity, fogColor, clearColor } = {}) {
      scene.fogMode = Scene.FOGMODE_EXP2;
      if (fogDensity !== undefined) scene.fogDensity = fogDensity;
      if (fogColor) scene.fogColor = toColor3(fogColor).clone();
      if (clearColor) scene.clearColor = clearColor.clone();
    },
    restore() {
      scene.fogMode = prevFogMode;
      scene.fogDensity = prevFogDensity;
      if (prevFogColor) scene.fogColor = prevFogColor;
      if (prevClearColor) scene.clearColor = prevClearColor;
    },
  };
}

// Per-room resource tracker so disposing Room A never touches Room B's meshes/materials/textures.
export function createRoomTracker(
  scene,
  root,
  {
    inkEdgeColor = DEFAULT_INK_EDGE_COLOR,
    defaultInkWidth = 0.72,
    defaultSpecular = [0.008, 0.008, 0.008],
    defaultPickable = false,
  } = {}
) {
  const childNodes = [];
  const meshes = [];
  const textures = [];
  const materials = [];
  const lights = [];
  const interactables = [];

  const edgeColor = typeof inkEdgeColor === 'string' ? Color4.FromHexString(inkEdgeColor) : inkEdgeColor;

  const track = (mesh, parent = root) => {
    mesh.parent = parent;
    meshes.push(mesh);
    return mesh;
  };

  // Always creates a fresh matte StandardMaterial (no global cache) to preserve matOverlaps === 0.
  const makeMaterial = (
    name,
    diffuse = [1, 1, 1],
    emissive = null,
    specular = null,
    alpha = 1,
    { skipEmissiveBoost = false } = {}
  ) => {
    const mat = new StandardMaterial(name, scene);
    mat.diffuseColor = toColor3(diffuse);
    if (emissive) mat.emissiveColor = toColor3(emissive);
    mat.specularColor = toColor3(specular ?? defaultSpecular);
    mat.maxSimultaneousLights = 4;
    if (alpha < 1) mat.alpha = alpha;
    if (skipEmissiveBoost) mat.metadata = { skipEmissiveBoost: true };
    materials.push(mat);
    return mat;
  };

  const cloneMaterial = (src, name) => {
    const mat = src.clone(name);
    mat.maxSimultaneousLights = 4;
    materials.push(mat);
    return mat;
  };

  const applyRoomInkEdges = (mesh, width = defaultInkWidth, epsilon = 0.95) =>
    applyInkEdges(mesh, width, epsilon, edgeColor);

  const makeBox = (
    name,
    size,
    pos,
    material,
    {
      checkCollisions = false,
      isPickable = defaultPickable,
      parent = root,
      wrap = false,
      faceUV = undefined,
      topBaseAt = undefined,
      inkEdges = 0,
    } = {}
  ) => {
    const mesh = CreateBox(
      name,
      { width: size.x, height: size.y, depth: size.z, wrap, faceUV, topBaseAt },
      scene
    );
    mesh.position.set(pos.x, pos.y, pos.z);
    mesh.material = material;
    mesh.checkCollisions = checkCollisions;
    mesh.isPickable = isPickable;
    if (inkEdges > 0) applyRoomInkEdges(mesh, inkEdges);
    return track(mesh, parent);
  };

  const disposeResources = () => {
    for (const m of meshes) {
      m.disableEdgesRendering?.();
      m.dispose(false, false);
    }
    for (const tex of textures) tex.dispose();
    for (const mat of materials) mat.dispose();
    for (const light of lights) light.dispose();
    for (const node of childNodes) node.dispose();
    root.dispose();
  };

  return {
    childNodes,
    meshes,
    textures,
    materials,
    lights,
    interactables,
    track,
    makeMaterial,
    cloneMaterial,
    applyInkEdges: applyRoomInkEdges,
    tagInteractable,
    makeBox,
    disposeResources,
  };
}

export function createWainscotBuilder(
  makeBox,
  {
    height,
    panelMat,
    trimMat,
    tileW = 2.0,
    panelDepth = 0.03,
    capDepth = 0.055,
    capHeight = 0.045,
    capInkEdges = 0.65,
    baseDepth = 0.04,
    baseHeight = 0.11,
    baseInkEdges = 0,
    isPickable = false,
  }
) {
  const addWainscot = (name, x, z, len, axis) => {
    if (len <= 0.05) return;
    const isX = axis === 'x';
    const panelSize = { x: isX ? len : panelDepth, y: height, z: isX ? panelDepth : len };
    makeBox(`${name}_panel`, panelSize, { x, y: height / 2, z }, panelMat, {
      isPickable,
      wrap: true,
      faceUV: makeWorldBoxUVs(panelSize, tileW, height, { vMin: 0, vMax: 1 }),
    });
    makeBox(
      `${name}_cap`,
      { x: isX ? len : capDepth, y: capHeight, z: isX ? capDepth : len },
      { x, y: height, z },
      trimMat,
      { isPickable, inkEdges: capInkEdges }
    );
    makeBox(
      `${name}_base`,
      { x: isX ? len : baseDepth, y: baseHeight, z: isX ? baseDepth : len },
      { x, y: baseHeight / 2, z },
      trimMat,
      { isPickable, inkEdges: baseInkEdges }
    );
  };

  const addWainscotSpan = (name, fixedCoord, from, to, axis) => {
    const len = to - from;
    if (len <= 0.05) return;
    const mid = (from + to) / 2;
    const isX = axis === 'x';
    addWainscot(name, isX ? mid : fixedCoord, isX ? fixedCoord : mid, len, axis);
  };

  const addSegmentedWainscot = (prefix, fixedCoord, minBound, maxBound, gaps, axis) => {
    const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
    let cursor = minBound;
    let idx = 0;
    for (const [start, end] of sorted) {
      if (start > cursor + 0.05) {
        addWainscotSpan(`${prefix}_${idx++}`, fixedCoord, cursor, start, axis);
      }
      cursor = Math.max(cursor, end);
    }
    if (maxBound > cursor + 0.05) {
      addWainscotSpan(`${prefix}_${idx}`, fixedCoord, cursor, maxBound, axis);
    }
  };

  return { addWainscot, addWainscotSpan, addSegmentedWainscot };
}

export function addRoomCrown(
  makeBox,
  prefix,
  bounds,
  material,
  { depth = 0.08, height = 0.12, inkEdges = 0.65, isPickable = false, longNames = false } = {}
) {
  const { xMin, xMax, yMax, zMin, zMax } = bounds;
  const width = xMax - xMin;
  const roomDepth = zMax - zMin;
  const cx = (xMin + xMax) / 2;
  const cz = (zMin + zMax) / 2;
  const y = yMax - height / 2;
  const half = depth / 2;
  const opts = { isPickable, inkEdges };
  const names = longNames ? ['west', 'east', 'south', 'north'] : ['w', 'e', 's', 'n'];

  makeBox(`${prefix}_crown_${names[0]}`, { x: depth, y: height, z: roomDepth }, { x: xMin + half, y, z: cz }, material, opts);
  makeBox(`${prefix}_crown_${names[1]}`, { x: depth, y: height, z: roomDepth }, { x: xMax - half, y, z: cz }, material, opts);
  makeBox(`${prefix}_crown_${names[2]}`, { x: width, y: height, z: depth }, { x: cx, y, z: zMin + half }, material, opts);
  makeBox(`${prefix}_crown_${names[3]}`, { x: width, y: height, z: depth }, { x: cx, y, z: zMax - half }, material, opts);
}

export function addPendant(
  scene,
  track,
  name,
  pos,
  yMax,
  {
    stemMat,
    shadeMat,
    stemDiameter = 0.035,
    stemHeight = null,
    stemTess = 10,
    shadeTop = 0.12,
    shadeBottom = 0.34,
    shadeHeight = 0.1,
    shadeTess = 12,
    shadeYOffset = 0.02,
  }
) {
  const h = stemHeight ?? Math.max(0.12, yMax - pos.y);
  const stemY = stemHeight !== null ? yMax - h / 2 : (yMax + pos.y) / 2;
  const stem = CreateCylinder(`${name}_stem`, { diameter: stemDiameter, height: h, tessellation: stemTess }, scene);
  stem.position.set(pos.x, stemY, pos.z);
  stem.material = stemMat;
  stem.checkCollisions = false;
  stem.isPickable = false;
  track(stem);

  const shade = CreateCylinder(
    `${name}_shade`,
    { diameterTop: shadeTop, diameterBottom: shadeBottom, height: shadeHeight, tessellation: shadeTess },
    scene
  );
  shade.position.set(pos.x, pos.y + shadeYOffset, pos.z);
  shade.material = shadeMat;
  shade.checkCollisions = false;
  shade.isPickable = false;
  track(shade);

  return { stem, shade };
}

export function drawWoodDoorFallback(ctx, w, h, stops = ['#442b1c', '#593824', '#3b2518']) {
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, stops[0]);
  g.addColorStop(0.5, stops[1]);
  g.addColorStop(1, stops[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function drawDoorPanels(
  ctx,
  w,
  h,
  {
    inkHex = DEFAULT_INK_HEX,
    fillStyle = 'rgba(20, 12, 8, 0.24)',
    highlightStyle = 'rgba(218, 178, 128, 0.24)',
    innerShadowStyle = 'rgba(20, 12, 8, 0.58)',
  } = {}
) {
  ctx.strokeStyle = inkHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  const panels = [
    { x: 64, y: 74, pw: w - 128, ph: 396 },
    { x: 64, y: 540, pw: w - 128, ph: 404 },
  ];
  for (const p of panels) {
    ctx.fillStyle = fillStyle;
    ctx.fillRect(p.x, p.y, p.pw, p.ph);
    ctx.strokeStyle = inkHex;
    ctx.lineWidth = 7;
    ctx.strokeRect(p.x, p.y, p.pw, p.ph);
    ctx.strokeStyle = highlightStyle;
    ctx.lineWidth = 3;
    ctx.strokeRect(p.x + 18, p.y + 18, p.pw - 36, p.ph - 36);
    if (innerShadowStyle) {
      ctx.strokeStyle = innerShadowStyle;
      ctx.lineWidth = 3;
      ctx.strokeRect(p.x + 24, p.y + 24, p.pw - 48, p.ph - 48);
    }
  }
}

export function createDoorPanelTexture(
  scene,
  name,
  {
    tint = 'rgba(28, 17, 10, 0.08)',
    isDisposed = null,
    fallbackStops = ['#442b1c', '#593824', '#3b2518'],
    panelOptions = {},
  } = {},
  trackList = null
) {
  return createPaperTexture(
    scene,
    name,
    {
      width: 512,
      height: 1024,
      baseUrl: './3d/auditorium/aud_wood_wainscot.webp',
      tint,
      isDisposed,
      drawFallback: (ctx, w, h) => drawWoodDoorFallback(ctx, w, h, fallbackStops),
      draw: (ctx, w, h) => drawDoorPanels(ctx, w, h, panelOptions),
    },
    trackList
  );
}

export function buildDoor(
  makeBox,
  interactables,
  {
    id,
    label,
    promptText = null,
    cfg,
    mats,
    wall,
    yBottom = 0,
    framePadW = 0.18,
    framePadH = 0.1,
    frameDepth = 0.08,
    frameOffset = 0,
    frameInkEdges = 0.75,
    leafDepth = 0.05,
    leafOffset = 0.03,
    leafWrap = true,
    leafInkEdges = 0.7,
    handleOffset = 0.32,
    handleY = 1.0,
    handleDepthOffset = 0.075,
    handleSize = { x: 0.05, y: 0.05, z: 0.05 },
    parent = undefined,
  }
) {
  const isNS = wall === 'south' || wall === 'north';
  const inward = wall === 'south' || wall === 'west' ? 1 : -1;

  const frameH = cfg.height + framePadH;
  const frameY = yBottom + frameH / 2;
  const frameSize = isNS
    ? { x: cfg.width + framePadW, y: frameH, z: frameDepth }
    : { x: frameDepth, y: frameH, z: cfg.width + framePadW };
  const framePos = isNS
    ? { x: cfg.x, y: frameY, z: cfg.z + inward * frameOffset }
    : { x: cfg.x + inward * frameOffset, y: frameY, z: cfg.z };

  const leafSize = isNS
    ? { x: cfg.width, y: cfg.height, z: leafDepth }
    : { x: leafDepth, y: cfg.height, z: cfg.width };
  const leafPos = isNS
    ? { x: cfg.x, y: cfg.y, z: cfg.z + inward * leafOffset }
    : { x: cfg.x + inward * leafOffset, y: cfg.y, z: cfg.z };

  const handlePos = isNS
    ? { x: cfg.x + handleOffset, y: handleY, z: cfg.z + inward * handleDepthOffset }
    : { x: cfg.x + inward * handleDepthOffset, y: handleY, z: cfg.z + handleOffset };

  const baseOpts = parent ? { parent } : {};
  const parts = [
    makeBox(`${id}_frame`, frameSize, framePos, mats.frame, { ...baseOpts, inkEdges: frameInkEdges }),
    makeBox(id, leafSize, leafPos, mats.leaf, { ...baseOpts, wrap: leafWrap, inkEdges: leafInkEdges }),
    makeBox(`${id}_handle`, handleSize, handlePos, mats.brass, baseOpts),
  ];
  for (const part of parts) tagInteractable(part, id, label, promptText);
  if (Array.isArray(interactables)) interactables.push({ id, label });
  return parts;
}
