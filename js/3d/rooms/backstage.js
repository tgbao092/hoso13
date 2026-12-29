// Hậu trường 3D (tái dùng texture foyer/auditorium + DynamicTexture, 0 file ảnh mới).
// Hệ tọa độ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { Scene } from '@babylonjs/core/scene';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { CreateTube } from '@babylonjs/core/Meshes/Builders/tubeBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
// Bắt buộc để Babylon 9 gắn enableEdgesRendering lên AbstractMesh.
import '@babylonjs/core/Rendering/edgesRenderer';
import {
  boxFaceUV,
  createNoiseSurfaceTexture,
  createPaperTexture,
  loadTex,
  makeWorldBoxUVs,
} from '../texture-utils.js';

export const BACKSTAGE_CONFIG = {
  bounds: {
    xMin: -3.8,
    xMax: 3.8,
    yMin: 0.0,
    yMax: 3.8,
    zMin: 0.0,
    zMax: 6.0,
    wallThickness: 0.2,
  },
  wainscotHeight: 1.05,
  doors: {
    auditorium: { x: 0.0, y: 1.05, z: 0.04, width: 1.05, height: 2.1 },
    booth: { x: -3.76, y: 1.05, z: 2.4, width: 0.95, height: 2.1 },
    dressing: { x: 3.76, y: 1.05, z: 2.8, width: 0.95, height: 2.1 },
  },
  propCabinet: { x: -2.25, y: 0.51, z: 5.56, width: 1.5, height: 1.02, depth: 0.76 },
  propShelf: { x: -3.45, y: 0.0, z: 4.45, width: 0.56, height: 2.15, depth: 1.55 },
  keyCabinet: { x: -0.15, y: 1.56, z: 5.86, width: 0.72, height: 0.88, depth: 0.22 },
  storage: { x: 2.05, y: 1.06, z: 5.92, width: 1.08, height: 2.12 },
  wallSpeaker: { x: 3.64, y: 2.35, z: 4.55 },
  workLight: { x: -1.2, y: 3.42, z: 4.35 },
  storageLight: { x: 2.1, y: 3.42, z: 3.35 },
};

const BACKSTAGE_FOG = Color3.FromHexString('#0C0B0A');
const BACKSTAGE_CLEAR = new Color4(0.047, 0.043, 0.039, 1);
const INK_HEX = '#14100d';
const INK_EDGE_COLOR = Color4.FromHexString('#14100DFF');
const FONT_VN = '"Segoe UI", Arial, sans-serif';

function drawWoodDoorFallback(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, '#442b1c');
  g.addColorStop(0.5, '#593824');
  g.addColorStop(1, '#3b2518');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawDoorPanels(ctx, w, h) {
  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  const panels = [
    { x: 64, y: 74, pw: w - 128, ph: 396 },
    { x: 64, y: 540, pw: w - 128, ph: 404 },
  ];
  for (const p of panels) {
    ctx.fillStyle = 'rgba(20, 12, 8, 0.24)';
    ctx.fillRect(p.x, p.y, p.pw, p.ph);
    ctx.strokeStyle = INK_HEX;
    ctx.lineWidth = 7;
    ctx.strokeRect(p.x, p.y, p.pw, p.ph);
    ctx.strokeStyle = 'rgba(218, 178, 128, 0.24)';
    ctx.lineWidth = 3;
    ctx.strokeRect(p.x + 18, p.y + 18, p.pw - 36, p.ph - 36);
    ctx.strokeStyle = 'rgba(20, 12, 8, 0.58)';
    ctx.lineWidth = 3;
    ctx.strokeRect(p.x + 24, p.y + 24, p.pw - 48, p.ph - 48);
  }
}

function drawSteelMesh(ctx, w, h) {
  ctx.strokeStyle = 'rgba(72, 78, 88, 0.55)';
  ctx.lineWidth = 4;
  const step = 32;
  for (let i = -h; i < w + h; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + h, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, h);
    ctx.lineTo(i + h, 0);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(10, 12, 15, 0.65)';
  ctx.lineWidth = 2;
  for (let i = -h; i < w + h; i += step) {
    ctx.beginPath();
    ctx.moveTo(i + 2, 0);
    ctx.lineTo(i + h + 2, h);
    ctx.stroke();
  }
}

function drawSpeakerGrille(ctx, w, h) {
  ctx.strokeStyle = 'rgba(66, 72, 82, 0.65)';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  for (let y = 12; y < h - 8; y += 8) {
    for (let x = 12; x < w - 8; x += 8) {
      ctx.fillStyle = '#090b0e';
      ctx.beginPath();
      ctx.arc(x + ((y / 8) % 2 ? 2 : 0), y, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(130, 140, 154, 0.22)';
      ctx.fillRect(x - 1, y - 3, 2, 1);
    }
  }
}

// Lớp bụi dày trên mặt tủ đạo cụ với vệt vuông sạch sắc mép (ev_prop_dust).
function drawPropDustDecal(ctx, w, h, rand) {
  ctx.clearRect(0, 0, w, h);

  // Phủ lớp bụi xám nâu không đều toàn bộ mặt nóc
  ctx.fillStyle = 'rgba(154, 142, 124, 0.78)';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 48; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 18 + rand() * 52;
    const light = rand() > 0.4;
    const grad = ctx.createRadialGradient(x, y, r * 0.08, x, y, r);
    grad.addColorStop(0, light ? 'rgba(184, 172, 150, 0.34)' : 'rgba(92, 82, 70, 0.3)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  for (let i = 0; i < 650; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const sz = 1 + rand() * 2.2;
    ctx.fillStyle = rand() > 0.45
      ? `rgba(210, 198, 176, ${(0.12 + rand() * 0.22).toFixed(3)})`
      : `rgba(68, 58, 48, ${(0.12 + rand() * 0.2).toFixed(3)})`;
    ctx.fillRect(x, y, sz, sz);
  }

  // Viền bụi mỏng hơn ở mép ngoài tủ
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  const border = ctx.createLinearGradient(0, 0, 0, 18);
  border.addColorStop(0, 'rgba(0,0,0,0.45)');
  border.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = border;
  ctx.fillRect(0, 0, w, 18);
  ctx.restore();

  // Vệt vuông sạch bụi sắc mép ở nửa phải (x = cab.x + 0.34, z = cab.z - 0.04; size 0.26 x 0.24 m)
  // Với CreatePlane rotation.x = +PI/2: local +Y -> -Z, nên tâm vệt ở v = (0.36 - (-0.04))/0.72 ≈ 0.556
  const sqW = Math.round((0.26 / 1.46) * w);
  const sqH = Math.round((0.24 / 0.72) * h);
  const sqCx = Math.round(((0.34 + 0.73) / 1.46) * w);
  const sqCy = Math.round(((0.36 + 0.04) / 0.72) * h);
  const sx = sqCx - Math.round(sqW / 2);
  const sy = sqCy - Math.round(sqH / 2);

  // Gờ bụi dồn nhẹ dọc 4 cạnh sắc của vệt vuông
  ctx.strokeStyle = 'rgba(204, 192, 168, 0.88)';
  ctx.lineWidth = 7;
  ctx.strokeRect(sx - 3, sy - 3, sqW + 6, sqH + 6);
  ctx.strokeStyle = 'rgba(72, 60, 48, 0.52)';
  ctx.lineWidth = 2;
  ctx.strokeRect(sx - 1, sy - 1, sqW + 2, sqH + 2);

  ctx.clearRect(sx, sy, sqW, sqH);
  // Mờ rất nhẹ do vài hạt bụi rơi lại trong ô sạch
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = `rgba(182, 168, 146, ${(0.08 + rand() * 0.12).toFixed(3)})`;
    ctx.fillRect(sx + 6 + rand() * (sqW - 12), sy + 6 + rand() * (sqH - 12), 1.4, 1.4);
  }
}

// Sổ giao chìa khóa — nguyên văn canon js/data.js (ev_key_log).
function drawKeyLog(ctx, w, h) {
  // Bóng gáy giữa (chừa dải rõ cho ev_key_log_ribbon)
  const spine = ctx.createLinearGradient(w * 0.5 - 26, 0, w * 0.5 + 26, 0);
  spine.addColorStop(0, 'rgba(30, 20, 12, 0)');
  spine.addColorStop(0.5, 'rgba(24, 15, 8, 0.42)');
  spine.addColorStop(1, 'rgba(30, 20, 12, 0)');
  ctx.fillStyle = spine;
  ctx.fillRect(w * 0.5 - 26, 0, 52, h);

  ctx.strokeStyle = 'rgba(66, 46, 28, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  // Dòng kẻ sổ
  ctx.strokeStyle = 'rgba(78, 56, 36, 0.24)';
  ctx.lineWidth = 1.5;
  for (let ly = 112; ly <= 296; ly += 36) {
    ctx.beginPath();
    ctx.moveTo(26, ly);
    ctx.lineTo(w - 26, ly);
    ctx.stroke();
  }

  // Trang trái: tiêu đề & ghi chú khu vực
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#5c181d';
  ctx.font = `bold 21px ${FONT_VN}`;
  ctx.fillText('SỔ GIAO', w * 0.25, 62);
  ctx.fillText('CHÌA KHÓA', w * 0.25, 92);

  ctx.strokeStyle = '#5c181d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 114);
  ctx.lineTo(w * 0.5 - 32, 114);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#241810';
  ctx.font = `bold 15px ${FONT_VN}`;
  ctx.fillText('Khu vực:', 34, 146);
  ctx.font = `15px ${FONT_VN}`;
  ctx.fillText('Sân khấu &', 34, 174);
  ctx.fillText('Phòng điều khiển', 34, 200);

  ctx.fillStyle = '#4a3525';
  ctx.font = `italic 14px ${FONT_VN}`;
  ctx.fillText('Nhật ký mượn–trả', 34, 248);
  ctx.fillText('Tháng 11/2026', 34, 274);

  // Trang phải: 3 dòng canon Khoa ký
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2c1e14';
  ctx.font = `bold 14px ${FONT_VN}`;
  ctx.fillText('NGÀY • GIỜ • KÝ TÊN', w * 0.5 + 24, 58);

  const entries = [
    ['07/11/2026', '22:40–00:35 — Khoa'],
    ['10/11/2026', '22:55–00:30 — Khoa'],
    ['13/11/2026', '23:05–00:25 — Khoa'],
  ];
  entries.forEach(([date, detail], idx) => {
    const y = 104 + idx * 72;
    ctx.fillStyle = '#1b120d';
    ctx.font = `bold 17px ${FONT_VN}`;
    ctx.fillText(date, w * 0.5 + 24, y);
    ctx.fillStyle = idx === 2 ? '#6e1920' : '#2f1e14';
    ctx.font = `bold 15px ${FONT_VN}`;
    ctx.fillText(detail, w * 0.5 + 24, y + 26);
  });
}

export function createBackstageRoom(scene, options = {}) {
  const root = new TransformNode('room_backstage', scene);
  const childNodes = [];
  const meshes = [];
  const textures = [];
  const materials = [];
  const lights = [];
  const interactables = [];
  let disposed = false;

  const prevFogMode = scene.fogMode;
  const prevFogDensity = scene.fogDensity;
  const prevFogColor = scene.fogColor ? scene.fogColor.clone() : null;
  const prevClearColor = scene.clearColor ? scene.clearColor.clone() : null;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    scene.fogMode = prevFogMode;
    scene.fogDensity = prevFogDensity;
    if (prevFogColor) scene.fogColor = prevFogColor;
    if (prevClearColor) scene.clearColor = prevClearColor;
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

  let ambient = null;
  let workLight = null;
  let storageLight = null;
  let syncState = () => {};

  try {
    scene.fogMode = Scene.FOGMODE_EXP2;
    scene.fogDensity = 0.028;
    scene.fogColor = BACKSTAGE_FOG.clone();
    scene.clearColor = BACKSTAGE_CLEAR.clone();

    const track = (mesh, parent = root) => {
      mesh.parent = parent;
      meshes.push(mesh);
      return mesh;
    };

    const makeMaterial = (name, hex, emissiveHex = null, specularRgb = [0.008, 0.008, 0.008]) => {
      const mat = new StandardMaterial(name, scene);
      mat.diffuseColor = Color3.FromHexString(hex);
      if (emissiveHex) mat.emissiveColor = Color3.FromHexString(emissiveHex);
      mat.specularColor = new Color3(...specularRgb);
      mat.maxSimultaneousLights = 4;
      materials.push(mat);
      return mat;
    };

    const applyInkEdges = (mesh, width = 0.72, epsilon = 0.95) => {
      mesh.enableEdgesRendering(epsilon);
      mesh.edgesWidth = width;
      mesh.edgesColor = INK_EDGE_COLOR;
      return mesh;
    };

    const tagInteractable = (mesh, interactId, label, promptText = null) => {
      mesh.isPickable = true;
      mesh.metadata = promptText ? { interactId, label, promptText } : { interactId, label };
      return mesh;
    };

    const makeBox = (
      name,
      size,
      pos,
      material,
      {
        checkCollisions = false,
        isPickable = false,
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
      if (inkEdges > 0) applyInkEdges(mesh, inkEdges);
      return track(mesh, parent);
    };

    // Đúng 3 đèn phòng (+ player_flashlight = 4 đèn toàn scene, giữ <= 4).
    ambient = new HemisphericLight('bs_ambient', new Vector3(0.1, 1, -0.15), scene);
    ambient.intensity = 0.25;
    ambient.diffuse = Color3.FromHexString('#5b524a');
    ambient.groundColor = Color3.FromHexString('#1a1715');
    lights.push(ambient);

    workLight = new PointLight(
      'bs_work_light',
      new Vector3(BACKSTAGE_CONFIG.workLight.x, BACKSTAGE_CONFIG.workLight.y, BACKSTAGE_CONFIG.workLight.z),
      scene
    );
    workLight.intensity = 1.45;
    workLight.range = 9.5;
    workLight.diffuse = Color3.FromHexString('#f0c47e');
    workLight.specular = Color3.FromHexString('#261d12');
    workLight.parent = root;
    lights.push(workLight);

    storageLight = new PointLight(
      'bs_storage_light',
      new Vector3(BACKSTAGE_CONFIG.storageLight.x, BACKSTAGE_CONFIG.storageLight.y, BACKSTAGE_CONFIG.storageLight.z),
      scene
    );
    storageLight.intensity = 0.85;
    storageLight.range = 7.5;
    storageLight.diffuse = Color3.FromHexString('#d8b684');
    storageLight.specular = Color3.FromHexString('#1c150f');
    storageLight.parent = root;
    lights.push(storageLight);

    // --- Texture tái dùng (public/3d/foyer & auditorium + DynamicTexture, đúng wrap mode) ---
    const floorDiffTex = loadTex(
      scene,
      './3d/auditorium/aud_stage_floor.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 3.4, vScale: 2.8 },
      textures
    );
    const floorNormTex = loadTex(
      scene,
      './3d/auditorium/aud_stage_floor_normal.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 3.4, vScale: 2.8 },
      textures
    );
    const wallTex = loadTex(
      scene,
      './3d/auditorium/aud_plaster_upper.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 1, vScale: 1 },
      textures
    );
    const wainscotTex = loadTex(
      scene,
      './3d/auditorium/aud_wood_wainscot.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.CLAMP_ADDRESSMODE, uScale: 1, vScale: 1 },
      textures
    );
    const ceilingTex = loadTex(
      scene,
      './3d/auditorium/aud_ceiling.webp',
      { wrapU: Texture.MIRROR_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 3.2, vScale: 2.6 },
      textures
    );
    const woodPlankTex = loadTex(
      scene,
      './3d/foyer/floor_planks.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 1.4, vScale: 0.8 },
      textures
    );
    const woodPlankNormTex = loadTex(
      scene,
      './3d/foyer/floor_planks_normal.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 1.4, vScale: 0.8 },
      textures
    );
    const backdropCanvasTex = createNoiseSurfaceTexture(
      scene,
      'bs_backdrop_canvas_tex',
      {
        width: 256,
        height: 256,
        baseHex: '#564c45',
        stainColors: ['rgba(34, 28, 24, 0.34)', 'rgba(98, 88, 78, 0.24)'],
        speckCount: 280,
        streakCount: 20,
        seed: 71,
        wrapU: Texture.MIRROR_ADDRESSMODE,
        wrapV: Texture.MIRROR_ADDRESSMODE,
      },
      textures
    );
    const darkMetalTex = createNoiseSurfaceTexture(
      scene,
      'bs_dark_metal_tex',
      {
        width: 256,
        height: 256,
        baseHex: '#25282e',
        stainColors: ['rgba(12, 14, 18, 0.34)', 'rgba(72, 78, 90, 0.16)'],
        speckCount: 240,
        streakCount: 16,
        seed: 109,
        wrapU: Texture.WRAP_ADDRESSMODE,
        wrapV: Texture.WRAP_ADDRESSMODE,
      },
      textures
    );
    const steelMeshTex = createNoiseSurfaceTexture(
      scene,
      'bs_steel_mesh_tex',
      {
        width: 256,
        height: 256,
        baseHex: '#1b1d22',
        stainColors: ['rgba(10, 12, 16, 0.32)'],
        speckCount: 120,
        streakCount: 6,
        seed: 211,
        wrapU: Texture.WRAP_ADDRESSMODE,
        wrapV: Texture.WRAP_ADDRESSMODE,
        customDraw: drawSteelMesh,
      },
      textures
    );
    const speakerGrilleTex = createNoiseSurfaceTexture(
      scene,
      'bs_speaker_grille_tex',
      {
        width: 128,
        height: 128,
        baseHex: '#2a2f37',
        speckCount: 80,
        streakCount: 4,
        seed: 313,
        wrapU: Texture.WRAP_ADDRESSMODE,
        wrapV: Texture.WRAP_ADDRESSMODE,
        customDraw: drawSpeakerGrille,
      },
      textures
    );
    const doorPanelTex = createPaperTexture(
      scene,
      'bs_door_panel_tex',
      {
        width: 512,
        height: 1024,
        baseUrl: './3d/auditorium/aud_wood_wainscot.webp',
        tint: 'rgba(28, 17, 10, 0.08)',
        isDisposed: () => disposed,
        drawFallback: drawWoodDoorFallback,
        draw: drawDoorPanels,
      },
      textures
    );
    const propDustDecalTex = createNoiseSurfaceTexture(
      scene,
      'bs_prop_dust_decal_tex',
      {
        width: 512,
        height: 256,
        alpha: true,
        speckCount: 0,
        streakCount: 0,
        seed: 415,
        wrapU: Texture.CLAMP_ADDRESSMODE,
        wrapV: Texture.CLAMP_ADDRESSMODE,
        customDraw: drawPropDustDecal,
      },
      textures
    );
    const keyLogTex = createPaperTexture(
      scene,
      'bs_key_log_tex',
      {
        width: 512,
        height: 340,
        isDisposed: () => disposed,
        draw: drawKeyLog,
      },
      textures
    );

    // --- Vật liệu trang trí kiến trúc (lì, maxSimultaneousLights = 4) ---
    const floorMat = makeMaterial('bs_floor_mat', '#7d6c5d', null, [0.005, 0.004, 0.003]);
    floorMat.diffuseTexture = floorDiffTex;
    floorMat.bumpTexture = floorNormTex;
    floorMat.bumpTexture.level = 0.18;

    const ceilingMat = makeMaterial('bs_ceiling_mat', '#524942', null, [0, 0, 0]);
    ceilingMat.diffuseTexture = ceilingTex;

    const wallMat = makeMaterial('bs_wall_mat', '#72665c', null, [0, 0, 0]);
    wallMat.diffuseTexture = wallTex;

    const wainscotMat = makeMaterial('bs_wainscot_mat', '#685242', null, [0.006, 0.005, 0.004]);
    wainscotMat.diffuseTexture = wainscotTex;

    const trimMat = makeMaterial('bs_trim_mat', '#171210');

    const beamMat = makeMaterial('bs_beam_mat', '#9096a0', null, [0.025, 0.025, 0.03]);
    beamMat.diffuseTexture = darkMetalTex;

    const shelfWoodMat = makeMaterial('bs_shelf_wood_mat', '#74563f', null, [0.008, 0.006, 0.004]);
    shelfWoodMat.diffuseTexture = woodPlankTex;
    shelfWoodMat.bumpTexture = woodPlankNormTex;
    shelfWoodMat.bumpTexture.level = 0.1;

    const crateMat = makeMaterial('bs_crate_mat', '#806046', null, [0.006, 0.005, 0.004]);
    crateMat.diffuseTexture = woodPlankTex;
    crateMat.bumpTexture = woodPlankNormTex;
    crateMat.bumpTexture.level = 0.1;

    const crateDarkMat = makeMaterial('bs_crate_dark_mat', '#634835', null, [0.006, 0.005, 0.004]);
    crateDarkMat.diffuseTexture = wainscotTex;

    const backdropRollMat = makeMaterial('bs_backdrop_roll_mat', '#9c9288', null, [0, 0, 0]);
    backdropRollMat.diffuseTexture = backdropCanvasTex;

    const lampShadeMat = makeMaterial('bs_lamp_shade_mat', '#e8c47a', '#cf9f50', [0, 0, 0]);
    const lampStemMat = makeMaterial('bs_lamp_stem_mat', '#332d26');

    // --- Vật liệu tách riêng từng interactId (matOverlaps === 0) ---
    const propCabMat = makeMaterial('bs_prop_cab_mat', '#6e4f39', null, [0.008, 0.006, 0.004]);
    propCabMat.diffuseTexture = woodPlankTex;
    propCabMat.bumpTexture = woodPlankNormTex;
    propCabMat.bumpTexture.level = 0.08;
    const propCrateMat = makeMaterial('bs_prop_crate_mat', '#846348', null, [0.006, 0.005, 0.004]);
    propCrateMat.diffuseTexture = woodPlankTex;
    const propLidMat = makeMaterial('bs_prop_lid_mat', '#624735', null, [0.006, 0.005, 0.004]);
    propLidMat.diffuseTexture = wainscotTex;
    const propDustDecalMat = makeMaterial('bs_prop_dust_decal_mat', '#d9cbb4', null, [0, 0, 0]);
    propDustDecalMat.diffuseTexture = propDustDecalTex;
    propDustDecalMat.useAlphaFromDiffuseTexture = true;
    propDustDecalMat.disableDepthWrite = true;
    propDustDecalMat.backFaceCulling = false;
    const propSpeakerBodyMat = makeMaterial('bs_prop_speaker_body_mat', '#7c828c', null, [0.03, 0.03, 0.035]);
    propSpeakerBodyMat.diffuseTexture = darkMetalTex;
    const propSpeakerGrilleMat = makeMaterial('bs_prop_speaker_grille_mat', '#a2a9b4', null, [0.02, 0.02, 0.025]);
    propSpeakerGrilleMat.diffuseTexture = speakerGrilleTex;
    const propWireMat = makeMaterial('bs_prop_wire_mat', '#101215', '#171a1f', [0.05, 0.05, 0.05]);

    const keyCabWoodMat = makeMaterial('bs_key_cab_wood_mat', '#70513b', null, [0.008, 0.006, 0.004]);
    keyCabWoodMat.diffuseTexture = wainscotTex;
    const keyDoorMat = makeMaterial('bs_key_door_mat', '#624634', null, [0.008, 0.006, 0.004]);
    keyDoorMat.diffuseTexture = wainscotTex;
    const keyBrassMat = makeMaterial('bs_key_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);
    const keyBookMat = makeMaterial('bs_key_book_mat', '#5c3127');
    const keyPaperMat = makeMaterial('bs_key_paper_mat', '#f0e7d4', '#241d12', [0, 0, 0]);
    keyPaperMat.diffuseTexture = keyLogTex;
    const keyRibbonMat = makeMaterial('bs_key_ribbon_mat', '#801f26', '#1e0608', [0, 0, 0]);

    const storageFrameMat = makeMaterial('bs_storage_frame_mat', '#868b94', null, [0.025, 0.025, 0.03]);
    storageFrameMat.diffuseTexture = darkMetalTex;
    const storageMeshMat = makeMaterial('bs_storage_slat_mat', '#a6acb8', null, [0.03, 0.03, 0.035]);
    storageMeshMat.diffuseTexture = steelMeshTex;
    const storageBarMat = makeMaterial('bs_storage_bar_mat', '#9096a0', null, [0.025, 0.025, 0.03]);
    storageBarMat.diffuseTexture = darkMetalTex;
    const storagePadlockMat = makeMaterial('bs_storage_padlock_mat', '#a88446', null, [0.18, 0.14, 0.08]);

    const wallSpkBodyMat = makeMaterial('bs_wall_spk_body_mat', '#7c828c', null, [0.03, 0.03, 0.035]);
    wallSpkBodyMat.diffuseTexture = darkMetalTex;
    const wallSpkGrilleMat = makeMaterial('bs_wall_spk_grille_mat', '#a2a9b4', null, [0.02, 0.02, 0.025]);
    wallSpkGrilleMat.diffuseTexture = speakerGrilleTex;
    const wallSpkMountMat = makeMaterial('bs_wall_spk_mount_mat', '#888e98', null, [0.025, 0.025, 0.03]);
    wallSpkMountMat.diffuseTexture = darkMetalTex;
    const wallSpkWireMat = makeMaterial('bs_wall_spk_wire_mat', '#101215', '#171a1f', [0.05, 0.05, 0.05]);
    const wallSpkPlugMat = makeMaterial('bs_wall_spk_plug_mat', '#a88446', null, [0.18, 0.14, 0.08]);

    const doorAudFrameMat = makeMaterial('bs_door_aud_frame_mat', '#171210');
    const doorAudMat = makeMaterial('bs_door_aud_mat', '#8c584e', null, [0.01, 0.008, 0.006]);
    doorAudMat.diffuseTexture = doorPanelTex;
    const doorAudBrassMat = makeMaterial('bs_door_aud_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);

    const doorBoothFrameMat = makeMaterial('bs_door_booth_frame_mat', '#171210');
    const doorBoothMat = makeMaterial('bs_door_booth_mat', '#9aa2ad', null, [0.03, 0.03, 0.035]);
    doorBoothMat.diffuseTexture = darkMetalTex;
    const doorBoothBrassMat = makeMaterial('bs_door_booth_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);

    const doorDressingFrameMat = makeMaterial('bs_door_dressing_frame_mat', '#171210');
    const doorDressingMat = makeMaterial('bs_door_dressing_mat', '#96745c', null, [0.01, 0.008, 0.006]);
    doorDressingMat.diffuseTexture = doorPanelTex;
    const doorDressingBrassMat = makeMaterial('bs_door_dressing_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);

    // --- Khối bao phòng 7.60 × 6.00 × 3.80 m ---
    const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = BACKSTAGE_CONFIG.bounds;
    const width = xMax - xMin;
    const depth = zMax - zMin;
    const height = yMax - yMin;
    const cx = (xMin + xMax) / 2;
    const cy = (yMin + yMax) / 2;
    const cz = (zMin + zMax) / 2;
    const wh = BACKSTAGE_CONFIG.wainscotHeight;
    const wallUV = (size, uOffset) =>
      makeWorldBoxUVs(size, 2.8, height - wh, { vMin: -wh / (height - wh), vMax: 1.0, uOffset });

    makeBox('bs_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, {
      checkCollisions: true,
      wrap: true,
      topBaseAt: 2,
    });
    makeBox('bs_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, {
      checkCollisions: true,
      wrap: true,
    });

    const snSize = { x: width + t * 2, y: height, z: t };
    const weSize = { x: t, y: height, z: depth };
    makeBox('bs_wall_south', snSize, { x: cx, y: cy, z: zMin - t / 2 }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: wallUV(snSize, 0.11),
    });
    makeBox('bs_wall_north', snSize, { x: cx, y: cy, z: zMax + t / 2 }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: wallUV(snSize, 0.47),
    });
    makeBox('bs_wall_west', weSize, { x: xMin - t / 2, y: cy, z: cz }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: wallUV(weSize, 0.29),
    });
    makeBox('bs_wall_east', weSize, { x: xMax + t / 2, y: cy, z: cz }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: wallUV(weSize, 0.73),
    });

    // Lam chân tường ngắt gọn tại 3 cửa + khung kho hậu trường
    const addWainscot = (name, x, z, len, axis) => {
      if (len <= 0.05) return;
      const isX = axis === 'x';
      const panelSize = { x: isX ? len : 0.03, y: wh, z: isX ? 0.03 : len };
      makeBox(`${name}_panel`, panelSize, { x, y: wh / 2, z }, wainscotMat, {
        wrap: true,
        faceUV: makeWorldBoxUVs(panelSize, 2.0, wh, { vMin: 0, vMax: 1 }),
      });
      makeBox(`${name}_cap`, { x: isX ? len : 0.055, y: 0.05, z: isX ? 0.055 : len }, { x, y: wh, z }, trimMat, {
        inkEdges: 0.65,
      });
      makeBox(`${name}_base`, { x: isX ? len : 0.04, y: 0.12, z: isX ? 0.04 : len }, { x, y: 0.06, z }, trimMat);
    };
    addWainscot('bs_ws_south_l', (-3.8 - 0.62) / 2, zMin + 0.015, 3.18, 'x');
    addWainscot('bs_ws_south_r', (0.62 + 3.8) / 2, zMin + 0.015, 3.18, 'x');
    addWainscot('bs_ws_west_s', xMin + 0.015, 1.83 / 2, 1.83, 'z');
    addWainscot('bs_ws_west_n', xMin + 0.015, (2.97 + 6.0) / 2, 3.03, 'z');
    addWainscot('bs_ws_east_s', xMax - 0.015, 2.23 / 2, 2.23, 'z');
    addWainscot('bs_ws_east_n', xMax - 0.015, (3.37 + 6.0) / 2, 2.63, 'z');
    addWainscot('bs_ws_north_l', (-3.8 + 1.41) / 2, zMax - 0.015, 5.21, 'x');
    addWainscot('bs_ws_north_r', (2.69 + 3.8) / 2, zMax - 0.015, 1.11, 'x');

    // Phào trần & 2 dầm thép treo dàn đèn áp trần (y = 3.68)
    makeBox('bs_crown_w', { x: 0.08, y: 0.14, z: depth }, { x: xMin + 0.04, y: yMax - 0.07, z: cz }, trimMat, { inkEdges: 0.65 });
    makeBox('bs_crown_e', { x: 0.08, y: 0.14, z: depth }, { x: xMax - 0.04, y: yMax - 0.07, z: cz }, trimMat, { inkEdges: 0.65 });
    makeBox('bs_crown_s', { x: width, y: 0.14, z: 0.08 }, { x: cx, y: yMax - 0.07, z: zMin + 0.04 }, trimMat, { inkEdges: 0.65 });
    makeBox('bs_crown_n', { x: width, y: 0.14, z: 0.08 }, { x: cx, y: yMax - 0.07, z: zMax - 0.04 }, trimMat, { inkEdges: 0.65 });
    makeBox('bs_beam_1', { x: width, y: 0.18, z: 0.2 }, { x: cx, y: 3.68, z: 1.9 }, beamMat, { wrap: true, inkEdges: 0.72 });
    makeBox('bs_beam_2', { x: width, y: 0.18, z: 0.2 }, { x: cx, y: 3.68, z: 4.1 }, beamMat, { wrap: true, inkEdges: 0.72 });

    // 2 chao đèn treo trần tương ứng 2 PointLight
    const addPendant = (name, pos) => {
      const stem = CreateCylinder(`${name}_stem`, { diameter: 0.04, height: Math.max(0.12, yMax - pos.y), tessellation: 10 }, scene);
      stem.position.set(pos.x, (yMax + pos.y) / 2, pos.z);
      stem.material = lampStemMat;
      stem.checkCollisions = false;
      stem.isPickable = false;
      track(stem);

      const shade = CreateCylinder(
        `${name}_shade`,
        { diameterTop: 0.14, diameterBottom: 0.36, height: 0.11, tessellation: 12 },
        scene
      );
      shade.position.set(pos.x, pos.y + 0.02, pos.z);
      shade.material = lampShadeMat;
      shade.checkCollisions = false;
      shade.isPickable = false;
      track(shade);
    };
    addPendant('bs_pendant_work', BACKSTAGE_CONFIG.workLight);
    addPendant('bs_pendant_storage', BACKSTAGE_CONFIG.storageLight);

    // --- Nội thất phụ: kệ đạo cụ vách Tây & cụm thùng/phông góc Đông-Nam ---
    {
      const sh = BACKSTAGE_CONFIG.propShelf;
      const shelfCollider = makeBox(
        'bs_prop_shelf_collider',
        { x: sh.width, y: sh.height, z: sh.depth },
        { x: sh.x, y: sh.height / 2, z: sh.z },
        shelfWoodMat,
        { checkCollisions: true }
      );
      shelfCollider.isVisible = false;

      for (const [dx, dz] of [
        [-sh.width / 2 + 0.03, -sh.depth / 2 + 0.03],
        [sh.width / 2 - 0.03, -sh.depth / 2 + 0.03],
        [-sh.width / 2 + 0.03, sh.depth / 2 - 0.03],
        [sh.width / 2 - 0.03, sh.depth / 2 - 0.03],
      ]) {
        makeBox(`bs_shelf_post_${dx > 0 ? 'e' : 'w'}_${dz > 0 ? 'n' : 's'}`, { x: 0.055, y: sh.height, z: 0.055 }, { x: sh.x + dx, y: sh.height / 2, z: sh.z + dz }, trimMat, {
          inkEdges: 0.65,
        });
      }
      for (const sy of [0.22, 0.92, 1.62]) {
        makeBox(`bs_shelf_board_${Math.round(sy * 100)}`, { x: sh.width, y: 0.045, z: sh.depth }, { x: sh.x, y: sy, z: sh.z }, shelfWoodMat, {
          wrap: true,
          topBaseAt: 2,
          inkEdges: 0.65,
        });
      }
      makeBox('bs_shelf_box_a', { x: 0.36, y: 0.3, z: 0.44 }, { x: sh.x + 0.02, y: 0.39, z: sh.z - 0.34 }, crateMat, { wrap: true, inkEdges: 0.6 });
      makeBox('bs_shelf_box_b', { x: 0.32, y: 0.24, z: 0.36 }, { x: sh.x + 0.04, y: 1.06, z: sh.z + 0.25 }, crateDarkMat, { wrap: true, inkEdges: 0.6 });
      const roll = CreateCylinder('bs_shelf_backdrop_roll', { diameter: 0.16, height: 1.25, tessellation: 12 }, scene);
      roll.rotation.x = Math.PI / 2;
      roll.position.set(sh.x + 0.05, 1.72, sh.z - 0.05);
      roll.material = backdropRollMat;
      roll.checkCollisions = false;
      roll.isPickable = false;
      track(roll);
    }

    makeBox('bs_crate_se_1', { x: 0.85, y: 0.62, z: 0.72 }, { x: 2.95, y: 0.31, z: 0.85 }, crateMat, {
      checkCollisions: true,
      wrap: true,
      inkEdges: 0.7,
    });
    makeBox('bs_crate_se_2', { x: 0.54, y: 0.42, z: 0.5 }, { x: 2.88, y: 0.83, z: 0.8 }, crateDarkMat, {
      checkCollisions: true,
      wrap: true,
      inkEdges: 0.65,
    });
    makeBox('bs_backdrop_flat', { x: 0.08, y: 2.15, z: 1.15 }, { x: 3.715, y: 1.075, z: 0.85 }, backdropRollMat, {
      checkCollisions: true,
      wrap: true,
      inkEdges: 0.7,
    });

    // --- Hotspot 1: bs_propbox (Tủ đạo cụ + decal bụi alpha vệt vuông sạch + hộp đạo cụ + loa nhỏ + dây loa) ---
    {
      const id = 'bs_propbox';
      const label = 'Hộp đạo cụ & Dấu bụi';
      const promptText = 'Kiểm tra hộp đạo cụ & dấu bụi';
      const cab = BACKSTAGE_CONFIG.propCabinet;
      const topY = cab.height;
      const cabSize = { x: cab.width, y: cab.height, z: cab.depth };

      tagInteractable(
        makeBox('bs_prop_cabinet', cabSize, { x: cab.x, y: cab.y, z: cab.z }, propCabMat, {
          checkCollisions: true,
          wrap: true,
          topBaseAt: 1,
          inkEdges: 0.75,
        }),
        id,
        label,
        promptText
      );

      // Decal lớp bụi alpha có vệt vuông sạch bụi sắc mép (ev_prop_dust)
      const dustDecal = CreatePlane(
        'bs_prop_dust_decal',
        { width: cab.width - 0.04, height: cab.depth - 0.04 },
        scene
      );
      dustDecal.position.set(cab.x, topY + 0.004, cab.z);
      dustDecal.rotation.x = Math.PI / 2;
      dustDecal.material = propDustDecalMat;
      dustDecal.checkCollisions = false;
      tagInteractable(track(dustDecal), id, label, promptText);

      // Hộp đạo cụ mở hé ở nửa trái mặt tủ + loa nhỏ giấu bên trong
      const bx = cab.x - 0.34;
      const bz = cab.z - 0.04;
      tagInteractable(
        makeBox(id, { x: 0.56, y: 0.34, z: 0.44 }, { x: bx, y: topY + 0.17, z: bz }, propCrateMat, {
          wrap: true,
          inkEdges: 0.72,
        }),
        id,
        label,
        promptText
      );
      const lid = makeBox(`${id}_lid`, { x: 0.58, y: 0.04, z: 0.44 }, { x: bx, y: topY + 0.46, z: bz + 0.17 }, propLidMat, {
        wrap: true,
        inkEdges: 0.68,
      });
      lid.rotation.x = -0.92;
      tagInteractable(lid, id, label, promptText);

      tagInteractable(
        makeBox(`${id}_speaker`, { x: 0.18, y: 0.14, z: 0.14 }, { x: bx - 0.02, y: topY + 0.37, z: bz }, propSpeakerBodyMat, {
          wrap: true,
          inkEdges: 0.65,
        }),
        id,
        label,
        promptText
      );
      tagInteractable(
        makeBox(`${id}_speaker_grille`, { x: 0.14, y: 0.1, z: 0.02 }, { x: bx - 0.02, y: topY + 0.37, z: bz - 0.075 }, propSpeakerGrilleMat, {
          wrap: true,
          faceUV: boxFaceUV(1),
        }),
        id,
        label,
        promptText
      );

      const wirePath = [
        new Vector3(-2.35, 0.018, 0.08),
        new Vector3(-2.55, 0.018, 0.95),
        new Vector3(-2.75, 0.018, 2.4),
        new Vector3(-2.95, 0.018, 3.55),
        new Vector3(-2.98, 0.018, 4.45),
        new Vector3(-3.04, 0.018, 5.1),
        new Vector3(-3.04, 0.018, 5.42),
        new Vector3(-3.04, 0.55, 5.5),
        new Vector3(-3.02, topY + 0.03, 5.52),
        new Vector3(-2.85, topY + 0.36, 5.52),
        new Vector3(bx - 0.09, topY + 0.37, bz),
      ];
      const wireTube = CreateTube(`${id}_wire`, { path: wirePath, radius: 0.015, tessellation: 8 }, scene);
      wireTube.material = propWireMat;
      wireTube.checkCollisions = false;
      tagInteractable(track(wireTube), id, label, promptText);
      interactables.push({ id, label });
    }

    // --- Hotspot 2: bs_keycabinet (Tủ giao chìa khóa + kệ hẹp + sổ giao chìa ev_key_log) ---
    {
      const id = 'bs_keycabinet';
      const label = 'Tủ giao chìa khóa';
      const promptText = 'Xem tủ & sổ giao chìa khóa';
      const kc = BACKSTAGE_CONFIG.keyCabinet;

      tagInteractable(
        makeBox(id, { x: kc.width, y: kc.height, z: kc.depth }, { x: kc.x, y: kc.y, z: kc.z }, keyCabWoodMat, {
          wrap: true,
          inkEdges: 0.72,
        }),
        id,
        label,
        promptText
      );
      const keyDoorHinge = new TransformNode(`${id}_door_hinge`, scene);
      keyDoorHinge.parent = root;
      keyDoorHinge.position.set(kc.x - kc.width / 2, kc.y, kc.z - kc.depth / 2);
      keyDoorHinge.rotation.y = 1.95;
      childNodes.push(keyDoorHinge);

      const door = makeBox(`${id}_door`, { x: 0.36, y: 0.8, z: 0.04 }, { x: 0.18, y: 0, z: -0.02 }, keyDoorMat, {
        parent: keyDoorHinge,
        wrap: true,
        inkEdges: 0.65,
      });
      tagInteractable(door, id, label, promptText);

      for (const rowY of [kc.y + 0.2, kc.y - 0.05]) {
        for (const colX of [kc.x - 0.18, kc.x, kc.x + 0.18]) {
          tagInteractable(
            makeBox(`${id}_hook_${Math.round(rowY * 100)}_${Math.round(colX * 100)}`, { x: 0.03, y: 0.09, z: 0.03 }, { x: colX, y: rowY, z: kc.z - 0.12 }, keyBrassMat),
            id,
            label,
            promptText
          );
        }
      }

      tagInteractable(
        makeBox(`${id}_shelf`, { x: 0.86, y: 0.06, z: 0.34 }, { x: kc.x, y: 0.96, z: 5.76 }, keyCabWoodMat, {
          checkCollisions: true,
          wrap: true,
          inkEdges: 0.68,
        }),
        id,
        label,
        promptText
      );
      makeBox(`${id}_leg_l`, { x: 0.06, y: 0.93, z: 0.28 }, { x: kc.x - 0.36, y: 0.465, z: 5.76 }, trimMat, {
        checkCollisions: true,
      });
      makeBox(`${id}_leg_r`, { x: 0.06, y: 0.93, z: 0.28 }, { x: kc.x + 0.36, y: 0.465, z: 5.76 }, trimMat, {
        checkCollisions: true,
      });
      tagInteractable(
        makeBox('ev_key_log_cover', { x: 0.38, y: 0.025, z: 0.25 }, { x: kc.x + 0.04, y: 1.003, z: 5.75 }, keyBookMat, {
          inkEdges: 0.6,
        }),
        id,
        label,
        promptText
      );
      tagInteractable(
        makeBox('ev_key_log_pages', { x: 0.34, y: 0.014, z: 0.21 }, { x: kc.x + 0.04, y: 1.022, z: 5.75 }, keyPaperMat, {
          wrap: true,
          topBaseAt: 1,
          faceUV: boxFaceUV(4),
        }),
        id,
        label,
        promptText
      );
      tagInteractable(
        makeBox('ev_key_log_ribbon', { x: 0.016, y: 0.018, z: 0.22 }, { x: kc.x + 0.04, y: 1.026, z: 5.75 }, keyRibbonMat),
        id,
        label,
        promptText
      );
      interactables.push({ id, label });
    }

    // --- Hotspot 3: bs_storage (Kho hậu trường khóa bằng ổ khóa đồng cho tới khi confronted_khoa) ---
    const storageMeshes = [];
    let storagePadlock = null;
    {
      const id = 'bs_storage';
      const label = 'Kho hậu trường';
      const st = BACKSTAGE_CONFIG.storage;
      const addStorage = (mesh) => {
        tagInteractable(mesh, id, label, 'Kho hậu trường (Đang khóa)');
        storageMeshes.push(mesh);
        return mesh;
      };

      const doorSize = { x: st.width, y: st.height, z: 0.06 };
      addStorage(
        makeBox(`${id}_frame`, { x: st.width + 0.18, y: st.height + 0.1, z: 0.1 }, { x: st.x, y: (st.height + 0.1) / 2, z: st.z }, storageFrameMat, {
          wrap: true,
          inkEdges: 0.78,
        })
      );
      addStorage(
        makeBox(id, doorSize, { x: st.x, y: st.y, z: st.z - 0.02 }, storageMeshMat, {
          wrap: true,
          faceUV: makeWorldBoxUVs(doorSize, 0.45, 0.45, { vMin: 0, vMax: doorSize.y / 0.45 }),
          inkEdges: 0.65,
        })
      );
      for (const bxOff of [-0.3, 0, 0.3]) {
        addStorage(
          makeBox(`${id}_bar_${Math.round(bxOff * 100)}`, { x: 0.045, y: st.height - 0.1, z: 0.08 }, { x: st.x + bxOff, y: st.y, z: st.z - 0.04 }, storageBarMat, {
            wrap: true,
          })
        );
      }
      addStorage(
        makeBox(`${id}_cross`, { x: st.width, y: 0.07, z: 0.085 }, { x: st.x, y: 1.12, z: st.z - 0.045 }, storageFrameMat, {
          wrap: true,
          inkEdges: 0.65,
        })
      );
      storagePadlock = addStorage(
        makeBox(`${id}_padlock`, { x: 0.09, y: 0.11, z: 0.06 }, { x: st.x - 0.34, y: 1.04, z: st.z - 0.08 }, storagePadlockMat, {
          inkEdges: 0.65,
        })
      );
      interactables.push({ id, label });
    }

    // --- Hotspot 4: bs_wall_speaker (Loa tường vách Đông, giữ nguyên vị trí (3.64, 2.35, 4.55)) ---
    {
      const id = 'bs_wall_speaker';
      const label = 'Loa tường';
      const promptText = 'Kiểm tra loa tường';
      const ws = BACKSTAGE_CONFIG.wallSpeaker;

      const spkBox = makeBox(id, { x: 0.24, y: 0.34, z: 0.28 }, { x: ws.x, y: ws.y, z: ws.z }, wallSpkBodyMat, {
        wrap: true,
        inkEdges: 0.72,
      });
      spkBox.rotation.z = 0.14;
      tagInteractable(spkBox, id, label, promptText);

      const grille = makeBox(`${id}_grille`, { x: 0.03, y: 0.26, z: 0.22 }, { x: ws.x - 0.125, y: ws.y - 0.015, z: ws.z }, wallSpkGrilleMat, {
        wrap: true,
        faceUV: boxFaceUV(3),
      });
      grille.rotation.z = 0.14;
      tagInteractable(grille, id, label, promptText);

      tagInteractable(
        makeBox(`${id}_mount`, { x: 0.08, y: 0.18, z: 0.12 }, { x: ws.x + 0.12, y: ws.y + 0.06, z: ws.z }, wallSpkMountMat, {
          wrap: true,
        }),
        id,
        label,
        promptText
      );
      const conduitPath = [
        new Vector3(ws.x + 0.08, ws.y - 0.16, ws.z + 0.06),
        new Vector3(ws.x + 0.11, 1.92, ws.z + 0.08),
        new Vector3(ws.x + 0.11, 1.54, ws.z + 0.08),
        new Vector3(ws.x + 0.06, 1.38, ws.z + 0.15),
      ];
      const conduit = CreateTube(`${id}_unplugged_wire`, { path: conduitPath, radius: 0.014, tessellation: 8 }, scene);
      conduit.material = wallSpkWireMat;
      conduit.checkCollisions = false;
      tagInteractable(track(conduit), id, label, promptText);

      tagInteractable(
        makeBox(`${id}_plug`, { x: 0.045, y: 0.07, z: 0.045 }, { x: ws.x + 0.06, y: 1.35, z: ws.z + 0.15 }, wallSpkPlugMat),
        id,
        label,
        promptText
      );
      interactables.push({ id, label });
    }

    // --- Helper dựng 3 cửa chuyển cảnh (vật liệu tách riêng tránh loang highlight) ---
    const doorMeshesById = {
      door_bs_to_booth: [],
      door_bs_to_dressing: [],
    };

    const buildDoor = (id, label, promptText, cfg, mats, axis) => {
      const isSouth = axis === 'south';
      const frameSize = isSouth
        ? { x: cfg.width + 0.18, y: cfg.height + 0.1, z: 0.08 }
        : { x: 0.08, y: cfg.height + 0.1, z: cfg.width + 0.18 };
      const leafSize = isSouth
        ? { x: cfg.width, y: cfg.height, z: 0.05 }
        : { x: 0.05, y: cfg.height, z: cfg.width };
      const inwardSign = axis === 'west' ? 1 : axis === 'east' ? -1 : 1;
      const leafPos = isSouth
        ? { x: cfg.x, y: cfg.y, z: cfg.z + 0.03 }
        : { x: cfg.x + inwardSign * 0.03, y: cfg.y, z: cfg.z };
      const handlePos = isSouth
        ? { x: cfg.x + 0.36, y: 1.0, z: cfg.z + 0.075 }
        : { x: cfg.x + inwardSign * 0.075, y: 1.0, z: cfg.z - 0.32 };

      const parts = [
        makeBox(`${id}_frame`, frameSize, { x: cfg.x, y: (cfg.height + 0.1) / 2, z: cfg.z }, mats.frame, { inkEdges: 0.75 }),
        makeBox(id, leafSize, leafPos, mats.leaf, { wrap: true, inkEdges: 0.7 }),
        makeBox(`${id}_handle`, { x: 0.05, y: 0.05, z: 0.05 }, handlePos, mats.brass),
      ];
      for (const part of parts) tagInteractable(part, id, label, promptText);
      if (doorMeshesById[id]) doorMeshesById[id].push(...parts);
      interactables.push({ id, label });
    };

    buildDoor(
      'door_bs_to_aud',
      'Cửa về Khán phòng',
      'Quay lại Khán phòng',
      BACKSTAGE_CONFIG.doors.auditorium,
      { frame: doorAudFrameMat, leaf: doorAudMat, brass: doorAudBrassMat },
      'south'
    );
    buildDoor(
      'door_bs_to_booth',
      'Cửa Phòng điều khiển',
      'Cửa Phòng điều khiển (Đang khóa)',
      BACKSTAGE_CONFIG.doors.booth,
      { frame: doorBoothFrameMat, leaf: doorBoothMat, brass: doorBoothBrassMat },
      'west'
    );
    buildDoor(
      'door_bs_to_dressing',
      'Cửa Phòng hóa trang',
      'Cửa Phòng hóa trang (Đang khóa)',
      BACKSTAGE_CONFIG.doors.dressing,
      { frame: doorDressingFrameMat, leaf: doorDressingMat, brass: doorDressingBrassMat },
      'east'
    );

    syncState = ({ storageUnlocked = false, boothUnlocked = false, dressingUnlocked = false } = {}) => {
      const storagePrompt = storageUnlocked ? 'Kiểm tra Kho hậu trường' : 'Kho hậu trường (Đang khóa)';
      for (const mesh of storageMeshes) {
        if (mesh.metadata) mesh.metadata.promptText = storagePrompt;
      }
      if (storagePadlock) storagePadlock.setEnabled(!storageUnlocked);

      const boothPrompt = boothUnlocked ? 'Mở cửa Phòng điều khiển' : 'Cửa Phòng điều khiển (Đang khóa)';
      for (const mesh of doorMeshesById.door_bs_to_booth) {
        if (mesh.metadata) mesh.metadata.promptText = boothPrompt;
      }

      const dressingPrompt = dressingUnlocked ? 'Mở cửa Phòng hóa trang' : 'Cửa Phòng hóa trang (Đang khóa)';
      for (const mesh of doorMeshesById.door_bs_to_dressing) {
        if (mesh.metadata) mesh.metadata.promptText = dressingPrompt;
      }
    };
    syncState(options);
  } catch (err) {
    dispose();
    throw err;
  }

  return {
    id: 'backstage',
    root,
    interactables,
    lights: {
      ambient,
      workLight,
      storageLight,
    },
    syncState,
    dispose,
  };
}
