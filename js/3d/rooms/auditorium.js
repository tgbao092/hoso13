// Khán phòng 3D Nhà Hát Màn Đen — phong cách minh họa nét mực truyện tranh đúng canon Tập 1.
// Hệ tọa độ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { CreateTube } from '@babylonjs/core/Meshes/Builders/tubeBuilder';
import '@babylonjs/core/Particles/particleSystemComponent';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { SpotLight } from '@babylonjs/core/Lights/spotLight';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { loadTex as loadSharedTex, makeWorldBoxUVs } from '../texture-utils.js';
import {
  addRoomCrown,
  buildDoor,
  createDoorPanelTexture,
  createRoomTracker,
  createWainscotBuilder,
  saveRoomAtmosphere,
} from '../room-utils.js';
import {
  addFloorContactShadow,
  createGrimeStripTexture,
  createRoomDustMotes,
  createVolumetricCone,
} from '../atmosphere.js';

export const AUDITORIUM_CONFIG = {
  bounds: {
    xMin: -5.0,
    xMax: 5.0,
    yMin: 0.0,
    yMax: 6.0,
    zMin: 0.0,
    zMax: 12.0,
    wallThickness: 0.2,
  },
  wainscotHeight: 1.35,
  aisleCarpet: { x: 0, y: 0.008, z: 4.125, width: 2.0, height: 0.012, depth: 7.95 },
  stage: {
    zStart: 8.2,
    zEnd: 12.0,
    height: 0.85,
    prosceniumZ: 8.25,
    interactCenter: { x: 0, y: 0.85, z: 8.6 },
  },
  seats: {
    rowZs: [5.9, 5.0, 4.1, 3.2, 2.3],
    leftXs: [-1.4, -2.1, -2.8, -3.5, -4.2],
    rightXs: [1.4, 2.1, 2.8, 3.5, 4.2],
  },
  program: {
    position: { x: -1.4, y: 0.525, z: 3.31 },
    width: 0.28,
    height: 0.4,
  },
  doors: {
    foyer: { x: 0, y: 1.05, z: 0.04, width: 1.5, height: 2.1 },
    backstage: { x: 4.96, y: 1.05, z: 7.25, width: 1.05, height: 2.1 },
    booth: { x: -4.96, y: 1.05, z: 1.35, width: 0.95, height: 2.1 },
  },
};

const INK_HEX = '#14100d';

const WARM_FOG = Color3.FromHexString('#120d0e');
const COLD_FOG = Color3.FromHexString('#091520');
const WARM_CLEAR = Color4.FromHexString('#120d0eFF');
const COLD_CLEAR = Color4.FromHexString('#091520FF');

const WARM_AMBIENT_DIFFUSE = Color3.FromHexString('#4a3a36');
const WARM_AMBIENT_GROUND = Color3.FromHexString('#1a1213');
const COLD_AMBIENT_DIFFUSE = Color3.FromHexString('#1f3b4d');
const COLD_AMBIENT_GROUND = Color3.FromHexString('#091520');

const WARM_SPOT_DIFFUSE = Color3.FromHexString('#e8c589');
const COLD_SPOT_DIFFUSE = Color3.FromHexString('#8ecae6');

function drawProgramPlaybillText(ctx, w, h) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#3b1514';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('NHÀ HÁT MÀN ĐEN', w / 2, 118);

  ctx.fillStyle = INK_HEX;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('— Đêm diễn cuối —', w / 2, 158);

  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(82, 186);
  ctx.lineTo(w - 82, 186);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillStyle = INK_HEX;
  ctx.fillText('23:10  —  Cảnh I', 84, 246);
  ctx.fillText('23:32  —  Cảnh II', 84, 298);
  ctx.fillText('23:58  —  Hạ màn', 84, 350);

  ctx.strokeStyle = 'rgba(20,16,13,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(82, 396);
  ctx.lineTo(w - 82, 396);
  ctx.stroke();

  // Ghi chú viết tay đúng canon 2013 (tuyệt đối KHÔNG ghi năm 2026)
  ctx.textAlign = 'center';
  ctx.font = 'italic bold 25px Georgia, serif';
  ctx.fillStyle = '#631720';
  ctx.save();
  ctx.translate(w / 2, 466);
  ctx.rotate(-0.04);
  ctx.fillText('“Không phát cue số 13.”', 0, 0);
  ctx.restore();

  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = '#2d231a';
  ctx.fillText('Ghi lề sân khấu:', w / 2, 540);
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('ánh trăng / cửa mở /', w / 2, 574);
  ctx.fillText('còi tàu / cắt toàn bộ', w / 2, 604);

  // Vệt xé giấy mờ ở đáy tờ chương trình
  ctx.fillStyle = 'rgba(20,16,13,0.18)';
  ctx.fillRect(58, 650, w - 116, 4);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#4f4030';
  ctx.fillText('14/11/2013', w / 2, 678);
  ctx.restore();
}

function drawProgramFallback(ctx, w, h) {
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.1, w * 0.5, h * 0.5, h * 0.65);
  grad.addColorStop(0, '#e8d8b0');
  grad.addColorStop(0.75, '#d1bc8a');
  grad.addColorStop(1, '#ab925f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 10;
  ctx.strokeRect(22, 22, w - 44, h - 44);
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h - 72);
}

function createMistTexture(scene, name) {
  const tex = new DynamicTexture(name, { width: 512, height: 256 }, scene, true);
  tex.hasAlpha = true;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, 512, 256);

  const puffs = [
    [130, 140, 125, 0.36],
    [256, 122, 165, 0.5],
    [382, 146, 128, 0.34],
    [210, 170, 110, 0.28],
    [320, 168, 108, 0.28],
  ];
  for (const [x, y, r, a] of puffs) {
    const grad = ctx.createRadialGradient(x, y, 8, x, y, r);
    grad.addColorStop(0, `rgba(142, 202, 230, ${a})`);
    grad.addColorStop(0.55, `rgba(92, 148, 178, ${a * 0.48})`);
    grad.addColorStop(1, 'rgba(9, 21, 32, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
  }
  tex.update(true);
  return tex;
}

function lerpColor3(a, b, t) {
  return new Color3(
    a.r + (b.r - a.r) * t,
    a.g + (b.g - a.g) * t,
    a.b + (b.b - a.b) * t
  );
}

function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function createAuditoriumRoom(scene, options = {}) {
  const seamlessFoyer = Boolean(options.seamlessFoyer);
  const externalLighting = Boolean(options.externalLighting);
  const sharedAmbient = options.sharedAmbient || null;
  const reducedMotion = Boolean(options.reducedMotion);
  const useExternalLights = externalLighting || Boolean(sharedAmbient);
  const offset = options.offset || { x: 0, y: 0, z: 0 };
  const root = new TransformNode('room_auditorium', scene);
  root.position.set(offset.x || 0, offset.y || 0, offset.z || 0);
  const {
    childNodes,
    textures,
    lights,
    interactables,
    track,
    makeMaterial,
    cloneMaterial,
    tagInteractable,
    makeBox,
    disposeResources,
  } = createRoomTracker(scene, root, { defaultSpecular: [0, 0, 0] });

  let disposed = false;
  let echoObserver = null;
  let bsDoorAnimObserver = null;
  let boothDoorAnimObserver = null;
  let echoFactor = 0;
  let echoPeakSpotBoost = 0;

  // Lưu khí quyển cũ để khôi phục khi rời Khán phòng (chỉ khi Khán phòng tự quản khí quyển)
  const atmosphere = !useExternalLights ? saveRoomAtmosphere(scene) : null;
  atmosphere?.apply({ fogDensity: 0.026, fogColor: WARM_FOG, clearColor: WARM_CLEAR });

  // --- Ánh sáng: externalLighting/shared mode nhường đèn cho rig 4 đèn ---
  let ambient = sharedAmbient;
  let stageSpot = null;
  let aislePoint = null;
  if (!externalLighting) {
    if (!ambient) {
      ambient = new HemisphericLight('aud_ambient', new Vector3(0.08, 1, -0.18), scene);
      ambient.intensity = 0.24;
      ambient.diffuse = WARM_AMBIENT_DIFFUSE.clone();
      ambient.groundColor = WARM_AMBIENT_GROUND.clone();
      lights.push(ambient);
    }

    const stageSpotPos = new Vector3(0, 5.45, 9.6);
    const stageSpotTarget = new Vector3(0, 0.85, 9.5);
    stageSpot = new SpotLight(
      'aud_stage_spot',
      stageSpotPos,
      stageSpotTarget.subtract(stageSpotPos).normalize(),
      sharedAmbient ? Math.PI * 0.56 : Math.PI * 0.48,
      sharedAmbient ? 3.2 : 4.5,
      scene
    );
    stageSpot.intensity = 2.4;
    stageSpot.range = sharedAmbient ? 14.0 : 10.5;
    stageSpot.diffuse = WARM_SPOT_DIFFUSE.clone();
    stageSpot.specular = new Color3(0.08, 0.06, 0.04);
    stageSpot.parent = root;
    lights.push(stageSpot);

    if (!sharedAmbient) {
      aislePoint = new PointLight('aud_aisle_point', new Vector3(-0.45, 2.35, 3.35), scene);
      aislePoint.intensity = 0.85;
      aislePoint.range = 7.0;
      aislePoint.diffuse = Color3.FromHexString('#dfb982');
      aislePoint.specular = new Color3(0.04, 0.03, 0.02);
      aislePoint.parent = root;
      lights.push(aislePoint);
    }
  }

  // --- Textures nét mực từ public/3d/auditorium/ (cache dùng chung qua texture-utils) ---
  const loadTex = (url, opts = {}) => loadSharedTex(scene, url, opts, textures);

  const plasterTex = loadTex('./3d/auditorium/aud_plaster_upper.webp', {
    wrapU: Texture.WRAP_ADDRESSMODE,
    wrapV: Texture.WRAP_ADDRESSMODE,
  });
  const wainscotTex = loadTex('./3d/auditorium/aud_wood_wainscot.webp', {
    wrapU: Texture.WRAP_ADDRESSMODE,
    wrapV: Texture.CLAMP_ADDRESSMODE,
  });
  const stageFloorDiff = loadTex('./3d/auditorium/aud_stage_floor.webp', {
    uScale: 3.4,
    vScale: 2.2,
  });
  const stageFloorNorm = loadTex('./3d/auditorium/aud_stage_floor_normal.webp', {
    uScale: 3.4,
    vScale: 2.2,
  });
  const mainFloorDiff = loadTex('./3d/auditorium/aud_stage_floor.webp', {
    uScale: 4.5,
    vScale: 5.0,
  });
  const mainFloorNorm = loadTex('./3d/auditorium/aud_stage_floor_normal.webp', {
    uScale: 4.5,
    vScale: 5.0,
  });
  const carpetDiff = loadTex('./3d/auditorium/aud_carpet_aisle.webp', {
    wrapU: Texture.CLAMP_ADDRESSMODE,
    wrapV: Texture.WRAP_ADDRESSMODE,
    uScale: 1,
    vScale: 3.8,
  });
  const carpetNorm = loadTex('./3d/auditorium/aud_carpet_aisle_normal.webp', {
    wrapU: Texture.CLAMP_ADDRESSMODE,
    wrapV: Texture.WRAP_ADDRESSMODE,
    uScale: 1,
    vScale: 3.8,
  });
  const curtainDiff = loadTex('./3d/auditorium/aud_curtain_velvet.webp', {
    wrapU: Texture.WRAP_ADDRESSMODE,
    wrapV: Texture.WRAP_ADDRESSMODE,
    uScale: 1.5,
    vScale: 1.4,
  });
  const curtainNorm = loadTex('./3d/auditorium/aud_curtain_velvet_normal.webp', {
    wrapU: Texture.WRAP_ADDRESSMODE,
    wrapV: Texture.WRAP_ADDRESSMODE,
    uScale: 1.5,
    vScale: 1.4,
  });
  const valanceDiff = loadTex('./3d/auditorium/aud_curtain_velvet.webp', {
    wrapU: Texture.WRAP_ADDRESSMODE,
    wrapV: Texture.CLAMP_ADDRESSMODE,
    uScale: 4.5,
    vScale: 0.65,
  });
  const seatVelvetTex = loadTex('./3d/auditorium/aud_seat_velvet.webp', {
    uScale: 1.2,
    vScale: 1.2,
  });
  const ceilingTex = loadTex('./3d/auditorium/aud_ceiling.webp', {
    wrapU: Texture.MIRROR_ADDRESSMODE,
    wrapV: Texture.MIRROR_ADDRESSMODE,
    uScale: 3.0,
    vScale: 3.5,
  });

  // --- Vật liệu mờ ---
  const wallMat = makeMaterial('aud_wall_mat', [0.82, 0.77, 0.72]);
  wallMat.diffuseTexture = plasterTex;

  const backStageWallMat = makeMaterial('aud_backstage_wall_mat', [0.46, 0.42, 0.4]);
  backStageWallMat.diffuseTexture = plasterTex;

  const wainscotMat = makeMaterial('aud_wainscot_mat', [0.84, 0.76, 0.68]);
  wainscotMat.diffuseTexture = wainscotTex;

  const darkWoodMat = makeMaterial('aud_dark_wood_mat', [0.28, 0.19, 0.13]);
  const archWoodMat = makeMaterial('aud_arch_wood_mat', [0.82, 0.72, 0.62]);
  archWoodMat.diffuseTexture = wainscotTex;

  const stageFloorMat = makeMaterial('aud_stage_floor_mat', [0.90, 0.82, 0.72]);
  stageFloorMat.diffuseTexture = stageFloorDiff;
  stageFloorMat.bumpTexture = stageFloorNorm;
  stageFloorMat.bumpTexture.level = 0.24;

  const mainFloorMat = makeMaterial('aud_main_floor_mat', [0.72, 0.60, 0.48]);
  mainFloorMat.diffuseTexture = mainFloorDiff;
  mainFloorMat.bumpTexture = mainFloorNorm;
  mainFloorMat.bumpTexture.level = 0.20;
  mainFloorMat.clearCoat.isEnabled = false;

  const carpetMat = makeMaterial('aud_carpet_mat', [0.94, 0.88, 0.84], [0.018, 0.004, 0.006]);
  carpetMat.diffuseTexture = carpetDiff;
  carpetMat.bumpTexture = carpetNorm;
  carpetMat.bumpTexture.level = 0.22;

  const curtainMat = makeMaterial('aud_curtain_mat', [0.96, 0.86, 0.86], [0.025, 0.005, 0.008]);
  curtainMat.diffuseTexture = curtainDiff;
  curtainMat.bumpTexture = curtainNorm;
  curtainMat.bumpTexture.level = 0.32;

  const valanceMat = makeMaterial('aud_valance_mat', [0.92, 0.82, 0.82], [0.02, 0.004, 0.006]);
  valanceMat.diffuseTexture = valanceDiff;

  const tieBandMat = makeMaterial('aud_tieband_brass_mat', [0.64, 0.47, 0.20]);
  tieBandMat.metallic = 0.68;
  tieBandMat.roughness = 0.48;
  tieBandMat.environmentIntensity = 0.65;
  const valanceFringeMat = makeMaterial('aud_valance_fringe_mat', [0.46, 0.34, 0.16]);
  valanceFringeMat.metallic = 0.55;
  valanceFringeMat.roughness = 0.56;
  valanceFringeMat.environmentIntensity = 0.48;
  const seatVelvetMat = makeMaterial('aud_seat_velvet_mat', [0.96, 0.82, 0.82], [0.022, 0.006, 0.008]);
  seatVelvetMat.diffuseTexture = seatVelvetTex;

  const ceilingMat = makeMaterial('aud_ceiling_mat', [0.7, 0.65, 0.6]);
  ceilingMat.diffuseTexture = ceilingTex;

  const brassMat = makeMaterial('aud_brass_mat', [0.68, 0.52, 0.24]);
  const wireMat = makeMaterial('aud_speaker_wire_mat', [0.09, 0.095, 0.105], [0.03, 0.03, 0.035]);

  // --- Kích thước bao Khán phòng: 10.0 x 12.0 x 6.0 m ---
  const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = AUDITORIUM_CONFIG.bounds;
  const width = xMax - xMin;
  const depth = zMax - zMin;
  const height = yMax - yMin;
  const cx = (xMin + xMax) / 2;
  const cy = (yMin + yMax) / 2;
  const cz = (zMin + zMax) / 2;
  const wh = AUDITORIUM_CONFIG.wainscotHeight;
  const wallUV = (size, uOffset) =>
    makeWorldBoxUVs(size, 3.6, height - wh, { vMin: -wh / (height - wh), vMax: 1.0, uOffset });

  // Sàn chính & trần
  makeBox('aud_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, mainFloorMat, {
    checkCollisions: true,
    wrap: true,
    topBaseAt: 2,
  });
  makeBox('aud_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, {
    checkCollisions: true,
    wrap: true,
  });

  // 2 dầm gỗ áp trần
  makeBox('aud_beam_1', { x: width, y: 0.24, z: 0.26 }, { x: cx, y: yMax - 0.12, z: 3.2 }, darkWoodMat, {
    inkEdges: 0.8,
  });
  makeBox('aud_beam_2', { x: width, y: 0.24, z: 0.26 }, { x: cx, y: yMax - 0.12, z: 6.4 }, darkWoodMat, {
    inkEdges: 0.8,
  });

  // 4 vách bao
  const southSize = { x: width + t * 2, y: height, z: t };
  const northSize = { x: width + t * 2, y: height, z: t };
  const sideSize = { x: t, y: height, z: depth };

  // Luôn khoét tường Nam (cửa đôi đỏ Sảnh), tường Đông (Hậu trường), và tường Tây (Phòng điều khiển)
  const eastDepth = 0.1;
  const eastX = xMax + eastDepth / 2;
  const westDepth = 0.1;
  const westX = xMin - westDepth / 2;
  {
    const southDepth = 0.1;
    const southZ = zMin - southDepth / 2;
    const doorHalfW = AUDITORIUM_CONFIG.doors.foyer.width / 2;
    const doorH = AUDITORIUM_CONFIG.doors.foyer.height;
    const southXStart = xMin - westDepth;
    const southXEnd = xMax + eastDepth;
    const southSegmentUV = (segX0, segX1, segY0, segY1) =>
      makeWorldBoxUVs(
        { x: segX1 - segX0, y: segY1 - segY0, z: southDepth },
        3.6,
        height - wh,
        {
          vMin: (segY0 - wh) / (height - wh),
          vMax: (segY1 - wh) / (height - wh),
          uOffset: 0.22 + (southXEnd - segX1) / 3.6,
        }
      );

    makeBox(
      'aud_wall_south_left',
      { x: -doorHalfW - southXStart, y: height, z: southDepth },
      { x: (southXStart - doorHalfW) / 2, y: cy, z: southZ },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: southSegmentUV(southXStart, -doorHalfW, yMin, yMax) }
    );
    makeBox(
      'aud_wall_south_right',
      { x: southXEnd - doorHalfW, y: height, z: southDepth },
      { x: (doorHalfW + southXEnd) / 2, y: cy, z: southZ },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: southSegmentUV(doorHalfW, southXEnd, yMin, yMax) }
    );
    const lintelH = yMax - doorH;
    makeBox(
      'aud_wall_south_lintel',
      { x: doorHalfW * 2, y: lintelH, z: southDepth },
      { x: 0, y: doorH + lintelH / 2, z: southZ },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: southSegmentUV(-doorHalfW, doorHalfW, doorH, yMax) }
    );
  }
  const northTrimmedSize = { x: width + westDepth + eastDepth, y: height, z: t };
  makeBox('aud_wall_north', northTrimmedSize, { x: (xMin - westDepth + xMax + eastDepth) / 2, y: cy, z: zMax + t / 2 }, backStageWallMat, {
    checkCollisions: true,
    wrap: true,
    faceUV: wallUV(northTrimmedSize, 0.45),
  });
  {
    const btCfg = AUDITORIUM_CONFIG.doors.booth;
    const btZ0 = btCfg.z - btCfg.width / 2;
    const btZ1 = btCfg.z + btCfg.width / 2;
    const btH = btCfg.height;
    const westSegmentUV = (segZ0, segZ1, segY0, segY1) =>
      makeWorldBoxUVs(
        { x: westDepth, y: segY1 - segY0, z: segZ1 - segZ0 },
        3.6,
        height - wh,
        {
          vMin: (segY0 - wh) / (height - wh),
          vMax: (segY1 - wh) / (height - wh),
          uOffset: 0.11 + (segZ0 - zMin) / 3.6,
        }
      );

    makeBox(
      'aud_wall_west_south',
      { x: westDepth, y: height, z: btZ0 - zMin },
      { x: westX, y: cy, z: (zMin + btZ0) / 2 },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: westSegmentUV(zMin, btZ0, yMin, yMax) }
    );
    makeBox(
      'aud_wall_west_north',
      { x: westDepth, y: height, z: zMax - btZ1 },
      { x: westX, y: cy, z: (btZ1 + zMax) / 2 },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: westSegmentUV(btZ1, zMax, yMin, yMax) }
    );
    const btLintelH = yMax - btH;
    makeBox(
      'aud_wall_west_lintel',
      { x: westDepth, y: btLintelH, z: btCfg.width },
      { x: westX, y: btH + btLintelH / 2, z: btCfg.z },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: westSegmentUV(btZ0, btZ1, btH, yMax) }
    );
  }
  {
    const bsCfg = AUDITORIUM_CONFIG.doors.backstage;
    const bsZ0 = bsCfg.z - bsCfg.width / 2;
    const bsZ1 = bsCfg.z + bsCfg.width / 2;
    const bsH = bsCfg.height;
    const eastSegmentUV = (segZ0, segZ1, segY0, segY1) =>
      makeWorldBoxUVs(
        { x: eastDepth, y: segY1 - segY0, z: segZ1 - segZ0 },
        3.6,
        height - wh,
        {
          vMin: (segY0 - wh) / (height - wh),
          vMax: (segY1 - wh) / (height - wh),
          uOffset: 0.63 + (segZ0 - zMin) / 3.6,
        }
      );

    makeBox(
      'aud_wall_east_south',
      { x: eastDepth, y: height, z: bsZ0 - zMin },
      { x: eastX, y: cy, z: (zMin + bsZ0) / 2 },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: eastSegmentUV(zMin, bsZ0, yMin, yMax) }
    );
    makeBox(
      'aud_wall_east_north',
      { x: eastDepth, y: height, z: zMax - bsZ1 },
      { x: eastX, y: cy, z: (bsZ1 + zMax) / 2 },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: eastSegmentUV(bsZ1, zMax, yMin, yMax) }
    );
    const bsLintelH = yMax - bsH;
    makeBox(
      'aud_wall_east_lintel',
      { x: eastDepth, y: bsLintelH, z: bsCfg.width },
      { x: eastX, y: bsH + bsLintelH / 2, z: bsCfg.z },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: eastSegmentUV(bsZ0, bsZ1, bsH, yMax) }
    );
  }

  // Lam gỗ chân tường (y=0..1.35) + phào trên/dưới (ngắt tại các khoảng cửa)
  const { addWainscot: addWainscotStrip } = createWainscotBuilder(makeBox, {
    height: wh,
    panelMat: wainscotMat,
    trimMat: darkWoodMat,
    tileW: 2.2,
    capDepth: 0.06,
    capHeight: 0.065,
    capInkEdges: 0.7,
    baseDepth: 0.045,
    baseHeight: 0.14,
    baseInkEdges: 0.65,
  });

  // Tường Nam (chừa cửa về Sảnh X: -0.85..+0.85)
  addWainscotStrip('aud_ws_south_l', (-5.0 + -0.85) / 2, zMin + 0.015, 4.15, 'x');
  addWainscotStrip('aud_ws_south_r', (0.85 + 5.0) / 2, zMin + 0.015, 4.15, 'x');
  // Tường Tây (chừa khung cửa booth Z: 0.75..1.95)
  addWainscotStrip('aud_ws_west_s', xMin + 0.015, 0.375, 0.75, 'z');
  addWainscotStrip('aud_ws_west_n', xMin + 0.015, (1.95 + 8.2) / 2, 6.25, 'z');
  // Tường Đông (chừa cửa hậu trường Z: 6.65..7.85)
  addWainscotStrip('aud_ws_east_s', xMax - 0.015, 6.65 / 2, 6.65, 'z');
  addWainscotStrip('aud_ws_east_n', xMax - 0.015, (7.85 + 8.2) / 2, 0.35, 'z');

  // Cột ốp tường dọc (pilasters) có viền mực thẳng
  for (const pz of [2.0, 4.5, 7.0]) {
    const actualZ = pz === 2.0 ? 2.25 : pz;
    makeBox(`aud_pilaster_w_${pz}`, { x: 0.14, y: height, z: 0.22 }, { x: xMin + 0.07, y: cy, z: actualZ }, darkWoodMat, {
      inkEdges: 0.72,
    });
    if (pz !== 7.0) {
      // Bỏ cột Đông tại Z=7.0 để không che cửa door_aud_to_bs (Z=7.25)
      makeBox(`aud_pilaster_e_${pz}`, { x: 0.14, y: height, z: 0.22 }, { x: xMax - 0.07, y: cy, z: actualZ }, darkWoodMat, {
        inkEdges: 0.72,
      });
    }
  }

  // Phào trần 4 cạnh
  addRoomCrown(makeBox, 'aud', AUDITORIUM_CONFIG.bounds, darkWoodMat, {
    depth: 0.12,
    height: 0.22,
    inkEdges: 0.7,
  });

  // Thảm lối giữa 2.0 m (X: -1..+1)
  const ac = AUDITORIUM_CONFIG.aisleCarpet;
  makeBox('aud_carpet_aisle', { x: ac.width, y: ac.height, z: ac.depth }, { x: ac.x, y: ac.y, z: ac.z }, carpetMat, {
    wrap: true,
    isPickable: false,
  });

  // --- Sân khấu phía Bắc (Z: 8.2 -> 12.0, cao 0.85 m, TRỐNG không bóng người) ---
  const st = AUDITORIUM_CONFIG.stage;
  const stageDepth = st.zEnd - st.zStart;
  const stageCz = (st.zStart + st.zEnd) / 2;

  makeBox('aud_stage_body', { x: width, y: st.height - 0.04, z: stageDepth }, { x: cx, y: (st.height - 0.04) / 2, z: stageCz }, wainscotMat, {
    checkCollisions: true,
    wrap: true,
    faceUV: makeWorldBoxUVs({ x: width, y: st.height - 0.04, z: stageDepth }, 2.2, st.height, { vMin: 0, vMax: 1 }),
  });
  makeBox('aud_stage_deck', { x: width, y: 0.04, z: stageDepth + 0.08 }, { x: cx, y: st.height - 0.02, z: stageCz - 0.04 }, stageFloorMat, {
    checkCollisions: true,
    wrap: true,
    topBaseAt: 2,
    inkEdges: 0.75,
  });

  // Vùng tương tác aud_stage dạng plane mỏng sát mặt sàn (không nuốt aud_stage_lip_interact hay dùng chung material)
  {
    const stageHitMat = makeMaterial('aud_stage_hit_mat', [0.86, 0.79, 0.7]);
    stageHitMat.alpha = 0.01;
    stageHitMat.disableDepthWrite = true;
    stageHitMat.metadata = { skipEmissiveBoost: true };

    const stageHit = CreatePlane('aud_stage', { width: 3.4, height: 1.06 }, scene);
    stageHit.position.set(st.interactCenter.x, st.height + 0.004, 8.67);
    stageHit.rotation.x = Math.PI / 2;
    stageHit.material = stageHitMat;
    stageHit.checkCollisions = false;
    tagInteractable(track(stageHit), 'aud_stage', 'Sân khấu', 'Kiểm tra sân khấu');

    // Nẹp gỗ mép sân khấu tách material riêng khỏi darkWoodMat để hover không lóe sáng cả phòng
    const stageLipMat = cloneMaterial(darkWoodMat, 'aud_stage_lip_mat');
    const stageEdgeStrip = makeBox(
      'aud_stage_lip_interact',
      { x: 3.4, y: 0.052, z: 0.06 },
      { x: 0, y: st.height - 0.02, z: st.zStart - 0.1 },
      stageLipMat,
      { isPickable: true, checkCollisions: false, inkEdges: 0.78 }
    );
    tagInteractable(stageEdgeStrip, 'aud_stage', 'Sân khấu', 'Kiểm tra sân khấu');
    interactables.push({ id: 'aud_stage', label: 'Sân khấu' });
  }

  // Khung vòm proscenium tại Z = 8.25
  const pz = st.prosceniumZ;
  const colSize = { x: 0.62, y: height - st.height, z: 0.36 };
  makeBox('aud_prosc_col_l', colSize, { x: -4.25, y: st.height + colSize.y / 2, z: pz }, archWoodMat, {
    checkCollisions: true,
    wrap: true,
    faceUV: makeWorldBoxUVs(colSize, 1.4, 2.2, { vMin: 0, vMax: 2 }),
    inkEdges: 0.82,
  });
  makeBox('aud_prosc_col_r', colSize, { x: 4.25, y: st.height + colSize.y / 2, z: pz }, archWoodMat, {
    checkCollisions: true,
    wrap: true,
    faceUV: makeWorldBoxUVs(colSize, 1.4, 2.2, { vMin: 0, vMax: 2 }),
    inkEdges: 0.82,
  });
  // Gờ ngang trên đỉnh vòm proscenium
  const lintelSize = { x: 9.2, y: 0.85, z: 0.42 };
  makeBox('aud_prosc_lintel', lintelSize, { x: 0, y: 5.42, z: pz }, archWoodMat, {
    wrap: true,
    faceUV: makeWorldBoxUVs(lintelSize, 2.4, 1.0, { vMin: 0, vMax: 1 }),
    inkEdges: 0.82,
  });
  makeBox('aud_prosc_trim_top', { x: 9.5, y: 0.14, z: 0.5 }, { x: 0, y: 4.98, z: pz - 0.04 }, darkWoodMat, {
    inkEdges: 0.82,
  });

  // Bậc thang trang trí 2 đầu trái/phải sân khấu (4 bậc lên 0.85 m, lùi gọn tránh cột proscenium, cửa Đông & spawn)
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'l' : 'r';
    const sx = side * 3.55;
    for (let s = 0; s < 4; s++) {
      const stepH = (st.height / 4) * (s + 1);
      const stepD = 0.125;
      const sz = 8.12 - 4 * stepD + s * stepD + stepD / 2;
      makeBox(
        `aud_stage_step_${tag}_${s}`,
        { x: 0.7, y: stepH, z: stepD },
        { x: sx, y: stepH / 2, z: sz },
        darkWoodMat,
        { checkCollisions: true, inkEdges: 0.65 }
      );
    }
  }

  // --- Yếm rèm xếp nếp 3D + viền tua vàng + 2 cánh rèm nhung xếp sóng buộc dây đồng (Prompt 21 & 31) ---
  makeBox('aud_curtain_valance', { x: 7.9, y: 0.56, z: 0.16 }, { x: 0, y: 4.68, z: 8.36 }, valanceMat, {
    wrap: true,
    isPickable: false,
  });
  // Scalloped 3D velvet swags & brass gold fringe rail along top valance
  for (let sw = -3; sw <= 3; sw++) {
    const swag = CreateCylinder(`aud_valance_swag_${sw + 3}`, { diameterTop: 0.34, diameterBottom: 0.28, height: 1.06, tessellation: 14 }, scene);
    swag.rotation.z = Math.PI / 2;
    swag.scaling.set(0.65, 1.0, 0.42);
    swag.position.set(sw * 1.08, 4.44, 8.28);
    swag.material = valanceMat;
    swag.isPickable = false;
    swag.checkCollisions = false;
    track(swag);
  }
  makeBox('aud_valance_gold_fringe', { x: 7.86, y: 0.045, z: 0.06 }, { x: 0, y: 4.36, z: 8.25 }, valanceFringeMat, {
    isPickable: false,
  });

  // Helper to sculpt rich multi-pleat 3D draped curtain folds narrowing at tieback y = 2.32
  const buildDrapedCurtainSide = (prefix, sideSign, cMat, tMat, isInteractable, onMesh = null) => {
    const foldCount = 5;
    for (let f = 0; f < foldCount; f++) {
      const frac = f / (foldCount - 1); // 0 = outer proscenium edge, 1 = inner stage edge
      const outerX = sideSign * 3.88;
      const topX = outerX - sideSign * frac * 1.18;
      const pinchX = outerX - sideSign * frac * 0.56;
      const botX = outerX - sideSign * frac * 0.96;
      const zOff = 8.34 + ((f % 2 === 0 ? -0.055 : 0.045) - frac * 0.04);

      const upperFold = CreateCylinder(
        `${prefix}_fold_u_${f}`,
        { diameterTop: 0.36, diameterBottom: 0.24, height: 2.55, tessellation: 14 },
        scene
      );
      upperFold.scaling.set(0.95, 1, 0.68);
      upperFold.position.set((topX + pinchX) * 0.5, 3.58, zOff);
      upperFold.rotation.z = sideSign * (0.04 + frac * 0.14);
      upperFold.material = cMat;
      upperFold.checkCollisions = false;
      upperFold.isPickable = isInteractable;
      track(upperFold);
      onMesh?.(upperFold);

      const lowerFold = CreateCylinder(
        `${prefix}_fold_l_${f}`,
        { diameterTop: 0.24, diameterBottom: 0.36, height: 1.54, tessellation: 14 },
        scene
      );
      lowerFold.scaling.set(0.95, 1, 0.68);
      lowerFold.position.set((pinchX + botX) * 0.5, 1.62, zOff + 0.01);
      lowerFold.rotation.z = -sideSign * (0.03 + frac * 0.11);
      lowerFold.material = cMat;
      lowerFold.checkCollisions = false;
      lowerFold.isPickable = isInteractable;
      track(lowerFold);
      onMesh?.(lowerFold);
    }

    // Sculpted gold braided cord tieback wrapping tightly IN FRONT of pinched curtain waist symmetrically (never protrudes past pillar!)
    const cordPath = [
      new Vector3(sideSign * 3.90, 2.38, 8.36),
      new Vector3(sideSign * 3.68, 2.32, 8.12),
      new Vector3(sideSign * 3.42, 2.29, 8.09),
      new Vector3(sideSign * 3.18, 2.32, 8.14),
      new Vector3(sideSign * 3.26, 2.37, 8.34),
    ];
    const tieCord = CreateTube(`${prefix}_tie`, { path: cordPath, radius: 0.028, tessellation: 10 }, scene);
    tieCord.material = tMat;
    tieCord.isPickable = isInteractable;
    tieCord.checkCollisions = false;
    track(tieCord);
    onMesh?.(tieCord);

    const tasselHead = CreateSphere(`${prefix}_tassel_head`, { diameter: 0.09, segments: 10 }, scene);
    tasselHead.position.set(sideSign * 3.22, 2.24, 8.10);
    tasselHead.material = tMat;
    tasselHead.isPickable = isInteractable;
    tasselHead.checkCollisions = false;
    track(tasselHead);
    onMesh?.(tasselHead);

    const tasselSkirt = CreateCylinder(`${prefix}_tassel_skirt`, { diameterTop: 0.052, diameterBottom: 0.108, height: 0.24, tessellation: 12 }, scene);
    tasselSkirt.position.set(sideSign * 3.22, 2.08, 8.10);
    tasselSkirt.material = tMat;
    tasselSkirt.isPickable = isInteractable;
    tasselSkirt.checkCollisions = false;
    track(tasselSkirt);
    onMesh?.(tasselSkirt);
  };

  // Rèm phải (trang trí)
  buildDrapedCurtainSide('aud_curtain_right', 1, curtainMat, tieBandMat, false);

  // Vintage dark oil-rubbed bronze stage footlight reflector hoods along front apron lip (stage remains 100% empty per canon!)
  {
    const footHoodMat = makeMaterial('aud_footlight_hood_dark_mat', '#1c1510');
    footHoodMat.metallicTexture = null;
    footHoodMat.metallic = 0.35;
    footHoodMat.roughness = 0.82;
    footHoodMat.specularIntensity = 0.22;
    footHoodMat.environmentIntensity = 0.25;
    const footTrimMat = makeMaterial('aud_footlight_trim_brass_mat', '#624824');
    footTrimMat.roughness = 0.52;
    const footBulbMat = makeMaterial('aud_footlight_bulb_mat', '#ffb960', '#c47a28', [0, 0, 0], 1, { skipEmissiveBoost: true });
    footBulbMat.emissiveIntensity = 1.1;
    for (let fl = -3; fl <= 3; fl++) {
      const fx = fl * 0.92;
      // Curved antique bronze reflector clamshell shielding the audience from direct bulb glare
      const hood = CreateCylinder(`aud_footlight_hood_${fl + 3}`, { diameter: 0.22, height: 0.24, arc: 0.56, tessellation: 14 }, scene);
      hood.rotation.z = Math.PI / 2;
      hood.rotation.x = -0.35;
      hood.position.set(fx, st.height + 0.025, 8.20);
      hood.material = footHoodMat;
      hood.isPickable = false;
      hood.checkCollisions = false;
      track(hood);
      const lens = CreateSphere(`aud_footlight_bulb_${fl + 3}`, { diameter: 0.048, segments: 8 }, scene);
      lens.position.set(fx, st.height + 0.030, 8.27);
      lens.material = footBulbMat;
      lens.isPickable = false;
      lens.checkCollisions = false;
      track(lens);
    }
    makeBox('aud_stage_brass_edge', { x: width - 0.1, y: 0.022, z: 0.024 }, { x: 0, y: st.height - 0.008, z: st.zStart - 0.088 }, footTrimMat, { isPickable: false });
  }

  // Rèm trái (tương tác aud_curtain) + dây loa đen mới (CreateTube) — tách material riêng khỏi rèm phải
  {
    const id = 'aud_curtain';
    const label = 'Rèm trái & Dây loa';
    const promptText = 'Kiểm tra rèm trái & dây loa';
    const leftCurtainMat = makeMaterial('aud_curtain_left_mat', [0.96, 0.86, 0.86], [0.025, 0.005, 0.008]);
    leftCurtainMat.diffuseTexture = curtainDiff;
    leftCurtainMat.bumpTexture = curtainNorm;
    leftCurtainMat.bumpTexture.level = 0.32;
    const leftTieBandMat = makeMaterial('aud_curtain_left_tieband_brass_mat', [0.64, 0.47, 0.20]);
    leftTieBandMat.metallic = 0.68;
    leftTieBandMat.roughness = 0.48;
    leftTieBandMat.environmentIntensity = 0.65;

    buildDrapedCurtainSide('aud_curtain_left', -1, leftCurtainMat, leftTieBandMat, true, (m) => {
      tagInteractable(m, id, label, promptText);
    });

    // Dây loa đen chạy gọn sát mép sân khấu xuống sàn (tránh xuyên deck & bậc thang trái)
    const wirePath = [
      new Vector3(-3.32, 1.15, 8.34),
      new Vector3(-3.2, 0.87, 8.28),
      new Vector3(-3.08, 0.866, 8.12),
      new Vector3(-3.04, 0.81, 8.11),
      new Vector3(-3.0, 0.44, 8.175),
      new Vector3(-2.96, 0.025, 8.165),
      new Vector3(-2.78, 0.02, 7.55),
      new Vector3(-2.48, 0.02, 6.86),
      new Vector3(-2.25, 0.02, 6.32),
      new Vector3(-2.1, 0.02, 5.9),
    ];
    const speakerWire = CreateTube('aud_speaker_wire_tube', { path: wirePath, radius: 0.014, tessellation: 8 }, scene);
    speakerWire.material = wireMat;
    speakerWire.checkCollisions = false;
    track(speakerWire);

    tagInteractable(speakerWire, id, label, promptText);
    interactables.push({ id, label });
  }

  // --- 5 hàng ghế nhung đỏ uốn cong (Z = 5.9, 5.0, 4.1, 3.2, 2.3) gộp thành 2 mesh + đúng 2 collider hộp gọn ---
  const { rowZs, leftXs, rightXs } = AUDITORIUM_CONFIG.seats;
  // Build seat parts unparented so MergeMeshes does not double-bake root offset (z = 7.2).
  const seatWoodParts = [];
  const seatVelvetParts = [];
  const makeSeatPart = (name, size, pos, material, list) => {
    const mesh = CreateBox(name, { width: size.x, height: size.y, depth: size.z }, scene);
    mesh.position.set(pos.x, pos.y, pos.z);
    mesh.material = material;
    mesh.checkCollisions = false;
    mesh.isPickable = false;
    list.push(mesh);
    return mesh;
  };
  const allSeatXs = [...leftXs, ...rightXs];
  for (let r = 0; r < rowZs.length; r++) {
    const rz = rowZs[r];
    // Soft grounded floor contact shadows under left & right seat banks (Prompt 4 & 6)
    addFloorContactShadow(scene, track, makeMaterial, textures, `aud_row_shadow_l_${r}`, { x: -2.82, y: 0.006, z: rz }, 3.45, 0.72, 0.52);
    addFloorContactShadow(scene, track, makeMaterial, textures, `aud_row_shadow_r_${r}`, { x: 2.82, y: 0.006, z: rz }, 3.45, 0.72, 0.52);
    for (let sIdx = 0; sIdx < allSeatXs.length; sIdx++) {
      const sx = allSeatXs[sIdx];
      const seatTag = `${r}_${sx < 0 ? 'l' : 'r'}_${Math.abs(Math.round(sx * 10))}`;
      // Prompt 33: Subtle organic tilt variation so 50 seats never feel stamped identically
      const tiltVar = (((r * 7 + sIdx * 3) % 5) - 2) * 0.015;
      // Chân đứng bên trái/phải kiểu rạp cổ (tránh khối hộp đặc)
      makeSeatPart(`aud_seat_leg_l_${seatTag}`, { x: 0.055, y: 0.42, z: 0.36 }, { x: sx - 0.24, y: 0.21, z: rz }, darkWoodMat, seatWoodParts);
      makeSeatPart(`aud_seat_leg_r_${seatTag}`, { x: 0.055, y: 0.42, z: 0.36 }, { x: sx + 0.24, y: 0.21, z: rz }, darkWoodMat, seatWoodParts);
      // Đệm ghế nhung đỏ + mép đệm trước bo tròn
      makeSeatPart(`aud_seat_pad_${seatTag}`, { x: 0.46, y: 0.10, z: 0.42 }, { x: sx, y: 0.43, z: rz + 0.02 }, seatVelvetMat, seatVelvetParts);
      const frontRoll = CreateCylinder(`aud_seat_roll_${seatTag}`, { diameter: 0.10, height: 0.46, tessellation: 8 }, scene);
      frontRoll.rotation.z = Math.PI / 2;
      frontRoll.position.set(sx, 0.43, rz + 0.22);
      frontRoll.material = seatVelvetMat;
      frontRoll.checkCollisions = false;
      frontRoll.isPickable = false;
      seatVelvetParts.push(frontRoll);
      // Tựa lưng hơi ngả về Nam + gờ đỉnh gỗ bo tròn bắt sáng ấm
      const back = makeSeatPart(`aud_seat_back_${seatTag}`, { x: 0.47, y: 0.56, z: 0.095 }, { x: sx, y: 0.72, z: rz - 0.18 }, seatVelvetMat, seatVelvetParts);
      back.rotation.x = -0.10 + tiltVar;
      const topRail = CreateCylinder(`aud_seat_toprail_${seatTag}`, { diameter: 0.056, height: 0.49, tessellation: 8 }, scene);
      topRail.rotation.z = Math.PI / 2;
      topRail.position.set(sx, 1.005, rz - 0.21);
      topRail.material = darkWoodMat;
      topRail.checkCollisions = false;
      topRail.isPickable = false;
      seatWoodParts.push(topRail);
      // Tay vịn gỗ bo cạnh hai bên
      makeSeatPart(`aud_seat_arm_l_${seatTag}`, { x: 0.06, y: 0.05, z: 0.42 }, { x: sx - 0.255, y: 0.62, z: rz + 0.01 }, darkWoodMat, seatWoodParts);
      makeSeatPart(`aud_seat_arm_r_${seatTag}`, { x: 0.06, y: 0.05, z: 0.42 }, { x: sx + 0.255, y: 0.62, z: rz + 0.01 }, darkWoodMat, seatWoodParts);
      makeSeatPart(`aud_seat_arm_sup_l_${seatTag}`, { x: 0.045, y: 0.20, z: 0.055 }, { x: sx - 0.255, y: 0.51, z: rz + 0.16 }, darkWoodMat, seatWoodParts);
      makeSeatPart(`aud_seat_arm_sup_r_${seatTag}`, { x: 0.045, y: 0.20, z: 0.055 }, { x: sx + 0.255, y: 0.51, z: rz + 0.16 }, darkWoodMat, seatWoodParts);
    }
  }
  const mergedWoodSeats = Mesh.MergeMeshes(seatWoodParts, true, true);
  if (mergedWoodSeats) {
    mergedWoodSeats.name = 'aud_seats_wood_merged';
    mergedWoodSeats.material = darkWoodMat;
    mergedWoodSeats.checkCollisions = false;
    mergedWoodSeats.isPickable = false;
    track(mergedWoodSeats);
  }
  const mergedVelvetSeats = Mesh.MergeMeshes(seatVelvetParts, true, true);
  if (mergedVelvetSeats) {
    mergedVelvetSeats.name = 'aud_seats_velvet_merged';
    mergedVelvetSeats.material = seatVelvetMat;
    mergedVelvetSeats.checkCollisions = false;
    mergedVelvetSeats.isPickable = false;
    track(mergedVelvetSeats);
  }

  // Đúng 2 collider hộp vô hình bao cụm ghế trái & phải (không kẹt giữa các hàng)
  const leftCollider = makeBox(
    'aud_seats_collider_left',
    { x: 3.55, y: 1.15, z: 4.35 },
    { x: -2.825, y: 0.575, z: 4.125 },
    darkWoodMat,
    { checkCollisions: true, isPickable: false }
  );
  leftCollider.isVisible = false;

  const rightCollider = makeBox(
    'aud_seats_collider_right',
    { x: 3.55, y: 1.15, z: 4.35 },
    { x: 2.825, y: 0.575, z: 4.125 },
    darkWoodMat,
    { checkCollisions: true, isPickable: false }
  );
  rightCollider.isVisible = false;

  // --- Đạo cụ tương tác Hàng 4: tờ Chương trình diễn ev_program (aud_seat4) ---
  const progCfg = AUDITORIUM_CONFIG.program;
  const programTex = new DynamicTexture('aud_program_dyn_tex', { width: 512, height: 768 }, scene, true);
  {
    const pCtx = programTex.getContext();
    drawProgramFallback(pCtx, 512, 768);
    drawProgramPlaybillText(pCtx, 512, 768);
    programTex.update(false);

    if (typeof Image !== 'undefined') {
      const bgImg = new Image();
      bgImg.onload = () => {
        if (disposed) return;
        const c = programTex.getContext();
        c.clearRect(0, 0, 512, 768);
        c.drawImage(bgImg, 0, 0, 512, 768);
        drawProgramPlaybillText(c, 512, 768);
        programTex.update(false);
      };
      bgImg.src = './3d/auditorium/aud_program_paper.webp';
    }
  }
  textures.push(programTex);

  const programMat = makeMaterial('aud_program_mat', [1, 1, 1], [0.22, 0.19, 0.14]);
  programMat.diffuseTexture = programTex;
  programMat.backFaceCulling = false;

  const programPlane = CreatePlane(
    'aud_seat4',
    { width: progCfg.width, height: progCfg.height, sideOrientation: 2 },
    scene
  );
  programPlane.position.set(progCfg.position.x, progCfg.position.y, progCfg.position.z);
  programPlane.rotation.x = 1.35;
  programPlane.rotation.y = -0.3;
  programPlane.material = programMat;
  programPlane.checkCollisions = false;
  tagInteractable(track(programPlane), 'aud_seat4', 'Chương trình diễn', 'Đọc chương trình diễn');
  interactables.push({ id: 'aud_seat4', label: 'Chương trình diễn' });

  const setProgramCollected = (collected) => {
    programPlane.setEnabled(!collected);
  };
  setProgramCollected(Boolean(options.programCollected));

  // --- Cửa 1: door_aud_to_foyer (khung rỗng + aud_foyer_door_plug_root tắt hoàn toàn khi foyer đang gắn) ---
  let setFoyerDoorPlug = () => {};
  {
    const id = 'door_aud_to_foyer';
    const label = 'Cửa về Sảnh';
    const promptText = 'Mở cửa về Sảnh';
    const cfg = AUDITORIUM_CONFIG.doors.foyer;

    makeBox(`${id}_trim_l`, { x: 0.1, y: cfg.height + 0.12, z: 0.06 }, { x: cfg.x - cfg.width / 2 - 0.05, y: (cfg.height + 0.12) / 2, z: 0.03 }, darkWoodMat, {
      isPickable: false,
      checkCollisions: false,
      inkEdges: 0.72,
    });
    makeBox(`${id}_trim_r`, { x: 0.1, y: cfg.height + 0.12, z: 0.06 }, { x: cfg.x + cfg.width / 2 + 0.05, y: (cfg.height + 0.12) / 2, z: 0.03 }, darkWoodMat, {
      isPickable: false,
      checkCollisions: false,
      inkEdges: 0.72,
    });
    makeBox(`${id}_trim_t`, { x: cfg.width + 0.22, y: 0.12, z: 0.06 }, { x: cfg.x, y: cfg.height + 0.06, z: 0.03 }, darkWoodMat, {
      isPickable: false,
      checkCollisions: false,
      inkEdges: 0.72,
    });

    const audFoyerDoorPlugRoot = new TransformNode('aud_foyer_door_plug_root', scene);
    audFoyerDoorPlugRoot.parent = root;
    childNodes.push(audFoyerDoorPlugRoot);

    const foyerDoorDiff = loadTex('./3d/foyer/aud_door_padded.webp', {
      wrapU: Texture.CLAMP_ADDRESSMODE,
      wrapV: Texture.CLAMP_ADDRESSMODE,
    });
    const foyerDoorNorm = loadTex('./3d/foyer/aud_door_padded_normal.webp', {
      wrapU: Texture.CLAMP_ADDRESSMODE,
      wrapV: Texture.CLAMP_ADDRESSMODE,
    });
    const matPlugFrame = cloneMaterial(darkWoodMat, `${id}_plug_frame_mat`);
    const matPlugHandle = cloneMaterial(brassMat, `${id}_plug_brass_mat`);
    const matPlugArt = makeMaterial(`${id}_plug_art_mat`, [0.92, 0.9, 0.86]);
    matPlugArt.diffuseTexture = foyerDoorDiff;
    matPlugArt.bumpTexture = foyerDoorNorm;
    matPlugArt.bumpTexture.level = 0.2;

    const plugBacking = makeBox(
      'aud_foyer_door_plug_backing',
      { x: cfg.width, y: cfg.height, z: 0.1 },
      { x: cfg.x, y: cfg.height / 2, z: -0.05 },
      matPlugFrame,
      { parent: audFoyerDoorPlugRoot, checkCollisions: true, isPickable: true }
    );
    tagInteractable(plugBacking, id, label, promptText);

    const plugArt = CreatePlane('aud_foyer_door_plug_art', { width: cfg.width, height: cfg.height }, scene);
    plugArt.position.set(cfg.x, cfg.y, 0.004);
    plugArt.rotation.y = Math.PI;
    plugArt.material = matPlugArt;
    plugArt.checkCollisions = false;
    tagInteractable(track(plugArt, audFoyerDoorPlugRoot), id, label, promptText);

    const plugHandleL = makeBox(
      'aud_foyer_door_plug_handle_l',
      { x: 0.032, y: 0.2, z: 0.03 },
      { x: cfg.x - 0.158, y: 1.0, z: 0.02 },
      matPlugHandle,
      { parent: audFoyerDoorPlugRoot, isPickable: true }
    );
    tagInteractable(plugHandleL, id, label, promptText);

    const plugHandleR = makeBox(
      'aud_foyer_door_plug_handle_r',
      { x: 0.032, y: 0.2, z: 0.03 },
      { x: cfg.x + 0.158, y: 1.0, z: 0.02 },
      matPlugHandle,
      { parent: audFoyerDoorPlugRoot, isPickable: true }
    );
    tagInteractable(plugHandleR, id, label, promptText);

    const plugMeshes = [plugBacking, plugArt, plugHandleL, plugHandleR];
    setFoyerDoorPlug = (enabled) => {
      const on = Boolean(enabled);
      audFoyerDoorPlugRoot.setEnabled(on);
      for (const m of plugMeshes) {
        m.setEnabled(on);
        m.isPickable = on;
        m.checkCollisions = on && m === plugBacking;
      }
    };
    setFoyerDoorPlug(!seamlessFoyer);
    interactables.push({ id, label });
  }

  // --- Cửa 2: door_aud_to_bs (Đông, bản lề thật mở +X vào Hậu trường, KHÔNG gắn biển CÁNH GÀ) ---
  let backstageDoor = null;
  let setBackstageWallPlug = () => {};
  {
    const id = 'door_aud_to_bs';
    const label = 'Lối cánh gà → Hậu trường';
    const cfg = AUDITORIUM_CONFIG.doors.backstage;
    const halfW = cfg.width / 2;

    makeBox(`${id}_jamb_s`, { x: 0.24, y: cfg.height, z: 0.032 }, { x: 5.1, y: cfg.height / 2, z: cfg.z - halfW - 0.014 }, darkWoodMat, { isPickable: false, inkEdges: 0.72 });
    makeBox(`${id}_jamb_n`, { x: 0.24, y: cfg.height, z: 0.032 }, { x: 5.1, y: cfg.height / 2, z: cfg.z + halfW + 0.014 }, darkWoodMat, { isPickable: false, inkEdges: 0.72 });
    makeBox(`${id}_jamb_t`, { x: 0.24, y: 0.036, z: cfg.width + 0.064 }, { x: 5.1, y: cfg.height + 0.016, z: cfg.z }, darkWoodMat, { isPickable: false, inkEdges: 0.72 });
    makeBox(`${id}_sill`, { x: 0.22, y: 0.008, z: cfg.width }, { x: 5.1, y: 0.004, z: cfg.z }, darkWoodMat, { checkCollisions: false, isPickable: false });

    makeBox(`${id}_trim_s`, { x: 0.06, y: cfg.height + 0.08, z: 0.075 }, { x: 4.97, y: (cfg.height + 0.08) / 2, z: cfg.z - halfW - 0.0375 }, darkWoodMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
    makeBox(`${id}_trim_n`, { x: 0.06, y: cfg.height + 0.08, z: 0.075 }, { x: 4.97, y: (cfg.height + 0.08) / 2, z: cfg.z + halfW + 0.0375 }, darkWoodMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
    makeBox(`${id}_trim_t`, { x: 0.06, y: 0.08, z: cfg.width + 0.15 }, { x: 4.97, y: cfg.height + 0.04, z: cfg.z }, darkWoodMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });

    const floorBridge = makeBox(
      `${id}_floor_bridge`,
      { x: 0.36, y: 0.2, z: 1.35 },
      { x: 5.1, y: -0.1, z: cfg.z },
      darkWoodMat,
      { checkCollisions: true, isPickable: false }
    );
    floorBridge.isVisible = false;
    floorBridge.metadata = { isCollider: true };

    const bsDoorPanelTex = createDoorPanelTexture(
      scene,
      'aud_bs_door_panel_tex',
      { tint: 'rgba(22, 14, 10, 0.24)', isDisposed: () => disposed },
      textures
    );
    const doorBsLeafMat = makeMaterial('door_aud_to_bs_leaf_mat', '#4d382c');
    doorBsLeafMat.diffuseTexture = bsDoorPanelTex;
    const doorBsBrassMat = makeMaterial('door_aud_to_bs_brass_mat', [0.68, 0.52, 0.24]);
    const doorBsPlugMat = makeMaterial('door_aud_to_bs_plug_mat', [0.05, 0.04, 0.038]);

    const doorMeshes = [];
    const registerDoorMesh = (mesh) => {
      tagInteractable(mesh, id, label, 'Mở lối cánh gà');
      doorMeshes.push(mesh);
      return mesh;
    };

    const leafW = 1.03;
    const leafH = 2.08;
    const leafD = 0.044;
    const hingePivot = new TransformNode(`${id}_hinge`, scene);
    hingePivot.parent = root;
    hingePivot.position.set(5.1, 0, 7.765);
    childNodes.push(hingePivot);

    registerDoorMesh(
      makeBox(
        id,
        { x: leafD, y: leafH, z: leafW },
        { x: -leafD / 2, y: leafH / 2, z: -leafW / 2 },
        doorBsLeafMat,
        { parent: hingePivot, wrap: true, checkCollisions: false, inkEdges: 0 }
      )
    );
    // Tay nắm sau x ∈ [5.100, 5.140], chừa khe 12 mm trước aud_backstage_door_plug (x ∈ [5.152, 5.168]).
    registerDoorMesh(makeBox(`${id}_handle_front`, { x: 0.04, y: 0.06, z: 0.06 }, { x: -0.064, y: 0.98, z: -0.88 }, doorBsBrassMat, { parent: hingePivot }));
    registerDoorMesh(makeBox(`${id}_handle_back`, { x: 0.04, y: 0.06, z: 0.06 }, { x: 0.02, y: 0.98, z: -0.88 }, doorBsBrassMat, { parent: hingePivot }));

    const doorCollider = makeBox(
      `${id}_collider`,
      { x: 0.16, y: cfg.height, z: 1.09 },
      { x: 5.08, y: cfg.height / 2, z: cfg.z },
      darkWoodMat,
      { checkCollisions: true, isPickable: false }
    );
    doorCollider.isVisible = false;
    doorCollider.metadata = { isCollider: true };

    const bsWallPlug = makeBox(
      'aud_backstage_door_plug',
      { x: 0.016, y: cfg.height, z: cfg.width },
      { x: 5.16, y: cfg.height / 2, z: cfg.z },
      doorBsPlugMat,
      { checkCollisions: true, isPickable: true }
    );
    tagInteractable(bsWallPlug, id, label, 'Mở lối cánh gà');

    setBackstageWallPlug = (enabled) => {
      const on = Boolean(enabled);
      bsWallPlug.setEnabled(on);
      bsWallPlug.checkCollisions = on;
      bsWallPlug.isPickable = on;
    };
    setBackstageWallPlug(true);

    let targetOpen = false;
    let progress = 0;
    const duration = reducedMotion ? 0.15 : 0.85;
    const applyAngle = (p) => {
      const eased = p * p * (3 - 2 * p);
      hingePivot.rotation.y = (-Math.PI / 2) * eased;
    };
    applyAngle(0);

    bsDoorAnimObserver = scene.onBeforeRenderObservable.add(() => {
      const target = targetOpen ? 1 : 0;
      if (progress === target) return;
      const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
      const step = dt / duration;
      progress = target > progress ? Math.min(1, progress + step) : Math.max(0, progress - step);
      applyAngle(progress);
    });

    backstageDoor = {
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
        bsWallPlug.metadata = { ...meta };
      },
      hinge: hingePivot,
      collider: doorCollider,
    };
    interactables.push({ id, label });
  }

  // --- Cửa 3: door_aud_to_booth (Tây, bản lề thật mở -X vào chiếu nghỉ cầu thang kỹ thuật) ---
  let boothDoor = null;
  let setBoothWallPlug = () => {};
  {
    const id = 'door_aud_to_booth';
    const label = 'Cửa Phòng điều khiển';
    const cfg = AUDITORIUM_CONFIG.doors.booth;
    const halfW = cfg.width / 2;

    makeBox(`${id}_jamb_s`, { x: 0.24, y: cfg.height, z: 0.032 }, { x: -5.1, y: cfg.height / 2, z: cfg.z - halfW - 0.014 }, darkWoodMat, { isPickable: false, inkEdges: 0.72 });
    makeBox(`${id}_jamb_n`, { x: 0.24, y: cfg.height, z: 0.032 }, { x: -5.1, y: cfg.height / 2, z: cfg.z + halfW + 0.014 }, darkWoodMat, { isPickable: false, inkEdges: 0.72 });
    makeBox(`${id}_jamb_t`, { x: 0.24, y: 0.036, z: cfg.width + 0.064 }, { x: -5.1, y: cfg.height + 0.016, z: cfg.z }, darkWoodMat, { isPickable: false, inkEdges: 0.72 });
    makeBox(`${id}_sill`, { x: 0.22, y: 0.008, z: cfg.width }, { x: -5.1, y: 0.004, z: cfg.z }, darkWoodMat, { checkCollisions: false, isPickable: false });

    makeBox(`${id}_trim_s`, { x: 0.06, y: cfg.height + 0.08, z: 0.075 }, { x: -4.97, y: (cfg.height + 0.08) / 2, z: cfg.z - halfW - 0.0375 }, darkWoodMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
    makeBox(`${id}_trim_n`, { x: 0.06, y: cfg.height + 0.08, z: 0.075 }, { x: -4.97, y: (cfg.height + 0.08) / 2, z: cfg.z + halfW + 0.0375 }, darkWoodMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
    makeBox(`${id}_trim_t`, { x: 0.06, y: 0.08, z: cfg.width + 0.15 }, { x: -4.97, y: cfg.height + 0.04, z: cfg.z }, darkWoodMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });

    const floorBridge = makeBox(
      `${id}_floor_bridge`,
      { x: 0.36, y: 0.2, z: 1.25 },
      { x: -5.1, y: -0.1, z: cfg.z },
      darkWoodMat,
      { checkCollisions: true, isPickable: false }
    );
    floorBridge.isVisible = false;
    floorBridge.metadata = { isCollider: true };

    const doorBoothLeafMat = makeMaterial('door_aud_to_booth_leaf_mat', [0.2, 0.14, 0.1]);
    const doorBoothBrassMat = cloneMaterial(brassMat, 'door_aud_to_booth_brass_mat');
    const doorBoothPlugMat = makeMaterial('door_aud_to_booth_plug_mat', [0.1, 0.075, 0.058]);

    const doorMeshes = [];
    const registerDoorMesh = (mesh) => {
      tagInteractable(mesh, id, label, 'Mở cửa Phòng điều khiển');
      doorMeshes.push(mesh);
      return mesh;
    };

    const leafW = 0.93;
    const leafH = 2.08;
    const leafD = 0.044;
    const hingePivot = new TransformNode(`${id}_hinge`, scene);
    hingePivot.parent = root;
    hingePivot.position.set(-5.1, 0, 0.885);
    childNodes.push(hingePivot);

    registerDoorMesh(
      makeBox(
        id,
        { x: leafD, y: leafH, z: leafW },
        { x: leafD / 2, y: leafH / 2, z: leafW / 2 },
        doorBoothLeafMat,
        { parent: hingePivot, wrap: false, checkCollisions: false, inkEdges: 0 }
      )
    );
    // Tay nắm sau x ∈ [-5.138, -5.100], chừa khe 10 mm trước aud_booth_door_plug (x ∈ [-5.164, -5.148]).
    registerDoorMesh(makeBox(`${id}_handle_front`, { x: 0.038, y: 0.06, z: 0.06 }, { x: 0.063, y: 0.98, z: 0.785 }, doorBoothBrassMat, { parent: hingePivot, checkCollisions: false }));
    registerDoorMesh(makeBox(`${id}_handle_back`, { x: 0.038, y: 0.06, z: 0.06 }, { x: -0.019, y: 0.98, z: 0.785 }, doorBoothBrassMat, { parent: hingePivot, checkCollisions: false }));

    const doorCollider = makeBox(
      `${id}_collider`,
      { x: 0.16, y: cfg.height, z: 0.99 },
      { x: -5.08, y: cfg.height / 2, z: cfg.z },
      darkWoodMat,
      { checkCollisions: true, isPickable: false }
    );
    doorCollider.isVisible = false;
    doorCollider.metadata = { isCollider: true };

    const btWallPlug = makeBox(
      'aud_booth_door_plug',
      { x: 0.016, y: cfg.height, z: cfg.width },
      { x: -5.156, y: cfg.height / 2, z: cfg.z },
      doorBoothPlugMat,
      { checkCollisions: true, isPickable: true }
    );
    tagInteractable(btWallPlug, id, label, 'Mở cửa Phòng điều khiển');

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
      hingePivot.rotation.y = (-Math.PI / 2) * eased;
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

  // --- Prompt 10 & 70: Hero volumetric stage spotlight cone tucked cleanly below valance onto empty stage ---
  const stageVolCone = createVolumetricCone(scene, {
    name: 'aud_stage_vol_cone',
    parent: root,
    position: { x: 0, y: 2.66, z: 9.25 },
    topDiameter: 0.90,
    bottomDiameter: 4.9,
    height: 3.72,
    color: '#ffd082',
    opacity: 0.42,
    rotation: { x: -0.16, y: 0, z: 0 },
  });

  const audDustEmitter = new TransformNode('aud_dust_emitter', scene);
  audDustEmitter.parent = root;
  audDustEmitter.position.set(0, 2.6, 8.6);
  childNodes.push(audDustEmitter);
  const audDust = createRoomDustMotes(scene, {
    name: 'aud_dust',
    emitter: audDustEmitter,
    minEmitBox: new Vector3(-3.4, -1.5, -3.5),
    maxEmitBox: new Vector3(3.4, 1.8, 2.2),
    capacity: 130,
    emitRate: 16,
    minSize: 0.014,
    maxSize: 0.036,
    reducedMotion,
  });
  audDust.ps.isLocal = true;

  {
    const grimeTex = createGrimeStripTexture(scene, 'aud_grime_tex', { maxAlpha: 0.34 }, textures);
    const grimeMat = makeMaterial('aud_grime_mat', '#ffffff', null, [0, 0, 0], 1, { skipEmissiveBoost: true });
    grimeMat.diffuseTexture = grimeTex;
    grimeMat.useAlphaFromDiffuseTexture = true;
    grimeMat.disableDepthWrite = true;
    for (const [tag, gx, rotY] of [['w', xMin + 0.038, -Math.PI / 2], ['e', xMax - 0.038, Math.PI / 2]]) {
      const gp = CreatePlane(`aud_grime_${tag}`, { width: 6.2, height: 0.34 }, scene);
      gp.position.set(gx, 0.17, 4.9);
      gp.rotation.y = rotY;
      gp.material = grimeMat;
      gp.isPickable = false;
      gp.checkCollisions = false;
      track(gp);
    }
  }

  // --- 2 dải sương alpha mờ sát sàn sân khấu cho hiệu ứng echo lạnh 2.0 s ---
  const mistTex = createMistTexture(scene, 'aud_echo_mist_tex');
  textures.push(mistTex);
  const mistMat = makeMaterial('aud_echo_mist_mat', [0.75, 0.9, 1.0], [0.42, 0.72, 0.88]);
  mistMat.diffuseTexture = mistTex;
  mistMat.useAlphaFromDiffuseTexture = true;
  mistMat.alpha = 0;
  mistMat.backFaceCulling = false;
  mistMat.disableDepthWrite = true;

  const mistPlanes = [
    { y: 0.94, z: 9.25, w: 6.2, h: 1.55, rotX: Math.PI / 2 },
    { y: 1.16, z: 9.85, w: 5.8, h: 0.95, rotX: 0 },
  ].map((cfg, idx) => {
    const plane = CreatePlane(`aud_echo_mist_${idx}`, { width: cfg.w, height: cfg.h }, scene);
    plane.position.set(0, cfg.y, cfg.z);
    plane.rotation.x = cfg.rotX;
    plane.material = mistMat;
    plane.isPickable = false;
    plane.checkCollisions = false;
    plane.setEnabled(false);
    return track(plane);
  });

  const restoreWarmAtmosphere = () => {
    if (echoObserver) {
      scene.onBeforeRenderObservable.remove(echoObserver);
      echoObserver = null;
    }
    echoFactor = 0;
    echoPeakSpotBoost = 0;
    if (disposed) return;
    if (!useExternalLights) {
      scene.fogColor.copyFrom(WARM_FOG);
      scene.clearColor.copyFrom(WARM_CLEAR);
      if (ambient) {
        ambient.diffuse.copyFrom(WARM_AMBIENT_DIFFUSE);
        ambient.groundColor.copyFrom(WARM_AMBIENT_GROUND);
        ambient.intensity = 0.24;
      }
      if (stageSpot) {
        stageSpot.diffuse.copyFrom(WARM_SPOT_DIFFUSE);
        stageSpot.intensity = 2.4;
      }
    }
    mistMat.alpha = 0;
    for (const p of mistPlanes) p.setEnabled(false);
    stageVolCone?.setColor('#ffd082');
    stageVolCone?.setOpacity(0.42);
  };

  const triggerStageEcho = ({ reducedFlash = false, reducedShake = false, player = null } = {}) => {
    if (disposed) return;
    restoreWarmAtmosphere();

    const durationSec = 2.0;
    const peakMistAlpha = reducedFlash ? 0.18 : 0.34;
    const peakSpotBoost = reducedFlash ? 0.35 : 0.9;
    echoPeakSpotBoost = peakSpotBoost;
    let elapsed = 0;

    for (const p of mistPlanes) p.setEnabled(true);
    if (!reducedShake) {
      player?.triggerShake?.(0.0032, 0.35);
    }

    echoObserver = scene.onBeforeRenderObservable.add(() => {
      if (disposed) {
        restoreWarmAtmosphere();
        return;
      }
      const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
      elapsed += dt;
      if (elapsed >= durationSec) {
        restoreWarmAtmosphere();
        return;
      }

      let factor = 1;
      if (elapsed < 0.25) {
        factor = smoothstep(elapsed / 0.25);
      } else if (elapsed > 1.5) {
        factor = 1 - smoothstep((elapsed - 1.5) / 0.5);
      }

      echoFactor = factor;
      if (!useExternalLights) {
        scene.fogColor.copyFrom(lerpColor3(WARM_FOG, COLD_FOG, factor));
        scene.clearColor = new Color4(
          WARM_CLEAR.r + (COLD_CLEAR.r - WARM_CLEAR.r) * factor,
          WARM_CLEAR.g + (COLD_CLEAR.g - WARM_CLEAR.g) * factor,
          WARM_CLEAR.b + (COLD_CLEAR.b - WARM_CLEAR.b) * factor,
          1
        );
        if (ambient) {
          ambient.diffuse.copyFrom(lerpColor3(WARM_AMBIENT_DIFFUSE, COLD_AMBIENT_DIFFUSE, factor));
          ambient.groundColor.copyFrom(lerpColor3(WARM_AMBIENT_GROUND, COLD_AMBIENT_GROUND, factor));
        }
        if (stageSpot) {
          stageSpot.diffuse.copyFrom(lerpColor3(WARM_SPOT_DIFFUSE, COLD_SPOT_DIFFUSE, factor));
          stageSpot.intensity = 2.4 + peakSpotBoost * factor;
        }
      }
      mistMat.alpha = peakMistAlpha * factor;
      mistPlanes[1].position.x = Math.sin(elapsed * 1.4) * 0.14;
      stageVolCone?.setColor(lerpColor3(WARM_SPOT_DIFFUSE, COLD_SPOT_DIFFUSE, factor));
      stageVolCone?.setOpacity(0.42 + 0.16 * factor);
    });
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    stageVolCone?.dispose?.();
    audDust?.dispose?.();
    if (echoObserver) {
      scene.onBeforeRenderObservable.remove(echoObserver);
      echoObserver = null;
    }
    if (bsDoorAnimObserver) {
      scene.onBeforeRenderObservable.remove(bsDoorAnimObserver);
      bsDoorAnimObserver = null;
    }
    if (boothDoorAnimObserver) {
      scene.onBeforeRenderObservable.remove(boothDoorAnimObserver);
      boothDoorAnimObserver = null;
    }
    atmosphere?.restore();
    disposeResources();
  };

  return {
    id: 'auditorium',
    root,
    offset: { x: offset.x || 0, y: offset.y || 0, z: offset.z || 0 },
    interactables,
    lights: {
      ambient,
      stageSpot,
      aislePoint,
    },
    getEchoState: () => ({ factor: echoFactor, peakSpotBoost: echoPeakSpotBoost }),
    backstageDoor,
    setBackstageWallPlug,
    boothDoor,
    setBoothWallPlug,
    setFoyerDoorPlug,
    setProgramCollected,
    triggerStageEcho,
    dispose,
  };
}
