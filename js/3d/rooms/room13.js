// Phòng 13 3D (tông xanh lạnh / ẩm mốc / kín; tái dùng texture auditorium + DynamicTexture).
// Hệ tọa độ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { CreateTube } from '@babylonjs/core/Meshes/Builders/tubeBuilder';
import '@babylonjs/core/Particles/particleSystemComponent';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import {
  boxFaceUV,
  createNoiseSurfaceTexture,
  createPaperTexture,
  createPhucMirrorHaloTexture,
  createRoom13MirrorBackingTexture,
  createRoom13MirrorCrackGlassTexture,
  loadTex,
  makeWorldBoxUVs,
} from '../texture-utils.js';
import phucSilhouetteUrl from '../../../assets/3d/phuc-mirror-silhouette.webp';
import {
  addPendant,
  addRoomCrown,
  createRoomTracker,
  createWainscotBuilder,
  saveRoomAtmosphere,
} from '../room-utils.js';
import {
  addFloorContactShadow,
  createRoomDustMotes,
  createVolumetricCone,
} from '../atmosphere.js';

// Chiều sâu 3.20 m (trục Tây -> Đông, +X) theo canon 16.0 m - 12.8 m = 3.2 m.
// Rộng 3.40 m, Cao 3.10 m, dày tường 0.20 m, bàn/gương/vị trí đèn là [GIẢ ĐỊNH].
export const ROOM13_CONFIG = {
  bounds: {
    xMin: 0.0,
    xMax: 3.2,
    yMin: 0.0,
    yMax: 3.1,
    zMin: -1.7,
    zMax: 1.7,
    wallThickness: 0.2,
  },
  wainscotHeight: 1.02,
  door: { x: 0.04, y: 1.06, z: 0.0, width: 1.04, height: 2.12 },
  desk: { x: 2.55, y: 0.0, z: 0.0, depthX: 0.76, widthZ: 1.56, height: 0.78 },
  mirror: { x: 3.16, y: 1.56, z: 0.0, width: 1.36, height: 1.18 },
  lights: {
    deskLight: { x: 2.05, y: 2.82, z: 0.0 },
    portalLight: { x: 0.55, y: 2.15, z: 0.0 },
  },
};

const ROOM13_FOG = Color3.FromHexString('#08141F');
const ROOM13_CLEAR = new Color4(0.031, 0.078, 0.122, 1);
const FONT_VN = '"Segoe UI", Arial, sans-serif';

function createEchoSeamTexture(scene, name) {
  const tex = new DynamicTexture(name, { width: 128, height: 256 }, scene, true);
  tex.hasAlpha = true;
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, 128, 256);

  const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0, 'rgba(122, 198, 228, 0)');
  hGrad.addColorStop(0.18, 'rgba(122, 198, 228, 0.08)');
  hGrad.addColorStop(0.38, 'rgba(146, 212, 238, 0.36)');
  hGrad.addColorStop(0.5, 'rgba(182, 230, 248, 0.68)');
  hGrad.addColorStop(0.62, 'rgba(146, 212, 238, 0.36)');
  hGrad.addColorStop(0.82, 'rgba(122, 198, 228, 0.08)');
  hGrad.addColorStop(1, 'rgba(122, 198, 228, 0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 128, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, 256);
  vGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  vGrad.addColorStop(0.1, 'rgba(255, 255, 255, 0.72)');
  vGrad.addColorStop(0.22, 'rgba(255, 255, 255, 1)');
  vGrad.addColorStop(0.82, 'rgba(255, 255, 255, 1)');
  vGrad.addColorStop(0.94, 'rgba(255, 255, 255, 0.55)');
  vGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 128, 256);
  ctx.globalCompositeOperation = 'source-over';
  tex.update(true);
  return tex;
}

function createEchoVeilTexture(scene, name) {
  const tex = new DynamicTexture(name, { width: 256, height: 256 }, scene, true);
  tex.hasAlpha = true;
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, 256, 256);

  const hGrad = ctx.createLinearGradient(0, 0, 256, 0);
  hGrad.addColorStop(0, 'rgba(110, 186, 218, 0)');
  hGrad.addColorStop(0.14, 'rgba(120, 194, 226, 0.16)');
  hGrad.addColorStop(0.3, 'rgba(126, 200, 230, 0.22)');
  hGrad.addColorStop(0.5, 'rgba(116, 190, 222, 0.17)');
  hGrad.addColorStop(0.7, 'rgba(126, 200, 230, 0.22)');
  hGrad.addColorStop(0.86, 'rgba(120, 194, 226, 0.16)');
  hGrad.addColorStop(1, 'rgba(110, 186, 218, 0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, 256);
  vGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  vGrad.addColorStop(0.12, 'rgba(255, 255, 255, 0.7)');
  vGrad.addColorStop(0.26, 'rgba(255, 255, 255, 1)');
  vGrad.addColorStop(0.84, 'rgba(255, 255, 255, 1)');
  vGrad.addColorStop(0.95, 'rgba(255, 255, 255, 0.45)');
  vGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 256, 256);
  ctx.globalCompositeOperation = 'source-over';
  tex.update(true);
  return tex;
}

// Vé tàu canon js/data.js (ev_train_ticket): Vọng Lâm -> Bạch Liễu, 14/11/2013, Chuyến cuối, Ghế 13, tên bị cào xước + 13 vạch.
function drawTrainTicket(ctx, w, h) {
  // Nền giấy ngà tăng tương phản để chữ đọc rõ dưới ánh đèn lạnh Phòng 13
  ctx.fillStyle = 'rgba(248, 240, 220, 0.72)';
  ctx.fillRect(16, 16, w - 32, h - 32);

  ctx.strokeStyle = '#1f150d';
  ctx.lineWidth = 12;
  ctx.strokeRect(12, 12, w - 24, h - 24);
  ctx.lineWidth = 3.5;
  ctx.strokeRect(28, 28, w - 56, h - 56);

  // Dải tiêu đề đỏ sẫm
  ctx.fillStyle = '#6f1821';
  ctx.fillRect(30, 30, 728, 92);
  ctx.fillStyle = '#fbf2dc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 40px ${FONT_VN}`;
  ctx.fillText('VÉ TÀU HỎA • CHUYẾN CUỐI', 394, 78);

  // Đường răng cưa xé cuống vé bên phải
  ctx.save();
  ctx.setLineDash([14, 10]);
  ctx.strokeStyle = '#3b2615';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(762, 30);
  ctx.lineTo(762, h - 30);
  ctx.stroke();
  ctx.restore();

  // Tuyến đường nổi bật cỡ lớn
  ctx.textAlign = 'left';
  ctx.fillStyle = '#120b07';
  ctx.font = `bold 60px ${FONT_VN}`;
  ctx.fillText('Vọng Lâm → Bạch Liễu', 52, 200);

  // Ngày giờ & Ghế 13
  ctx.fillStyle = '#1e130c';
  ctx.font = `bold 46px ${FONT_VN}`;
  ctx.fillText('14/11/2013', 52, 284);
  ctx.fillStyle = '#7a1520';
  ctx.font = `bold 48px ${FONT_VN}`;
  ctx.fillText('•  Ghế 13', 330, 284);

  // Tên hành khách bị cào xước mạnh
  ctx.fillStyle = '#1e140d';
  ctx.font = `bold 32px ${FONT_VN}`;
  ctx.fillText('Hành khách:', 52, 376);
  ctx.fillStyle = 'rgba(20, 12, 8, 0.84)';
  ctx.fillRect(256, 350, 466, 52);
  ctx.strokeStyle = '#f3e7cb';
  ctx.lineWidth = 5;
  for (let s = 0; s < 6; s++) {
    ctx.beginPath();
    ctx.moveTo(266 + s * 10, 358 + s * 6);
    ctx.lineTo(712 - s * 8, 392 - s * 5);
    ctx.stroke();
  }
  ctx.strokeStyle = '#120b07';
  ctx.lineWidth = 6;
  for (let s = 0; s < 5; s++) {
    ctx.beginPath();
    ctx.moveTo(270 + s * 16, 398 - s * 5);
    ctx.lineTo(696 + s * 4, 354 + s * 4);
    ctx.stroke();
  }

  // 13 nét gạch song song khắc thủ công góc trái dưới
  ctx.fillStyle = 'rgba(28, 18, 12, 0.14)';
  ctx.fillRect(52, 434, 468, 76);
  ctx.strokeStyle = 'rgba(248, 240, 220, 0.65)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 13; i++) {
    const x = 80 + i * 33;
    ctx.beginPath();
    ctx.moveTo(x + 3, 496);
    ctx.lineTo(x + 7, 448);
    ctx.stroke();
  }
  ctx.strokeStyle = '#1a110b';
  ctx.lineWidth = 6.5;
  for (let i = 0; i < 13; i++) {
    const x = 78 + i * 33;
    ctx.beginPath();
    ctx.moveTo(x, 496);
    ctx.lineTo(x + 4, 448);
    ctx.stroke();
  }

  // Cuống phải: GHẾ 13 nổi bật
  ctx.fillStyle = 'rgba(111, 24, 33, 0.08)';
  ctx.fillRect(768, 30, w - 798, h - 60);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#332114';
  ctx.font = `bold 32px ${FONT_VN}`;
  ctx.fillText('GHẾ', 882, 168);
  ctx.fillStyle = '#7a1520';
  ctx.font = `bold 124px ${FONT_VN}`;
  ctx.fillText('13', 882, 286);
  ctx.fillStyle = '#2b1c11';
  ctx.font = `bold 26px ${FONT_VN}`;
  ctx.fillText('14/11/2013', 882, 422);
}

// Nhãn cassette canon js/data.js (ev_phuc_tape): "PHÚC • 2013" (KHÔNG lộ Đoạn A/B/C).
function drawTapeLabel(ctx, w, h) {
  ctx.fillStyle = '#36566a';
  ctx.fillRect(10, 10, w - 20, 46);
  ctx.strokeStyle = '#1f2c36';
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.strokeStyle = 'rgba(46, 62, 74, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(28, 134);
  ctx.lineTo(w - 28, 134);
  ctx.moveTo(28, 160);
  ctx.lineTo(w - 28, 160);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e7f2f7';
  ctx.font = `bold 20px ${FONT_VN}`;
  ctx.fillText('BĂNG GHI ÂM • PHÒNG 13', w / 2, 34);

  ctx.fillStyle = '#1a120d';
  ctx.font = `italic bold 54px ${FONT_VN}`;
  ctx.fillText('PHÚC • 2013', w / 2, 102);
}

// Decal bụi phấn trắng mờ alpha vẽ bằng Canvas 2D (deterministic).
function drawChalkDecal(ctx, w, h, rand) {
  ctx.clearRect(0, 0, w, h);

  // Vệt chính phấn quẹt không đều dọc trục X
  const smear = ctx.createLinearGradient(12, 0, w - 12, 0);
  smear.addColorStop(0, 'rgba(220, 244, 255, 0)');
  smear.addColorStop(0.18, 'rgba(220, 244, 255, 0.36)');
  smear.addColorStop(0.52, 'rgba(232, 248, 255, 0.56)');
  smear.addColorStop(0.84, 'rgba(210, 238, 250, 0.34)');
  smear.addColorStop(1, 'rgba(210, 238, 250, 0)');

  ctx.strokeStyle = smear;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.lineWidth = 7 + rand() * 10;
    const y0 = h * (0.34 + rand() * 0.32);
    const y1 = h * (0.3 + rand() * 0.4);
    const cy = h * (0.28 + rand() * 0.44);
    ctx.beginPath();
    ctx.moveTo(16 + rand() * 18, y0);
    ctx.quadraticCurveTo(w * 0.5, cy, w - 16 - rand() * 18, y1);
    ctx.stroke();
  }

  // Bụi phấn vương li ti xung quanh nét quẹt
  for (let i = 0; i < 160; i++) {
    const u = rand();
    const spread = (rand() - 0.5) * 0.78;
    const x = 14 + u * (w - 28);
    const y = h * (0.5 + spread);
    const r = 0.8 + rand() * 2.8;
    const edgeFade = Math.sin(u * Math.PI);
    const alpha = Math.max(0.04, (0.14 + rand() * 0.36) * edgeFade);
    ctx.fillStyle = `rgba(226, 246, 255, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function createRoom13(scene, options = {}) {
  const externalLighting = Boolean(options.externalLighting);
  const seamlessDressing = Boolean(options.seamlessDressing);
  const root = new TransformNode('room_room13', scene);
  const {
    childNodes,
    textures,
    lights,
    interactables,
    track,
    makeMaterial,
    applyInkEdges,
    tagInteractable,
    makeBox,
    disposeResources,
  } = createRoomTracker(scene, root, { inkEdgeColor: '#09131CFF' });
  const atmosphere = saveRoomAtmosphere(scene);
  let disposed = false;
  let phucAnimObserver = null;
  const extraDisposables = [];

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    for (const d of extraDisposables) d?.dispose?.();
    extraDisposables.length = 0;
    if (phucAnimObserver) {
      scene.onBeforeRenderObservable.remove(phucAnimObserver);
      phucAnimObserver = null;
    }
    if (!externalLighting) atmosphere.restore();
    disposeResources();
  };

  let normalExitRoot = null;
  let echoSeamRoot = null;
  let beat3SealWall = null;
  let westUnmountedCollider = null;
  let westUnmountedPlug = null;
  let dressingMounted = Boolean(options.dressingMounted ?? false);
  let phucSilhouetteRoot = null;
  let phucCoreMesh = null;
  let phucCoreMat = null;
  let phucHaloMat = null;
  let phucVis = 0;
  let phucTargetVis = 0;
  let phucBreathTime = 0;
  const PHUC_FADE_IN_SEC = 1.1;
  const PHUC_FADE_OUT_SEC = 0.85;
  const PHUC_BREATH_AMP_M = 0.003;
  const PHUC_CORE_PEAK_ALPHA = 0.76;
  const PHUC_HALO_PEAK_ALPHA = 0.44;
  const PHUC_SILHOUETTE_ASPECT = 512 / 768;
  let deskLight = null;
  let portalLight = null;
  let ambient = null;
  let currentBeat = Math.min(3, Math.max(1, Number(options.beat) || 1));
  let currentReducedFlash = Boolean(options.reducedFlash);
  const tapeMeshes = [];
  const deckMeshes = [];

  const applyPhucVisuals = () => {
    if (!phucSilhouetteRoot || !phucCoreMat || !phucHaloMat) return;
    if (phucVis <= 0.0005 && phucTargetVis <= 0) {
      phucVis = 0;
      phucCoreMat.alpha = 0;
      phucHaloMat.alpha = 0;
      if (phucCoreMesh) phucCoreMesh.position.y = ROOM13_CONFIG.mirror.y;
      phucSilhouetteRoot.setEnabled(false);
      return;
    }
    phucSilhouetteRoot.setEnabled(true);
    const eased = phucVis * phucVis * (3 - 2 * phucVis);
    const coreBreath = 0.94 + 0.06 * Math.sin(phucBreathTime * 1.45 + 0.35);
    const haloBreath = 0.88 + 0.12 * Math.sin(phucBreathTime * 1.05);
    phucCoreMat.alpha = eased * PHUC_CORE_PEAK_ALPHA * coreBreath;
    phucHaloMat.alpha = eased * PHUC_HALO_PEAK_ALPHA * haloBreath;
    if (phucCoreMesh) {
      phucCoreMesh.position.y = ROOM13_CONFIG.mirror.y + Math.sin(phucBreathTime * 1.45) * PHUC_BREATH_AMP_M;
    }
  };

  const syncWestBarrier = () => {
    const blocked = !dressingMounted;
    if (westUnmountedCollider) {
      westUnmountedCollider.setEnabled(blocked);
      westUnmountedCollider.checkCollisions = blocked;
    }
    if (westUnmountedPlug) {
      westUnmountedPlug.setEnabled(blocked && currentBeat < 3);
    }
  };

  const setDressingMounted = (mounted) => {
    if (disposed) return;
    dressingMounted = Boolean(mounted);
    syncWestBarrier();
  };

  const setBeat = (beat = 1, { reducedFlash = false, immediate = false } = {}) => {
    if (disposed) return;
    const b = Math.min(3, Math.max(1, Number(beat) || 1));
    currentBeat = b;
    currentReducedFlash = Boolean(reducedFlash);
    normalExitRoot?.setEnabled(b < 3);
    beat3SealWall?.setEnabled(b >= 3);
    echoSeamRoot?.setEnabled(b >= 3);
    phucTargetVis = b === 2 ? 1 : 0;
    if (immediate) {
      phucVis = phucTargetVis;
      if (phucVis === 0) phucBreathTime = 0;
    } else if (phucTargetVis === 1 && phucVis <= 0.001) {
      phucBreathTime = 0;
    }
    applyPhucVisuals();
    syncWestBarrier();

    if (externalLighting || !deskLight || !portalLight) return;
    if (b === 1) {
      deskLight.intensity = 1.35;
      portalLight.intensity = 0.85;
      portalLight.position.set(0.55, 2.15, 0);
      scene.fogDensity = 0.04;
    } else if (b === 2) {
      deskLight.intensity = reducedFlash ? 1.4 : 1.65;
      portalLight.intensity = 0.95;
      portalLight.position.set(2.6, 1.85, 0);
      scene.fogDensity = 0.046;
    } else {
      deskLight.intensity = 0.95;
      portalLight.intensity = 0.45;
      portalLight.position.set(0.35, 1.35, 0);
      scene.fogDensity = 0.056;
    }
  };

  const syncState = ({ beat = 1, tapeFound = false, tapeSolved = false, reducedFlash = false, immediate = false } = {}) => {
    setBeat(beat, { reducedFlash, immediate });
    const tapePrompt = tapeSolved
      ? 'Nghe lại băng của Phúc'
      : tapeFound
        ? 'Lắp cuộn băng của Phúc vào máy phát'
        : 'Nhặt cuộn băng của Phúc';
    const hasTape = Boolean(tapeFound || tapeSolved);
    for (const mesh of tapeMeshes) {
      if (mesh.metadata) mesh.metadata.promptText = tapePrompt;
    }
    for (const mesh of deckMeshes) {
      if (hasTape) {
        mesh.isPickable = true;
        mesh.metadata = { interactId: 'r13_tape', label: 'Máy phát cassette', promptText: tapePrompt };
      } else {
        mesh.isPickable = false;
        mesh.metadata = null;
      }
    }
  };

  try {
    if (!externalLighting) {
      atmosphere.apply({ fogDensity: 0.04, fogColor: ROOM13_FOG, clearColor: ROOM13_CLEAR });

      // Đúng 3 đèn phòng (+ player_flashlight = 4 đèn toàn scene, giữ <= 4).
      ambient = new HemisphericLight('room13_ambient', new Vector3(0.05, 1, -0.08), scene);
      ambient.intensity = 0.3;
      ambient.diffuse = Color3.FromHexString('#2c4e64');
      ambient.groundColor = Color3.FromHexString('#08131d');
      lights.push(ambient);

      deskLight = new PointLight(
        'room13_desk_light',
        new Vector3(
          ROOM13_CONFIG.lights.deskLight.x,
          ROOM13_CONFIG.lights.deskLight.y,
          ROOM13_CONFIG.lights.deskLight.z
        ),
        scene
      );
      deskLight.intensity = 1.35;
      deskLight.range = 6.5;
      deskLight.diffuse = Color3.FromHexString('#9bd4eb');
      deskLight.specular = Color3.FromHexString('#1a3342');
      deskLight.parent = root;
      lights.push(deskLight);

      portalLight = new PointLight(
        'room13_portal_light',
        new Vector3(
          ROOM13_CONFIG.lights.portalLight.x,
          ROOM13_CONFIG.lights.portalLight.y,
          ROOM13_CONFIG.lights.portalLight.z
        ),
        scene
      );
      portalLight.intensity = 0.85;
      portalLight.range = 5.2;
      portalLight.diffuse = Color3.FromHexString('#6eb8d8');
      portalLight.specular = Color3.FromHexString('#122634');
      portalLight.parent = root;
      lights.push(portalLight);
    }

    // --- Texture tái dùng từ public/3d/auditorium/ + DynamicTexture (tất cả vào textures[]) ---
    const floorDiffTex = loadTex(
      scene,
      './3d/auditorium/aud_stage_floor.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 2.0, vScale: 2.2 },
      textures
    );
    const floorNormTex = loadTex(
      scene,
      './3d/auditorium/aud_stage_floor_normal.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 2.0, vScale: 2.2 },
      textures
    );
    const wallTex = loadTex(
      scene,
      './3d/auditorium/aud_plaster_upper.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 1, vScale: 1 },
      textures
    );
    const woodTex = loadTex(
      scene,
      './3d/auditorium/aud_wood_wainscot.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.CLAMP_ADDRESSMODE, uScale: 1, vScale: 1 },
      textures
    );
    const deskTopDiffTex = loadTex(
      scene,
      './3d/auditorium/aud_stage_floor.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 1.4, vScale: 0.9 },
      textures
    );
    const deskTopNormTex = loadTex(
      scene,
      './3d/auditorium/aud_stage_floor_normal.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 1.4, vScale: 0.9 },
      textures
    );
    const ceilingTex = loadTex(
      scene,
      './3d/auditorium/aud_ceiling.webp',
      { wrapU: Texture.MIRROR_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 1.6, vScale: 1.6 },
      textures
    );
    const dampTex = createNoiseSurfaceTexture(
      scene,
      'r13_damp_stain_tex',
      {
        width: 256,
        height: 256,
        alpha: true,
        stainColors: ['rgba(7, 22, 32, 0.42)', 'rgba(14, 38, 52, 0.34)', 'rgba(22, 54, 66, 0.24)'],
        speckCount: 180,
        streakCount: 18,
        seed: 1313,
        wrapU: Texture.CLAMP_ADDRESSMODE,
        wrapV: Texture.CLAMP_ADDRESSMODE,
      },
      textures
    );
    const metalTex = createNoiseSurfaceTexture(
      scene,
      'r13_metal_noise_tex',
      {
        width: 128,
        height: 128,
        baseHex: '#1f2d38',
        stainColors: ['rgba(10, 18, 24, 0.32)', 'rgba(84, 112, 130, 0.14)'],
        speckCount: 140,
        streakCount: 16,
        seed: 42,
      },
      textures
    );

    // --- Vật liệu tông xanh lạnh ẩm mốc thực tế (sàn gỗ tối ẩm tự nhiên thay vì xanh nhựa, maxSimultaneousLights = 4) ---
    const floorMat = makeMaterial('r13_floor_mat', '#4b5f6c', null, [0.005, 0.008, 0.01]);
    floorMat.diffuseTexture = floorDiffTex;
    floorMat.bumpTexture = floorNormTex;
    floorMat.bumpTexture.level = 0.22;

    const ceilingMat = makeMaterial('r13_ceiling_mat', '#284254', null, [0, 0, 0]);
    ceilingMat.diffuseTexture = ceilingTex;

    const wallMat = makeMaterial('r13_wall_mat', '#486d80', null, [0, 0, 0]);
    wallMat.diffuseTexture = wallTex;

    const dampMat = makeMaterial('r13_damp_mat', '#7ea8bc', null, [0, 0, 0], 0.52);
    dampMat.diffuseTexture = dampTex;
    dampMat.useAlphaFromDiffuseTexture = true;
    dampMat.disableDepthWrite = true;
    dampMat.backFaceCulling = false;

    const wainscotMat = makeMaterial('r13_wainscot_mat', '#335061', null, [0.005, 0.008, 0.01]);
    wainscotMat.diffuseTexture = woodTex;

    const trimMat = makeMaterial('r13_trim_mat', '#111d26');

    const deskMat = makeMaterial('r13_desk_mat', '#3c5362', null, [0.01, 0.012, 0.014]);
    deskMat.diffuseTexture = deskTopDiffTex;
    deskMat.bumpTexture = deskTopNormTex;
    deskMat.bumpTexture.level = 0.14;

    const deskDarkMat = makeMaterial('r13_desk_dark_mat', '#2e4452', null, [0.01, 0.012, 0.014]);
    deskDarkMat.diffuseTexture = woodTex;

    const stoolMat = makeMaterial('r13_stool_mat', '#233440');
    const deckBodyMat = makeMaterial('r13_deck_body_mat', '#4e606e', null, [0.03, 0.04, 0.05]);
    deckBodyMat.diffuseTexture = metalTex;
    const deckTrimMat = makeMaterial('r13_deck_trim_mat', '#263440', '#0a141c', [0.05, 0.06, 0.08]);
    const deckLedMat = makeMaterial('r13_deck_led_mat', '#7be0ff', '#48c8f0', [0, 0, 0], 1, { skipEmissiveBoost: true });
    const lampStemMat = makeMaterial('r13_lamp_stem_mat', '#1a2733');
    const lampShadeMat = makeMaterial('r13_lamp_shade_mat', '#a3d3e8', '#4f91ad', [0, 0, 0]);
    const mirrorFrameMat = makeMaterial('r13_mirror_frame_mat', '#2f3f4a', null, [0.015, 0.018, 0.02]);
    mirrorFrameMat.diffuseTexture = woodTex;
    const mirrorBackingTex = createRoom13MirrorBackingTexture(scene, 'r13_mirror_backing_tex', textures);
    const mirrorBackingMat = makeMaterial('r13_mirror_backing_mat', '#d0e8f4', '#162d3d', [0.14, 0.18, 0.22]);
    mirrorBackingMat.diffuseTexture = mirrorBackingTex;

    // Native Babylon PBR unlit alpha-blended mirror stack so cracks & Phuc silhouette stay 100% razor-sharp!
    const makeUnlitMirrorLayerMat = (name, tex, initialAlpha = 1) => {
      const mat = makeMaterial(name, '#ffffff', null, [0, 0, 0], initialAlpha, { skipEmissiveBoost: true });
      mat.unlit = true;
      mat.environmentIntensity = 0;
      mat.albedoTexture = tex;
      mat.useAlphaFromAlbedoTexture = true;
      mat.transparencyMode = 2; // PBRMATERIAL_ALPHABLEND
      mat.alpha = initialAlpha;
      mat.disableDepthWrite = true;
      mat.backFaceCulling = true;
      return mat;
    };

    const mirrorGlassTex = createRoom13MirrorCrackGlassTexture(scene, 'r13_mirror_glass_tex', textures);
    const mirrorGlassMat = makeUnlitMirrorLayerMat('r13_mirror_glass_mat', mirrorGlassTex, 1);

    const phucHaloTex = createPhucMirrorHaloTexture(scene, 'r13_phuc_halo_tex', textures);
    phucHaloMat = makeUnlitMirrorLayerMat('r13_phuc_halo_mat', phucHaloTex, 0);

    const phucCorePlaneH = 1.01;
    const phucCorePlaneW = phucCorePlaneH * PHUC_SILHOUETTE_ASPECT;
    const phucCoreTex = new Texture(phucSilhouetteUrl, scene);
    phucCoreTex.hasAlpha = true;
    phucCoreTex.getAlphaFromRGB = false;
    phucCoreTex.wrapU = Texture.CLAMP_ADDRESSMODE;
    phucCoreTex.wrapV = Texture.CLAMP_ADDRESSMODE;
    textures.push(phucCoreTex);
    phucCoreMat = makeUnlitMirrorLayerMat('r13_phuc_core_mat', phucCoreTex, 0);

    // Vật liệu tách riêng cho từng điểm tương tác (matOverlaps = 0).
    const micMetalMat = makeMaterial('r13_mic_metal_mat', '#26343e', null, [0.14, 0.16, 0.18]);
    const micHeadMat = makeMaterial('r13_mic_head_mat', '#162028', null, [0.06, 0.08, 0.10]);
    const micCordMat = makeMaterial('r13_mic_cord_mat', '#10141a', null, [0.02, 0.02, 0.02]);

    const tapeBodyMat = makeMaterial('r13_tape_body_mat', '#7c94a3', '#080e14', [0.03, 0.04, 0.05]);
    tapeBodyMat.diffuseTexture = metalTex;
    const tapeLabelMat = makeMaterial('r13_tape_label_mat', '#ece2cb', '#262016', [0, 0, 0]);
    const tapeReelMat = makeMaterial('r13_tape_reel_mat', '#2c3d4a', '#0a1218', [0.06, 0.08, 0.1]);

    const ticketPaperMat = makeMaterial('r13_ticket_paper_mat', '#efe4cc', '#362d20', [0, 0, 0]);

    const chalkTex = createNoiseSurfaceTexture(
      scene,
      'r13_chalk_tex',
      {
        width: 256,
        height: 128,
        alpha: true,
        speckCount: 0,
        streakCount: 0,
        seed: 2013,
        wrapU: Texture.CLAMP_ADDRESSMODE,
        wrapV: Texture.CLAMP_ADDRESSMODE,
        customDraw: drawChalkDecal,
      },
      textures
    );
    const chalkMat = makeMaterial('r13_chalk_mat', '#e4f5fc', '#3c5d70', [0, 0, 0]);
    chalkMat.diffuseTexture = chalkTex;
    chalkMat.useAlphaFromDiffuseTexture = true;
    chalkMat.disableDepthWrite = true;
    chalkMat.backFaceCulling = false;

    const exitFrameMat = makeMaterial('r13_exit_frame_mat', '#22394a', '#08121a');
    const exitVoidMat = makeMaterial('r13_exit_void_mat', '#04090f', '#040c14', [0, 0, 0]);
    const exitThresholdMat = makeMaterial('r13_exit_threshold_mat', '#8ecae6', '#3a7c99', [0, 0, 0]);
    const makeSoftGlowMaterial = (name, tex) => {
      textures.push(tex);
      const mat = makeMaterial(name, '#000000', '#000000', [0, 0, 0], 1, { skipEmissiveBoost: true });
      mat.disableLighting = true;
      mat.emissiveTexture = tex;
      mat.opacityTexture = tex;
      mat.backFaceCulling = false;
      mat.disableDepthWrite = true;
      return mat;
    };
    const echoVeilMat = makeSoftGlowMaterial('r13_echo_veil_mat', createEchoVeilTexture(scene, 'r13_echo_veil_tex'));
    const echoSeamMat = makeSoftGlowMaterial('r13_echo_seam_mat', createEchoSeamTexture(scene, 'r13_echo_seam_tex'));

    // --- Khối bao phòng cụt 3.20 × 3.40 × 3.10 m (chỉ 1 cửa duy nhất ở vách Tây) ---
    const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = ROOM13_CONFIG.bounds;
    const width = xMax - xMin;
    const depth = zMax - zMin;
    const height = yMax - yMin;
    const cx = (xMin + xMax) / 2;
    const cy = (yMin + yMax) / 2;
    const cz = (zMin + zMax) / 2;
    const wh = ROOM13_CONFIG.wainscotHeight;
    const wallUV = (size, uOffset) =>
      makeWorldBoxUVs(size, 2.4, height - wh, { vMin: -wh / (height - wh), vMax: 1.0, uOffset });

    makeBox('r13_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, {
      checkCollisions: true,
      wrap: true,
      topBaseAt: 2,
    });
    makeBox('r13_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, {
      checkCollisions: true,
      wrap: true,
    });

    const weSize = { x: t, y: height, z: depth };
    const westDepth = seamlessDressing ? 0.1 : t;
    const westX = xMin - westDepth / 2;
    const snSize = { x: seamlessDressing ? width + westDepth + t : width + t * 2, y: height, z: t };
    const snCx = seamlessDressing ? (xMin - westDepth + xMax + t) / 2 : cx;
    if (seamlessDressing) {
      const doorCfg = ROOM13_CONFIG.door;
      const doorW = doorCfg.width;
      const doorHalfW = doorW / 2;
      const doorH = doorCfg.height;
      const westSegmentUV = (segZ0, segZ1, segY0, segY1) =>
        makeWorldBoxUVs(
          { x: westDepth, y: segY1 - segY0, z: segZ1 - segZ0 },
          2.4,
          height - wh,
          {
            vMin: (segY0 - wh) / (height - wh),
            vMax: (segY1 - wh) / (height - wh),
            uOffset: 0.13 + (segZ0 - zMin) / 2.4,
          }
        );

      makeBox(
        'r13_wall_west_south',
        { x: westDepth, y: height, z: -doorHalfW - zMin },
        { x: westX, y: cy, z: (zMin - doorHalfW) / 2 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: westSegmentUV(zMin, -doorHalfW, yMin, yMax) }
      );
      makeBox(
        'r13_wall_west_north',
        { x: westDepth, y: height, z: zMax - doorHalfW },
        { x: westX, y: cy, z: (doorHalfW + zMax) / 2 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: westSegmentUV(doorHalfW, zMax, yMin, yMax) }
      );
      const lintelH = yMax - doorH;
      makeBox(
        'r13_wall_west_lintel',
        { x: westDepth, y: lintelH, z: doorW },
        { x: westX, y: doorH + lintelH / 2, z: 0 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: westSegmentUV(-doorHalfW, doorHalfW, doorH, yMax) }
      );

      // Vách bịt Nhịp 3: che kín lối về dressing nhưng giữ checkCollisions=false để thoát qua khe tiếng vọng.
      beat3SealWall = makeBox(
        'r13_beat3_seal_wall',
        { x: westDepth, y: doorH, z: doorW },
        { x: westX, y: doorH / 2, z: 0 },
        wallMat,
        { checkCollisions: false, wrap: true, faceUV: westSegmentUV(-doorHalfW, doorHalfW, yMin, doorH) }
      );
      beat3SealWall.setEnabled(false);

      // Ràng buộc 1: khi !dressingMounted, giữ collider chặn phía Tây ở MỌI Nhịp 1, 2 và 3.
      westUnmountedCollider = makeBox(
        'r13_west_unmounted_collider',
        { x: 0.16, y: doorH, z: doorW + 0.04 },
        { x: xMin - 0.08, y: doorH / 2, z: 0 },
        trimMat,
        { checkCollisions: true, isPickable: false }
      );
      westUnmountedCollider.isVisible = false;
      westUnmountedCollider.metadata = { isCollider: true };

      const westPlugMat = makeMaterial('r13_west_plug_mat', '#04090f', '#040c14', [0, 0, 0]);
      westUnmountedPlug = makeBox(
        'r13_west_unmounted_plug',
        { x: 0.04, y: doorH, z: doorW },
        { x: westX, y: doorH / 2, z: 0 },
        westPlugMat,
        { checkCollisions: false, isPickable: false }
      );
      syncWestBarrier();
    } else {
      makeBox('r13_wall_west', weSize, { x: xMin - t / 2, y: cy, z: cz }, wallMat, {
        checkCollisions: true,
        wrap: true,
        faceUV: wallUV(weSize, 0.13),
      });
    }
    makeBox('r13_wall_east', weSize, { x: xMax + t / 2, y: cy, z: cz }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: wallUV(weSize, 0.57),
    });
    makeBox('r13_wall_south', snSize, { x: snCx, y: cy, z: zMin - t / 2 }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: wallUV(snSize, 0.31),
    });
    makeBox('r13_wall_north', snSize, { x: snCx, y: cy, z: zMax + t / 2 }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: wallUV(snSize, 0.79),
    });

    // Lớp loang ẩm nhẹ trên tường (alpha < 0.85, không pickable, không chắn tia tương tác).
    const dampY = (wh + yMax) / 2;
    const dampH = yMax - wh - 0.14;
    const dampSpecs = [
      ...(seamlessDressing
        ? [
            { name: 'r13_damp_wall_west_s', w: 1.1, x: xMin + 0.004, z: -1.11, rotY: -Math.PI / 2 },
            { name: 'r13_damp_wall_west_n', w: 1.1, x: xMin + 0.004, z: 1.11, rotY: -Math.PI / 2 },
          ]
        : [{ name: 'r13_damp_wall_west', w: depth - 0.08, x: xMin + 0.004, z: cz, rotY: -Math.PI / 2 }]),
      { name: 'r13_damp_wall_east', w: depth - 0.08, x: xMax - 0.004, z: cz, rotY: Math.PI / 2 },
      { name: 'r13_damp_wall_south', w: width - 0.08, x: cx, z: zMin + 0.004, rotY: Math.PI },
      { name: 'r13_damp_wall_north', w: width - 0.08, x: cx, z: zMax - 0.004, rotY: 0 },
    ];
    for (const ds of dampSpecs) {
      const decal = CreatePlane(ds.name, { width: ds.w, height: dampH }, scene);
      decal.position.set(ds.x, dampY, ds.z);
      decal.rotation.y = ds.rotY;
      decal.material = dampMat;
      decal.checkCollisions = false;
      decal.isPickable = false;
      track(decal);
    }

    // Lam chân tường (ngắt gọn tại lối ra vách Tây)
    const { addWainscotSpan } = createWainscotBuilder(makeBox, {
      height: wh,
      panelMat: wainscotMat,
      trimMat,
      tileW: 2.0,
    });
    const doorHalf = (ROOM13_CONFIG.door.width + 0.16) / 2;
    addWainscotSpan('r13_ws_west_s', xMin + 0.015, zMin, -doorHalf, 'z');
    addWainscotSpan('r13_ws_west_n', xMin + 0.015, doorHalf, zMax, 'z');
    addWainscotSpan('r13_ws_east', xMax - 0.015, zMin, zMax, 'z');
    addWainscotSpan('r13_ws_south', zMin + 0.015, xMin, xMax, 'x');
    addWainscotSpan('r13_ws_north', zMax - 0.015, xMin, xMax, 'x');

    // Phào trần & 1 đèn treo trần trang trí ứng với deskLight
    addRoomCrown(makeBox, 'r13', ROOM13_CONFIG.bounds, trimMat, { depth: 0.08, height: 0.12, inkEdges: 0.6 });
    addPendant(scene, track, 'r13_pendant', ROOM13_CONFIG.lights.deskLight, yMax, {
      stemMat: lampStemMat,
      shadeMat: lampShadeMat,
      stemDiameter: 0.032,
      shadeTop: 0.11,
      shadeBottom: 0.34,
    });

    // Prompt 10 & 70: Eerie cold 9000K volumetric shaft over the recording desk + icy suspended dust motes
    {
      extraDisposables.push(
        createVolumetricCone(scene, {
          name: 'r13_cold_vol_cone',
          parent: root,
          position: { x: ROOM13_CONFIG.lights.deskLight.x + 0.08, y: 1.68, z: 0 },
          topDiameter: 0.32,
          bottomDiameter: 2.35,
          height: 2.25,
          color: '#7cd0ee',
          opacity: 0.095,
          rotation: { x: 0, y: 0, z: 0.08 },
        })
      );
      const r13DustEmitter = new TransformNode('r13_dust_emitter', scene);
      r13DustEmitter.parent = root;
      r13DustEmitter.position.set(2.05, 1.75, 0);
      childNodes.push(r13DustEmitter);
      const r13Dust = createRoomDustMotes(scene, {
        name: 'r13_dust',
        emitter: r13DustEmitter,
        minEmitBox: new Vector3(-0.55, -0.65, -0.65),
        maxEmitBox: new Vector3(0.55, 0.75, 0.65),
        capacity: 55,
        emitRate: 7,
        color1: new Color4(0.66, 0.88, 0.98, 0.18),
        color2: new Color4(0.50, 0.76, 0.90, 0.10),
        minSize: 0.005,
        maxSize: 0.011,
        reducedMotion: Boolean(options.reducedFlash),
      });
      r13Dust.ps.isLocal = true;
      extraDisposables.push(r13Dust);
    }

    // --- Gương nứt hốc âm tường trên vách Đông + bóng Phúc 2 lớp phía SAU mặt kính nứt (chỉ hiện Nhịp 2) ---
    // Pháp tuyến mặt kính hướng -X (về phía người chơi): càng tăng X càng sâu vào trong gương.
    const mc = ROOM13_CONFIG.mirror;
    {
      const frameDepth = 0.08;
      const frameCenterX = 3.152; // x ∈ [3.112, 3.192] bao trọn khoang gương, không chắn bóng bên trong
      const border = 0.075;
      const innerW = mc.width - border * 2; // 1.21 m
      const innerH = mc.height - border * 2; // 1.03 m
      const halfW = mc.width / 2;
      const halfH = mc.height / 2;

      makeBox('r13_mirror_frame_t', { x: frameDepth, y: border, z: mc.width }, { x: frameCenterX, y: mc.y + halfH - border / 2, z: mc.z }, mirrorFrameMat, {
        wrap: true,
        inkEdges: 0.78,
      });
      makeBox('r13_mirror_frame_b', { x: frameDepth, y: border, z: mc.width }, { x: frameCenterX, y: mc.y - halfH + border / 2, z: mc.z }, mirrorFrameMat, {
        wrap: true,
        inkEdges: 0.78,
      });
      makeBox('r13_mirror_frame_s', { x: frameDepth, y: innerH, z: border }, { x: frameCenterX, y: mc.y, z: mc.z - halfW + border / 2 }, mirrorFrameMat, {
        wrap: true,
        inkEdges: 0.78,
      });
      makeBox('r13_mirror_frame_n', { x: frameDepth, y: innerH, z: border }, { x: frameCenterX, y: mc.y, z: mc.z + halfW - border / 2 }, mirrorFrameMat, {
        wrap: true,
        inkEdges: 0.78,
      });

      const mirrorGlassX = 3.124; // mặt kính + vết nứt (trước nhất)
      const phucCoreX = 3.146; // lùi sau mặt kính 0.022 m (trong khoảng 0.015–0.035 m)
      const phucHaloX = 3.172; // lùi sâu hơn core 0.026 m tạo chiều sâu 2 lớp khi liếc ~30°
      const mirrorBackingX = 3.188; // nền gương bạc tối opaque ở đáy hốc (trước tường Đông x=3.20)

      const mirrorBacking = CreatePlane('r13_mirror_backing', { width: innerW, height: innerH }, scene);
      mirrorBacking.position.set(mirrorBackingX, mc.y, mc.z);
      mirrorBacking.rotation.y = Math.PI / 2;
      mirrorBacking.material = mirrorBackingMat;
      mirrorBacking.checkCollisions = false;
      mirrorBacking.isPickable = false;
      track(mirrorBacking);

      phucSilhouetteRoot = new TransformNode('r13_phuc_silhouette_root', scene);
      phucSilhouetteRoot.parent = root;
      childNodes.push(phucSilhouetteRoot);

      // Cả 2 lớp bóng đều gọn trong khung gỗ (< 1.06 m của dr_mirror và < 1.21 m khoang r13_mirror)
      const phucHalo = CreatePlane('phuc_mirror_halo', { width: 1.02, height: 1.0 }, scene);
      phucHalo.position.set(phucHaloX, mc.y, mc.z);
      phucHalo.rotation.y = Math.PI / 2;
      phucHalo.material = phucHaloMat;
      phucHalo.alphaIndex = 10;
      phucHalo.checkCollisions = false;
      phucHalo.isPickable = false;
      track(phucHalo, phucSilhouetteRoot);

      phucCoreMesh = CreatePlane('phuc_mirror_core', { width: phucCorePlaneW, height: phucCorePlaneH }, scene);
      phucCoreMesh.position.set(phucCoreX, mc.y, mc.z);
      phucCoreMesh.rotation.y = Math.PI / 2;
      phucCoreMesh.material = phucCoreMat;
      phucCoreMesh.alphaIndex = 20;
      phucCoreMesh.checkCollisions = false;
      phucCoreMesh.isPickable = false;
      track(phucCoreMesh, phucSilhouetteRoot);

      const mirrorGlass = CreatePlane('r13_mirror_glass', { width: innerW, height: innerH }, scene);
      mirrorGlass.position.set(mirrorGlassX, mc.y, mc.z);
      mirrorGlass.rotation.y = Math.PI / 2;
      mirrorGlass.material = mirrorGlassMat;
      mirrorGlass.alphaIndex = 30;
      mirrorGlass.checkCollisions = false;
      mirrorGlass.isPickable = false;
      track(mirrorGlass);

      phucSilhouetteRoot.setEnabled(false);

      phucAnimObserver = scene.onBeforeRenderObservable.add(() => {
        if (disposed || (phucVis <= 0 && phucTargetVis <= 0)) return;
        const dt = Math.min((scene.getEngine()?.getDeltaTime?.() || 16) / 1000, 0.05);
        if (phucTargetVis > phucVis) {
          phucVis = Math.min(1, phucVis + dt / PHUC_FADE_IN_SEC);
        } else if (phucTargetVis < phucVis) {
          phucVis = Math.max(0, phucVis - dt / PHUC_FADE_OUT_SEC);
        }
        phucBreathTime += dt;
        applyPhucVisuals();
      });
    }

    // --- Bàn ghi âm (vách Đông, khoang gầm trống giữa z ∈ [-0.40, +0.40] để nhìn thấy vé tàu) ---
    const dk = ROOM13_CONFIG.desk;
    {
      const pedH = dk.height - 0.055;
      const deskTopSize = { x: dk.depthX, y: 0.055, z: dk.widthZ };
      makeBox('r13_desk_top', deskTopSize, { x: dk.x, y: dk.height - 0.0275, z: dk.z }, deskMat, {
        checkCollisions: true,
        wrap: true,
        topBaseAt: 3,
        inkEdges: 0.74,
      });
      const pedSize = { x: dk.depthX - 0.06, y: pedH, z: 0.36 };
      const pedUV = makeWorldBoxUVs(pedSize, 1.2, pedSize.y, { vMin: 0, vMax: 1 });
      makeBox('r13_desk_ped_s', pedSize, { x: dk.x, y: pedH / 2, z: dk.z - 0.58 }, deskDarkMat, {
        checkCollisions: true,
        wrap: true,
        faceUV: pedUV,
        inkEdges: 0.65,
      });
      makeBox('r13_desk_ped_n', pedSize, { x: dk.x, y: pedH / 2, z: dk.z + 0.58 }, deskDarkMat, {
        checkCollisions: true,
        wrap: true,
        faceUV: pedUV,
        inkEdges: 0.65,
      });
      // Sculpted cassette deck (beveled casing, smoked window, metallic push keys, tiny cyan LED)
      deckMeshes.push(
        makeBox('r13_deck_body', { x: 0.28, y: 0.13, z: 0.36 }, { x: 2.6, y: dk.height + 0.065, z: -0.56 }, deckBodyMat, {
          wrap: true,
          inkEdges: 0.65,
        })
      );
      deckMeshes.push(
        makeBox('r13_deck_window', { x: 0.02, y: 0.062, z: 0.17 }, { x: 2.455, y: dk.height + 0.082, z: -0.56 }, deckTrimMat)
      );
      for (let bi = 0; bi < 5; bi++) {
        deckMeshes.push(
          makeBox(`r13_deck_key_${bi}`, { x: 0.024, y: 0.018, z: 0.028 }, { x: 2.452, y: dk.height + 0.024, z: -0.66 + bi * 0.044 }, micMetalMat)
        );
      }
      deckMeshes.push(
        makeBox('r13_deck_led', { x: 0.014, y: 0.012, z: 0.014 }, { x: 2.456, y: dk.height + 0.105, z: -0.42 }, deckLedMat)
      );
      addFloorContactShadow(scene, track, makeMaterial, textures, 'r13_desk_ped_s_shadow', { x: dk.x, y: 0.006, z: dk.z - 0.58 }, 0.92, 0.52, 0.56);
      addFloorContactShadow(scene, track, makeMaterial, textures, 'r13_desk_ped_n_shadow', { x: dk.x, y: 0.006, z: dk.z + 0.58 }, 0.92, 0.52, 0.56);
      addFloorContactShadow(scene, track, makeMaterial, textures, 'r13_stool_shadow', { x: 2.05, y: 0.006, z: -1.12 }, 0.48, 0.48, 0.52);
      // Ghế đẩu lệch sang góc Nam (không cản đường tới gầm bàn)
      const stoolSeat = CreateCylinder('r13_stool_seat', { diameter: 0.34, height: 0.05, tessellation: 12 }, scene);
      stoolSeat.position.set(2.05, 0.44, -1.12);
      stoolSeat.material = stoolMat;
      stoolSeat.checkCollisions = false;
      stoolSeat.isPickable = false;
      track(stoolSeat);
      const stoolLeg = CreateCylinder('r13_stool_leg', { diameter: 0.06, height: 0.42, tessellation: 10 }, scene);
      stoolLeg.position.set(2.05, 0.21, -1.12);
      stoolLeg.material = deskDarkMat;
      stoolLeg.checkCollisions = false;
      stoolLeg.isPickable = false;
      track(stoolLeg);
    }

    // --- Hotspot 1: r13_mic (Micro không cắm điện trên bàn) ---
    {
      const id = 'r13_mic';
      const label = 'Micro không cắm điện';
      const promptText = 'Kiểm tra micro không cắm điện';
      const mx = 2.42;
      const my = dk.height;
      const mz = 0.44;

      // Sculpted vintage chrome broadcast microphone + coiled cut rubber cord stub
      const base = CreateCylinder(`${id}_base`, { diameterTop: 0.11, diameterBottom: 0.16, height: 0.032, tessellation: 18 }, scene);
      base.position.set(mx, my + 0.016, mz);
      base.material = micMetalMat;
      tagInteractable(track(base), id, label, promptText);

      const stand = CreateCylinder(`${id}_stand`, { diameter: 0.020, height: 0.24, tessellation: 12 }, scene);
      stand.position.set(mx, my + 0.14, mz);
      stand.material = micMetalMat;
      tagInteractable(track(stand), id, label, promptText);

      const capsule = CreateSphere(id, { diameter: 0.082, segments: 14 }, scene);
      capsule.scaling.set(0.86, 1.38, 0.86);
      capsule.position.set(mx - 0.02, my + 0.285, mz);
      capsule.rotation.z = 0.52;
      capsule.material = micHeadMat;
      tagInteractable(track(capsule), id, label, promptText);

      const micRing = CreateCylinder(`${id}_ring`, { diameter: 0.078, height: 0.016, tessellation: 16 }, scene);
      micRing.position.set(mx - 0.02, my + 0.285, mz);
      micRing.rotation.z = 0.52;
      micRing.material = micMetalMat;
      tagInteractable(track(micRing), id, label, promptText);

      const stubCord = CreateTube(
        `${id}_cord_stub`,
        {
          path: [
            new Vector3(mx + 0.055, my + 0.012, mz + 0.02),
            new Vector3(mx + 0.11, my + 0.008, mz + 0.07),
            new Vector3(mx + 0.15, my + 0.008, mz + 0.13),
            new Vector3(mx + 0.19, my + 0.008, mz + 0.10),
          ],
          radius: 0.008,
          tessellation: 8,
        },
        scene
      );
      stubCord.material = micCordMat;
      stubCord.checkCollisions = false;
      tagInteractable(track(stubCord), id, label, promptText);
      interactables.push({ id, label });
    }

    // --- Hotspot 2: r13_tape (Cuộn băng của Phúc — nhãn PHÚC • 2013 DynamicTexture) ---
    {
      const id = 'r13_tape';
      const label = 'Cuộn băng của Phúc';
      const tx = 2.38;
      const ty = dk.height + 0.016;
      const tz = -0.16;

      const tapeLabelTex = createPaperTexture(
        scene,
        'r13_tape_label_tex',
        {
          width: 512,
          height: 192,
          isDisposed: () => disposed,
          draw: drawTapeLabel,
        },
        textures
      );
      tapeLabelMat.diffuseTexture = tapeLabelTex;

      const addTape = (mesh) => {
        tagInteractable(mesh, id, label, 'Nhặt cuộn băng của Phúc');
        tapeMeshes.push(mesh);
        return mesh;
      };

      const tapeRoot = new TransformNode(`${id}_root`, scene);
      tapeRoot.parent = root;
      tapeRoot.position.set(tx, ty, tz);
      tapeRoot.rotation.y = 0.16;
      childNodes.push(tapeRoot);

      const body = makeBox(id, { x: 0.13, y: 0.032, z: 0.2 }, { x: 0, y: 0, z: 0 }, tapeBodyMat, {
        parent: tapeRoot,
        wrap: true,
        inkEdges: 0.65,
      });
      addTape(body);

      const labelStrip = makeBox(`${id}_label`, { x: 0.056, y: 0.008, z: 0.156 }, { x: -0.028, y: 0.018, z: 0 }, tapeLabelMat, {
        parent: tapeRoot,
        wrap: true,
        topBaseAt: 3,
        faceUV: boxFaceUV(4, [0.14, 0.35, 0.22, 0.45]),
      });
      addTape(labelStrip);

      for (const dz of [-0.044, 0.044]) {
        const reel = CreateCylinder(`${id}_reel_${dz < 0 ? 's' : 'n'}`, { diameter: 0.034, height: 0.012, tessellation: 16 }, scene);
        reel.position.set(0.034, 0.018, dz);
        reel.material = tapeReelMat;
        reel.checkCollisions = false;
        addTape(track(reel, tapeRoot));
      }
      interactables.push({ id, label });
    }

    // --- Hotspot 3: r13_ticket (Vé tàu dưới gầm bàn — giữ đúng vị trí (2.15, 0.015, 0.04)) ---
    {
      const id = 'r13_ticket';
      const label = 'Vé tàu dưới bàn';
      const promptText = 'Nhặt vé tàu dưới gầm bàn';
      const kx = 2.15;
      const ky = 0.015;
      const kz = 0.04;

      const ticketTex = createPaperTexture(
        scene,
        'r13_ticket_tex',
        {
          width: 1024,
          height: 560,
          tint: 'rgba(246, 236, 212, 0.42)',
          isDisposed: () => disposed,
          draw: drawTrainTicket,
        },
        textures
      );
      ticketPaperMat.diffuseTexture = ticketTex;

      const card = makeBox(id, { x: 0.12, y: 0.02, z: 0.22 }, { x: kx, y: ky, z: kz }, ticketPaperMat, {
        wrap: true,
        topBaseAt: 3,
        faceUV: boxFaceUV(4),
        inkEdges: 0.55,
      });
      card.rotation.y = 0.28;
      tagInteractable(card, id, label, promptText);
      interactables.push({ id, label });
    }

    // --- Hotspot 4: r13_chalk (7 decal bụi phấn trắng mờ alpha, giữ nguyên vị trí) ---
    {
      const id = 'r13_chalk';
      const label = 'Vệt phấn trắng';
      const promptText = 'Kiểm tra vệt phấn trắng trên sàn';
      const dashes = [
        { x: 2.1, z: 0.24, len: 0.26, rotY: 0.24 },
        { x: 1.78, z: 0.16, len: 0.28, rotY: 0.22 },
        { x: 1.42, z: 0.08, len: 0.3, rotY: 0.28 },
        { x: 1.06, z: -0.02, len: 0.28, rotY: 0.36 },
        { x: 0.72, z: -0.16, len: 0.26, rotY: 0.72 },
        { x: 0.44, z: -0.4, len: 0.26, rotY: 0.84 },
        { x: 0.2, z: -0.66, len: 0.24, rotY: 0.9 },
      ];
      dashes.forEach((d, idx) => {
        const dash = CreatePlane(idx === 0 ? id : `${id}_${idx}`, { width: d.len * 1.15, height: 0.15 }, scene);
        dash.position.set(d.x, 0.009, d.z);
        dash.rotation.x = Math.PI / 2;
        dash.rotation.y = d.rotY;
        dash.material = chalkMat;
        dash.checkCollisions = false;
        tagInteractable(track(dash), id, label, promptText);
      });
      interactables.push({ id, label });
    }

    // --- Hotspot 5: door_room13_to_dressing (Lối ra vách Tây; Nhịp 3 ẩn cửa, giữ khe tiếng vọng) ---
    normalExitRoot = new TransformNode('r13_normal_exit_root', scene);
    normalExitRoot.parent = root;
    childNodes.push(normalExitRoot);
    echoSeamRoot = new TransformNode('r13_echo_seam_root', scene);
    echoSeamRoot.parent = root;
    childNodes.push(echoSeamRoot);
    {
      const id = 'door_room13_to_dressing';
      const label = 'Lối ra Phòng hóa trang';
      const cfg = ROOM13_CONFIG.door;

      if (seamlessDressing) {
        const frameH = cfg.height + 0.08;
        const frameS = makeBox(
          `${id}_frame_s`,
          { x: 0.04, y: frameH, z: 0.08 },
          { x: 0.03, y: frameH / 2, z: cfg.z - cfg.width / 2 - 0.04 },
          exitFrameMat,
          { parent: normalExitRoot, inkEdges: 0.72 }
        );
        tagInteractable(frameS, id, label, 'Quay lại Phòng hóa trang');

        const frameN = makeBox(
          `${id}_frame_n`,
          { x: 0.04, y: frameH, z: 0.08 },
          { x: 0.03, y: frameH / 2, z: cfg.z + cfg.width / 2 + 0.04 },
          exitFrameMat,
          { parent: normalExitRoot, inkEdges: 0.72 }
        );
        tagInteractable(frameN, id, label, 'Quay lại Phòng hóa trang');

        const frameT = makeBox(
          `${id}_frame_t`,
          { x: 0.04, y: 0.08, z: cfg.width },
          { x: 0.03, y: cfg.height + 0.04, z: cfg.z },
          exitFrameMat,
          { parent: normalExitRoot, inkEdges: 0.72 }
        );
        tagInteractable(frameT, id, label, 'Quay lại Phòng hóa trang');

        const sill = makeBox(
          `${id}_sill`,
          { x: 0.05, y: 0.008, z: cfg.width },
          { x: 0.03, y: 0.004, z: cfg.z },
          exitThresholdMat,
          { parent: normalExitRoot }
        );
        tagInteractable(sill, id, label, 'Quay lại Phòng hóa trang');
      } else {
        const frame = makeBox(
          `${id}_frame`,
          { x: 0.06, y: cfg.height + 0.08, z: cfg.width + 0.16 },
          { x: cfg.x, y: (cfg.height + 0.08) / 2, z: cfg.z },
          exitFrameMat,
          { parent: normalExitRoot, inkEdges: 0.75 }
        );
        tagInteractable(frame, id, label, 'Quay lại Phòng hóa trang');

        const voidDoor = makeBox(
          id,
          { x: 0.04, y: cfg.height, z: cfg.width },
          { x: cfg.x + 0.02, y: cfg.height / 2, z: cfg.z },
          exitVoidMat,
          { parent: normalExitRoot, inkEdges: 0.65 }
        );
        tagInteractable(voidDoor, id, label, 'Quay lại Phòng hóa trang');

        const sill = makeBox(
          `${id}_sill`,
          { x: 0.09, y: 0.024, z: cfg.width },
          { x: cfg.x + 0.03, y: 0.012, z: cfg.z },
          exitThresholdMat,
          { parent: normalExitRoot }
        );
        tagInteractable(sill, id, label, 'Quay lại Phòng hóa trang');
      }

      // Nhịp 3: cửa biến mất thành tường kín, giữ khe sáng mờ viền mềm và vùng trigger thoát an toàn.
      const veilX = seamlessDressing ? 0.018 : cfg.x + 0.006;
      const stripX = seamlessDressing ? 0.026 : cfg.x + 0.014;
      const veil = CreatePlane(`${id}_echo_veil`, { width: 1.06, height: 2.08 }, scene);
      veil.position.set(veilX, 1.04, cfg.z);
      veil.rotation.y = -Math.PI / 2;
      veil.material = echoVeilMat;
      veil.checkCollisions = false;
      tagInteractable(track(veil, echoSeamRoot), id, 'Khe tiếng vọng', 'Thoát qua khe tiếng vọng');
      veil.metadata.skipEmissiveBoost = true;

      for (const dz of [-0.42, 0.42]) {
        const strip = CreatePlane(`${id}_echo_strip_${dz < 0 ? 's' : 'n'}`, { width: 0.28, height: 2.04 }, scene);
        strip.position.set(stripX, 1.02, cfg.z + dz);
        strip.rotation.y = -Math.PI / 2;
        strip.material = echoSeamMat;
        strip.checkCollisions = false;
        tagInteractable(track(strip, echoSeamRoot), id, 'Khe tiếng vọng', 'Thoát qua khe tiếng vọng');
        strip.metadata.skipEmissiveBoost = true;
      }
      interactables.push({ id, label });
    }

    syncState({ ...options, immediate: currentBeat !== 2 });
  } catch (err) {
    dispose();
    throw err;
  }

  return {
    id: 'room13',
    root,
    interactables,
    lights: {
      ambient,
      deskLight,
      portalLight,
    },
    getBeatState: () => ({ beat: currentBeat, reducedFlash: currentReducedFlash }),
    setDressingMounted,
    isDressingMounted: () => dressingMounted,
    setBeat,
    syncState,
    dispose,
  };
}
