// Hậu trường 3D (tái dùng texture foyer/auditorium + DynamicTexture, 0 file ảnh mới).
// Hệ tọa độ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder';
import { CreateTube } from '@babylonjs/core/Meshes/Builders/tubeBuilder';
import '@babylonjs/core/Particles/particleSystemComponent';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import {
  boxFaceUV,
  createNoiseSurfaceTexture,
  createPaperTexture,
  loadTex,
  makeWorldBoxUVs,
} from '../texture-utils.js';
import {
  addPendant,
  addRoomCrown,
  buildDoor,
  createDoorPanelTexture,
  createRoomTracker,
  createWainscotBuilder,
  saveRoomAtmosphere,
} from '../room-utils.js';
import {
  addCatenaryCable,
  addFloorContactShadow,
  addVietnameseWallSwitch,
  createGrimeStripTexture,
  createRoomDustMotes,
  createVolumetricCone,
} from '../atmosphere.js';
import { getSharedNormalTexture } from '../pbr-materials.js';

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
const FONT_VN = '"Segoe UI", Arial, sans-serif';

function drawSteelMesh(ctx, w, h) {
  ctx.strokeStyle = 'rgba(138, 150, 168, 0.72)';
  ctx.lineWidth = 4.5;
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
  ctx.strokeStyle = 'rgba(18, 22, 28, 0.72)';
  ctx.lineWidth = 2;
  for (let i = -h; i < w + h; i += step) {
    ctx.beginPath();
    ctx.moveTo(i + 2.5, 0);
    ctx.lineTo(i + h + 2.5, h);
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
  const externalLighting = Boolean(options.externalLighting);
  const reducedMotion = Boolean(options.reducedMotion);
  const offset = options.offset || { x: 0, y: 0, z: 0 };
  const root = new TransformNode('room_backstage', scene);
  root.position.set(offset.x || 0, offset.y || 0, offset.z || 0);
  if (offset.rotY) root.rotation.y = offset.rotY;
  const {
    childNodes,
    textures,
    lights,
    interactables,
    track,
    makeMaterial,
    tagInteractable,
    makeBox,
    disposeResources,
  } = createRoomTracker(scene, root);
  const atmosphere = !externalLighting ? saveRoomAtmosphere(scene) : null;
  let disposed = false;
  let dressingDoorAnimObserver = null;
  let boothDoorAnimObserver = null;
  const extraDisposables = [];

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    for (const d of extraDisposables) d?.dispose?.();
    extraDisposables.length = 0;
    if (dressingDoorAnimObserver) {
      scene.onBeforeRenderObservable.remove(dressingDoorAnimObserver);
      dressingDoorAnimObserver = null;
    }
    if (boothDoorAnimObserver) {
      scene.onBeforeRenderObservable.remove(boothDoorAnimObserver);
      boothDoorAnimObserver = null;
    }
    atmosphere?.restore();
    disposeResources();
  };

  let ambient = null;
  let workLight = null;
  let storageLight = null;
  let boothDoor = null;
  let dressingDoor = null;
  let setAudDoorPlug = () => {};
  let setBoothWallPlug = () => {};
  let setDressingWallPlug = () => {};
  let syncState = () => {};

  try {
    if (!externalLighting) {
      atmosphere?.apply({ fogDensity: 0.028, fogColor: BACKSTAGE_FOG, clearColor: BACKSTAGE_CLEAR });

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
    }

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
        baseHex: '#353c48',
        stainColors: ['rgba(16, 20, 26, 0.34)', 'rgba(116, 128, 146, 0.16)'],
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
    const doorPanelTex = createDoorPanelTexture(
      scene,
      'bs_door_panel_tex',
      { isDisposed: () => disposed },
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

    const shelfWoodMat = makeMaterial('bs_shelf_wood_mat', '#ab8666', null, [0.008, 0.006, 0.004]);
    shelfWoodMat.diffuseTexture = woodPlankTex;
    shelfWoodMat.bumpTexture = woodPlankNormTex;
    shelfWoodMat.bumpTexture.level = 0.12;

    const crateMat = makeMaterial('bs_crate_mat', '#b48d6a', null, [0.006, 0.005, 0.004]);
    crateMat.diffuseTexture = woodPlankTex;
    crateMat.bumpTexture = woodPlankNormTex;
    crateMat.bumpTexture.level = 0.12;

    const crateDarkMat = makeMaterial('bs_crate_dark_mat', '#927056', null, [0.006, 0.005, 0.004]);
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
    // Authentic dark matte braided rubber wire (removes glowing blue wire glitch in truoc-8)
    const propWireMat = makeMaterial('bs_prop_wire_mat', '#161618', null, [0.02, 0.02, 0.02]);

    const keyCabWoodMat = makeMaterial('bs_key_cab_wood_mat', '#7c5a42', null, [0.008, 0.006, 0.004]);
    keyCabWoodMat.diffuseTexture = wainscotTex;
    const keyDoorMat = makeMaterial('bs_key_door_mat', '#6e4e3a', null, [0.008, 0.006, 0.004]);
    keyDoorMat.diffuseTexture = wainscotTex;
    const keyBrassMat = makeMaterial('bs_key_brass_mat', '#9a763a', null, [0.14, 0.11, 0.06]);
    keyBrassMat.roughness = 0.42;
    const keyBookMat = makeMaterial('bs_key_book_mat', '#5c3127');
    const keyPaperMat = makeMaterial('bs_key_paper_mat', '#dfd4bc', '#16110a', [0, 0, 0]);
    keyPaperMat.diffuseTexture = keyLogTex;
    const keyRibbonMat = makeMaterial('bs_key_ribbon_mat', '#801f26', '#1e0608', [0, 0, 0]);

    // Weathered galvanized steel cage with clear metallic rim & specular readability (fixes crushed-black cage in qa1-8!)
    const storageFrameMat = makeMaterial('bs_storage_frame_mat', '#7c8696', null, [0.04, 0.04, 0.045]);
    storageFrameMat.diffuseTexture = darkMetalTex;
    storageFrameMat.metallic = 0.62;
    storageFrameMat.roughness = 0.42;
    storageFrameMat.environmentIntensity = 1.45;
    const storageMeshMat = makeMaterial('bs_storage_slat_mat', '#aab6c8', null, [0.04, 0.04, 0.048]);
    storageMeshMat.diffuseTexture = steelMeshTex;
    storageMeshMat.metallic = 0.58;
    storageMeshMat.roughness = 0.40;
    storageMeshMat.environmentIntensity = 1.45;
    const storageBarMat = makeMaterial('bs_storage_bar_mat', '#96a2b4', null, [0.04, 0.04, 0.045]);
    storageBarMat.diffuseTexture = darkMetalTex;
    storageBarMat.metallic = 0.68;
    storageBarMat.roughness = 0.36;
    storageBarMat.environmentIntensity = 1.5;
    const storagePadlockMat = makeMaterial('bs_storage_padlock_mat', '#bf984e', null, [0.18, 0.14, 0.08]);

    const wallSpkBodyMat = makeMaterial('bs_wall_spk_body_mat', '#7c828c', null, [0.03, 0.03, 0.035]);
    wallSpkBodyMat.diffuseTexture = darkMetalTex;
    const wallSpkGrilleMat = makeMaterial('bs_wall_spk_grille_mat', '#a2a9b4', null, [0.02, 0.02, 0.025]);
    wallSpkGrilleMat.diffuseTexture = speakerGrilleTex;
    const wallSpkMountMat = makeMaterial('bs_wall_spk_mount_mat', '#888e98', null, [0.025, 0.025, 0.03]);
    wallSpkMountMat.diffuseTexture = darkMetalTex;
    const wallSpkWireMat = makeMaterial('bs_wall_spk_wire_mat', '#161618', null, [0.02, 0.02, 0.02]);
    const wallSpkPlugMat = makeMaterial('bs_wall_spk_plug_mat', '#a88446', null, [0.18, 0.14, 0.08]);

    const doorAudMat = makeMaterial('bs_door_aud_mat', '#8c584e', null, [0.01, 0.008, 0.006]);
    doorAudMat.diffuseTexture = doorPanelTex;
    const doorAudBrassMat = makeMaterial('bs_door_aud_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);

    const doorBoothMat = makeMaterial('bs_door_booth_mat', '#9aa2ad', null, [0.03, 0.03, 0.035]);
    doorBoothMat.diffuseTexture = darkMetalTex;
    const doorBoothBrassMat = makeMaterial('bs_door_booth_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);
    const bsBoothPlugMat = makeMaterial('bs_booth_door_plug_mat', '#2e333c', null, [0.02, 0.02, 0.025]);

    const doorDressingMat = makeMaterial('bs_door_dressing_mat', '#96745c', null, [0.01, 0.008, 0.006]);
    doorDressingMat.diffuseTexture = doorPanelTex;
    const doorDressingBrassMat = makeMaterial('bs_door_dressing_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);
    const bsDressingPlugMat = makeMaterial('bs_dressing_door_plug_mat', '#4d3a2d', null, [0.008, 0.006, 0.005]);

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

    // Khoét tường Nam (Khán phòng), tường Đông (Hóa trang), và tường Tây (Phòng điều khiển)
    const southDepth = 0.1;
    const southZ = zMin - southDepth / 2;
    const eastDepth = 0.1;
    const eastX = xMax + eastDepth / 2;
    const westDepth = 0.1;
    const westX = xMin - westDepth / 2;
    const snXStart = xMin - westDepth;
    const snXEnd = xMax + eastDepth;

    {
      const audCfg = BACKSTAGE_CONFIG.doors.auditorium;
      const audX0 = audCfg.x - audCfg.width / 2;
      const audX1 = audCfg.x + audCfg.width / 2;
      const southSegUV = (segX0, segX1, segY0, segY1) =>
        makeWorldBoxUVs(
          { x: segX1 - segX0, y: segY1 - segY0, z: southDepth },
          2.8,
          height - wh,
          {
            vMin: (segY0 - wh) / (height - wh),
            vMax: (segY1 - wh) / (height - wh),
            uOffset: 0.11 + (segX0 - snXStart) / 2.8,
          }
        );

      makeBox(
        'bs_wall_south_west',
        { x: audX0 - snXStart, y: height, z: southDepth },
        { x: (snXStart + audX0) / 2, y: cy, z: southZ },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: southSegUV(snXStart, audX0, yMin, yMax) }
      );
      makeBox(
        'bs_wall_south_east',
        { x: snXEnd - audX1, y: height, z: southDepth },
        { x: (audX1 + snXEnd) / 2, y: cy, z: southZ },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: southSegUV(audX1, snXEnd, yMin, yMax) }
      );
      const audLintelH = yMax - audCfg.height;
      makeBox(
        'bs_wall_south_lintel',
        { x: audCfg.width, y: audLintelH, z: southDepth },
        { x: audCfg.x, y: audCfg.height + audLintelH / 2, z: southZ },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: southSegUV(audX0, audX1, audCfg.height, yMax) }
      );
    }

    const northTrimmedSize = { x: snXEnd - snXStart, y: height, z: t };
    makeBox('bs_wall_north', northTrimmedSize, { x: (snXStart + snXEnd) / 2, y: cy, z: zMax + t / 2 }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: wallUV(northTrimmedSize, 0.47),
    });
    {
      const btCfg = BACKSTAGE_CONFIG.doors.booth;
      const btZ0 = btCfg.z - btCfg.width / 2;
      const btZ1 = btCfg.z + btCfg.width / 2;
      const westSegUV = (segZ0, segZ1, segY0, segY1) =>
        makeWorldBoxUVs(
          { x: westDepth, y: segY1 - segY0, z: segZ1 - segZ0 },
          2.8,
          height - wh,
          {
            vMin: (segY0 - wh) / (height - wh),
            vMax: (segY1 - wh) / (height - wh),
            uOffset: 0.29 + (segZ0 - zMin) / 2.8,
          }
        );

      makeBox(
        'bs_wall_west_south',
        { x: westDepth, y: height, z: btZ0 - zMin },
        { x: westX, y: cy, z: (zMin + btZ0) / 2 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: westSegUV(zMin, btZ0, yMin, yMax) }
      );
      makeBox(
        'bs_wall_west_north',
        { x: westDepth, y: height, z: zMax - btZ1 },
        { x: westX, y: cy, z: (btZ1 + zMax) / 2 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: westSegUV(btZ1, zMax, yMin, yMax) }
      );
      const btLintelH = yMax - btCfg.height;
      makeBox(
        'bs_wall_west_lintel',
        { x: westDepth, y: btLintelH, z: btCfg.width },
        { x: westX, y: btCfg.height + btLintelH / 2, z: btCfg.z },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: westSegUV(btZ0, btZ1, btCfg.height, yMax) }
      );
    }

    {
      const drCfg = BACKSTAGE_CONFIG.doors.dressing;
      const drZ0 = drCfg.z - drCfg.width / 2;
      const drZ1 = drCfg.z + drCfg.width / 2;
      const eastSegUV = (segZ0, segZ1, segY0, segY1) =>
        makeWorldBoxUVs(
          { x: eastDepth, y: segY1 - segY0, z: segZ1 - segZ0 },
          2.8,
          height - wh,
          {
            vMin: (segY0 - wh) / (height - wh),
            vMax: (segY1 - wh) / (height - wh),
            uOffset: 0.73 + (segZ0 - zMin) / 2.8,
          }
        );

      makeBox(
        'bs_wall_east_south',
        { x: eastDepth, y: height, z: drZ0 - zMin },
        { x: eastX, y: cy, z: (zMin + drZ0) / 2 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: eastSegUV(zMin, drZ0, yMin, yMax) }
      );
      makeBox(
        'bs_wall_east_north',
        { x: eastDepth, y: height, z: zMax - drZ1 },
        { x: eastX, y: cy, z: (drZ1 + zMax) / 2 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: eastSegUV(drZ1, zMax, yMin, yMax) }
      );
      const drLintelH = yMax - drCfg.height;
      makeBox(
        'bs_wall_east_lintel',
        { x: eastDepth, y: drLintelH, z: drCfg.width },
        { x: eastX, y: drCfg.height + drLintelH / 2, z: drCfg.z },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: eastSegUV(drZ0, drZ1, drCfg.height, yMax) }
      );
    }

    // Lam chân tường ngắt gọn tại 3 cửa + khung kho hậu trường
    const { addWainscot } = createWainscotBuilder(makeBox, {
      height: wh,
      panelMat: wainscotMat,
      trimMat,
      tileW: 2.0,
      capHeight: 0.05,
      baseHeight: 0.12,
    });
    addWainscot('bs_ws_south_l', (-3.8 - 0.62) / 2, zMin + 0.015, 3.18, 'x');
    addWainscot('bs_ws_south_r', (0.62 + 3.8) / 2, zMin + 0.015, 3.18, 'x');
    addWainscot('bs_ws_west_s', xMin + 0.015, 1.83 / 2, 1.83, 'z');
    addWainscot('bs_ws_west_n', xMin + 0.015, (2.97 + 6.0) / 2, 3.03, 'z');
    addWainscot('bs_ws_east_s', xMax - 0.015, 2.23 / 2, 2.23, 'z');
    addWainscot('bs_ws_east_n', xMax - 0.015, (3.37 + 6.0) / 2, 2.63, 'z');
    addWainscot('bs_ws_north_l', (-3.8 + 1.41) / 2, zMax - 0.015, 5.21, 'x');
    addWainscot('bs_ws_north_r', (2.69 + 3.8) / 2, zMax - 0.015, 1.11, 'x');

    // Phào trần & 2 dầm thép treo dàn đèn áp trần (y = 3.68)
    addRoomCrown(makeBox, 'bs', BACKSTAGE_CONFIG.bounds, trimMat, { depth: 0.08, height: 0.14, inkEdges: 0.65 });
    makeBox('bs_beam_1', { x: width, y: 0.18, z: 0.2 }, { x: cx, y: 3.68, z: 1.9 }, beamMat, { wrap: true, inkEdges: 0.72 });
    makeBox('bs_beam_2', { x: width, y: 0.18, z: 0.2 }, { x: cx, y: 3.68, z: 4.1 }, beamMat, { wrap: true, inkEdges: 0.72 });

    // 2 chao đèn treo trần tương ứng 2 PointLight
    const bsPendantOpts = {
      stemMat: lampStemMat,
      shadeMat: lampShadeMat,
      stemDiameter: 0.04,
      shadeTop: 0.14,
      shadeBottom: 0.36,
      shadeHeight: 0.11,
    };
    addPendant(scene, track, 'bs_pendant_work', BACKSTAGE_CONFIG.workLight, yMax, bsPendantOpts);
    addPendant(scene, track, 'bs_pendant_storage', BACKSTAGE_CONFIG.storageLight, yMax, bsPendantOpts);

    // Prompt 10, 36, 39, 70 & 90: Volumetric worklamp shafts, sagging stage rigging cables, coiled hemp rope, VN switch, grime & dust
    {
      extraDisposables.push(
        createVolumetricCone(scene, {
          name: 'bs_work_vol_cone',
          parent: root,
          position: { x: BACKSTAGE_CONFIG.workLight.x, y: 1.95, z: BACKSTAGE_CONFIG.workLight.z },
          topDiameter: 0.36,
          bottomDiameter: 3.8,
          height: 3.15,
          color: '#ffd082',
          opacity: 0.11,
        })
      );
      extraDisposables.push(
        createVolumetricCone(scene, {
          name: 'bs_storage_vol_cone',
          parent: root,
          position: { x: BACKSTAGE_CONFIG.storageLight.x, y: 1.95, z: BACKSTAGE_CONFIG.storageLight.z },
          topDiameter: 0.36,
          bottomDiameter: 3.2,
          height: 3.15,
          color: '#e8c488',
          opacity: 0.08,
        })
      );
      const bsDustEmitter = new TransformNode('bs_dust_emitter', scene);
      bsDustEmitter.parent = root;
      bsDustEmitter.position.set(0, 2.0, 3.2);
      childNodes.push(bsDustEmitter);
      const bsDust = createRoomDustMotes(scene, {
        name: 'bs_dust',
        emitter: bsDustEmitter,
        minEmitBox: new Vector3(-3.0, -1.2, -2.2),
        maxEmitBox: new Vector3(3.0, 1.2, 2.2),
        capacity: 100,
        emitRate: 13,
        minSize: 0.012,
        maxSize: 0.032,
        reducedMotion,
      });
      bsDust.ps.isLocal = true;
      extraDisposables.push(bsDust);

      const bsCableMat = makeMaterial('bs_overhead_cable_mat', '#222428');
      addCatenaryCable(scene, track, 'bs_beam_cable_1', { x: -2.4, y: 3.60, z: 1.9 }, { x: -2.1, y: 3.60, z: 4.1 }, bsCableMat, { sag: 0.28, radius: 0.013 });
      addCatenaryCable(scene, track, 'bs_beam_cable_2', { x: 1.4, y: 3.60, z: 1.9 }, { x: 1.9, y: 3.60, z: 4.1 }, bsCableMat, { sag: 0.34, radius: 0.013 });
      // Overhead stage cable swooping between wall junction boxes on north wall
      addCatenaryCable(scene, track, 'bs_north_wall_cable', { x: -2.8, y: 2.92, z: 5.95 }, { x: 1.2, y: 2.92, z: 5.95 }, bsCableMat, { sag: 0.28, radius: 0.013 });

      // Coiled aged dusty hemp stage rigging rope + vertical fly-system lines tied off onto pin rail!
      const ropeMat = makeMaterial('bs_hemp_rope_mat', '#261d14');
      ropeMat.metallicTexture = null;
      ropeMat.metallic = 0.0;
      ropeMat.roughness = 0.98;
      ropeMat.directIntensity = 0.36;
      ropeMat.specularIntensity = 0.08;
      ropeMat.environmentIntensity = 0.16;
      ropeMat.diffuseTexture = woodPlankTex;
      ropeMat.bumpTexture = getSharedNormalTexture(scene, 'velvet');
      ropeMat.bumpTexture.level = 0.72;
      for (let ri = 0; ri < 3; ri++) {
        const coil = CreateTorus(`bs_rope_coil_${ri}`, { diameter: 0.42 - ri * 0.055, thickness: 0.042, tessellation: 18 }, scene);
        coil.position.set(1.18, 0.022 + ri * 0.036, 3.85);
        coil.material = ropeMat;
        coil.isPickable = false;
        coil.checkCollisions = false;
        track(coil);
      }
      addFloorContactShadow(scene, track, makeMaterial, textures, 'bs_rope_coil_shadow', { x: 1.18, y: 0.005, z: 3.85 }, 0.62, 0.62, 0.48);

      // 3 vertical hemp fly-rigging lines descending to pin rail with wooden belaying pins & tie-off coils
      makeBox('bs_pinrail_bar', { x: 0.62, y: 0.075, z: 0.11 }, { x: 3.09, y: 1.12, z: 5.88 }, shelfWoodMat, { isPickable: false });
      for (let fl = 0; fl < 3; fl++) {
        const rx = 2.95 + fl * 0.14;
        const flyRope = CreateCylinder(`bs_fly_rope_${fl}`, { diameter: 0.017, height: 2.66, tessellation: 8 }, scene);
        flyRope.position.set(rx, 2.45, 5.88);
        flyRope.material = ropeMat;
        flyRope.isPickable = false;
        flyRope.checkCollisions = false;
        track(flyRope);
        const pin = CreateCylinder(`bs_belay_pin_${fl}`, { diameterTop: 0.024, diameterBottom: 0.016, height: 0.24, tessellation: 8 }, scene);
        pin.position.set(rx, 1.15, 5.85);
        pin.material = shelfWoodMat;
        pin.isPickable = false;
        pin.checkCollisions = false;
        track(pin);
        const tieCoil = CreateTorus(`bs_pin_tie_${fl}`, { diameter: 0.085, thickness: 0.018, tessellation: 12 }, scene);
        tieCoil.rotation.x = Math.PI / 2;
        tieCoil.position.set(rx, 1.07, 5.84);
        tieCoil.material = ropeMat;
        tieCoil.isPickable = false;
        tieCoil.checkCollisions = false;
        track(tieCoil);
      }

      // Exposed matte-iron electrical conduit pipes anchored cleanly corner-to-corner with junction boxes & saddle clamps
      const bsConduitMat = makeMaterial('bs_vn_conduit_dark_mat', '#323842');
      bsConduitMat.metallicTexture = null;
      bsConduitMat.metallic = 0.42;
      bsConduitMat.roughness = 0.80;
      bsConduitMat.specularIntensity = 0.22;
      bsConduitMat.environmentIntensity = 0.35;
      const bsBakeliteMat = makeMaterial('bs_vn_bakelite_box', '#1c1a19');
      makeBox('bs_north_conduit_l', { x: 0.022, y: 1.72, z: 0.022 }, { x: -0.34, y: 2.86, z: 5.96 }, bsConduitMat, { isPickable: false });
      makeBox('bs_north_conduit_r', { x: 0.022, y: 1.72, z: 0.022 }, { x: 0.04, y: 2.86, z: 5.96 }, bsConduitMat, { isPickable: false });
      makeBox('bs_north_conduit_h', { x: 7.45, y: 0.022, z: 0.022 }, { x: 0.0, y: 2.92, z: 5.96 }, bsConduitMat, { isPickable: false });
      for (const jx of [-2.8, -0.34, 0.04, 1.2]) {
        makeBox(`bs_north_jbox_${Math.round((jx + 4) * 10)}`, { x: 0.095, y: 0.095, z: 0.048 }, { x: jx, y: 2.92, z: 5.95 }, bsBakeliteMat, { isPickable: false });
      }
      for (const cxClamp of [-3.4, -1.6, 2.4, 3.4]) {
        makeBox(`bs_north_clamp_${Math.round((cxClamp + 4) * 10)}`, { x: 0.022, y: 0.048, z: 0.032 }, { x: cxClamp, y: 2.92, z: 5.96 }, bsConduitMat, { isPickable: false });
      }
      addVietnameseWallSwitch(makeBox, 'bs_sw_aud', { x: 0.84, y: 1.32, z: 0.02 }, 'z+', {
        metalMat: bsConduitMat,
        bakeliteMat: bsBakeliteMat,
        brassMat: keyBrassMat,
        ceilingY: yMax - 0.14,
      });

      const grimeTex = createGrimeStripTexture(scene, 'bs_grime_tex', { maxAlpha: 0.36 }, textures);
      const grimeMat = makeMaterial('bs_grime_mat', '#ffffff', null, [0, 0, 0], 1, { skipEmissiveBoost: true });
      grimeMat.diffuseTexture = grimeTex;
      grimeMat.useAlphaFromDiffuseTexture = true;
      grimeMat.disableDepthWrite = true;
      const gpN = CreatePlane('bs_grime_north', { width: width - 0.2, height: 0.32 }, scene);
      gpN.position.set(cx, 0.16, zMax - 0.036);
      gpN.material = grimeMat;
      gpN.isPickable = false;
      gpN.checkCollisions = false;
      track(gpN);

      // Grounded floor contact shadows under backstage furniture
      addFloorContactShadow(scene, track, makeMaterial, textures, 'bs_prop_cab_shadow', { x: BACKSTAGE_CONFIG.propCabinet.x, y: 0.006, z: BACKSTAGE_CONFIG.propCabinet.z }, 1.75, 0.96, 0.56);
      addFloorContactShadow(scene, track, makeMaterial, textures, 'bs_crate_shadow', { x: 2.95, y: 0.006, z: 0.85 }, 1.15, 0.98, 0.54);
      addFloorContactShadow(scene, track, makeMaterial, textures, 'bs_shelf_shadow', { x: BACKSTAGE_CONFIG.propShelf.x, y: 0.006, z: BACKSTAGE_CONFIG.propShelf.z }, 0.88, 2.0, 0.54);
      addFloorContactShadow(scene, track, makeMaterial, textures, 'bs_keytable_shadow', { x: BACKSTAGE_CONFIG.keyCabinet.x, y: 0.006, z: 5.76 }, 1.05, 0.52, 0.50);
    }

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
      // Sturdy thickened table legs + cross stretcher brace (fixes skinny table legs)
      makeBox(`${id}_leg_l`, { x: 0.075, y: 0.93, z: 0.28 }, { x: kc.x - 0.36, y: 0.465, z: 5.76 }, keyCabWoodMat, {
        checkCollisions: true,
        wrap: true,
      });
      makeBox(`${id}_leg_r`, { x: 0.075, y: 0.93, z: 0.28 }, { x: kc.x + 0.36, y: 0.465, z: 5.76 }, keyCabWoodMat, {
        checkCollisions: true,
        wrap: true,
      });
      makeBox(`${id}_brace`, { x: 0.68, y: 0.055, z: 0.055 }, { x: kc.x, y: 0.24, z: 5.82 }, keyCabWoodMat, {
        checkCollisions: false,
        wrap: true,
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
      // Sculpted padlock body + arched steel shackle
      const padlockNode = new TransformNode(`${id}_padlock_root`, scene);
      padlockNode.parent = root;
      childNodes.push(padlockNode);
      addStorage(
        makeBox(`${id}_padlock`, { x: 0.088, y: 0.092, z: 0.048 }, { x: st.x - 0.34, y: 1.03, z: st.z - 0.082 }, storagePadlockMat, {
          parent: padlockNode,
          inkEdges: 0.65,
        })
      );
      const shackle = CreateTorus(`${id}_padlock_shackle`, { diameter: 0.064, thickness: 0.014, tessellation: 14 }, scene);
      shackle.position.set(st.x - 0.34, 1.088, st.z - 0.082);
      shackle.material = storageBarMat;
      shackle.checkCollisions = false;
      addStorage(track(shackle, padlockNode));
      storagePadlock = padlockNode;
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

    // --- Cửa 1: door_bs_to_aud (khung rỗng + bs_aud_door_plug_root tương tác được khi Khán phòng chưa gắn) ---
    {
      const id = 'door_bs_to_aud';
      const label = 'Cửa về Khán phòng';
      const promptText = 'Mở cửa về Khán phòng';
      const cfg = BACKSTAGE_CONFIG.doors.auditorium;
      const halfW = cfg.width / 2;

      makeBox(`${id}_trim_l`, { x: 0.095, y: cfg.height + 0.1, z: 0.05 }, { x: cfg.x - halfW - 0.0475, y: (cfg.height + 0.1) / 2, z: zMin + 0.025 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_r`, { x: 0.095, y: cfg.height + 0.1, z: 0.05 }, { x: cfg.x + halfW + 0.0475, y: (cfg.height + 0.1) / 2, z: zMin + 0.025 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_t`, { x: cfg.width + 0.19, y: 0.1, z: 0.06 }, { x: cfg.x, y: cfg.height + 0.05, z: zMin + 0.03 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });

      const plugRoot = new TransformNode('bs_aud_door_plug_root', scene);
      plugRoot.parent = root;
      childNodes.push(plugRoot);

      const plugLeaf = makeBox(
        'bs_aud_door_plug',
        { x: cfg.width, y: cfg.height, z: 0.1 },
        { x: cfg.x, y: cfg.height / 2, z: -0.05 },
        doorAudMat,
        { parent: plugRoot, wrap: true, checkCollisions: true, isPickable: true, inkEdges: 0.7 }
      );
      tagInteractable(plugLeaf, id, label, promptText);

      const plugHandle = makeBox(
        'bs_aud_door_plug_handle',
        { x: 0.05, y: 0.05, z: 0.05 },
        { x: cfg.x + 0.36, y: 0.98, z: 0.025 },
        doorAudBrassMat,
        { parent: plugRoot, isPickable: true }
      );
      tagInteractable(plugHandle, id, label, promptText);

      const plugMeshes = [plugLeaf, plugHandle];
      setAudDoorPlug = (enabled) => {
        const on = Boolean(enabled);
        plugRoot.setEnabled(on);
        for (const m of plugMeshes) {
          m.setEnabled(on);
          m.isPickable = on;
          m.checkCollisions = on && m === plugLeaf;
        }
      };
      setAudDoorPlug(true);
      interactables.push({ id, label });
    }

    // --- Cửa 2: door_bs_to_booth (Tây, bản lề Bắc mở +PI/2 vào -X chiếu nghỉ cầu thang kỹ thuật) ---
    {
      const id = 'door_bs_to_booth';
      const label = 'Cửa Phòng điều khiển';
      const cfg = BACKSTAGE_CONFIG.doors.booth;
      const halfW = cfg.width / 2;

      makeBox(`${id}_jamb_s`, { x: 0.24, y: cfg.height, z: 0.032 }, { x: -3.9, y: cfg.height / 2, z: cfg.z - halfW - 0.014 }, trimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${id}_jamb_n`, { x: 0.24, y: cfg.height, z: 0.032 }, { x: -3.9, y: cfg.height / 2, z: cfg.z + halfW + 0.014 }, trimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${id}_jamb_t`, { x: 0.24, y: 0.036, z: cfg.width + 0.064 }, { x: -3.9, y: cfg.height + 0.016, z: cfg.z }, trimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${id}_sill`, { x: 0.22, y: 0.008, z: cfg.width }, { x: -3.9, y: 0.004, z: cfg.z }, trimMat, { checkCollisions: false, isPickable: false });

      makeBox(`${id}_trim_s`, { x: 0.05, y: cfg.height + 0.1, z: 0.095 }, { x: -3.775, y: (cfg.height + 0.1) / 2, z: cfg.z - halfW - 0.0475 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_n`, { x: 0.05, y: cfg.height + 0.1, z: 0.095 }, { x: -3.775, y: (cfg.height + 0.1) / 2, z: cfg.z + halfW + 0.0475 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_t`, { x: 0.06, y: 0.1, z: cfg.width + 0.19 }, { x: -3.77, y: cfg.height + 0.05, z: cfg.z }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });

      const floorBridge = makeBox(
        `${id}_floor_bridge`,
        { x: 0.36, y: 0.2, z: 1.25 },
        { x: -3.9, y: -0.1, z: cfg.z },
        trimMat,
        { checkCollisions: true, isPickable: false }
      );
      floorBridge.isVisible = false;
      floorBridge.metadata = { isCollider: true };

      const doorMeshes = [];
      const registerDoorMesh = (mesh) => {
        tagInteractable(mesh, id, label, 'Cửa Phòng điều khiển (Đang khóa)');
        doorMeshes.push(mesh);
        return mesh;
      };

      const leafW = 0.93;
      const leafH = 2.08;
      const leafD = 0.044;
      const hingePivot = new TransformNode(`${id}_hinge`, scene);
      hingePivot.parent = root;
      hingePivot.position.set(-3.9, 0, 2.865);
      childNodes.push(hingePivot);

      registerDoorMesh(
        makeBox(
          id,
          { x: leafD, y: leafH, z: leafW },
          { x: leafD / 2, y: leafH / 2, z: -leafW / 2 },
          doorBoothMat,
          { parent: hingePivot, wrap: true, checkCollisions: false, inkEdges: 0.65 }
        )
      );
      // Tay nắm sau x ∈ [-3.938, -3.900], chừa khe 10 mm trước bs_booth_door_plug (x ∈ [-3.964, -3.948]).
      registerDoorMesh(makeBox(`${id}_handle_front`, { x: 0.038, y: 0.05, z: 0.05 }, { x: 0.063, y: 1.0, z: -0.785 }, doorBoothBrassMat, { parent: hingePivot, checkCollisions: false }));
      registerDoorMesh(makeBox(`${id}_handle_back`, { x: 0.038, y: 0.05, z: 0.05 }, { x: -0.019, y: 1.0, z: -0.785 }, doorBoothBrassMat, { parent: hingePivot, checkCollisions: false }));

      const doorCollider = makeBox(
        `${id}_collider`,
        { x: 0.16, y: cfg.height, z: 0.99 },
        { x: -3.88, y: cfg.height / 2, z: cfg.z },
        trimMat,
        { checkCollisions: true, isPickable: false }
      );
      doorCollider.isVisible = false;
      doorCollider.metadata = { isCollider: true };

      const btWallPlug = makeBox(
        'bs_booth_door_plug',
        { x: 0.016, y: cfg.height, z: cfg.width },
        { x: -3.956, y: cfg.height / 2, z: cfg.z },
        bsBoothPlugMat,
        { checkCollisions: true, isPickable: true }
      );
      tagInteractable(btWallPlug, id, label, 'Cửa Phòng điều khiển (Đang khóa)');

      setBoothWallPlug = (enabled) => {
        const on = Boolean(enabled);
        btWallPlug.setEnabled(on);
        btWallPlug.checkCollisions = on;
        btWallPlug.isPickable = on;
      };
      setBoothWallPlug(true);

      let targetOpen = false;
      let progress = 0;
      const duration = reducedMotion ? 0.15 : 0.85;
      const applyAngle = (p) => {
        const eased = p * p * (3 - 2 * p);
        hingePivot.rotation.y = (Math.PI / 2) * eased;
      };
      applyAngle(0);

      boothDoorAnimObserver = scene.onBeforeRenderObservable.add(() => {
        const target = targetOpen ? 1 : 0;
        if (progress === target) return;
        const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
        const step = dt / duration;
        progress = target > progress ? Math.min(1, progress + step) : Math.max(0, progress - step);
        applyAngle(progress);
      });

      boothDoor = {
        setOpen: (open, { immediate = false } = {}) => {
          targetOpen = Boolean(open);
          if (targetOpen) {
            doorCollider.checkCollisions = false;
            doorCollider.setEnabled(false);
          } else {
            doorCollider.setEnabled(true);
            doorCollider.checkCollisions = true;
          }
          if (immediate) {
            progress = targetOpen ? 1 : 0;
            applyAngle(progress);
          }
        },
        isOpen: () => targetOpen,
        getProgress: () => progress,
        setPrompt: (promptText) => {
          const meta = { interactId: id, label, ...(promptText ? { promptText } : {}) };
          for (const mesh of doorMeshes) mesh.metadata = { ...meta };
          btWallPlug.metadata = { ...meta };
        },
        hinge: hingePivot,
        collider: doorCollider,
      };
      interactables.push({ id, label });
    }

    // --- Cửa 3: door_bs_to_dressing (Đông, bản lề Bắc mở -X vào Hậu trường, tay nắm Nam) ---
    {
      const id = 'door_bs_to_dressing';
      const label = 'Cửa Phòng hóa trang';
      const cfg = BACKSTAGE_CONFIG.doors.dressing;
      const halfW = cfg.width / 2;

      makeBox(`${id}_jamb_s`, { x: 0.24, y: cfg.height, z: 0.032 }, { x: 3.9, y: cfg.height / 2, z: cfg.z - halfW - 0.014 }, trimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${id}_jamb_n`, { x: 0.24, y: cfg.height, z: 0.032 }, { x: 3.9, y: cfg.height / 2, z: cfg.z + halfW + 0.014 }, trimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${id}_jamb_t`, { x: 0.24, y: 0.036, z: cfg.width + 0.064 }, { x: 3.9, y: cfg.height + 0.016, z: cfg.z }, trimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${id}_sill`, { x: 0.22, y: 0.008, z: cfg.width }, { x: 3.9, y: 0.004, z: cfg.z }, trimMat, { checkCollisions: false, isPickable: false });

      makeBox(`${id}_trim_s`, { x: 0.05, y: cfg.height + 0.1, z: 0.095 }, { x: 3.775, y: (cfg.height + 0.1) / 2, z: cfg.z - halfW - 0.0475 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_n`, { x: 0.05, y: cfg.height + 0.1, z: 0.095 }, { x: 3.775, y: (cfg.height + 0.1) / 2, z: cfg.z + halfW + 0.0475 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_t`, { x: 0.06, y: 0.1, z: cfg.width + 0.19 }, { x: 3.77, y: cfg.height + 0.05, z: cfg.z }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });

      const floorBridge = makeBox(
        `${id}_floor_bridge`,
        { x: 0.36, y: 0.2, z: 1.25 },
        { x: 3.9, y: -0.1, z: cfg.z },
        trimMat,
        { checkCollisions: true, isPickable: false }
      );
      floorBridge.isVisible = false;
      floorBridge.metadata = { isCollider: true };

      const doorMeshes = [];
      const registerDoorMesh = (mesh) => {
        tagInteractable(mesh, id, label, 'Cửa Phòng hóa trang (Đang khóa)');
        doorMeshes.push(mesh);
        return mesh;
      };

      const leafW = 0.93;
      const leafH = 2.08;
      const leafD = 0.044;
      const hingePivot = new TransformNode(`${id}_hinge`, scene);
      hingePivot.parent = root;
      hingePivot.position.set(3.796, 0, 3.265);
      childNodes.push(hingePivot);

      registerDoorMesh(
        makeBox(
          id,
          { x: leafD, y: leafH, z: leafW },
          { x: leafD / 2, y: leafH / 2, z: -leafW / 2 },
          doorDressingMat,
          { parent: hingePivot, wrap: true, checkCollisions: false, inkEdges: 0.65 }
        )
      );
      // Tay nắm sau x ∈ [3.840, 3.878], chừa khe 6 mm trước bs_dressing_door_plug (x ∈ [3.884, 3.900]).
      registerDoorMesh(makeBox(`${id}_handle_front`, { x: 0.038, y: 0.05, z: 0.05 }, { x: -0.019, y: 1.0, z: -0.785 }, doorDressingBrassMat, { parent: hingePivot }));
      registerDoorMesh(makeBox(`${id}_handle_back`, { x: 0.038, y: 0.05, z: 0.05 }, { x: 0.063, y: 1.0, z: -0.785 }, doorDressingBrassMat, { parent: hingePivot }));

      const doorCollider = makeBox(
        `${id}_collider`,
        { x: 0.16, y: cfg.height, z: 0.99 },
        { x: 3.84, y: cfg.height / 2, z: cfg.z },
        trimMat,
        { checkCollisions: true, isPickable: false }
      );
      doorCollider.isVisible = false;
      doorCollider.metadata = { isCollider: true };

      const drWallPlug = makeBox(
        'bs_dressing_door_plug',
        { x: 0.016, y: cfg.height, z: cfg.width },
        { x: 3.892, y: cfg.height / 2, z: cfg.z },
        bsDressingPlugMat,
        { checkCollisions: true, isPickable: true }
      );
      tagInteractable(drWallPlug, id, label, 'Cửa Phòng hóa trang (Đang khóa)');

      setDressingWallPlug = (enabled) => {
        const on = Boolean(enabled);
        drWallPlug.setEnabled(on);
        drWallPlug.checkCollisions = on;
        drWallPlug.isPickable = on;
      };
      setDressingWallPlug(true);

      let targetOpen = false;
      let progress = 0;
      const duration = reducedMotion ? 0.15 : 0.85;
      const applyAngle = (p) => {
        const eased = p * p * (3 - 2 * p);
        hingePivot.rotation.y = (Math.PI / 2) * eased;
      };
      applyAngle(0);

      dressingDoorAnimObserver = scene.onBeforeRenderObservable.add(() => {
        const target = targetOpen ? 1 : 0;
        if (progress === target) return;
        const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
        const step = dt / duration;
        progress = target > progress ? Math.min(1, progress + step) : Math.max(0, progress - step);
        applyAngle(progress);
      });

      dressingDoor = {
        setOpen: (open, { immediate = false } = {}) => {
          targetOpen = Boolean(open);
          if (targetOpen) {
            doorCollider.checkCollisions = false;
            doorCollider.setEnabled(false);
          } else {
            doorCollider.setEnabled(true);
            doorCollider.checkCollisions = true;
          }
          if (immediate) {
            progress = targetOpen ? 1 : 0;
            applyAngle(progress);
          }
        },
        isOpen: () => targetOpen,
        getProgress: () => progress,
        setPrompt: (promptText) => {
          const meta = { interactId: id, label, ...(promptText ? { promptText } : {}) };
          for (const mesh of doorMeshes) mesh.metadata = { ...meta };
          drWallPlug.metadata = { ...meta };
        },
        hinge: hingePivot,
        collider: doorCollider,
      };
      interactables.push({ id, label });
    }

    syncState = ({ storageUnlocked = false, boothUnlocked = false, dressingUnlocked = false } = {}) => {
      const storagePrompt = storageUnlocked ? 'Kiểm tra Kho hậu trường' : 'Kho hậu trường (Đang khóa)';
      for (const mesh of storageMeshes) {
        if (mesh.metadata) mesh.metadata.promptText = storagePrompt;
      }
      if (storagePadlock) storagePadlock.setEnabled(!storageUnlocked);

      const boothPrompt = boothDoor?.isOpen?.()
        ? 'Đóng cửa Phòng điều khiển'
        : boothUnlocked
          ? 'Mở cửa Phòng điều khiển'
          : 'Cửa Phòng điều khiển (Đang khóa)';
      boothDoor?.setPrompt?.(boothPrompt);

      const dressingPrompt = dressingDoor?.isOpen?.()
        ? 'Đóng cửa Phòng hóa trang'
        : dressingUnlocked
          ? 'Mở cửa Phòng hóa trang'
          : 'Cửa Phòng hóa trang (Đang khóa)';
      dressingDoor?.setPrompt?.(dressingPrompt);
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
    boothDoor,
    dressingDoor,
    setAudDoorPlug,
    setBoothWallPlug,
    setDressingWallPlug,
    syncState,
    dispose,
  };
}
