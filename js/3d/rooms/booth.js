// Phòng điều khiển 3D (tái dùng texture foyer/auditorium + DynamicTexture, 0 file ảnh mới).
// Hệ tọa độ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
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
  loadTex,
  makeWorldBoxUVs,
} from '../texture-utils.js';
import {
  addPendant,
  addRoomCrown,
  createDoorPanelTexture,
  createRoomTracker,
  createWainscotBuilder,
  saveRoomAtmosphere,
} from '../room-utils.js';
import { roomLocalToWorld, worldToRoomLocal } from '../seamless-world.js';
import {
  addCatenaryCable,
  addFloorContactShadow,
  addVietnameseWallSwitch,
  createRoomDustMotes,
  createVolumetricCone,
} from '../atmosphere.js';

// [GIẢ ĐỊNH] Kích thước phòng hộp 4.80 × 4.20 × 2.90 m (sàn cục bộ y = 0.00 m).
export const BOOTH_CONFIG = {
  bounds: {
    xMin: -2.4,
    xMax: 2.4,
    yMin: 0.0,
    yMax: 2.9,
    zMin: 0.0,
    zMax: 4.2,
    wallThickness: 0.2,
  },
  wainscotHeight: 0.96,
  window: {
    xMin: -1.9,
    xMax: 1.9,
    yMin: 1.15,
    yMax: 2.4,
  },
  doors: {
    backstage: { x: 2.36, y: 1.05, z: 1.45, width: 0.95, height: 2.1 },
    auditorium: { x: 0.45, y: 1.05, z: 0.04, width: 0.95, height: 2.1 },
  },
  console: { x: -0.35, y: 0.0, z: 2.85, width: 1.9, height: 0.86, depth: 0.74 },
  timer: { x: 0.18, y: 0.72, z: 3.27 },
  powerPanel: { x: -2.36, y: 1.48, z: 1.85 },
  rack: { x: -2.1, y: 0.825, z: 0.52, width: 0.54, height: 1.65, depth: 0.78 },
  stool: { x: -1.65, y: 0.0, z: 2.55 },
  consoleLight: { x: -0.35, y: 2.58, z: 2.75 },
  panelLight: { x: -1.35, y: 2.52, z: 2.05 },
};

const BOOTH_FOG = Color3.FromHexString('#0B0C10');
const BOOTH_CLEAR = new Color4(0.043, 0.047, 0.063, 1);
const FONT_VN = '"Segoe UI", Arial, sans-serif';

function drawTechFloorTile(ctx, w, h) {
  ctx.strokeStyle = 'rgba(10, 12, 16, 0.72)';
  ctx.lineWidth = 5;
  ctx.strokeRect(2, 2, w - 4, h - 4);
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  // Đường vân cao su chống trượt rất nhẹ
  ctx.fillStyle = 'rgba(72, 78, 90, 0.14)';
  for (let y = 16; y < h; y += 32) {
    for (let x = 16; x < w; x += 32) {
      ctx.fillRect(x - 4, y - 1, 8, 2);
    }
  }
}

function drawRackUnitFace(ctx, w, h, rand) {
  ctx.strokeStyle = 'rgba(10, 12, 16, 0.85)';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Vít gắn rack 4 góc
  for (const [sx, sy] of [
    [16, 18],
    [w - 16, 18],
    [16, h - 18],
    [w - 16, h - 18],
  ]) {
    ctx.fillStyle = '#5f6876';
    ctx.beginPath();
    ctx.arc(sx, sy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Khe thông gió bên trái
  ctx.fillStyle = '#111419';
  for (let vy = 26; vy <= h - 26; vy += 14) {
    ctx.fillRect(34, vy, 78, 6);
  }

  // Thang VU & 3 núm xoay bên phải
  ctx.fillStyle = '#121820';
  ctx.fillRect(128, 24, 90, 26);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i < 5 ? '#4c7a5c' : i < 7 ? '#a68436' : '#8a322a';
    ctx.fillRect(134 + i * 10, 30, 6, 14);
  }
  for (let i = 0; i < 3; i++) {
    const cx = 142 + i * 32;
    const cy = 82;
    ctx.fillStyle = '#14171d';
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#737d8c';
    ctx.lineWidth = 2;
    ctx.stroke();
    const ang = -2.1 + rand() * 4.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 9, cy + Math.sin(ang) * 9);
    ctx.stroke();
  }
}

function createConsoleDeckTexture(scene, name, trackList) {
  const tex = new DynamicTexture(name, { width: 512, height: 256 }, scene, true);
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  trackList.push(tex);
  const ctx = tex.getContext();
  const w = 512;
  const h = 256;

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#2a2f38');
  bg.addColorStop(0.5, '#21252d');
  bg.addColorStop(1, '#1a1d24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#0e1014';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.strokeStyle = 'rgba(140, 152, 168, 0.25)';
  ctx.lineWidth = 2;
  // Chừa khoảng trống y=36..52 bên trái cho thanh đèn trạng thái (bt_console_status_strip)
  ctx.strokeRect(30, 62, 256, 168);
  ctx.strokeRect(304, 62, 172, 168);

  ctx.fillStyle = '#c8d0dc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 15px ${FONT_VN}`;
  ctx.fillText('BÀN ĐÈN CUE • 1–4', 158, 86);
  ctx.fillText('DIMMER', 388, 42);

  // Tọa độ khớp 1:1 với 4 phím cue (dx = -0.68, -0.46, -0.24, -0.02 trên mặt deck 1.84 m)
  const cueX = [67, 128, 189, 250];
  ctx.font = `bold 12px ${FONT_VN}`;
  ctx.fillStyle = '#9aa4b4';
  cueX.forEach((cx, idx) => {
    ctx.fillText(`CUE ${idx + 1}`, cx, 206);
  });

  // Thước chia khớp 1:1 với 4 cần gạt dimmer (dx = +0.28, +0.41, +0.54, +0.67 trên mặt deck 1.84 m)
  const faderX = [334, 370, 406, 442];
  ctx.strokeStyle = 'rgba(176, 186, 200, 0.52)';
  ctx.lineWidth = 1.5;
  faderX.forEach((fx, i) => {
    for (let t = 0; t <= 5; t++) {
      const ty = 84 + t * 20;
      ctx.beginPath();
      ctx.moveTo(fx - 10, ty);
      ctx.lineTo(fx - 5, ty);
      ctx.moveTo(fx + 5, ty);
      ctx.lineTo(fx + 10, ty);
      ctx.stroke();
    }
    ctx.fillStyle = '#a6b0bf';
    ctx.font = `bold 11px ${FONT_VN}`;
    ctx.fillText(`CH${i + 1}`, fx, 206);
  });

  tex.update(true);
  return tex;
}

function createCuePadTexture(scene, name, { bgHex, borderHex, label, drawIcon }, trackList) {
  const tex = new DynamicTexture(name, { width: 128, height: 128 }, scene, true);
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  trackList.push(tex);
  const ctx = tex.getContext();

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#0f1115';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 118, 118);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 104, 104);

  drawIcon(ctx);

  ctx.fillStyle = '#f2ede0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 19px ${FONT_VN}`;
  ctx.fillText(label, 64, 96);
  tex.update(true);
  return tex;
}

function createTimerLedTexture(scene, name, trackList) {
  const tex = new DynamicTexture(name, { width: 256, height: 96 }, scene, true);
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  trackList.push(tex);
  const ctx = tex.getContext();

  ctx.fillStyle = '#120606';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#3a1513';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 90);

  // Bóng chữ mờ "88:88" kiểu LED 7 đoạn
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 64px "Courier New", ${FONT_VN}`;
  ctx.fillStyle = 'rgba(110, 24, 20, 0.28)';
  ctx.fillText('88:88', 128, 52);

  // Số LED 00:13 phát sáng dịu
  ctx.shadowColor = 'rgba(255, 72, 54, 0.72)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ff5442';
  ctx.fillText('00:13', 128, 52);
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#ff7260';
  ctx.font = `bold 12px ${FONT_VN}`;
  ctx.textAlign = 'left';
  ctx.fillText('AUTO', 16, 18);
  tex.update(true);
  return tex;
}

function createWarningPlateTexture(scene, name, trackList) {
  const tex = new DynamicTexture(name, { width: 256, height: 64 }, scene, true);
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  trackList.push(tex);
  const ctx = tex.getContext();

  ctx.fillStyle = '#c4962c';
  ctx.fillRect(0, 0, 256, 64);

  // Sọc chéo cảnh báo hai đầu
  ctx.fillStyle = '#1a1610';
  for (let i = -32; i < 42; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 7, 0);
    ctx.lineTo(i - 9, 64);
    ctx.lineTo(i - 16, 64);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 218; i < 288; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 7, 0);
    ctx.lineTo(i - 9, 64);
    ctx.lineTo(i - 16, 64);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = '#14110c';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 60);

  ctx.fillStyle = '#14110c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 16px ${FONT_VN}`;
  ctx.fillText('CẢNH BÁO', 128, 22);
  ctx.font = `bold 13px ${FONT_VN}`;
  ctx.fillText('ĐIỆN SÂN KHẤU', 128, 44);
  tex.update(true);
  return tex;
}

// Nhật ký ánh sáng — nguyên văn canon js/data.js (ev_light_log).
function drawLightLog(ctx, w, h) {
  const spine = ctx.createLinearGradient(w * 0.5 - 24, 0, w * 0.5 + 24, 0);
  spine.addColorStop(0, 'rgba(30, 20, 12, 0)');
  spine.addColorStop(0.5, 'rgba(24, 15, 8, 0.36)');
  spine.addColorStop(1, 'rgba(30, 20, 12, 0)');
  ctx.fillStyle = spine;
  ctx.fillRect(w * 0.5 - 24, 0, 48, h);

  ctx.strokeStyle = 'rgba(66, 46, 28, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  ctx.strokeStyle = 'rgba(78, 56, 36, 0.22)';
  ctx.lineWidth = 1.5;
  for (let ly = 110; ly <= 290; ly += 36) {
    ctx.beginPath();
    ctx.moveTo(26, ly);
    ctx.lineTo(w - 26, ly);
    ctx.stroke();
  }

  // Trang trái
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#5c181d';
  ctx.font = `bold 20px ${FONT_VN}`;
  ctx.fillText('NHẬT KÝ', w * 0.25, 64);
  ctx.fillText('ÁNH SÁNG', w * 0.25, 92);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#241810';
  ctx.font = `bold 15px ${FONT_VN}`;
  ctx.fillText('Đêm 14 rạng sáng', 32, 148);
  ctx.fillText('15/11/2013', 32, 174);
  ctx.fillStyle = '#4a3525';
  ctx.font = `italic 14px ${FONT_VN}`;
  ctx.fillText('Ghi chép phòng', 32, 232);
  ctx.fillText('điều khiển đèn.', 32, 256);

  // Trang phải
  const rx = w * 0.5 + 22;
  ctx.fillStyle = '#1b120d';
  ctx.font = `bold 16px ${FONT_VN}`;
  ctx.fillText('00:13 — Mất nguồn chính', rx, 70);

  ctx.fillStyle = '#7a1f28';
  ctx.fillText('00:17 — Tín hiệu cue 13', rx, 126);
  ctx.font = `14.5px ${FONT_VN}`;
  ctx.fillText('từ bàn số 2 dù không', rx, 152);
  ctx.fillText('có nguồn điện.', rx, 176);

  ctx.fillStyle = '#1b120d';
  ctx.font = `bold 16px ${FONT_VN}`;
  ctx.fillText('00:26 — Nguồn trở lại', rx, 224);

  ctx.fillStyle = '#3a2b1e';
  ctx.font = `italic 13.5px ${FONT_VN}`;
  ctx.fillText('Không tìm thấy người', rx, 270);
  ctx.fillText('gửi tín hiệu.', rx, 292);
}

// Phiếu kiểm tra điện — nguyên văn canon js/data.js (ev_power_check).
function drawPowerCheckSheet(ctx, w, h) {
  ctx.strokeStyle = '#2b2018';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  // Vết kẹp giấy ở cạnh trên
  ctx.fillStyle = 'rgba(42, 34, 28, 0.35)';
  ctx.fillRect(w * 0.5 - 46, 8, 92, 26);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1d140e';
  ctx.font = `bold 24px ${FONT_VN}`;
  ctx.fillText('PHIẾU KIỂM TRA', w * 0.5, 72);
  ctx.fillText('ĐIỆN', w * 0.5, 102);

  ctx.strokeStyle = '#4a3525';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(50, 128);
  ctx.lineTo(w - 50, 128);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1f1610';
  ctx.font = `bold 17px ${FONT_VN}`;
  ctx.fillText('Khu vực: Sân khấu', 44, 166);

  // Ô kiểm tra đã ngắt nguồn
  ctx.strokeStyle = '#1d140e';
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 206, 24, 24);
  ctx.strokeStyle = '#7a1f28';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(49, 212);
  ctx.lineTo(64, 226);
  ctx.moveTo(64, 212);
  ctx.lineTo(49, 226);
  ctx.stroke();

  ctx.fillStyle = '#1d140e';
  ctx.font = `17px ${FONT_VN}`;
  ctx.fillText('Nguồn điện khu sân khấu', 80, 218);
  ctx.font = `bold 18px ${FONT_VN}`;
  ctx.fillText('ĐÃ NGẮT HOÀN TOÀN', 80, 248);

  // Dấu đóng đỏ nghiêng
  ctx.save();
  ctx.translate(w * 0.5, 326);
  ctx.rotate(-0.1);
  ctx.strokeStyle = '#7a1f28';
  ctx.lineWidth = 4;
  ctx.strokeRect(-114, -24, 228, 48);
  ctx.fillStyle = '#7a1f28';
  ctx.textAlign = 'center';
  ctx.font = `bold 20px ${FONT_VN}`;
  ctx.fillText('BẤT THƯỜNG 00:13', 0, 2);
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#5c181d';
  ctx.font = `bold 16px ${FONT_VN}`;
  ctx.fillText('Ghi nhận:', 44, 396);
  ctx.font = `16px ${FONT_VN}`;
  ctx.fillText('Ánh đèn lúc 00:13 vẫn', 44, 424);
  ctx.fillText('sáng trong hai giây.', 44, 450);
}

export function createBoothRoom(scene, options = {}) {
  const externalLighting = Boolean(options.externalLighting);
  const offset = options.offset || { x: 0, y: 0, z: 0 };
  const root = new TransformNode('room_booth', scene);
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
  } = createRoomTracker(scene, root, { inkEdgeColor: '#121014FF' });
  const atmosphere = !externalLighting ? saveRoomAtmosphere(scene) : null;
  let disposed = false;
  const extraDisposables = [];

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    for (const d of extraDisposables) d?.dispose?.();
    extraDisposables.length = 0;
    atmosphere?.restore();
    disposeResources();
  };

  let ambient = null;
  let consoleLight = null;
  let panelLight = null;
  let setBsDoorPlug = () => {};
  let setAudDoorPlug = () => {};
  let syncState = () => {};

  try {
    if (!externalLighting) {
      atmosphere?.apply({ fogDensity: 0.026, fogColor: BOOTH_FOG, clearColor: BOOTH_CLEAR });

      // Đúng 3 đèn phòng (+ player_flashlight = 4 đèn toàn scene, giữ <= 4).
      ambient = new HemisphericLight('booth_ambient', new Vector3(0.05, 1, -0.15), scene);
      ambient.intensity = 0.24;
      ambient.diffuse = Color3.FromHexString('#4b5460');
      ambient.groundColor = Color3.FromHexString('#15161a');
      lights.push(ambient);

      consoleLight = new PointLight(
        'booth_console_light',
        new Vector3(BOOTH_CONFIG.consoleLight.x, BOOTH_CONFIG.consoleLight.y, BOOTH_CONFIG.consoleLight.z),
        scene
      );
      consoleLight.intensity = 1.35;
      consoleLight.range = 7.0;
      consoleLight.diffuse = Color3.FromHexString('#e8be7d');
      consoleLight.specular = Color3.FromHexString('#241c12');
      consoleLight.parent = root;
      lights.push(consoleLight);

      panelLight = new PointLight(
        'booth_panel_light',
        new Vector3(BOOTH_CONFIG.panelLight.x, BOOTH_CONFIG.panelLight.y, BOOTH_CONFIG.panelLight.z),
        scene
      );
      panelLight.intensity = 0.78;
      panelLight.range = 6.5;
      panelLight.diffuse = Color3.FromHexString('#a8bfd0');
      panelLight.specular = Color3.FromHexString('#182028');
      panelLight.parent = root;
      lights.push(panelLight);
    }

    // --- Texture tái dùng (public/3d/foyer & auditorium + DynamicTexture, đúng wrap mode) ---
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
      { wrapU: Texture.MIRROR_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 2.2, vScale: 2.0 },
      textures
    );
    const floorTex = createNoiseSurfaceTexture(
      scene,
      'booth_tech_floor_tex',
      {
        width: 256,
        height: 256,
        baseHex: '#25272d',
        stainColors: ['rgba(12, 14, 18, 0.34)', 'rgba(60, 66, 76, 0.16)'],
        speckCount: 280,
        streakCount: 10,
        seed: 503,
        wrapU: Texture.WRAP_ADDRESSMODE,
        wrapV: Texture.WRAP_ADDRESSMODE,
        customDraw: drawTechFloorTile,
      },
      textures
    );
    floorTex.uScale = 4.0;
    floorTex.vScale = 3.5;

    const metalTex = createNoiseSurfaceTexture(
      scene,
      'booth_metal_tex',
      {
        width: 256,
        height: 256,
        baseHex: '#353b45',
        stainColors: ['rgba(14, 16, 20, 0.3)', 'rgba(92, 102, 118, 0.18)'],
        speckCount: 240,
        streakCount: 22,
        seed: 607,
        wrapU: Texture.WRAP_ADDRESSMODE,
        wrapV: Texture.WRAP_ADDRESSMODE,
      },
      textures
    );
    const rackUnitTex = createNoiseSurfaceTexture(
      scene,
      'booth_rack_unit_tex',
      {
        width: 256,
        height: 128,
        baseHex: '#2d333d',
        stainColors: ['rgba(12, 14, 18, 0.25)'],
        speckCount: 90,
        streakCount: 6,
        seed: 709,
        wrapU: Texture.CLAMP_ADDRESSMODE,
        wrapV: Texture.CLAMP_ADDRESSMODE,
        customDraw: drawRackUnitFace,
      },
      textures
    );
    const woodPlankTex = loadTex(
      scene,
      './3d/foyer/floor_planks.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 1.2, vScale: 0.7 },
      textures
    );
    const doorPanelTex = createDoorPanelTexture(
      scene,
      'booth_door_panel_tex',
      {
        tint: 'rgba(20, 22, 28, 0.14)',
        isDisposed: () => disposed,
        fallbackStops: ['#3e291c', '#523422', '#342217'],
        panelOptions: {
          inkHex: '#121014',
          fillStyle: 'rgba(18, 12, 10, 0.25)',
          highlightStyle: 'rgba(205, 174, 134, 0.22)',
          innerShadowStyle: null,
        },
      },
      textures
    );
    const consoleDeckTex = createConsoleDeckTexture(scene, 'booth_console_deck_tex', textures);
    const cueMoonTex = createCuePadTexture(
      scene,
      'booth_cue_moon_tex',
      {
        bgHex: '#2b4d68',
        borderHex: '#7eb2d6',
        label: 'TRĂNG',
        drawIcon: (ctx) => {
          ctx.fillStyle = '#dceefa';
          ctx.beginPath();
          ctx.arc(64, 48, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#2b4d68';
          ctx.beginPath();
          ctx.arc(72, 44, 16, 0, Math.PI * 2);
          ctx.fill();
        },
      },
      textures
    );
    const cueDoorTex = createCuePadTexture(
      scene,
      'booth_cue_door_tex',
      {
        bgHex: '#6c5124',
        borderHex: '#e0bc6c',
        label: 'CỬA',
        drawIcon: (ctx) => {
          ctx.strokeStyle = '#f8e6b4';
          ctx.lineWidth = 4;
          ctx.strokeRect(48, 26, 32, 46);
          ctx.fillStyle = '#f8e6b4';
          ctx.beginPath();
          ctx.arc(72, 50, 3.2, 0, Math.PI * 2);
          ctx.fill();
        },
      },
      textures
    );
    const cueTrainTex = createCuePadTexture(
      scene,
      'booth_cue_train_tex',
      {
        bgHex: '#5e2820',
        borderHex: '#d47f6a',
        label: 'TÀU',
        drawIcon: (ctx) => {
          ctx.fillStyle = '#f4d2c6';
          ctx.fillRect(42, 28, 44, 34);
          ctx.fillStyle = '#5e2820';
          ctx.fillRect(48, 34, 32, 14);
          ctx.fillStyle = '#f4d2c6';
          ctx.beginPath();
          ctx.arc(52, 56, 3.2, 0, Math.PI * 2);
          ctx.arc(76, 56, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#f4d2c6';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(46, 66);
          ctx.lineTo(38, 76);
          ctx.moveTo(82, 66);
          ctx.lineTo(90, 76);
          ctx.stroke();
        },
      },
      textures
    );
    const cueDarkTex = createCuePadTexture(
      scene,
      'booth_cue_dark_tex',
      {
        bgHex: '#181a20',
        borderHex: '#6c7484',
        label: 'TẮT ĐÈN',
        drawIcon: (ctx) => {
          ctx.strokeStyle = '#c0c8d4';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(64, 50, 16, -0.7, Math.PI + 0.7);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(64, 28);
          ctx.lineTo(64, 50);
          ctx.stroke();
        },
      },
      textures
    );
    const timerLedTex = createTimerLedTexture(scene, 'booth_timer_led_tex', textures);
    const timerDustTex = createNoiseSurfaceTexture(
      scene,
      'booth_timer_clean_tex',
      {
        width: 192,
        height: 96,
        baseHex: '#4f5560',
        stainColors: ['rgba(128, 124, 114, 0.34)', 'rgba(26, 30, 36, 0.36)'],
        speckCount: 160,
        streakCount: 8,
        seed: 808,
        wrapU: Texture.CLAMP_ADDRESSMODE,
        wrapV: Texture.CLAMP_ADDRESSMODE,
        customDraw: (ctx, w, h) => {
          ctx.fillStyle = 'rgba(30, 34, 42, 0.85)';
          ctx.fillRect(28, 18, w - 56, h - 36);
        },
      },
      textures
    );
    const warningPlateTex = createWarningPlateTexture(scene, 'booth_warning_plate_tex', textures);
    const lightLogTex = createPaperTexture(
      scene,
      'booth_light_log_tex',
      {
        width: 512,
        height: 340,
        isDisposed: () => disposed,
        draw: drawLightLog,
      },
      textures
    );
    const powerCheckTex = createPaperTexture(
      scene,
      'booth_power_check_tex',
      {
        width: 384,
        height: 512,
        isDisposed: () => disposed,
        draw: drawPowerCheckSheet,
      },
      textures
    );

    // Texture cho proxy Khán phòng ngoài kính Bắc (đúng wrap mode)
    const proxyFloorTex = loadTex(
      scene,
      './3d/auditorium/aud_stage_floor.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 3.2, vScale: 2.2 },
      textures
    );
    const proxyAisleTex = loadTex(
      scene,
      './3d/auditorium/aud_carpet_aisle.webp',
      { wrapU: Texture.CLAMP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 1, vScale: 2.6 },
      textures
    );
    const proxySeatTex = loadTex(
      scene,
      './3d/auditorium/aud_seat_velvet.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 2.0, vScale: 0.7 },
      textures
    );
    const proxyStageTex = loadTex(
      scene,
      './3d/auditorium/aud_stage_floor.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 3.0, vScale: 1.4 },
      textures
    );
    const proxyCurtainTex = loadTex(
      scene,
      './3d/auditorium/aud_curtain_velvet.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 0.9, vScale: 1.3 },
      textures
    );

    // --- Vật liệu trang trí kiến trúc (lì, maxSimultaneousLights = 4) ---
    const floorMat = makeMaterial('booth_floor_mat', '#8a909b', null, [0.006, 0.006, 0.008]);
    floorMat.diffuseTexture = floorTex;

    const ceilingMat = makeMaterial('booth_ceiling_mat', '#424a56', null, [0, 0, 0]);
    ceilingMat.diffuseTexture = ceilingTex;

    const wallMat = makeMaterial('booth_wall_mat', '#5d6470', null, [0, 0, 0]);
    wallMat.diffuseTexture = wallTex;

    const wainscotMat = makeMaterial('booth_wainscot_mat', '#464b55', null, [0.005, 0.006, 0.008]);
    wainscotMat.diffuseTexture = wainscotTex;

    const trimMat = makeMaterial('booth_trim_mat', '#14161a');

    const beamMat = makeMaterial('booth_beam_mat', '#7c8492', null, [0.025, 0.028, 0.032]);
    beamMat.diffuseTexture = metalTex;

    // Dusty observation glass with soft angled reflection & ZERO direct point-light specular orbs!
    const obsGlassTex = new DynamicTexture('booth_obs_glass_tex', { width: 256, height: 128 }, scene, true);
    obsGlassTex.hasAlpha = true;
    textures.push(obsGlassTex);
    {
      const gctx = obsGlassTex.getContext();
      gctx.clearRect(0, 0, 256, 128);
      gctx.fillStyle = 'rgba(22, 30, 40, 0.22)';
      gctx.fillRect(0, 0, 256, 128);
      gctx.save();
      gctx.translate(128, 64);
      gctx.rotate(-0.34);
      const glg = gctx.createLinearGradient(-150, 0, 150, 0);
      glg.addColorStop(0, 'rgba(180, 198, 215, 0.02)');
      glg.addColorStop(0.42, 'rgba(220, 206, 180, 0.05)');
      glg.addColorStop(0.50, 'rgba(235, 218, 190, 0.14)');
      glg.addColorStop(0.58, 'rgba(200, 208, 220, 0.04)');
      glg.addColorStop(1, 'rgba(180, 198, 215, 0.02)');
      gctx.fillStyle = glg;
      gctx.fillRect(-180, -120, 360, 240);
      gctx.restore();
      gctx.strokeStyle = 'rgba(90, 96, 108, 0.28)';
      gctx.lineWidth = 10;
      gctx.strokeRect(0, 0, 256, 128);
      obsGlassTex.update(true);
    }
    const glassMat = makeMaterial('booth_obs_glass_mat', '#b8c4d2', null, [0.02, 0.02, 0.03], 0.22, { skipEmissiveBoost: true });
    glassMat.diffuseTexture = obsGlassTex;
    glassMat.useAlphaFromDiffuseTexture = true;
    glassMat.alpha = 0.22;
    glassMat.clearCoat.isEnabled = false;
    glassMat.directIntensity = 0.0;
    glassMat.specularIntensity = 0.05;
    glassMat.roughness = 0.42;
    glassMat.environmentIntensity = 0.22;
    glassMat.disableDepthWrite = true;

    const rackMat = makeMaterial('booth_rack_mat', '#7a8494', null, [0.03, 0.032, 0.036]);
    rackMat.diffuseTexture = metalTex;
    rackMat.metallic = 0.56;
    rackMat.roughness = 0.44;
    rackMat.environmentIntensity = 1.35;
    const rackStripMat = makeMaterial('booth_rack_strip_mat', '#b2bac8', null, [0.03, 0.03, 0.036]);
    rackStripMat.diffuseTexture = rackUnitTex;
    rackStripMat.metallic = 0.45;
    rackStripMat.roughness = 0.46;

    const stoolMat = makeMaterial('booth_stool_mat', '#584136');
    stoolMat.diffuseTexture = woodPlankTex;

    const lampShadeConsoleMat = makeMaterial('booth_lamp_console_mat', '#e8c47a', '#cf9f50', [0, 0, 0]);
    const lampShadePanelMat = makeMaterial('booth_lamp_panel_mat', '#b8d0e0', '#5f7b90', [0, 0, 0]);
    const lampStemMat = makeMaterial('booth_lamp_stem_mat', '#292d34');

    // Proxy Khán phòng mờ/tối phía ngoài ô kính Bắc (plaster backdrop có chiều sâu + dãy ghế riêng lẻ không khối thô)
    const proxyShellMat = makeMaterial('booth_proxy_shell_mat', '#2c2420', '#100d0b', [0, 0, 0]);
    proxyShellMat.diffuseTexture = wallTex;
    proxyShellMat.roughness = 0.94;
    const proxyDarkShellMat = makeMaterial('booth_proxy_dark_shell_mat', '#0d0c11', '#07070a', [0, 0, 0]);
    const proxyFloorMat = makeMaterial('booth_proxy_floor_mat', '#5a4e46', '#1e1915', [0, 0, 0]);
    proxyFloorMat.diffuseTexture = proxyFloorTex;
    const proxyAisleMat = makeMaterial('booth_proxy_aisle_mat', '#8a6864', '#382626', [0, 0, 0]);
    proxyAisleMat.diffuseTexture = proxyAisleTex;
    const proxySeatMat = makeMaterial('booth_proxy_seat_mat', '#60383e', '#1c0e12', [0, 0, 0]);
    proxySeatMat.diffuseTexture = proxySeatTex;
    proxySeatMat.roughness = 0.92;
    proxySeatMat.specularIntensity = 0.12;
    const proxySeatCapMat = makeMaterial('booth_proxy_seat_cap_mat', '#3e291b', '#1c120b', [0, 0, 0]);
    proxySeatCapMat.roughness = 0.85;
    const proxyStageMat = makeMaterial('booth_proxy_stage_mat', '#7c6a5a', '#2c241d', [0, 0, 0]);
    proxyStageMat.diffuseTexture = proxyStageTex;
    const proxyCurtainMat = makeMaterial('booth_proxy_curtain_mat', '#7a5256', '#28161a', [0, 0, 0]);
    proxyCurtainMat.diffuseTexture = proxyCurtainTex;
    const proxyLipMat = makeMaterial('booth_proxy_lip_mat', '#503d29', '#241b11', [0, 0, 0]);

    // --- Vật liệu tách riêng từng interactId (matOverlaps === 0) ---
    const consolePedMat = makeMaterial('booth_console_body_mat', '#767d8a', null, [0.025, 0.028, 0.032]);
    consolePedMat.diffuseTexture = metalTex;
    const consoleTrimMat = makeMaterial('booth_console_trim_mat', '#4c433a', null, [0.015, 0.012, 0.01]);
    consoleTrimMat.diffuseTexture = wainscotTex;
    const consoleDeckMat = makeMaterial('booth_console_deck_mat', '#d6dce6', '#0a0d12', [0.025, 0.028, 0.032]);
    consoleDeckMat.diffuseTexture = consoleDeckTex;
    const consoleSlotMat = makeMaterial('booth_console_slot_mat', '#14161a');
    const consoleBrassMat = makeMaterial('booth_console_brass_mat', '#a88446', null, [0.16, 0.13, 0.07]);
    const consoleSteelMat = makeMaterial('booth_console_steel_mat', '#8a94a4', null, [0.04, 0.045, 0.05]);
    consoleSteelMat.diffuseTexture = metalTex;
    const statusLockedMat = makeMaterial('booth_status_locked_mat', '#8e322a', '#3d100d', [0, 0, 0]);
    const statusSolvedMat = makeMaterial('booth_status_solved_mat', '#4d8c68', '#1b3d2b', [0, 0, 0]);
    const cueMoonMat = makeMaterial('booth_cue_moon_mat', '#e8f0f6', '#283d4f', [0, 0, 0]);
    cueMoonMat.diffuseTexture = cueMoonTex;
    const cueDoorMat = makeMaterial('booth_cue_door_mat', '#f2e8d4', '#403018', [0, 0, 0]);
    cueDoorMat.diffuseTexture = cueDoorTex;
    const cueTrainMat = makeMaterial('booth_cue_train_mat', '#f0dcd6', '#3a1a14', [0, 0, 0]);
    cueTrainMat.diffuseTexture = cueTrainTex;
    const cueDarkMat = makeMaterial('booth_cue_dark_mat', '#d4d8e0', '#121418', [0, 0, 0]);
    cueDarkMat.diffuseTexture = cueDarkTex;

    const drawerWoodMat = makeMaterial('booth_drawer_mat', '#6c503c', null, [0.008, 0.006, 0.004]);
    drawerWoodMat.diffuseTexture = woodPlankTex;
    const drawerBrassMat = makeMaterial('booth_drawer_brass_mat', '#a88446', null, [0.16, 0.13, 0.07]);
    const drawerLockMat = makeMaterial('booth_drawer_lock_mat', '#8e322a', '#3d100d', [0, 0, 0]);
    const logCoverMat = makeMaterial('booth_log_cover_mat', '#5a2d25');
    const logPaperMat = makeMaterial('booth_paper_mat', '#f0e7d4', '#241d12', [0, 0, 0]);
    logPaperMat.diffuseTexture = lightLogTex;

    const timerBodyMat = makeMaterial('booth_timer_body_mat', '#808896', null, [0.03, 0.035, 0.04]);
    timerBodyMat.diffuseTexture = metalTex;
    const timerCleanMat = makeMaterial('booth_timer_clean_mat', '#b8c0cc', null, [0.01, 0.01, 0.012]);
    timerCleanMat.diffuseTexture = timerDustTex;
    const timerLedMat = makeMaterial('booth_led_red_mat', '#ffffff', '#e04234', [0, 0, 0]);
    timerLedMat.diffuseTexture = timerLedTex;
    timerLedMat.emissiveIntensity = 1.9;
    const timerBracketMat = makeMaterial('booth_timer_bracket_mat', '#14161a');
    const timerWireMat = makeMaterial('booth_timer_wire_mat', '#111317', '#16191f', [0.04, 0.04, 0.04]);

    const powerBodyMat = makeMaterial('booth_power_body_mat', '#808896', null, [0.03, 0.035, 0.04]);
    powerBodyMat.diffuseTexture = metalTex;
    const powerWarningMat = makeMaterial('booth_warning_mat', '#f2e8cc', '#382a0e', [0, 0, 0]);
    powerWarningMat.diffuseTexture = warningPlateTex;
    const powerSwitchOffMat = makeMaterial('booth_switch_off_mat', '#521816', null, [0.06, 0.04, 0.04]);
    powerSwitchOffMat.roughness = 0.56;
    const powerSwitchSteelMat = makeMaterial('booth_switch_steel_mat', '#4e5662');
    powerSwitchSteelMat.metallic = 0.65;
    powerSwitchSteelMat.roughness = 0.44;
    const powerSwitchWellMat = makeMaterial('booth_switch_well_mat', '#12151a');
    const powerClipMat = makeMaterial('booth_power_clip_mat', '#684c38', null, [0.008, 0.006, 0.004]);
    powerClipMat.diffuseTexture = woodPlankTex;
    const powerPaperMat = makeMaterial('booth_power_paper_mat', '#f0e7d4', '#241d12', [0, 0, 0]);
    powerPaperMat.diffuseTexture = powerCheckTex;

    const doorBsMat = makeMaterial('booth_door_bs_mat', '#907660', null, [0.01, 0.008, 0.006]);
    doorBsMat.diffuseTexture = doorPanelTex;
    const doorBsBrassMat = makeMaterial('booth_door_bs_brass_mat', '#a88446', null, [0.16, 0.13, 0.07]);

    const doorAudMat = makeMaterial('booth_door_aud_mat', '#8c544d', null, [0.01, 0.008, 0.006]);
    doorAudMat.diffuseTexture = doorPanelTex;
    const doorAudBrassMat = makeMaterial('booth_door_aud_brass_mat', '#a88446', null, [0.16, 0.13, 0.07]);

    // --- Khối bao phòng 4.80 × 4.20 × 2.90 m ---
    const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = BOOTH_CONFIG.bounds;
    const width = xMax - xMin;
    const depth = zMax - zMin;
    const height = yMax - yMin;
    const cx = (xMin + xMax) / 2;
    const cy = (yMin + yMax) / 2;
    const cz = (zMin + zMax) / 2;
    const wh = BOOTH_CONFIG.wainscotHeight;
    const win = BOOTH_CONFIG.window;
    const wallTileW = 2.6;
    const wallUV = (size, uOffset) =>
      makeWorldBoxUVs(size, wallTileW, height - wh, { vMin: -wh / (height - wh), vMax: 1.0, uOffset });

    makeBox('booth_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, {
      checkCollisions: true,
      wrap: true,
    });
    makeBox('booth_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, {
      checkCollisions: true,
      wrap: true,
    });

    const eastDepth = 0.1;
    const eastX = xMax + eastDepth / 2;
    const southDepth = 0.1;
    const southZ = zMin - southDepth / 2;
    const southXStart = xMin - t;
    const southXEnd = xMax + eastDepth;
    const sideSize = { x: t, y: height, z: depth };

    {
      const audCfg = BOOTH_CONFIG.doors.auditorium;
      const audX0 = audCfg.x - audCfg.width / 2;
      const audX1 = audCfg.x + audCfg.width / 2;
      const southSegUV = (segX0, segX1, segY0, segY1) =>
        makeWorldBoxUVs(
          { x: segX1 - segX0, y: segY1 - segY0, z: southDepth },
          wallTileW,
          height - wh,
          {
            vMin: (segY0 - wh) / (height - wh),
            vMax: (segY1 - wh) / (height - wh),
            uOffset: 0.17 + (segX0 - southXStart) / wallTileW,
          }
        );

      makeBox(
        'booth_wall_south_west',
        { x: audX0 - southXStart, y: height, z: southDepth },
        { x: (southXStart + audX0) / 2, y: cy, z: southZ },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: southSegUV(southXStart, audX0, yMin, yMax) }
      );
      makeBox(
        'booth_wall_south_east',
        { x: southXEnd - audX1, y: height, z: southDepth },
        { x: (audX1 + southXEnd) / 2, y: cy, z: southZ },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: southSegUV(audX1, southXEnd, yMin, yMax) }
      );
      const audLintelH = yMax - audCfg.height;
      makeBox(
        'booth_wall_south_lintel',
        { x: audCfg.width, y: audLintelH, z: southDepth },
        { x: audCfg.x, y: audCfg.height + audLintelH / 2, z: southZ },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: southSegUV(audX0, audX1, audCfg.height, yMax) }
      );
    }
    makeBox('booth_wall_west', sideSize, { x: xMin - t / 2, y: cy, z: cz }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: wallUV(sideSize, 0.41),
    });
    {
      const bsCfg = BOOTH_CONFIG.doors.backstage;
      const bsZ0 = bsCfg.z - bsCfg.width / 2;
      const bsZ1 = bsCfg.z + bsCfg.width / 2;
      const eastSegUV = (segZ0, segZ1, segY0, segY1) =>
        makeWorldBoxUVs(
          { x: eastDepth, y: segY1 - segY0, z: segZ1 - segZ0 },
          wallTileW,
          height - wh,
          {
            vMin: (segY0 - wh) / (height - wh),
            vMax: (segY1 - wh) / (height - wh),
            uOffset: 0.69 + (segZ0 - zMin) / wallTileW,
          }
        );

      makeBox(
        'booth_wall_east_south',
        { x: eastDepth, y: height, z: bsZ0 - zMin },
        { x: eastX, y: cy, z: (zMin + bsZ0) / 2 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: eastSegUV(zMin, bsZ0, yMin, yMax) }
      );
      makeBox(
        'booth_wall_east_north',
        { x: eastDepth, y: height, z: zMax - bsZ1 },
        { x: eastX, y: cy, z: (bsZ1 + zMax) / 2 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: eastSegUV(bsZ1, zMax, yMin, yMax) }
      );
      const bsLintelH = yMax - bsCfg.height;
      makeBox(
        'booth_wall_east_lintel',
        { x: eastDepth, y: bsLintelH, z: bsCfg.width },
        { x: eastX, y: bsCfg.height + bsLintelH / 2, z: bsCfg.z },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: eastSegUV(bsZ0, bsZ1, bsCfg.height, yMax) }
      );
    }

    // Vách Bắc chừa ô kính quan sát nhìn xuống Khán phòng (UV liền mạch quanh ô kính)
    const northZ = zMax + t / 2;
    const northX0 = xMin - t;
    const northX1 = xMax + eastDepth;
    const northW = northX1 - northX0;
    const northCx = (northX0 + northX1) / 2;
    const northSegUV = (x0, x1, y0, y1) =>
      makeWorldBoxUVs(
        { x: x1 - x0, y: y1 - y0, z: t },
        wallTileW,
        height - wh,
        {
          vMin: (y0 - wh) / (height - wh),
          vMax: (y1 - wh) / (height - wh),
          uOffset: 0.23 + (x0 - northX0) / wallTileW,
        }
      );

    makeBox('booth_north_sill', { x: northW, y: win.yMin, z: t }, { x: northCx, y: win.yMin / 2, z: northZ }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: northSegUV(northX0, northX1, yMin, win.yMin),
    });
    makeBox(
      'booth_north_lintel',
      { x: northW, y: yMax - win.yMax, z: t },
      { x: northCx, y: (win.yMax + yMax) / 2, z: northZ },
      wallMat,
      {
        checkCollisions: true,
        wrap: true,
        faceUV: northSegUV(northX0, northX1, win.yMax, yMax),
      }
    );
    const winMidY = (win.yMin + win.yMax) / 2;
    const winH = win.yMax - win.yMin;
    makeBox(
      'booth_north_pier_w',
      { x: win.xMin - northX0, y: winH, z: t },
      { x: (northX0 + win.xMin) / 2, y: winMidY, z: northZ },
      wallMat,
      {
        checkCollisions: true,
        wrap: true,
        faceUV: northSegUV(northX0, win.xMin, win.yMin, win.yMax),
      }
    );
    makeBox(
      'booth_north_pier_e',
      { x: northX1 - win.xMax, y: winH, z: t },
      { x: (win.xMax + northX1) / 2, y: winMidY, z: northZ },
      wallMat,
      {
        checkCollisions: true,
        wrap: true,
        faceUV: northSegUV(win.xMax, northX1, win.yMin, win.yMax),
      }
    );

    // Khung ô kính & tấm kính tối mờ (alpha 0.22 < 0.85 -> interaction.js bỏ qua occlusion raycast)
    const winW = win.xMax - win.xMin;
    makeBox('booth_win_frame_b', { x: winW + 0.14, y: 0.08, z: 0.24 }, { x: cx, y: win.yMin, z: zMax + 0.06 }, trimMat, {
      inkEdges: 0.72,
    });
    makeBox('booth_win_frame_t', { x: winW + 0.14, y: 0.08, z: 0.24 }, { x: cx, y: win.yMax, z: zMax + 0.06 }, trimMat, {
      inkEdges: 0.72,
    });
    makeBox('booth_win_frame_w', { x: 0.08, y: winH - 0.08, z: 0.236 }, { x: win.xMin, y: winMidY, z: zMax + 0.06 }, trimMat, {
      inkEdges: 0.72,
    });
    makeBox('booth_win_frame_e', { x: 0.08, y: winH - 0.08, z: 0.236 }, { x: win.xMax, y: winMidY, z: zMax + 0.06 }, trimMat, {
      inkEdges: 0.72,
    });
    makeBox('booth_obs_glass', { x: winW - 0.08, y: winH - 0.08, z: 0.03 }, { x: cx, y: winMidY, z: zMax + 0.08 }, glassMat, {
      checkCollisions: true,
      isPickable: false,
    });

    // --- Proxy Khán phòng ngoài ô kính Bắc (tường vữa mờ + 30 ghế nhung riêng lẻ gộp 2 mesh chống thô cứng) ---
    makeBox('booth_proxy_back', { x: 10.0, y: 6.2, z: 0.16 }, { x: 0, y: 1.8, z: 12.2 }, proxyShellMat, { wrap: true });
    makeBox('booth_proxy_side_w', { x: 0.16, y: 6.2, z: 8.0 }, { x: -4.92, y: 1.8, z: 8.2 }, proxyDarkShellMat);
    makeBox('booth_proxy_side_e', { x: 0.16, y: 6.2, z: 8.0 }, { x: 4.92, y: 1.8, z: 8.2 }, proxyDarkShellMat);
    makeBox('booth_proxy_ceil', { x: 10.0, y: 0.16, z: 8.0 }, { x: 0, y: 4.82, z: 8.2 }, proxyDarkShellMat);
    makeBox('booth_proxy_floor', { x: 9.2, y: 0.12, z: 5.6 }, { x: 0, y: 0.7, z: 7.2 }, proxyFloorMat, {
      wrap: true,
      topBaseAt: 2,
    });
    makeBox('booth_proxy_aisle', { x: 1.48, y: 0.02, z: 5.0 }, { x: 0, y: 0.77, z: 7.1 }, proxyAisleMat, {
      wrap: true,
      topBaseAt: 1,
    });

    const proxyVelvetParts = [];
    const proxyCapParts = [];
    const proxySeatXs = [-3.12, -2.58, -2.04, -1.50, -0.96, 0.96, 1.50, 2.04, 2.58, 3.12];
    for (const rz of [6.2, 7.2, 8.2]) {
      for (const sx of proxySeatXs) {
        const back = CreateBox('booth_proxy_s_back', { width: 0.44, height: 0.48, depth: 0.10 }, scene);
        back.position.set(sx, 1.00, rz + 0.10);
        back.rotation.x = -0.10;
        back.material = proxySeatMat;
        back.isPickable = false;
        back.checkCollisions = false;
        proxyVelvetParts.push(back);

        const pad = CreateBox('booth_proxy_s_pad', { width: 0.42, height: 0.12, depth: 0.30 }, scene);
        pad.position.set(sx, 0.84, rz - 0.04);
        pad.material = proxySeatMat;
        pad.isPickable = false;
        pad.checkCollisions = false;
        proxyVelvetParts.push(pad);

        const rail = CreateCylinder('booth_proxy_s_rail', { diameter: 0.048, height: 0.45, tessellation: 6 }, scene);
        rail.rotation.z = Math.PI / 2;
        rail.position.set(sx, 1.24, rz + 0.12);
        rail.material = proxySeatCapMat;
        rail.isPickable = false;
        rail.checkCollisions = false;
        proxyCapParts.push(rail);
      }
    }
    const mergedProxyVelvet = Mesh.MergeMeshes(proxyVelvetParts, true, true);
    if (mergedProxyVelvet) {
      mergedProxyVelvet.name = 'booth_proxy_seats_velvet';
      mergedProxyVelvet.material = proxySeatMat;
      mergedProxyVelvet.isPickable = false;
      mergedProxyVelvet.checkCollisions = false;
      track(mergedProxyVelvet);
    }
    const mergedProxyCaps = Mesh.MergeMeshes(proxyCapParts, true, true);
    if (mergedProxyCaps) {
      mergedProxyCaps.name = 'booth_proxy_seats_caps';
      mergedProxyCaps.material = proxySeatCapMat;
      mergedProxyCaps.isPickable = false;
      mergedProxyCaps.checkCollisions = false;
      track(mergedProxyCaps);
    }
    makeBox('booth_proxy_stage', { x: 8.8, y: 0.62, z: 2.6 }, { x: 0, y: 1.07, z: 10.85 }, proxyStageMat, {
      wrap: true,
      topBaseAt: 2,
    });
    makeBox('booth_proxy_stage_lip', { x: 8.8, y: 0.075, z: 0.1 }, { x: 0, y: 1.38, z: 9.55 }, proxyLipMat);
    makeBox('booth_proxy_curtain_l', { x: 1.65, y: 3.3, z: 0.14 }, { x: -2.95, y: 3.03, z: 9.9 }, proxyCurtainMat, {
      wrap: true,
    });
    makeBox('booth_proxy_curtain_r', { x: 1.65, y: 3.3, z: 0.14 }, { x: 2.95, y: 3.03, z: 9.9 }, proxyCurtainMat, {
      wrap: true,
    });
    makeBox('booth_proxy_prosc_beam', { x: 9.0, y: 0.8, z: 0.24 }, { x: 0, y: 3.95, z: 9.8 }, proxyDarkShellMat);

    // Lam chân tường ngắt gọn tại 2 cửa
    const { addWainscot } = createWainscotBuilder(makeBox, {
      height: wh,
      panelMat: wainscotMat,
      trimMat,
      tileW: 2.0,
    });
    addWainscot('booth_ws_north', cx, zMax - 0.015, width, 'x');
    addWainscot('booth_ws_west', xMin + 0.015, cz, depth, 'z');
    addWainscot('booth_ws_east_s', xMax - 0.015, 0.88 / 2, 0.88, 'z');
    addWainscot('booth_ws_east_n', xMax - 0.015, (2.02 + 4.2) / 2, 2.18, 'z');
    addWainscot('booth_ws_south_l', (-2.4 - 0.12) / 2, zMin + 0.015, 2.28, 'x');
    addWainscot('booth_ws_south_r', (1.02 + 2.4) / 2, zMin + 0.015, 1.38, 'x');

    // Phào trần & 2 dầm kỹ thuật treo trần
    addRoomCrown(makeBox, 'booth', BOOTH_CONFIG.bounds, trimMat, { depth: 0.08, height: 0.12, inkEdges: 0.65 });
    makeBox('booth_beam_1', { x: width, y: 0.14, z: 0.16 }, { x: cx, y: 2.82, z: 1.4 }, beamMat, { wrap: true, inkEdges: 0.68 });
    makeBox('booth_beam_2', { x: width, y: 0.14, z: 0.16 }, { x: cx, y: 2.82, z: 2.8 }, beamMat, { wrap: true, inkEdges: 0.68 });

    // 2 chao đèn treo trần tương ứng 2 PointLight
    addPendant(scene, track, 'booth_pendant_console', BOOTH_CONFIG.consoleLight, yMax, {
      stemMat: lampStemMat,
      shadeMat: lampShadeConsoleMat,
      shadeBottom: 0.3,
    });
    addPendant(scene, track, 'booth_pendant_panel', BOOTH_CONFIG.panelLight, yMax, {
      stemMat: lampStemMat,
      shadeMat: lampShadePanelMat,
      shadeBottom: 0.3,
    });

    // Prompt 10, 39, 70 & 90: Booth volumetric console/panel pools, cables, VN switch, contact shadows & dust
    {
      extraDisposables.push(
        createVolumetricCone(scene, {
          name: 'booth_console_vol_cone',
          parent: root,
          position: { x: BOOTH_CONFIG.consoleLight.x, y: 1.52, z: BOOTH_CONFIG.consoleLight.z },
          topDiameter: 0.32,
          bottomDiameter: 2.55,
          height: 2.15,
          color: '#ffcb7e',
          opacity: 0.10,
        })
      );
      extraDisposables.push(
        createVolumetricCone(scene, {
          name: 'booth_panel_vol_cone',
          parent: root,
          position: { x: BOOTH_CONFIG.panelLight.x, y: 1.48, z: BOOTH_CONFIG.panelLight.z },
          topDiameter: 0.32,
          bottomDiameter: 2.35,
          height: 2.08,
          color: '#8ec4e6',
          opacity: 0.085,
        })
      );
      const btDustEmitter = new TransformNode('booth_dust_emitter', scene);
      btDustEmitter.parent = root;
      btDustEmitter.position.set(-0.6, 1.65, 2.2);
      childNodes.push(btDustEmitter);
      const btDust = createRoomDustMotes(scene, {
        name: 'booth_dust',
        emitter: btDustEmitter,
        minEmitBox: new Vector3(-1.2, -0.6, -1.0),
        maxEmitBox: new Vector3(1.2, 0.7, 1.0),
        capacity: 55,
        emitRate: 8,
        minSize: 0.005,
        maxSize: 0.012,
      });
      btDust.ps.isLocal = true;
      extraDisposables.push(btDust);

      // Clean wall-mounted vertical steel conduits dropping neatly into rack & breaker box (replaces floating V wires!)
      makeBox('booth_rack_conduit', { x: 0.026, y: 1.15, z: 0.026 }, { x: -2.37, y: 2.22, z: 0.56 }, beamMat, { isPickable: false });
      makeBox('booth_panel_conduit', { x: 0.026, y: 0.90, z: 0.026 }, { x: -2.37, y: 2.34, z: 1.85 }, beamMat, { isPickable: false });
      makeBox('booth_west_cable_tray', { x: 0.032, y: 0.032, z: 1.45 }, { x: -2.37, y: 2.74, z: 1.22 }, beamMat, { isPickable: false });
      const btCableMat = makeMaterial('booth_overhead_cable_mat', '#1a1c20');
      addCatenaryCable(scene, track, 'booth_console_cable', { x: -2.34, y: 2.72, z: 2.1 }, { x: -1.15, y: 2.78, z: 2.78 }, btCableMat, { sag: 0.14, radius: 0.009 });
      addVietnameseWallSwitch(makeBox, 'booth_sw_bs', { x: 2.38, y: 1.32, z: 2.15 }, 'x-', {
        metalMat: beamMat,
        bakeliteMat: trimMat,
        brassMat: consoleBrassMat,
        ceilingY: yMax - 0.12,
      });
      addFloorContactShadow(scene, track, makeMaterial, textures, 'booth_console_shadow', { x: BOOTH_CONFIG.console.x, y: 0.006, z: BOOTH_CONFIG.console.z }, 2.15, 0.96, 0.56);
      addFloorContactShadow(scene, track, makeMaterial, textures, 'booth_rack_shadow', { x: BOOTH_CONFIG.rack.x + 0.06, y: 0.006, z: BOOTH_CONFIG.rack.z }, 0.78, 1.02, 0.56);
      addFloorContactShadow(scene, track, makeMaterial, textures, 'booth_stool_shadow', { x: BOOTH_CONFIG.stool.x, y: 0.006, z: BOOTH_CONFIG.stool.z }, 0.48, 0.48, 0.52);
    }

    // --- Nội thất phụ: tủ rack âm thanh góc Tây-Nam & ghế đẩu kỹ thuật viên ---
    {
      const rk = BOOTH_CONFIG.rack;
      makeBox('booth_audio_rack', { x: rk.width, y: rk.height, z: rk.depth }, { x: rk.x, y: rk.y, z: rk.z }, rackMat, {
        checkCollisions: true,
        wrap: true,
        inkEdges: 0.72,
      });
      for (const ry of [0.35, 0.72, 1.08, 1.4]) {
        makeBox(
          `booth_rack_unit_${Math.round(ry * 100)}`,
          { x: 0.03, y: 0.24, z: rk.depth - 0.12 },
          { x: rk.x + rk.width / 2 + 0.015, y: ry, z: rk.z },
          rackStripMat,
          { wrap: true, faceUV: boxFaceUV(2, [0.01, 0.01, 0.06, 0.06]), inkEdges: 0.55 }
        );
      }

      const st = BOOTH_CONFIG.stool;
      const seat = CreateCylinder('booth_stool_seat', { diameter: 0.36, height: 0.055, tessellation: 14 }, scene);
      seat.position.set(st.x, 0.52, st.z);
      seat.material = stoolMat;
      seat.checkCollisions = false;
      seat.isPickable = false;
      track(seat);

      const pole = CreateCylinder('booth_stool_pole', { diameter: 0.05, height: 0.48, tessellation: 10 }, scene);
      pole.position.set(st.x, 0.26, st.z);
      pole.material = trimMat;
      pole.checkCollisions = false;
      pole.isPickable = false;
      track(pole);

      const base = CreateCylinder('booth_stool_base', { diameter: 0.34, height: 0.04, tessellation: 12 }, scene);
      base.position.set(st.x, 0.02, st.z);
      base.material = trimMat;
      base.checkCollisions = false;
      base.isPickable = false;
      track(base);
    }

    // --- Hotspot 1: bt_console (Bàn điều khiển đèn cue + 4 phím cue DynamicTexture) ---
    const consoleMeshes = [];
    let statusStripMesh = null;
    const con = BOOTH_CONFIG.console;
    {
      const id = 'bt_console';
      const label = 'Bàn đèn cue';
      const addCon = (mesh) => {
        tagInteractable(mesh, id, label, 'Mở bàn đèn cue (Câu đố ánh sáng)');
        consoleMeshes.push(mesh);
        return mesh;
      };

      makeBox('bt_console_ped_l', { x: 0.56, y: con.height, z: con.depth }, { x: con.x - 0.67, y: con.height / 2, z: con.z }, consolePedMat, {
        checkCollisions: true,
        wrap: true,
        inkEdges: 0.72,
      });
      makeBox('bt_console_ped_r', { x: 0.56, y: con.height, z: con.depth }, { x: con.x + 0.67, y: con.height / 2, z: con.z }, consolePedMat, {
        checkCollisions: true,
        wrap: true,
        inkEdges: 0.72,
      });
      makeBox('bt_console_back_panel', { x: 0.78, y: con.height, z: 0.06 }, { x: con.x, y: con.height / 2, z: con.z + con.depth / 2 - 0.03 }, consolePedMat, {
        checkCollisions: true,
        wrap: true,
        inkEdges: 0.65,
      });
      makeBox('bt_console_top_slab', { x: con.width, y: 0.08, z: con.depth }, { x: con.x, y: con.height - 0.04, z: con.z }, consoleTrimMat, {
        checkCollisions: true,
        wrap: true,
        inkEdges: 0.75,
      });
      makeBox('bt_console_mid_shelf', { x: 0.78, y: 0.05, z: con.depth - 0.06 }, { x: con.x, y: 0.41, z: con.z }, consolePedMat, {
        checkCollisions: true,
        wrap: true,
      });

      const deck = makeBox(id, { x: con.width - 0.06, y: 0.14, z: 0.64 }, { x: con.x, y: con.height + 0.09, z: con.z + 0.03 }, consoleDeckMat, {
        wrap: true,
        topBaseAt: 1,
        faceUV: boxFaceUV(4),
        inkEdges: 0.75,
      });
      deck.rotation.x = -0.24;
      addCon(deck);

      const cueSpecs = [
        { key: 'moon', x: -0.68, mat: cueMoonMat },
        { key: 'door', x: -0.46, mat: cueDoorMat },
        { key: 'train', x: -0.24, mat: cueTrainMat },
        { key: 'dark', x: -0.02, mat: cueDarkMat },
      ];
      for (const cue of cueSpecs) {
        const pad = makeBox(
          `${id}_cue_${cue.key}`,
          { x: 0.16, y: 0.035, z: 0.14 },
          { x: con.x + cue.x, y: con.height + 0.165, z: con.z - 0.04 },
          cue.mat,
          { wrap: true, topBaseAt: 1, faceUV: boxFaceUV(4), inkEdges: 0.65 }
        );
        pad.rotation.x = -0.24;
        addCon(pad);
      }

      for (let i = 0; i < 4; i++) {
        const fx = con.x + 0.28 + i * 0.13;
        const trackBar = makeBox(`${id}_slot_${i}`, { x: 0.025, y: 0.025, z: 0.26 }, { x: fx, y: con.height + 0.17, z: con.z + 0.02 }, consoleSlotMat);
        trackBar.rotation.x = -0.24;
        addCon(trackBar);

        const knob = makeBox(`${id}_knob_${i}`, { x: 0.06, y: 0.045, z: 0.05 }, { x: fx, y: con.height + 0.195, z: con.z - 0.03 + i * 0.04 }, consoleBrassMat);
        knob.rotation.x = -0.24;
        addCon(knob);
      }

      const leverBase = makeBox(`${id}_lever_base`, { x: 0.14, y: 0.04, z: 0.2 }, { x: con.x - 0.84, y: con.height + 0.16, z: con.z - 0.02 }, consoleSteelMat, {
        wrap: true,
      });
      leverBase.rotation.x = -0.24;
      addCon(leverBase);
      const leverStem = makeBox(`${id}_lever_stem`, { x: 0.026, y: 0.16, z: 0.026 }, { x: con.x - 0.84, y: con.height + 0.24, z: con.z - 0.06 }, consoleBrassMat);
      leverStem.rotation.x = 0.25;
      addCon(leverStem);
      const leverHandle = CreateCylinder(`${id}_lever_grip`, { diameter: 0.036, height: 0.095, tessellation: 12 }, scene);
      leverHandle.rotation.z = Math.PI / 2;
      leverHandle.position.set(con.x - 0.84, con.height + 0.315, con.z - 0.04);
      leverHandle.material = consoleSlotMat;
      leverHandle.checkCollisions = false;
      addCon(track(leverHandle));

      statusStripMesh = makeBox(
        `${id}_status_strip`,
        { x: 0.84, y: 0.032, z: 0.04 },
        { x: con.x - 0.35, y: con.height + 0.215, z: con.z + 0.24 },
        statusLockedMat
      );
      statusStripMesh.rotation.x = -0.24;
      addCon(statusStripMesh);
      interactables.push({ id, label });
    }

    // --- Hotspot 2: bt_drawer (Ngăn bàn cue + Nhật ký ánh sáng ev_light_log) ---
    const drawerRoot = new TransformNode('bt_drawer_root', scene);
    drawerRoot.parent = root;
    childNodes.push(drawerRoot);
    const drawerMeshes = [];
    let drawerLockPlate = null;
    let drawerCollider = null;
    const drawerCenterX = con.x;
    let wasLightSolved = false;
    {
      const id = 'bt_drawer';
      const label = 'Ngăn bàn cue';
      const dx = con.x;
      const dy = 0.56;
      const dz = con.z - con.depth / 2 + 0.01;
      const addDrawer = (mesh) => {
        tagInteractable(mesh, id, label, 'Ngăn bàn cue (Đang khóa)');
        drawerMeshes.push(mesh);
        return mesh;
      };

      addDrawer(makeBox(`${id}_tray_base`, { x: 0.72, y: 0.035, z: 0.44 }, { x: dx, y: dy - 0.095, z: dz + 0.23 }, drawerWoodMat, { parent: drawerRoot, wrap: true }));
      addDrawer(makeBox(`${id}_tray_l`, { x: 0.035, y: 0.18, z: 0.44 }, { x: dx - 0.34, y: dy, z: dz + 0.23 }, drawerWoodMat, { parent: drawerRoot, wrap: true }));
      addDrawer(makeBox(`${id}_tray_r`, { x: 0.035, y: 0.18, z: 0.44 }, { x: dx + 0.34, y: dy, z: dz + 0.23 }, drawerWoodMat, { parent: drawerRoot, wrap: true }));
      addDrawer(makeBox(id, { x: 0.74, y: 0.22, z: 0.045 }, { x: dx, y: dy, z: dz - 0.02 }, drawerWoodMat, { parent: drawerRoot, wrap: true, inkEdges: 0.72 }));
      addDrawer(makeBox(`${id}_handle`, { x: 0.22, y: 0.035, z: 0.045 }, { x: dx, y: dy + 0.015, z: dz - 0.055 }, drawerBrassMat, { parent: drawerRoot }));
      drawerLockPlate = addDrawer(
        makeBox(`${id}_lock_plate`, { x: 0.06, y: 0.07, z: 0.02 }, { x: dx, y: dy - 0.05, z: dz - 0.048 }, drawerLockMat, { parent: drawerRoot })
      );
      drawerCollider = makeBox(
        'bt_drawer_collider',
        { x: 0.74, y: 0.24, z: 0.28 },
        { x: dx, y: dy, z: dz + 0.115 },
        drawerWoodMat,
        { parent: drawerRoot, checkCollisions: false, isPickable: false }
      );
      drawerCollider.isVisible = false;
      drawerCollider.metadata = { isCollider: true };

      addDrawer(
        makeBox('ev_light_log_cover', { x: 0.36, y: 0.028, z: 0.24 }, { x: dx, y: dy - 0.06, z: dz + 0.16 }, logCoverMat, {
          parent: drawerRoot,
          inkEdges: 0.6,
        })
      );
      addDrawer(
        makeBox('ev_light_log_pages', { x: 0.32, y: 0.016, z: 0.2 }, { x: dx, y: dy - 0.04, z: dz + 0.16 }, logPaperMat, {
          parent: drawerRoot,
          wrap: true,
          topBaseAt: 1,
          faceUV: boxFaceUV(4),
        })
      );
      interactables.push({ id, label });
    }

    // --- Hotspot 3: bt_timer (Bộ hẹn giờ sau bàn — LED 00:13 DynamicTexture) ---
    {
      const id = 'bt_timer';
      const label = 'Bộ hẹn giờ sau bàn';
      const promptText = 'Kiểm tra bộ hẹn giờ sau bàn';
      const tm = BOOTH_CONFIG.timer;

      tagInteractable(
        makeBox(id, { x: 0.24, y: 0.14, z: 0.09 }, { x: tm.x, y: tm.y, z: tm.z }, timerBodyMat, {
          wrap: true,
          inkEdges: 0.72,
        }),
        id,
        label,
        promptText
      );
      tagInteractable(
        makeBox(`${id}_clean_patch`, { x: 0.19, y: 0.09, z: 0.012 }, { x: tm.x - 0.01, y: tm.y + 0.01, z: tm.z + 0.05 }, timerCleanMat, {
          wrap: true,
          faceUV: boxFaceUV(0),
        }),
        id,
        label,
        promptText
      );
      tagInteractable(
        makeBox(`${id}_led`, { x: 0.12, y: 0.044, z: 0.014 }, { x: tm.x + 0.02, y: tm.y + 0.015, z: tm.z + 0.054 }, timerLedMat, {
          wrap: true,
          faceUV: boxFaceUV(0),
        }),
        id,
        label,
        promptText
      );
      tagInteractable(
        makeBox(`${id}_bracket`, { x: 0.28, y: 0.04, z: 0.03 }, { x: tm.x, y: tm.y - 0.06, z: tm.z - 0.04 }, timerBracketMat),
        id,
        label,
        promptText
      );

      const timerWire = CreateTube(
        `${id}_wire`,
        {
          path: [
            new Vector3(tm.x + 0.08, tm.y - 0.06, tm.z + 0.03),
            new Vector3(tm.x + 0.12, 0.42, tm.z + 0.05),
            new Vector3(tm.x + 0.14, 0.12, tm.z + 0.18),
            new Vector3(tm.x + 0.14, 0.025, zMax - 0.08),
          ],
          radius: 0.013,
          tessellation: 8,
        },
        scene
      );
      timerWire.material = timerWireMat;
      timerWire.checkCollisions = false;
      tagInteractable(track(timerWire), id, label, promptText);
      interactables.push({ id, label });
    }

    // --- Hotspot 4: bt_power (Tủ cầu dao & biển cảnh báo & Phiếu kiểm tra điện) ---
    {
      const id = 'bt_power';
      const label = 'Phiếu kiểm tra điện';
      const promptText = 'Kiểm tra tủ điện & phiếu kiểm tra điện';
      const pp = BOOTH_CONFIG.powerPanel;

      tagInteractable(
        makeBox(id, { x: 0.18, y: 0.86, z: 0.72 }, { x: pp.x + 0.04, y: pp.y, z: pp.z }, powerBodyMat, {
          wrap: true,
          inkEdges: 0.75,
        }),
        id,
        label,
        promptText
      );
      tagInteractable(
        makeBox(`${id}_warning`, { x: 0.02, y: 0.11, z: 0.56 }, { x: pp.x + 0.135, y: pp.y + 0.3, z: pp.z }, powerWarningMat, {
          wrap: true,
          faceUV: boxFaceUV(2),
        }),
        id,
        label,
        promptText
      );
      // Sculpted industrial knife-switch breaker bezel, recessed well, steel lever & insulated Bakelite grip
      tagInteractable(makeBox(`${id}_breaker_bezel`, { x: 0.022, y: 0.22, z: 0.17 }, { x: pp.x + 0.136, y: pp.y - 0.02, z: pp.z - 0.16 }, powerSwitchSteelMat), id, label, promptText);
      tagInteractable(makeBox(`${id}_breaker_well`, { x: 0.016, y: 0.16, z: 0.11 }, { x: pp.x + 0.144, y: pp.y - 0.02, z: pp.z - 0.16 }, powerSwitchWellMat), id, label, promptText);
      const breakerArm = makeBox(`${id}_breaker`, { x: 0.085, y: 0.018, z: 0.022 }, { x: pp.x + 0.17, y: pp.y - 0.04, z: pp.z - 0.16 }, powerSwitchSteelMat);
      breakerArm.rotation.z = -0.45;
      tagInteractable(breakerArm, id, label, promptText);
      const breakerGrip = CreateCylinder(`${id}_breaker_grip`, { diameter: 0.030, height: 0.11, tessellation: 12 }, scene);
      breakerGrip.rotation.x = Math.PI / 2;
      breakerGrip.position.set(pp.x + 0.205, pp.y - 0.058, pp.z - 0.16);
      breakerGrip.material = powerSwitchOffMat;
      breakerGrip.checkCollisions = false;
      tagInteractable(track(breakerGrip), id, label, promptText);

      tagInteractable(
        makeBox(`${id}_clipboard`, { x: 0.025, y: 0.32, z: 0.24 }, { x: pp.x + 0.14, y: 1.38, z: pp.z + 0.16 }, powerClipMat, {
          wrap: true,
          inkEdges: 0.6,
        }),
        id,
        label,
        promptText
      );
      tagInteractable(
        makeBox('ev_power_check_sheet', { x: 0.015, y: 0.28, z: 0.2 }, { x: pp.x + 0.155, y: 1.37, z: pp.z + 0.16 }, powerPaperMat, {
          wrap: true,
          faceUV: boxFaceUV(2),
        }),
        id,
        label,
        promptText
      );
      interactables.push({ id, label });
    }

    // --- 2 cửa seamless: khung nẹp rỗng + 2 plug đóng có checkCollisions & interactId ---
    {
      const id = 'door_booth_to_bs';
      const label = 'Cửa về Hậu trường';
      const promptText = 'Mở cửa về Hậu trường';
      const cfg = BOOTH_CONFIG.doors.backstage;
      const halfW = cfg.width / 2;

      makeBox(`${id}_trim_s`, { x: 0.05, y: cfg.height + 0.1, z: 0.095 }, { x: 2.375, y: (cfg.height + 0.1) / 2, z: cfg.z - halfW - 0.0475 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_n`, { x: 0.05, y: cfg.height + 0.1, z: 0.095 }, { x: 2.375, y: (cfg.height + 0.1) / 2, z: cfg.z + halfW + 0.0475 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_t`, { x: 0.06, y: 0.1, z: cfg.width + 0.19 }, { x: 2.37, y: cfg.height + 0.05, z: cfg.z }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });

      const bsPlugRoot = new TransformNode(`${id}_plug_root`, scene);
      bsPlugRoot.parent = root;
      childNodes.push(bsPlugRoot);

      const bsPlug = makeBox(
        `${id}_plug`,
        { x: 0.1, y: cfg.height, z: cfg.width },
        { x: 2.45, y: cfg.height / 2, z: cfg.z },
        doorBsMat,
        { parent: bsPlugRoot, wrap: true, checkCollisions: true, isPickable: true, inkEdges: 0.7 }
      );
      tagInteractable(bsPlug, id, label, promptText);

      const bsHandle = makeBox(
        `${id}_plug_handle`,
        { x: 0.05, y: 0.05, z: 0.05 },
        { x: 2.375, y: 1.0, z: cfg.z - 0.32 },
        doorBsBrassMat,
        { parent: bsPlugRoot, isPickable: true }
      );
      tagInteractable(bsHandle, id, label, promptText);

      const bsPlugMeshes = [bsPlug, bsHandle];
      setBsDoorPlug = (enabled) => {
        const on = Boolean(enabled);
        bsPlugRoot.setEnabled(on);
        for (const m of bsPlugMeshes) {
          m.setEnabled(on);
          m.isPickable = on;
          m.checkCollisions = on && m === bsPlug;
        }
      };
      setBsDoorPlug(true);
      interactables.push({ id, label });
    }

    {
      const id = 'door_booth_to_aud';
      const label = 'Lối xuống Khán phòng';
      const promptText = 'Mở lối xuống Khán phòng';
      const cfg = BOOTH_CONFIG.doors.auditorium;
      const halfW = cfg.width / 2;

      makeBox(`${id}_trim_w`, { x: 0.095, y: cfg.height + 0.1, z: 0.05 }, { x: cfg.x - halfW - 0.0475, y: (cfg.height + 0.1) / 2, z: 0.025 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_e`, { x: 0.095, y: cfg.height + 0.1, z: 0.05 }, { x: cfg.x + halfW + 0.0475, y: (cfg.height + 0.1) / 2, z: 0.025 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_t`, { x: cfg.width + 0.19, y: 0.1, z: 0.06 }, { x: cfg.x, y: cfg.height + 0.05, z: 0.03 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });

      const audPlugRoot = new TransformNode(`${id}_plug_root`, scene);
      audPlugRoot.parent = root;
      childNodes.push(audPlugRoot);

      const audPlug = makeBox(
        `${id}_plug`,
        { x: cfg.width, y: cfg.height, z: 0.1 },
        { x: cfg.x, y: cfg.height / 2, z: -0.05 },
        doorAudMat,
        { parent: audPlugRoot, wrap: true, checkCollisions: true, isPickable: true, inkEdges: 0.7 }
      );
      tagInteractable(audPlug, id, label, promptText);

      const audHandle = makeBox(
        `${id}_plug_handle`,
        { x: 0.05, y: 0.05, z: 0.05 },
        { x: cfg.x - 0.32, y: 1.0, z: 0.025 },
        doorAudBrassMat,
        { parent: audPlugRoot, isPickable: true }
      );
      tagInteractable(audHandle, id, label, promptText);

      const audPlugMeshes = [audPlug, audHandle];
      setAudDoorPlug = (enabled) => {
        const on = Boolean(enabled);
        audPlugRoot.setEnabled(on);
        for (const m of audPlugMeshes) {
          m.setEnabled(on);
          m.isPickable = on;
          m.checkCollisions = on && m === audPlug;
        }
      };
      setAudDoorPlug(true);
      interactables.push({ id, label });
    }

    syncState = ({ lightSolved = false } = {}) => {
      const solved = Boolean(lightSolved);
      drawerRoot.position.z = solved ? -0.24 : 0;
      if (drawerCollider) {
        drawerCollider.checkCollisions = solved;
        drawerRoot.computeWorldMatrix(true);
        drawerCollider.computeWorldMatrix(true);
        drawerCollider.refreshBoundingInfo(true);
        if (solved && !wasLightSolved) {
          const cam = scene.activeCamera;
          if (cam?.position) {
            const localCam = worldToRoomLocal({ root }, cam.position);
            if (
              Math.abs(localCam.x - drawerCenterX) < 0.72 &&
              localCam.z > 1.87 &&
              localCam.z < 2.6 &&
              localCam.y > -0.2 &&
              localCam.y < 3.0
            ) {
              const pushedWorld = roomLocalToWorld({ root }, { x: localCam.x, y: localCam.y, z: 1.85 });
              cam.position.set(pushedWorld.x, pushedWorld.y, pushedWorld.z);
              cam.cameraDirection?.setAll?.(0);
              cam._oldPosition?.copyFrom?.(cam.position);
              cam._deferredPositionUpdate?.copyFrom?.(cam.position);
              cam.computeWorldMatrix?.(true);
            }
          }
        }
      }
      wasLightSolved = solved;
      if (drawerLockPlate) drawerLockPlate.setEnabled(!solved);
      if (statusStripMesh) statusStripMesh.material = solved ? statusSolvedMat : statusLockedMat;

      const consolePrompt = solved ? 'Bàn đèn cue (Đã mở khóa)' : 'Mở bàn đèn cue (Câu đố ánh sáng)';
      for (const mesh of consoleMeshes) {
        if (mesh.metadata) mesh.metadata.promptText = consolePrompt;
      }

      const drawerPrompt = solved ? 'Xem Nhật ký ánh sáng (Ngăn bàn cue)' : 'Ngăn bàn cue (Đang khóa)';
      for (const mesh of drawerMeshes) {
        if (mesh.metadata) mesh.metadata.promptText = drawerPrompt;
      }
    };
    syncState(options);
  } catch (err) {
    dispose();
    throw err;
  }

  return {
    id: 'booth',
    root,
    interactables,
    lights: {
      ambient,
      consoleLight,
      panelLight,
    },
    setBsDoorPlug,
    setAudDoorPlug,
    syncState,
    dispose,
  };
}
