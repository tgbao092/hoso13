// Hành lang Phòng hóa trang 3D (tái dùng texture foyer/auditorium + DynamicTexture, 0 file ảnh mới).
// Hệ tọa độ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import '@babylonjs/core/Particles/particleSystemComponent';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3, Vector4 } from '@babylonjs/core/Maths/math.vector';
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
import { createWallPlug } from '../seamless-world.js';
import {
  addCatenaryCable,
  addFloorContactShadow,
  addVietnameseWallSwitch,
  createGrimeStripTexture,
  createRoomDustMotes,
  createVolumetricCone,
} from '../atmosphere.js';

// Dài 12.80 m (trục Tây -> Đông, +X) theo docs/FLOORPLAN_Tap_1.md & ev_current_plan.
// Rộng 3.40 m và Cao 3.10 m là [GIẢ ĐỊNH].
export const DRESSING_CONFIG = {
  bounds: {
    xMin: 0.0,
    xMax: 12.8,
    yMin: 0.0,
    yMax: 3.1,
    zMin: -1.7,
    zMax: 1.7,
    wallThickness: 0.2,
  },
  wainscotHeight: 1.02,
  doors: {
    backstage: { x: 0.04, y: 1.05, z: 0.0, width: 0.95, height: 2.1 },
    office: { x: 1.25, y: 1.05, z: -1.66, width: 0.9, height: 2.1 },
    room13: { x: 12.77, y: 1.06, z: 0.0, width: 1.04, height: 2.12 },
  },
  cubicleX: [2.55, 3.95, 5.35, 6.75, 8.15, 9.55],
  cubicleDoor: { width: 0.78, height: 2.06, frameWidth: 0.9, frameHeight: 2.14 },
  vanity: { x: 11.15, y: 0.0, z: -1.36, width: 1.75, height: 0.78, depth: 0.58 },
  costumeRack: { x: 1.15, y: 0.0, z: 1.42, width: 1.1, height: 1.78, depth: 0.42 },
  blueprintWall: { x: 11.45, y: 1.66, z: 1.678, width: 1.28, height: 1.12 },
  mirror: { x: 12.71, y: 1.11, z: 0.0, width: 1.06, height: 2.22, openOffsetZ: 1.12 },
  lights: {
    westLight: { x: 3.6, y: 2.86, z: 0.0 },
    eastLight: { x: 10.6, y: 2.86, z: 0.0 },
  },
};

const DRESSING_FOG = Color3.FromHexString('#0D0A0A');
const DRESSING_CLEAR = new Color4(0.051, 0.039, 0.039, 1);
const FONT_VN = '"Segoe UI", Arial, sans-serif';

const PLATE_ATLAS = {
  width: 512,
  height: 512,
  cellW: 128,
  cellH: 64,
  cols: 3,
  originX: 20,
  originY: 32,
  stepX: 172,
  stepY: 128,
  halo: 8,
};

function createNumberPlateAtlasTexture(scene, trackList) {
  const { width, height, cellW, cellH, cols, originX, originY, stepX, stepY, halo } = PLATE_ATLAS;
  const tex = new DynamicTexture('dr_plate_atlas_tex', { width, height }, scene, true);
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  trackList.push(tex);
  const ctx = tex.getContext();

  ctx.fillStyle = '#856532';
  ctx.fillRect(0, 0, width, height);

  for (let num = 1; num <= 12; num++) {
    const idx = num - 1;
    const px = originX + (idx % cols) * stepX;
    const py = originY + Math.floor(idx / cols) * stepY;

    // Viền đệm màu tối quanh từng ô chống lem khi bilinear/mipmap.
    ctx.fillStyle = '#1e150b';
    ctx.fillRect(px - halo, py - halo, cellW + halo * 2, cellH + halo * 2);

    ctx.save();
    ctx.translate(px, py);

    const bg = ctx.createLinearGradient(0, 0, cellW, cellH);
    bg.addColorStop(0, '#a88446');
    bg.addColorStop(0.5, '#c7a25c');
    bg.addColorStop(1, '#856532');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cellW, cellH);

    ctx.strokeStyle = '#1e150b';
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 122, 58);

    // Đinh vít hai đầu biển đồng
    for (const sx of [16, 112]) {
      ctx.fillStyle = '#332412';
      ctx.beginPath();
      ctx.arc(sx, 32, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#160f09';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold 36px ${FONT_VN}`;
    ctx.fillText(String(num), 64, 34);

    ctx.restore();
  }

  tex.update(true);
  return tex;
}

function getNumberPlateFaceUV(num) {
  const { width, height, cellW, cellH, cols, originX, originY, stepX, stepY } = PLATE_ATLAS;
  const idx = Math.max(0, Math.min(11, num - 1));
  const px = originX + (idx % cols) * stepX;
  const py = originY + Math.floor(idx / cols) * stepY;
  // Thu vào 0.5 px tránh mẫu bilinear chạm mép ô.
  const cell = new Vector4(
    (px + 0.5) / width,
    1 - (py + cellH - 0.5) / height,
    (px + cellW - 0.5) / width,
    1 - (py + 0.5) / height
  );
  const side = new Vector4(2 / width, 1 - 14 / height, 14 / width, 1 - 2 / height);
  return [cell, cell, side, side, side, side];
}

function createVanityGlassTexture(scene, name, trackList) {
  const tex = new DynamicTexture(name, { width: 256, height: 160 }, scene, true);
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  trackList.push(tex);
  const ctx = tex.getContext();
  const w = 256;
  const h = 160;

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 16, w * 0.5, h * 0.5, w * 0.65);
  bg.addColorStop(0, '#44505c');
  bg.addColorStop(0.55, '#2b343e');
  bg.addColorStop(1, '#14191f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(-0.35);
  const sheen = ctx.createLinearGradient(-w, 0, w, 0);
  sheen.addColorStop(0, 'rgba(210, 224, 236, 0)');
  sheen.addColorStop(0.46, 'rgba(210, 224, 236, 0.05)');
  sheen.addColorStop(0.52, 'rgba(218, 232, 242, 0.16)');
  sheen.addColorStop(0.58, 'rgba(210, 224, 236, 0.04)');
  sheen.addColorStop(1, 'rgba(210, 224, 236, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-w, -h, w * 2, h * 2);
  ctx.restore();

  ctx.strokeStyle = 'rgba(12, 16, 20, 0.68)';
  ctx.lineWidth = 18;
  ctx.strokeRect(0, 0, w, h);
  tex.update(true);
  return tex;
}

// Lịch tập sân khấu — nguyên văn canon js/data.js (ev_rehearsal_schedule).
function drawRehearsalSchedule(ctx, w, h) {
  ctx.strokeStyle = '#3d2c1e';
  ctx.lineWidth = 5;
  ctx.strokeRect(16, 16, w - 32, h - 32);
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  ctx.fillStyle = '#5c181d';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 24px ${FONT_VN}`;
  ctx.fillText('LỊCH TẬP SÂN KHẤU', w * 0.5, 58);

  ctx.fillStyle = '#241810';
  ctx.font = `bold 16px ${FONT_VN}`;
  ctx.fillText('Đêm 14 — Rạng sáng 15/11/2013', w * 0.5, 92);

  ctx.strokeStyle = 'rgba(72, 52, 34, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 114);
  ctx.lineTo(w - 46, 114);
  ctx.stroke();

  const rows = [
    ['23:10', 'Tổng duyệt Cảnh I'],
    ['23:32', 'Tổng duyệt Cảnh II'],
    ['23:58', 'Hạ màn buổi diễn cuối'],
    ['00:10', 'Kiểm tra hậu trường'],
  ];

  rows.forEach(([time, desc], idx) => {
    const ry = 152 + idx * 54;
    ctx.strokeStyle = 'rgba(78, 56, 36, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(46, ry + 26);
    ctx.lineTo(w - 46, ry + 26);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = idx === 3 ? '#7a1f28' : '#1b120d';
    ctx.font = `bold 22px ${FONT_VN}`;
    ctx.fillText(time, 56, ry);

    ctx.fillStyle = '#2b1c12';
    ctx.font = `18px ${FONT_VN}`;
    ctx.fillText(desc, 138, ry);
  });

  // Khoanh đỏ mốc 00:10 + chữ ký nháy "Vân"
  ctx.strokeStyle = '#8a1e26';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(86, 314, 44, 21, -0.04, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#7a1f28';
  ctx.font = `italic bold 30px ${FONT_VN}`;
  ctx.textAlign = 'right';
  ctx.fillText('Vân', w - 58, 314);
  ctx.strokeStyle = '#7a1f28';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(w - 116, 330);
  ctx.quadraticCurveTo(w - 86, 322, w - 54, 332);
  ctx.stroke();
}

// Ảnh đội diễn tạm bằng DynamicTexture sepia/B&W (0 file mới; có thể thay .webp sau).
function createCastPhotoTexture(scene, name, trackList) {
  const tex = new DynamicTexture(name, { width: 512, height: 384 }, scene, true);
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  trackList.push(tex);
  const ctx = tex.getContext();
  const w = 512;
  const h = 384;

  // Viền ảnh giấy ngà cổ
  ctx.fillStyle = '#ddd0b2';
  ctx.fillRect(0, 0, w, h);

  // Vùng ảnh sepia tối
  const px = 22;
  const py = 20;
  const pw = w - 44;
  const ph = h - 76;
  const bg = ctx.createRadialGradient(w * 0.5, py + ph * 0.42, 30, w * 0.5, py + ph * 0.5, pw * 0.65);
  bg.addColorStop(0, '#8d7d64');
  bg.addColorStop(0.55, '#594b3a');
  bg.addColorStop(1, '#261f18');
  ctx.fillStyle = bg;
  ctx.fillRect(px, py, pw, ph);

  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, pw, ph);
  ctx.clip();

  // Tấm gương nứt chéo bên trái (nền hậu trường)
  ctx.fillStyle = '#3c342b';
  ctx.fillRect(50, 44, 96, 198);
  ctx.fillStyle = '#6f6556';
  ctx.fillRect(58, 52, 80, 182);
  ctx.strokeStyle = '#ece2cc';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(64, 62);
  ctx.lineTo(132, 214);
  ctx.moveTo(98, 138);
  ctx.lineTo(126, 108);
  ctx.stroke();

  // Màn cánh gà bên phải
  ctx.fillStyle = '#241c16';
  ctx.fillRect(390, 20, 100, ph);
  ctx.fillStyle = '#362c22';
  for (let fx = 398; fx < 484; fx += 20) {
    ctx.fillRect(fx, 20, 10, ph);
  }

  // Hàm vẽ bóng người cổ
  const drawPerson = (cx, baseY, s, coatHex, skirt = false) => {
    ctx.fillStyle = coatHex;
    // Vai & thân
    ctx.beginPath();
    if (skirt) {
      ctx.moveTo(cx - 24 * s, baseY - 122 * s);
      ctx.lineTo(cx + 24 * s, baseY - 122 * s);
      ctx.lineTo(cx + 34 * s, baseY);
      ctx.lineTo(cx - 34 * s, baseY);
    } else {
      ctx.roundRect(cx - 25 * s, baseY - 124 * s, 50 * s, 124 * s, 10 * s);
    }
    ctx.closePath();
    ctx.fill();
    // Đầu
    ctx.beginPath();
    ctx.arc(cx, baseY - 146 * s, 19 * s, 0, Math.PI * 2);
    ctx.fill();
    // Vệt cổ áo sáng mờ
    ctx.fillStyle = 'rgba(214, 200, 174, 0.35)';
    ctx.fillRect(cx - 10 * s, baseY - 126 * s, 20 * s, 9 * s);
  };

  // Phúc đứng cạnh gương nứt (trái), 2 bóng đội diễn (giữa), Vân mặc áo diễn sát cánh gà (phải)
  drawPerson(152, py + ph, 1.05, '#2b231b', false);
  drawPerson(236, py + ph, 0.96, '#362d23', false);
  drawPerson(306, py + ph, 0.94, '#2f271f', true);
  drawPerson(376, py + ph, 1.02, '#1f1813', true);

  // Hạt phim cũ nhẹ
  ctx.fillStyle = 'rgba(236, 224, 198, 0.08)';
  for (let i = 0; i < 180; i++) {
    const gx = px + ((i * 73) % pw);
    const gy = py + ((i * 41) % ph);
    ctx.fillRect(gx, gy, 2, 2);
  }
  ctx.restore();

  // Viền trong khung ảnh
  ctx.strokeStyle = '#3b2e22';
  ctx.lineWidth = 3;
  ctx.strokeRect(px, py, pw, ph);

  // Nhãn đáy ảnh: 14/11/2013
  ctx.fillStyle = '#2d2116';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `italic bold 22px ${FONT_VN}`;
  ctx.fillText('Đêm diễn cuối • 14/11/2013', w * 0.5, h - 28);

  tex.update(true);
  return tex;
}

// Mảng vữa vá tường (dr_wall, cạnh gương nứt).
function drawPlasterPatch(ctx, w, h, rand) {
  // Viền mép vữa vá hình chữ nhật mờ
  ctx.strokeStyle = 'rgba(26, 22, 18, 0.52)';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Đường bay trét vữa chéo không đều
  ctx.strokeStyle = 'rgba(182, 168, 152, 0.22)';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const x0 = 20 + rand() * (w - 40);
    const y0 = 20 + rand() * (h - 40);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + (rand() - 0.5) * 90, y0 + (rand() - 0.5) * 40);
    ctx.stroke();
  }

  // Vết rạn chân chim mảnh dọc mép xây bịt
  ctx.strokeStyle = 'rgba(18, 14, 12, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(34, 12);
  ctx.lineTo(38, h * 0.42);
  ctx.lineTo(31, h * 0.78);
  ctx.moveTo(w - 38, h * 0.16);
  ctx.lineTo(w - 34, h * 0.62);
  ctx.lineTo(w - 42, h - 18);
  ctx.stroke();
}

// Mặt gương ố bạc cổ có vết nứt hình chéo sắc nét (dr_mirror).
function createCrackedMirrorTexture(scene, name, trackList) {
  const tex = new DynamicTexture(name, { width: 512, height: 1024 }, scene, true);
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  trackList.push(tex);
  const ctx = tex.getContext();
  const w = 512;
  const h = 1024;

  const bg = ctx.createRadialGradient(w * 0.48, h * 0.44, 30, w * 0.5, h * 0.5, h * 0.58);
  bg.addColorStop(0, '#5a6b78');
  bg.addColorStop(0.45, '#34414d');
  bg.addColorStop(0.8, '#1b242e');
  bg.addColorStop(1, '#0d131a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Vệt phản chiếu chéo mờ
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(-0.35);
  const sheen = ctx.createLinearGradient(-w, 0, w, 0);
  sheen.addColorStop(0, 'rgba(205, 224, 236, 0)');
  sheen.addColorStop(0.4, 'rgba(205, 224, 236, 0.04)');
  sheen.addColorStop(0.5, 'rgba(220, 238, 248, 0.16)');
  sheen.addColorStop(0.6, 'rgba(190, 212, 226, 0.03)');
  sheen.addColorStop(1, 'rgba(205, 224, 236, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-w, -h, w * 2, h * 2);
  ctx.restore();

  // Viền ố bạc cổ & đốm mốc tối
  ctx.strokeStyle = 'rgba(10, 12, 16, 0.78)';
  ctx.lineWidth = 44;
  ctx.strokeRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) {
    const sx = (i * 97) % w;
    const sy = i < 20 ? (i * 19) % 160 : h - 180 + ((i * 23) % 180);
    const r = 18 + (i % 5) * 14;
    const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, r);
    g.addColorStop(0, 'rgba(16, 18, 22, 0.52)');
    g.addColorStop(1, 'rgba(16, 18, 22, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
  }

  // Vết nứt hình chéo chính & các nhánh rẽ mảnh
  const cracks = [
    [[48, 230], [182, 396], [286, 514], [468, 760]],
    [[182, 396], [268, 286], [398, 178]],
    [[286, 514], [148, 636], [56, 754]],
    [[286, 514], [430, 560]],
    [[182, 396], [88, 434]],
    [[372, 628], [326, 812], [296, 944]],
  ];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  cracks.forEach((pts, idx) => {
    ctx.strokeStyle = 'rgba(6, 10, 14, 0.85)';
    ctx.lineWidth = idx === 0 ? 7 : 4;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    ctx.strokeStyle = idx === 0 ? 'rgba(218, 238, 248, 0.82)' : 'rgba(192, 218, 232, 0.54)';
    ctx.lineWidth = idx === 0 ? 2.5 : 1.4;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x - 1.5, y - 1.5) : ctx.lineTo(x - 1.5, y - 1.5)));
    ctx.stroke();
  });

  // Điểm va chạm trên vết nứt chéo
  const impact = ctx.createRadialGradient(286, 514, 2, 286, 514, 34);
  impact.addColorStop(0, 'rgba(232, 246, 255, 0.56)');
  impact.addColorStop(0.35, 'rgba(140, 182, 206, 0.18)');
  impact.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = impact;
  ctx.beginPath();
  ctx.arc(286, 514, 34, 0, Math.PI * 2);
  ctx.fill();

  tex.update(true);
  return tex;
}

export function createDressingRoom(scene, options = {}) {
  const externalLighting = Boolean(options.externalLighting);
  const seamlessRoom13 = Boolean(options.seamlessRoom13);
  const reducedMotion = Boolean(options.reducedMotion);
  const root = new TransformNode('room_dressing', scene);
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
  } = createRoomTracker(scene, root, { inkEdgeColor: '#140F0EFF' });
  const atmosphere = saveRoomAtmosphere(scene);
  let disposed = false;
  let mirrorAnimObserver = null;
  const extraDisposables = [];

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    for (const d of extraDisposables) d?.dispose?.();
    extraDisposables.length = 0;
    if (mirrorAnimObserver) {
      scene.onBeforeRenderObservable.remove(mirrorAnimObserver);
      mirrorAnimObserver = null;
    }
    if (!externalLighting) atmosphere.restore();
    disposeResources();
  };

  let ambient = null;
  let westLight = null;
  let eastLight = null;
  let wallPlug = null;
  let mirrorDoor = null;
  let setOfficeDoorPlug = () => {};
  let setBackstageDoorPlug = () => {};
  let syncState = () => {};

  try {
    if (!externalLighting) {
      atmosphere.apply({ fogDensity: 0.024, fogColor: DRESSING_FOG, clearColor: DRESSING_CLEAR });

      // Đúng 3 đèn phòng (+ player_flashlight = 4 đèn toàn scene, giữ <= 4).
      ambient = new HemisphericLight('dressing_ambient', new Vector3(0.08, 1, -0.1), scene);
      ambient.intensity = 0.25;
      ambient.diffuse = Color3.FromHexString('#5c5048');
      ambient.groundColor = Color3.FromHexString('#1a1513');
      lights.push(ambient);

      westLight = new PointLight(
        'dressing_west_light',
        new Vector3(
          DRESSING_CONFIG.lights.westLight.x,
          DRESSING_CONFIG.lights.westLight.y,
          DRESSING_CONFIG.lights.westLight.z
        ),
        scene
      );
      westLight.intensity = 1.25;
      westLight.range = 9.0;
      westLight.diffuse = Color3.FromHexString('#e8be7d');
      westLight.specular = Color3.FromHexString('#241b11');
      westLight.parent = root;
      lights.push(westLight);

      eastLight = new PointLight(
        'dressing_east_light',
        new Vector3(
          DRESSING_CONFIG.lights.eastLight.x,
          DRESSING_CONFIG.lights.eastLight.y,
          DRESSING_CONFIG.lights.eastLight.z
        ),
        scene
      );
      eastLight.intensity = 1.35;
      eastLight.range = 8.5;
      eastLight.diffuse = Color3.FromHexString('#e5b874');
      eastLight.specular = Color3.FromHexString('#221910');
      eastLight.parent = root;
      lights.push(eastLight);
    }

    // --- Kích thước hành lang 12.80 × 3.40 × 3.10 m ---
    const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = DRESSING_CONFIG.bounds;
    const width = xMax - xMin;
    const depth = zMax - zMin;
    const height = yMax - yMin;
    const cx = (xMin + xMax) / 2;
    const cy = (yMin + yMax) / 2;
    const cz = (zMin + zMax) / 2;
    const wh = DRESSING_CONFIG.wainscotHeight;

    // --- Texture tái dùng (public/3d/foyer & auditorium + DynamicTexture, đúng wrap mode) ---
    // Sàn gỗ: WRAP/MIRROR, topBaseAt=1 -> thớ chạy dọc trục X (hành lang 12.8 m)
    const floorDiffTex = loadTex(
      scene,
      './3d/foyer/floor_planks.webp',
      {
        wrapU: Texture.WRAP_ADDRESSMODE,
        wrapV: Texture.MIRROR_ADDRESSMODE,
        uScale: width / 2.2,
        vScale: depth / 2.2,
      },
      textures
    );
    const floorNormTex = loadTex(
      scene,
      './3d/foyer/floor_planks_normal.webp',
      {
        wrapU: Texture.WRAP_ADDRESSMODE,
        wrapV: Texture.MIRROR_ADDRESSMODE,
        uScale: width / 2.2,
        vScale: depth / 2.2,
      },
      textures
    );
    // Thảm hành lang: CLAMP/WRAP, topBaseAt=2 -> U (CLAMP) theo Z=1.16m, V (WRAP) theo X=11.4m
    const rugDiffTex = loadTex(
      scene,
      './3d/auditorium/aud_carpet_aisle.webp',
      { wrapU: Texture.CLAMP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 1, vScale: 5.6 },
      textures
    );
    const rugNormTex = loadTex(
      scene,
      './3d/auditorium/aud_carpet_aisle_normal.webp',
      { wrapU: Texture.CLAMP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 1, vScale: 5.6 },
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
      './3d/foyer/wall_wainscot.webp',
      { wrapU: Texture.MIRROR_ADDRESSMODE, wrapV: Texture.CLAMP_ADDRESSMODE, uScale: 1, vScale: 1 },
      textures
    );
    const audWoodTex = loadTex(
      scene,
      './3d/auditorium/aud_wood_wainscot.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.CLAMP_ADDRESSMODE, uScale: 1, vScale: 1 },
      textures
    );
    const ceilingTex = loadTex(
      scene,
      './3d/auditorium/aud_ceiling.webp',
      { wrapU: Texture.MIRROR_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 5.0, vScale: 1.6 },
      textures
    );
    const curtainDiffTex = loadTex(
      scene,
      './3d/auditorium/aud_curtain_velvet.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 1.2, vScale: 1.4 },
      textures
    );
    const curtainNormTex = loadTex(
      scene,
      './3d/auditorium/aud_curtain_velvet_normal.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 1.2, vScale: 1.4 },
      textures
    );
    const seatVelvetTex = loadTex(
      scene,
      './3d/auditorium/aud_seat_velvet.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 1.2, vScale: 1.4 },
      textures
    );
    const vanityWoodTex = loadTex(
      scene,
      './3d/foyer/floor_planks.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 1.4, vScale: 0.6 },
      textures
    );
    const vanityWoodNormTex = loadTex(
      scene,
      './3d/foyer/floor_planks_normal.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 1.4, vScale: 0.6 },
      textures
    );
    const rackMetalTex = createNoiseSurfaceTexture(
      scene,
      'dr_rack_metal_tex',
      {
        width: 128,
        height: 128,
        baseHex: '#2c3038',
        stainColors: ['rgba(12, 14, 18, 0.34)', 'rgba(84, 92, 106, 0.16)'],
        speckCount: 140,
        streakCount: 10,
        seed: 901,
        wrapU: Texture.WRAP_ADDRESSMODE,
        wrapV: Texture.WRAP_ADDRESSMODE,
      },
      textures
    );
    const doorPanelTex = createDoorPanelTexture(
      scene,
      'dr_door_panel_tex',
      {
        tint: 'rgba(26, 16, 10, 0.08)',
        isDisposed: () => disposed,
        fallbackStops: ['#442c1e', '#593927', '#3b2519'],
        panelOptions: {
          inkHex: '#140f0e',
          fillStyle: 'rgba(20, 12, 8, 0.25)',
          innerShadowStyle: 'rgba(20, 12, 8, 0.56)',
        },
      },
      textures
    );
    const vanityGlassTex = createVanityGlassTexture(scene, 'dr_vanity_glass_tex', textures);
    const castPhotoTex = createCastPhotoTexture(scene, 'dr_cast_photo_tex', textures);
    const scheduleTex = createPaperTexture(
      scene,
      'dr_rehearsal_schedule_tex',
      {
        width: 512,
        height: 384,
        isDisposed: () => disposed,
        draw: drawRehearsalSchedule,
      },
      textures
    );
    const plasterPatchTex = createNoiseSurfaceTexture(
      scene,
      'dr_plaster_patch_tex',
      {
        width: 256,
        height: 256,
        baseHex: '#84786e',
        stainColors: ['rgba(52, 44, 38, 0.28)', 'rgba(148, 138, 126, 0.22)'],
        speckCount: 280,
        streakCount: 18,
        seed: 1207,
        wrapU: Texture.CLAMP_ADDRESSMODE,
        wrapV: Texture.CLAMP_ADDRESSMODE,
        customDraw: drawPlasterPatch,
      },
      textures
    );
    const crackedMirrorTex = createCrackedMirrorTexture(scene, 'dr_mirror_glass_tex', textures);

    // --- Vật liệu kiến trúc & nội thất trang trí (lì, maxSimultaneousLights = 4) ---
    const floorMat = makeMaterial('dr_floor_mat', '#857262', null, [0.004, 0.003, 0.002]);
    floorMat.diffuseTexture = floorDiffTex;
    floorMat.bumpTexture = floorNormTex;
    floorMat.bumpTexture.level = 0.16;

    const rugMat = makeMaterial('dr_runner_mat', '#927c78', '#120608', [0, 0, 0]);
    rugMat.diffuseTexture = rugDiffTex;
    rugMat.bumpTexture = rugNormTex;
    rugMat.bumpTexture.level = 0.2;

    const ceilingMat = makeMaterial('dr_ceiling_mat', '#524442', null, [0, 0, 0]);
    ceilingMat.diffuseTexture = ceilingTex;

    const wallMat = makeMaterial('dr_wall_mat', '#7a6860', null, [0, 0, 0]);
    wallMat.diffuseTexture = wallTex;

    const wainscotMat = makeMaterial('dr_wainscot_mat', '#6e5646', null, [0.006, 0.005, 0.004]);
    wainscotMat.diffuseTexture = wainscotTex;

    const trimMat = makeMaterial('dr_trim_mat', '#1a120e');
    trimMat._needsFallbackWood = false;
    trimMat.metallicTexture = null;
    trimMat.roughness = 0.90;
    trimMat.specularIntensity = 0.08;
    trimMat.environmentIntensity = 0.18;

    const cubicleDoorMat = makeMaterial('dr_cubicle_door_mat', '#8a6c58', null, [0.008, 0.006, 0.004]);
    cubicleDoorMat.diffuseTexture = doorPanelTex;

    const brassMat = makeMaterial('dr_brass_mat', '#9d7c43', null, [0.14, 0.11, 0.06]);

    const woodMat = makeMaterial('dr_wood_mat', '#745640', null, [0.01, 0.008, 0.006]);
    woodMat.diffuseTexture = vanityWoodTex;
    woodMat.bumpTexture = vanityWoodNormTex;
    woodMat.bumpTexture.level = 0.08;

    const woodDarkMat = makeMaterial('dr_wood_dark_mat', '#5d4232', null, [0.008, 0.006, 0.004]);
    woodDarkMat.diffuseTexture = audWoodTex;

    const rackMetalMat = makeMaterial('dr_rack_metal_mat', '#8e96a2', null, [0.025, 0.025, 0.03]);
    rackMetalMat.diffuseTexture = rackMetalTex;

    const clothBurgundyMat = makeMaterial('dr_cloth_burgundy_mat', '#94646c', null, [0, 0, 0]);
    clothBurgundyMat.diffuseTexture = curtainDiffTex;
    clothBurgundyMat.bumpTexture = curtainNormTex;
    clothBurgundyMat.bumpTexture.level = 0.14;

    const clothSlateMat = makeMaterial('dr_cloth_slate_mat', '#566276', null, [0, 0, 0]);
    clothSlateMat.diffuseTexture = seatVelvetTex;

    const clothOliveMat = makeMaterial('dr_cloth_olive_mat', '#6d6b4d', null, [0, 0, 0]);
    clothOliveMat.diffuseTexture = curtainDiffTex;
    clothOliveMat.bumpTexture = curtainNormTex;
    clothOliveMat.bumpTexture.level = 0.14;

    const lampShadeOnMat = makeMaterial('dr_lamp_shade_on_mat', '#ecc982', '#d2a152', [0, 0, 0]);
    const lampShadeOffMat = makeMaterial('dr_lamp_shade_off_mat', '#4a423a', null, [0, 0, 0]);
    const lampStemMat = makeMaterial('dr_lamp_stem_mat', '#2b2420');
    const vanityGlassMat = makeMaterial('dr_vanity_glass_mat', '#c6d4de', '#090c10', [0.08, 0.09, 0.1]);
    vanityGlassMat.diffuseTexture = vanityGlassTex;

    // --- Vật liệu tách riêng từng điểm tương tác & 2 cửa thoát (tránh loang highlight sang 12 cửa ô) ---
    const exitBsLeafMat = makeMaterial('dr_exit_bs_leaf_mat', '#9a7459', null, [0.01, 0.008, 0.006]);
    exitBsLeafMat.diffuseTexture = doorPanelTex;
    const exitBsBrassMat = makeMaterial('dr_exit_bs_brass_mat', '#ad8849', null, [0.16, 0.13, 0.07]);

    const exitOfficePlugLeafMat = makeMaterial('dr_office_door_plug_leaf_mat', '#a6685a', null, [0.01, 0.008, 0.006]);
    exitOfficePlugLeafMat.diffuseTexture = doorPanelTex;
    const exitOfficePlugBrassMat = makeMaterial('dr_office_door_plug_brass_mat', '#ad8849', null, [0.16, 0.13, 0.07]);

    const photoFrameMat = makeMaterial('dr_photo_frame_mat', '#6e4e38', null, [0.01, 0.008, 0.006]);
    photoFrameMat.diffuseTexture = audWoodTex;
    const photoPaperMat = makeMaterial('dr_photo_paper_mat', '#ede4d2', '#201a12', [0, 0, 0]);
    photoPaperMat.diffuseTexture = castPhotoTex;

    const schedBoardMat = makeMaterial('dr_sched_board_mat', '#74543c', null, [0.008, 0.006, 0.004]);
    schedBoardMat.diffuseTexture = vanityWoodTex;
    const schedPaperMat = makeMaterial('dr_sched_paper_mat', '#f0e7d4', '#261e12', [0, 0, 0]);
    schedPaperMat.diffuseTexture = scheduleTex;
    const schedClipMat = makeMaterial('dr_sched_clip_mat', '#a68244', null, [0.15, 0.12, 0.07]);

    const patchWallMat = makeMaterial('dr_patch_wall_mat', '#9c9086', null, [0, 0, 0]);
    patchWallMat.diffuseTexture = plasterPatchTex;
    const chalkLineMat = makeMaterial('dr_chalk_line_mat', '#f4ede0', '#605848', [0, 0, 0]);
    chalkLineMat.roughness = 0.95;

    const mirrorFrameMat = makeMaterial('dr_mirror_frame_mat', '#4c3424', null, [0.01, 0.008, 0.006]);
    mirrorFrameMat.diffuseTexture = audWoodTex;
    const mirrorGlassMat = makeMaterial('dr_mirror_glass_mat', '#dcebf5', '#121e28', [0.12, 0.15, 0.18]);
    mirrorGlassMat.diffuseTexture = crackedMirrorTex;
    const mirrorSeamGlowMat = makeMaterial('dr_mirror_seam_glow_mat', '#3a6f8a', '#24526a', [0, 0, 0], 0.65, { skipEmissiveBoost: true });
    mirrorSeamGlowMat.emissiveIntensity = 0.6;

    const portalFrameMat = makeMaterial('dr_room13_frame_mat', '#14171d');
    const portalVoidMat = makeMaterial('dr_room13_void_mat', '#020408', '#040b14', [0, 0, 0]);
    portalVoidMat.metadata = { skipEmissiveBoost: true };

    // --- Khối bao hành lang 12.80 × 3.40 × 3.10 m ---
    const wallUV = (size, uOffset) =>
      makeWorldBoxUVs(size, 2.8, height - wh, { vMin: -wh / (height - wh), vMax: 1.0, uOffset });

    makeBox('dr_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, {
      checkCollisions: true,
      wrap: true,
      topBaseAt: 1,
    });
    makeBox('dr_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, {
      checkCollisions: true,
      wrap: true,
    });

    const westDepth = 0.1;
    const westX = xMin - westDepth / 2;
    const eastDepth = seamlessRoom13 ? 0.1 : t;
    const eastX = xMax + eastDepth / 2;
    const snXStart = xMin - westDepth;
    const snXEnd = seamlessRoom13 ? xMax + eastDepth : xMax + t;
    const snSize = { x: snXEnd - snXStart, y: height, z: t };
    const snCx = (snXStart + snXEnd) / 2;
    {
      const bsCfg = DRESSING_CONFIG.doors.backstage;
      const bsZ0 = bsCfg.z - bsCfg.width / 2;
      const bsZ1 = bsCfg.z + bsCfg.width / 2;
      const westSegUV = (segZ0, segZ1, segY0, segY1) =>
        makeWorldBoxUVs(
          { x: westDepth, y: segY1 - segY0, z: segZ1 - segZ0 },
          2.8,
          height - wh,
          {
            vMin: (segY0 - wh) / (height - wh),
            vMax: (segY1 - wh) / (height - wh),
            uOffset: 0.13 + (segZ0 - zMin) / 2.8,
          }
        );

      makeBox(
        'dr_wall_west_south',
        { x: westDepth, y: height, z: bsZ0 - zMin },
        { x: westX, y: cy, z: (zMin + bsZ0) / 2 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: westSegUV(zMin, bsZ0, yMin, yMax) }
      );
      makeBox(
        'dr_wall_west_north',
        { x: westDepth, y: height, z: zMax - bsZ1 },
        { x: westX, y: cy, z: (bsZ1 + zMax) / 2 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: westSegUV(bsZ1, zMax, yMin, yMax) }
      );
      const bsLintelH = yMax - bsCfg.height;
      makeBox(
        'dr_wall_west_lintel',
        { x: westDepth, y: bsLintelH, z: bsCfg.width },
        { x: westX, y: bsCfg.height + bsLintelH / 2, z: bsCfg.z },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: westSegUV(bsZ0, bsZ1, bsCfg.height, yMax) }
      );
    }
    let mirrorDoorCollider = null;
    if (seamlessRoom13) {
      const r13Cfg = DRESSING_CONFIG.doors.room13;
      const doorW = r13Cfg.width;
      const doorHalfW = doorW / 2;
      const doorH = r13Cfg.height;
      const eastSegmentUV = (segZ0, segZ1, segY0, segY1) =>
        makeWorldBoxUVs(
          { x: eastDepth, y: segY1 - segY0, z: segZ1 - segZ0 },
          2.8,
          height - wh,
          {
            vMin: (segY0 - wh) / (height - wh),
            vMax: (segY1 - wh) / (height - wh),
            uOffset: 0.57 + (segZ0 - zMin) / 2.8,
          }
        );

      makeBox(
        'dr_wall_east_south',
        { x: eastDepth, y: height, z: -doorHalfW - zMin },
        { x: eastX, y: cy, z: (zMin - doorHalfW) / 2 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: eastSegmentUV(zMin, -doorHalfW, yMin, yMax) }
      );
      makeBox(
        'dr_wall_east_north',
        { x: eastDepth, y: height, z: zMax - doorHalfW },
        { x: eastX, y: cy, z: (doorHalfW + zMax) / 2 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: eastSegmentUV(doorHalfW, zMax, yMin, yMax) }
      );
      const lintelH = yMax - doorH;
      makeBox(
        'dr_wall_east_lintel',
        { x: eastDepth, y: lintelH, z: doorW },
        { x: eastX, y: doorH + lintelH / 2, z: 0 },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: eastSegmentUV(-doorHalfW, doorHalfW, doorH, yMax) }
      );

      // Mảnh bịt tạm hốc tường Đông khi Phòng 13 chưa nạp.
      wallPlug = createWallPlug(
        makeBox,
        'dr_wall_east_plug',
        { x: eastDepth, y: doorH, z: doorW },
        { x: eastX, y: doorH / 2, z: 0 },
        wallMat,
        { wrap: true, faceUV: eastSegmentUV(-doorHalfW, doorHalfW, yMin, doorH) }
      );

      const portalId = 'door_dressing_to_room13';
      makeBox(`${portalId}_jamb_s`, { x: 0.22, y: doorH, z: 0.032 }, { x: 12.9, y: doorH / 2, z: -doorHalfW - 0.014 }, trimMat, {
        isPickable: false,
        inkEdges: 0.7,
      });
      makeBox(`${portalId}_jamb_n`, { x: 0.22, y: doorH, z: 0.032 }, { x: 12.9, y: doorH / 2, z: doorHalfW + 0.014 }, trimMat, {
        isPickable: false,
        inkEdges: 0.7,
      });
      makeBox(`${portalId}_jamb_t`, { x: 0.22, y: 0.036, z: doorW + 0.064 }, { x: 12.9, y: doorH + 0.016, z: 0 }, trimMat, {
        isPickable: false,
        inkEdges: 0.7,
      });
      makeBox(`${portalId}_sill`, { x: 0.2, y: 0.008, z: doorW }, { x: 12.9, y: 0.004, z: 0 }, trimMat, {
        checkCollisions: false,
        isPickable: false,
      });
      const floorBridge = makeBox(`${portalId}_floor_bridge`, { x: 0.36, y: t, z: 1.5 }, { x: 12.9, y: yMin - t / 2, z: 0 }, trimMat, {
        checkCollisions: true,
        isPickable: false,
      });
      floorBridge.isVisible = false;
      floorBridge.metadata = { isCollider: true };

      mirrorDoorCollider = makeBox(`${portalId}_collider`, { x: 0.16, y: doorH, z: 1.08 }, { x: 12.88, y: doorH / 2, z: 0 }, trimMat, {
        checkCollisions: true,
        isPickable: false,
      });
      mirrorDoorCollider.isVisible = false;
      mirrorDoorCollider.metadata = { isCollider: true };
    } else {
      makeBox('dr_wall_east', weSize, { x: xMax + t / 2, y: cy, z: cz }, wallMat, {
        checkCollisions: true,
        wrap: true,
        faceUV: wallUV(weSize, 0.57),
      });
    }
    // Khoét tường Nam khớp lỗ cửa Văn phòng x ∈ [0.80, 1.70], y ∈ [0, 2.10]
    {
      const southDepth = 0.1;
      const southZ = zMin - southDepth / 2;
      const offCfg = DRESSING_CONFIG.doors.office;
      const offX0 = offCfg.x - offCfg.width / 2;
      const offX1 = offCfg.x + offCfg.width / 2;
      const southXStart = xMin - westDepth;
      const southXEnd = seamlessRoom13 ? xMax + eastDepth : xMax + t;
      const southSegmentUV = (segX0, segX1, segY0, segY1) =>
        makeWorldBoxUVs(
          { x: segX1 - segX0, y: segY1 - segY0, z: southDepth },
          2.8,
          height - wh,
          {
            vMin: (segY0 - wh) / (height - wh),
            vMax: (segY1 - wh) / (height - wh),
            uOffset: 0.29 + (segX0 - southXStart) / 2.8,
          }
        );

      makeBox(
        'dr_wall_south_west',
        { x: offX0 - southXStart, y: height, z: southDepth },
        { x: (southXStart + offX0) / 2, y: cy, z: southZ },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: southSegmentUV(southXStart, offX0, yMin, yMax) }
      );
      makeBox(
        'dr_wall_south_east',
        { x: southXEnd - offX1, y: height, z: southDepth },
        { x: (offX1 + southXEnd) / 2, y: cy, z: southZ },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: southSegmentUV(offX1, southXEnd, yMin, yMax) }
      );
      const offLintelH = yMax - offCfg.height;
      makeBox(
        'dr_wall_south_lintel',
        { x: offCfg.width, y: offLintelH, z: southDepth },
        { x: offCfg.x, y: offCfg.height + offLintelH / 2, z: southZ },
        wallMat,
        { checkCollisions: true, wrap: true, faceUV: southSegmentUV(offX0, offX1, offCfg.height, yMax) }
      );
    }
    makeBox('dr_wall_north', snSize, { x: snCx, y: cy, z: zMax + t / 2 }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: wallUV(snSize, 0.71),
    });

    // Thảm chạy dọc hành lang (11.4 × 1.16 × 0.01 m; topBaseAt=2 -> viền CLAMP ngang Z, dải WRAP dọc X)
    makeBox('dr_runner_rug', { x: 11.4, y: 0.01, z: 1.16 }, { x: 6.3, y: 0.005, z: 0.0 }, rugMat, {
      wrap: true,
      topBaseAt: 2,
      inkEdges: 0.5,
    });

    // Lam chân tường ngắt gọn tại cửa thoát & 12 ô phòng hóa trang
    const { addSegmentedWainscot } = createWainscotBuilder(makeBox, {
      height: wh,
      panelMat: wainscotMat,
      trimMat,
      tileW: wh * 2,
    });

    const halfCubFrame = DRESSING_CONFIG.cubicleDoor.frameWidth / 2;
    const cubicleGaps = DRESSING_CONFIG.cubicleX.map((x) => [x - halfCubFrame, x + halfCubFrame]);
    const officeGap = [
      DRESSING_CONFIG.doors.office.x - (DRESSING_CONFIG.doors.office.width + 0.18) / 2,
      DRESSING_CONFIG.doors.office.x + (DRESSING_CONFIG.doors.office.width + 0.18) / 2,
    ];
    const bsGap = [
      DRESSING_CONFIG.doors.backstage.z - (DRESSING_CONFIG.doors.backstage.width + 0.18) / 2,
      DRESSING_CONFIG.doors.backstage.z + (DRESSING_CONFIG.doors.backstage.width + 0.18) / 2,
    ];
    const mirrorGap = [-0.64, 0.64];

    addSegmentedWainscot('dr_ws_west', xMin + 0.015, zMin, zMax, [bsGap], 'z');
    addSegmentedWainscot('dr_ws_east', xMax - 0.015, zMin, zMax, [mirrorGap], 'z');
    addSegmentedWainscot('dr_ws_north', zMax - 0.015, xMin, xMax, cubicleGaps, 'x');
    addSegmentedWainscot('dr_ws_south', zMin + 0.015, xMin, xMax, [officeGap, ...cubicleGaps], 'x');

    // Phào trần & 3 dầm trần nhẹ
    addRoomCrown(makeBox, 'dr', DRESSING_CONFIG.bounds, trimMat, { depth: 0.08, height: 0.12, inkEdges: 0.6 });
    for (const bx of [2.0, 6.0, 10.0]) {
      makeBox(`dr_beam_${bx}`, { x: 0.16, y: 0.14, z: depth }, { x: bx, y: yMax - 0.07, z: cz }, trimMat, { inkEdges: 0.65 });
    }

    // 3 chao đèn trần trang trí (2 đầu sáng ứng với 2 PointLight; chao giữa mờ tắt).
    addPendant(scene, track, 'dr_pendant_west', DRESSING_CONFIG.lights.westLight, yMax, {
      stemMat: lampStemMat,
      shadeMat: lampShadeOnMat,
    });
    addPendant(scene, track, 'dr_pendant_mid', { x: 7.1, y: 2.86, z: 0.0 }, yMax, {
      stemMat: lampStemMat,
      shadeMat: lampShadeOffMat,
    });
    addPendant(scene, track, 'dr_pendant_east', DRESSING_CONFIG.lights.eastLight, yMax, {
      stemMat: lampStemMat,
      shadeMat: lampShadeOnMat,
    });

    // --- Đủ 12 cửa/ô phòng hóa trang (Prompt 33: 3 sắc gỗ vi biến chống copy-paste + tay nắm tròn cổ + phào đầu cửa) ---
    {
      const cd = DRESSING_CONFIG.cubicleDoor;
      const plateAtlasTex = createNumberPlateAtlasTexture(scene, textures);
      const plateMat = makeMaterial('dr_plate_mat', '#f0e2c0', '#1c1408', [0.14, 0.11, 0.06]);
      plateMat.diffuseTexture = plateAtlasTex;

      // 3 subtle aged-wood tonal variations across cubicles so 12 doors never look stamped identically
      const doorVariants = [
        cubicleDoorMat,
        (() => {
          const m = makeMaterial('dr_cubicle_door_var1', '#7d5f4a', null, [0.01, 0.008, 0.006]);
          m.diffuseTexture = doorPanelTex;
          return m;
        })(),
        (() => {
          const m = makeMaterial('dr_cubicle_door_var2', '#6a4f3d', null, [0.01, 0.008, 0.006]);
          m.diffuseTexture = doorPanelTex;
          return m;
        })(),
      ];

      DRESSING_CONFIG.cubicleX.forEach((x, idx) => {
        const sides = [
          { num: idx * 2 + 1, wallZ: zMax, inward: -1 },
          { num: idx * 2 + 2, wallZ: zMin, inward: 1 },
        ];
        for (const side of sides) {
          const prefix = `dr_cubicle_${side.num}`;
          const doorMat = doorVariants[(side.num * 5 + idx) % doorVariants.length];

          makeBox(`${prefix}_frame`, { x: cd.frameWidth, y: cd.frameHeight, z: 0.06 }, { x, y: cd.frameHeight / 2, z: side.wallZ + side.inward * 0.03 }, trimMat, {
            inkEdges: 0.65,
          });
          // Sleek flush dark walnut header trim above each cubicle doorframe (never flares white under overhead pendants)
          makeBox(`${prefix}_header`, { x: cd.frameWidth + 0.04, y: 0.045, z: 0.042 }, { x, y: cd.frameHeight + 0.022, z: side.wallZ + side.inward * 0.021 }, trimMat);
          makeBox(`${prefix}_leaf`, { x: cd.width, y: cd.height, z: 0.04 }, { x, y: cd.height / 2, z: side.wallZ + side.inward * 0.055 }, doorMat, {
            wrap: true,
            inkEdges: 0.55,
          });
          // Sculpted brass backplate + round doorknob instead of tiny yellow cube
          makeBox(`${prefix}_rosette`, { x: 0.034, y: 0.11, z: 0.01 }, { x: x + 0.27, y: 0.98, z: side.wallZ + side.inward * 0.078 }, brassMat);
          const knob = CreateSphere(`${prefix}_knob`, { diameter: 0.042, segments: 10 }, scene);
          knob.position.set(x + 0.27, 0.98, side.wallZ + side.inward * 0.105);
          knob.material = brassMat;
          knob.isPickable = false;
          knob.checkCollisions = false;
          track(knob);

          makeBox(`${prefix}_plate`, { x: 0.16, y: 0.08, z: 0.015 }, { x, y: 1.62, z: side.wallZ + side.inward * 0.08 }, plateMat, {
            wrap: true,
            faceUV: getNumberPlateFaceUV(side.num),
          });
        }
      });
    }

    // Prompt 10, 39, 70 & 90: Dressing corridor volumetric pools, catenary overhead cable, VN switch, grime & dust motes
    {
      extraDisposables.push(
        createVolumetricCone(scene, {
          name: 'dr_west_vol_cone',
          parent: root,
          position: { x: DRESSING_CONFIG.lights.westLight.x, y: 1.62, z: 0 },
          topDiameter: 0.34,
          bottomDiameter: 3.1,
          height: 2.55,
          color: '#ffce80',
          opacity: 0.10,
        })
      );
      extraDisposables.push(
        createVolumetricCone(scene, {
          name: 'dr_east_vol_cone',
          parent: root,
          position: { x: DRESSING_CONFIG.lights.eastLight.x, y: 1.62, z: 0 },
          topDiameter: 0.34,
          bottomDiameter: 3.1,
          height: 2.55,
          color: '#f5be74',
          opacity: 0.095,
        })
      );
      const drDustEmitter = new TransformNode('dr_dust_emitter', scene);
      drDustEmitter.parent = root;
      drDustEmitter.position.set(6.4, 1.75, 0);
      childNodes.push(drDustEmitter);
      const drDust = createRoomDustMotes(scene, {
        name: 'dr_dust',
        emitter: drDustEmitter,
        minEmitBox: new Vector3(-5.2, -0.9, -1.2),
        maxEmitBox: new Vector3(5.2, 0.9, 1.2),
        capacity: 110,
        emitRate: 14,
        minSize: 0.011,
        maxSize: 0.028,
        reducedMotion,
      });
      drDust.ps.isLocal = true;
      extraDisposables.push(drDust);

      const drWireMat = makeMaterial('dr_overhead_cable_mat', '#161515');
      const drConduitMat = makeMaterial('dr_vn_conduit_metal', '#2a2d32');
      const drBakeliteMat = makeMaterial('dr_vn_bakelite_box', '#171514');
      addCatenaryCable(scene, track, 'dr_ceil_cable_1', { x: 2.0, y: yMax - 0.14, z: 0.45 }, { x: 6.0, y: yMax - 0.14, z: 0.45 }, drWireMat, { sag: 0.16, radius: 0.009 });
      addCatenaryCable(scene, track, 'dr_ceil_cable_2', { x: 6.0, y: yMax - 0.14, z: 0.45 }, { x: 10.0, y: yMax - 0.14, z: 0.45 }, drWireMat, { sag: 0.18, radius: 0.009 });
      addVietnameseWallSwitch(makeBox, 'dr_sw_west', { x: 0.02, y: 1.32, z: -0.78 }, 'x+', {
        metalMat: drConduitMat,
        bakeliteMat: drBakeliteMat,
        brassMat,
        ceilingY: yMax - 0.12,
      });

      const grimeTex = createGrimeStripTexture(scene, 'dr_grime_tex', { maxAlpha: 0.34 }, textures);
      const grimeMat = makeMaterial('dr_grime_mat', '#ffffff', null, [0, 0, 0], 1, { skipEmissiveBoost: true });
      grimeMat.diffuseTexture = grimeTex;
      grimeMat.useAlphaFromDiffuseTexture = true;
      grimeMat.disableDepthWrite = true;
      for (const [tag, gz, rotY] of [['n', zMax - 0.036, 0], ['s', zMin + 0.036, Math.PI]]) {
        const gp = CreatePlane(`dr_grime_${tag}`, { width: width - 0.2, height: 0.28 }, scene);
        gp.position.set(cx, 0.14, gz);
        gp.rotation.y = rotY;
        gp.material = grimeMat;
        gp.isPickable = false;
        gp.checkCollisions = false;
        track(gp);
      }
      addFloorContactShadow(scene, track, makeMaterial, textures, 'dr_rack_shadow', { x: DRESSING_CONFIG.costumeRack.x, y: 0.006, z: DRESSING_CONFIG.costumeRack.z }, 1.25, 0.72, 0.50);
      addFloorContactShadow(scene, track, makeMaterial, textures, 'dr_vanity_shadow', { x: DRESSING_CONFIG.vanity.x, y: 0.006, z: DRESSING_CONFIG.vanity.z }, 2.15, 0.85, 0.52);
    }

    // --- Giá treo trang phục cũ (vách Bắc gần đầu Tây) ---
    {
      const rk = DRESSING_CONFIG.costumeRack;
      const rackCollider = makeBox(
        'dr_costume_rack_collider',
        { x: rk.width, y: rk.height, z: rk.depth },
        { x: rk.x, y: rk.height / 2, z: rk.z },
        rackMetalMat,
        { checkCollisions: true }
      );
      rackCollider.isVisible = false;

      makeBox('dr_rack_post_w', { x: 0.045, y: rk.height, z: 0.045 }, { x: rk.x - rk.width / 2 + 0.04, y: rk.height / 2, z: rk.z }, rackMetalMat, { wrap: true });
      makeBox('dr_rack_post_e', { x: 0.045, y: rk.height, z: 0.045 }, { x: rk.x + rk.width / 2 - 0.04, y: rk.height / 2, z: rk.z }, rackMetalMat, { wrap: true });
      makeBox('dr_rack_bar', { x: rk.width - 0.04, y: 0.045, z: 0.045 }, { x: rk.x, y: rk.height - 0.05, z: rk.z }, rackMetalMat, { wrap: true });
      makeBox('dr_rack_base', { x: rk.width, y: 0.05, z: rk.depth - 0.04 }, { x: rk.x, y: 0.025, z: rk.z }, rackMetalMat, { wrap: true });

      const garments = [
        { dx: -0.28, h: 1.05, mat: clothBurgundyMat },
        { dx: 0.02, h: 1.18, mat: clothSlateMat },
        { dx: 0.3, h: 0.96, mat: clothOliveMat },
      ];
      garments.forEach((g, i) => {
        makeBox(`dr_rack_garment_${i}`, { x: 0.22, y: g.h, z: 0.16 }, { x: rk.x + g.dx, y: rk.height - 0.12 - g.h / 2, z: rk.z }, g.mat, {
          wrap: true,
          inkEdges: 0.55,
        });
      });
    }

    // --- Bàn trang điểm / đạo cụ cuối hành lang (vách Nam) ---
    const van = DRESSING_CONFIG.vanity;
    {
      const topY = van.height;
      const pedH = topY - 0.055;
      const pedSize = { x: 0.36, y: pedH, z: van.depth - 0.06 };
      const pedUV = makeWorldBoxUVs(pedSize, 1.2, pedH, { vMin: 0, vMax: 1 });

      makeBox('dr_vanity_top', { x: van.width, y: 0.055, z: van.depth }, { x: van.x, y: topY - 0.0275, z: van.z }, woodMat, {
        checkCollisions: true,
        wrap: true,
        topBaseAt: 1,
        inkEdges: 0.72,
      });
      makeBox('dr_vanity_ped_w', pedSize, { x: van.x - van.width / 2 + 0.2, y: pedH / 2, z: van.z }, woodDarkMat, {
        checkCollisions: true,
        wrap: true,
        faceUV: pedUV,
        inkEdges: 0.65,
      });
      makeBox('dr_vanity_ped_e', pedSize, { x: van.x + van.width / 2 - 0.2, y: pedH / 2, z: van.z }, woodDarkMat, {
        checkCollisions: true,
        wrap: true,
        faceUV: pedUV,
        inkEdges: 0.65,
      });
      makeBox('dr_vanity_mirror_frame', { x: 1.46, y: 0.92, z: 0.05 }, { x: van.x, y: topY + 0.74, z: zMin + 0.026 }, woodDarkMat, {
        wrap: true,
        inkEdges: 0.65,
      });
      makeBox('dr_vanity_mirror_glass', { x: 1.32, y: 0.78, z: 0.025 }, { x: van.x, y: topY + 0.74, z: zMin + 0.052 }, vanityGlassMat, {
        wrap: true,
        faceUV: boxFaceUV(0),
      });
      for (let i = 0; i < 4; i++) {
        const vBulb = CreateSphere(`dr_vanity_bulb_${i}`, { diameter: 0.052, segments: 10 }, scene);
        vBulb.position.set(van.x - 0.54 + i * 0.36, topY + 1.225, zMin + 0.065);
        vBulb.material = lampShadeOffMat;
        vBulb.isPickable = false;
        vBulb.checkCollisions = false;
        track(vBulb);
      }
      const stoolSeat = CreateCylinder('dr_vanity_stool_seat', { diameter: 0.34, height: 0.05, tessellation: 12 }, scene);
      stoolSeat.position.set(van.x - 0.05, 0.44, van.z + 0.16);
      stoolSeat.material = woodMat;
      stoolSeat.checkCollisions = false;
      stoolSeat.isPickable = false;
      track(stoolSeat);
      const stoolLeg = CreateCylinder('dr_vanity_stool_leg', { diameter: 0.06, height: 0.42, tessellation: 10 }, scene);
      stoolLeg.position.set(van.x - 0.05, 0.21, van.z + 0.16);
      stoolLeg.material = woodDarkMat;
      stoolLeg.checkCollisions = false;
      stoolLeg.isPickable = false;
      track(stoolLeg);
    }

    // --- Hotspot 1: dr_photo (Ảnh đội diễn tạm sepia DynamicTexture 14/11/2013) ---
    {
      const id = 'dr_photo';
      const label = 'Ảnh đội diễn';
      const promptText = 'Xem Ảnh đội diễn (14/11/2013)';
      const px = 10.65;
      const py = 0.87;
      const pz = -1.3;
      const frame = makeBox(id, { x: 0.26, y: 0.2, z: 0.03 }, { x: px, y: py, z: pz }, photoFrameMat, {
        wrap: true,
        inkEdges: 0.65,
      });
      frame.rotation.x = 0.18;
      frame.rotation.y = 0.22;
      tagInteractable(frame, id, label, promptText);

      const paper = makeBox(`${id}_paper`, { x: 0.22, y: 0.16, z: 0.015 }, { x: px, y: py, z: pz + 0.016 }, photoPaperMat, {
        wrap: true,
        faceUV: boxFaceUV(0),
      });
      paper.rotation.x = 0.18;
      paper.rotation.y = 0.22;
      tagInteractable(paper, id, label, promptText);
      interactables.push({ id, label });
    }

    // --- Hotspot 2: dr_schedule (Lịch tập có chữ Vân — ev_rehearsal_schedule) ---
    {
      const id = 'dr_schedule';
      const label = 'Lịch tập có chữ Vân';
      const promptText = 'Xem Lịch tập có chữ Vân';
      const sx = 11.62;
      const sy = 0.8;
      const sz = -1.28;
      const board = makeBox(id, { x: 0.34, y: 0.024, z: 0.26 }, { x: sx, y: sy, z: sz }, schedBoardMat, {
        wrap: true,
        inkEdges: 0.6,
      });
      board.rotation.y = -0.18;
      tagInteractable(board, id, label, promptText);

      const sheet = makeBox(`${id}_sheet`, { x: 0.29, y: 0.014, z: 0.21 }, { x: sx, y: sy + 0.014, z: sz }, schedPaperMat, {
        wrap: true,
        topBaseAt: 0,
        faceUV: boxFaceUV(4),
      });
      sheet.rotation.y = -0.18;
      tagInteractable(sheet, id, label, promptText);

      const clip = makeBox(`${id}_clip`, { x: 0.09, y: 0.012, z: 0.022 }, { x: sx, y: sy + 0.022, z: sz + 0.11 }, schedClipMat);
      clip.rotation.y = -0.18;
      tagInteractable(clip, id, label, promptText);
      interactables.push({ id, label });
    }

    // --- Hotspot 3: dr_wall (Đối chiếu bản vẽ tường — đáy >= 1.10 m, phủ mảng vữa vá nhẹ) ---
    const wallMeshes = [];
    {
      const id = 'dr_wall';
      const label = 'Đối chiếu bản vẽ tường';
      const bw = DRESSING_CONFIG.blueprintWall;
      const addWallPart = (mesh) => {
        tagInteractable(mesh, id, label, 'Kiểm tra bức tường cuối hành lang');
        wallMeshes.push(mesh);
        return mesh;
      };
      addWallPart(
        makeBox(id, { x: bw.width, y: bw.height, z: 0.022 }, { x: bw.x, y: bw.y, z: bw.z + 0.01 }, patchWallMat, {
          wrap: true,
          faceUV: boxFaceUV(1),
          inkEdges: 0.72,
        })
      );
      // Legible hand-drawn dusty chalk measurement ticks flush against patched plaster
      addWallPart(
        makeBox(`${id}_mark_h`, { x: bw.width - 0.18, y: 0.024, z: 0.010 }, { x: bw.x, y: bw.y - 0.16, z: bw.z - 0.008 }, chalkLineMat)
      );
      addWallPart(
        makeBox(`${id}_mark_l`, { x: 0.024, y: 0.22, z: 0.010 }, { x: bw.x - bw.width / 2 + 0.09, y: bw.y - 0.16, z: bw.z - 0.008 }, chalkLineMat)
      );
      addWallPart(
        makeBox(`${id}_mark_r`, { x: 0.024, y: 0.22, z: 0.010 }, { x: bw.x + bw.width / 2 - 0.09, y: bw.y - 0.16, z: bw.z - 0.008 }, chalkLineMat)
      );
      interactables.push({ id, label });
    }

    // --- Hotspot 4: door_dressing_to_room13 (Cổng ẩn sau gương trên vách Đông) ---
    const room13PortalMeshes = [];
    {
      const id = 'door_dressing_to_room13';
      const label = 'Lối vào Phòng 13 (00:13)';
      const cfg = DRESSING_CONFIG.doors.room13;
      const addPortal = (mesh) => {
        tagInteractable(mesh, id, label, 'Lối vào Phòng 13 (00:13)');
        room13PortalMeshes.push(mesh);
        return mesh;
      };
      const jambW = 0.08;
      const headerH = 0.08;
      const frameH = cfg.height + headerH;
      if (seamlessRoom13) {
        // Giữ khung trang trí sát mặt Đông (x ∈ [12.75, 12.79]), không tạo void chắn lỗ.
        makeBox(`${id}_frame_s`, { x: 0.04, y: frameH, z: jambW }, { x: 12.77, y: frameH / 2, z: cfg.z - cfg.width / 2 - jambW / 2 }, portalFrameMat, {
          isPickable: false,
          checkCollisions: false,
          inkEdges: 0.78,
        });
        makeBox(`${id}_frame_n`, { x: 0.04, y: frameH, z: jambW }, { x: 12.77, y: frameH / 2, z: cfg.z + cfg.width / 2 + jambW / 2 }, portalFrameMat, {
          isPickable: false,
          checkCollisions: false,
          inkEdges: 0.78,
        });
        makeBox(`${id}_frame_t`, { x: 0.04, y: headerH, z: cfg.width }, { x: 12.77, y: cfg.height + headerH / 2, z: cfg.z }, portalFrameMat, {
          isPickable: false,
          checkCollisions: false,
          inkEdges: 0.78,
        });
      } else {
        addPortal(
          makeBox(`${id}_frame_s`, { x: 0.06, y: frameH, z: jambW }, { x: cfg.x - 0.01, y: frameH / 2, z: cfg.z - cfg.width / 2 - jambW / 2 }, portalFrameMat, {
            inkEdges: 0.78,
          })
        );
        addPortal(
          makeBox(`${id}_frame_n`, { x: 0.06, y: frameH, z: jambW }, { x: cfg.x - 0.01, y: frameH / 2, z: cfg.z + cfg.width / 2 + jambW / 2 }, portalFrameMat, {
            inkEdges: 0.78,
          })
        );
        addPortal(
          makeBox(`${id}_frame_t`, { x: 0.06, y: headerH, z: cfg.width }, { x: cfg.x - 0.01, y: cfg.height + headerH / 2, z: cfg.z }, portalFrameMat, {
            inkEdges: 0.78,
          })
        );
        addPortal(
          makeBox(id, { x: 0.04, y: cfg.height, z: cfg.width }, { x: cfg.x + 0.005, y: cfg.y, z: cfg.z }, portalVoidMat)
        );
        interactables.push({ id, label });
      }
    }

    // --- Hotspot 5: dr_mirror (Tủ gương ố bạc nứt chéo, width=1.06, openOffsetZ=1.12) ---
    const mirrorPanelRoot = new TransformNode('dr_mirror_panel_root', scene);
    mirrorPanelRoot.parent = root;
    childNodes.push(mirrorPanelRoot);
    const mirrorMeshes = [];
    let mirrorSeamGlow = null;
    {
      const id = 'dr_mirror';
      const label = 'Chiếc gương nứt';
      const mc = DRESSING_CONFIG.mirror;
      const addMirror = (mesh) => {
        tagInteractable(mesh, id, label, 'Kiểm tra chiếc gương nứt');
        mirrorMeshes.push(mesh);
        return mesh;
      };
      addMirror(
        makeBox(`${id}_frame`, { x: 0.06, y: mc.height, z: mc.width }, { x: mc.x, y: mc.y, z: mc.z }, mirrorFrameMat, {
          parent: mirrorPanelRoot,
          wrap: true,
          inkEdges: 0.8,
        })
      );
      addMirror(
        makeBox(id, { x: 0.03, y: mc.height - 0.18, z: mc.width - 0.18 }, { x: mc.x - 0.03, y: mc.y, z: mc.z }, mirrorGlassMat, {
          parent: mirrorPanelRoot,
          wrap: true,
          faceUV: boxFaceUV(3),
        })
      );

      // Khe sáng lạnh chạy dọc cạnh tủ gương khi đã giải bản vẽ (tách khỏi mirrorPanelRoot, ẩn khi đã mở)
      mirrorSeamGlow = makeBox(
        `${id}_seam_glow`,
        { x: 0.018, y: mc.height - 0.1, z: 0.035 },
        { x: mc.x - 0.015, y: mc.y, z: mc.z - mc.width / 2 - 0.01 },
        mirrorSeamGlowMat
      );
      addMirror(mirrorSeamGlow);
      interactables.push({ id, label });
    }

    // --- Dựng khung rỗng + plug tương tác cho cửa Tây về Hậu trường & cửa Nam về Văn phòng ---
    {
      const id = 'door_dressing_to_bs';
      const label = 'Cửa về Hậu trường';
      const promptText = 'Mở cửa về Hậu trường';
      const cfg = DRESSING_CONFIG.doors.backstage;
      const halfW = cfg.width / 2;

      makeBox(`${id}_trim_s`, { x: 0.05, y: cfg.height + 0.1, z: 0.09 }, { x: xMin + 0.025, y: (cfg.height + 0.1) / 2, z: cfg.z - halfW - 0.045 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.75 });
      makeBox(`${id}_trim_n`, { x: 0.05, y: cfg.height + 0.1, z: 0.09 }, { x: xMin + 0.025, y: (cfg.height + 0.1) / 2, z: cfg.z + halfW + 0.045 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.75 });
      makeBox(`${id}_trim_t`, { x: 0.06, y: 0.1, z: cfg.width + 0.18 }, { x: xMin + 0.03, y: cfg.height + 0.05, z: cfg.z }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.75 });

      const plugRoot = new TransformNode('dr_backstage_door_plug_root', scene);
      plugRoot.parent = root;
      childNodes.push(plugRoot);

      const plugLeaf = makeBox(
        'dr_backstage_door_plug',
        { x: 0.1, y: cfg.height, z: cfg.width },
        { x: -0.05, y: cfg.height / 2, z: cfg.z },
        exitBsLeafMat,
        { parent: plugRoot, wrap: true, checkCollisions: true, isPickable: true, inkEdges: 0.7 }
      );
      tagInteractable(plugLeaf, id, label, promptText);

      // Tay nắm phía Nam (-0.32) đồng bộ mặt bản lề Bắc của door_bs_to_dressing.
      const plugHandle = makeBox(
        'dr_backstage_door_plug_handle',
        { x: 0.05, y: 0.05, z: 0.05 },
        { x: 0.025, y: 1.0, z: cfg.z - 0.32 },
        exitBsBrassMat,
        { parent: plugRoot, isPickable: true }
      );
      tagInteractable(plugHandle, id, label, promptText);

      const plugMeshes = [plugLeaf, plugHandle];
      setBackstageDoorPlug = (enabled) => {
        const on = Boolean(enabled);
        plugRoot.setEnabled(on);
        for (const m of plugMeshes) {
          m.setEnabled(on);
          m.isPickable = on;
          m.checkCollisions = on && m === plugLeaf;
        }
      };
      setBackstageDoorPlug(true);
      interactables.push({ id, label });
    }
    {
      const id = 'door_dressing_to_office';
      const label = 'Cửa Văn phòng giám đốc';
      const promptText = 'Mở cửa Văn phòng giám đốc';
      const cfg = DRESSING_CONFIG.doors.office;

      makeBox(`${id}_trim_l`, { x: 0.09, y: cfg.height + 0.1, z: 0.05 }, { x: cfg.x - cfg.width / 2 - 0.045, y: (cfg.height + 0.1) / 2, z: zMin + 0.025 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.75 });
      makeBox(`${id}_trim_r`, { x: 0.09, y: cfg.height + 0.1, z: 0.05 }, { x: cfg.x + cfg.width / 2 + 0.045, y: (cfg.height + 0.1) / 2, z: zMin + 0.025 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.75 });
      makeBox(`${id}_trim_t`, { x: cfg.width + 0.18, y: 0.1, z: 0.06 }, { x: cfg.x, y: cfg.height + 0.05, z: zMin + 0.03 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.75 });

      const plugRoot = new TransformNode('dr_office_door_plug_root', scene);
      plugRoot.parent = root;
      childNodes.push(plugRoot);

      const plugLeaf = makeBox(
        'dr_office_door_plug_leaf',
        { x: cfg.width, y: cfg.height, z: 0.1 },
        { x: cfg.x, y: cfg.height / 2, z: -1.75 },
        exitOfficePlugLeafMat,
        { parent: plugRoot, wrap: true, checkCollisions: true, isPickable: true, inkEdges: 0.7 }
      );
      tagInteractable(plugLeaf, id, label, promptText);

      const plugHandle = makeBox(
        'dr_office_door_plug_handle',
        { x: 0.05, y: 0.05, z: 0.05 },
        { x: cfg.x - 0.32, y: 1.0, z: -1.675 },
        exitOfficePlugBrassMat,
        { parent: plugRoot, isPickable: true }
      );
      tagInteractable(plugHandle, id, label, promptText);

      const plugMeshes = [plugLeaf, plugHandle];
      setOfficeDoorPlug = (enabled) => {
        const on = Boolean(enabled);
        plugRoot.setEnabled(on);
        for (const m of plugMeshes) {
          m.setEnabled(on);
          m.isPickable = on;
          m.checkCollisions = on && m === plugLeaf;
        }
      };
      setOfficeDoorPlug(true);
      interactables.push({ id, label });
    }

    let blueprintSolvedCached = Boolean(options.blueprintSolved);
    let canOpenHiddenDoorCached = Boolean(options.canOpenHiddenDoor);
    let mirrorTargetOpen = false;
    let mirrorProgress = 0;
    const mirrorDuration = reducedMotion ? 0.15 : 0.65;

    const applyMirrorPosition = (progress) => {
      const eased = progress * progress * (3 - 2 * progress);
      mirrorPanelRoot.position.z = DRESSING_CONFIG.mirror.openOffsetZ * eased;
    };

    const updateMirrorVisuals = () => {
      const opened = seamlessRoom13 ? mirrorTargetOpen : mirrorProgress > 0.5;
      if (mirrorSeamGlow) {
        mirrorSeamGlow.setEnabled(Boolean(blueprintSolvedCached && !opened));
      }
      const mirrorPrompt = opened
        ? seamlessRoom13
          ? 'Đóng gương nứt'
          : 'Lối vào Phòng 13 (00:13)'
        : canOpenHiddenDoorCached
          ? 'Mở gương nứt — Lối vào Phòng 13'
          : 'Kiểm tra chiếc gương nứt';
      for (const mesh of mirrorMeshes) {
        if (mesh.metadata) mesh.metadata.promptText = mirrorPrompt;
      }
    };

    if (seamlessRoom13) {
      mirrorAnimObserver = scene.onBeforeRenderObservable.add(() => {
        const target = mirrorTargetOpen ? 1 : 0;
        if (mirrorProgress === target) return;
        const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
        const step = dt / mirrorDuration;
        mirrorProgress =
          target > mirrorProgress ? Math.min(1, mirrorProgress + step) : Math.max(0, mirrorProgress - step);
        applyMirrorPosition(mirrorProgress);
      });
    }

    mirrorDoor = {
      isOpen: () => mirrorTargetOpen,
      getProgress: () => mirrorProgress,
      setOpen(open, { immediate = false } = {}) {
        mirrorTargetOpen = Boolean(open);
        if (mirrorDoorCollider) {
          if (mirrorTargetOpen) {
            mirrorDoorCollider.checkCollisions = false;
            mirrorDoorCollider.setEnabled(false);
          } else {
            mirrorDoorCollider.setEnabled(true);
            mirrorDoorCollider.checkCollisions = true;
          }
        }
        if (immediate) {
          mirrorProgress = mirrorTargetOpen ? 1 : 0;
          applyMirrorPosition(mirrorProgress);
        }
        updateMirrorVisuals();
      },
    };

    syncState = ({
      foundOldPlan = false,
      blueprintSolved = false,
      canOpenHiddenDoor = false,
      hiddenDoorOpened = false,
    } = {}) => {
      blueprintSolvedCached = Boolean(blueprintSolved);
      canOpenHiddenDoorCached = Boolean(canOpenHiddenDoor);
      if (!seamlessRoom13) {
        const opened = Boolean(hiddenDoorOpened);
        mirrorTargetOpen = opened;
        mirrorProgress = opened ? 1 : 0;
        mirrorPanelRoot.position.z = opened ? DRESSING_CONFIG.mirror.openOffsetZ : 0;
        for (const mesh of room13PortalMeshes) {
          mesh.setEnabled(opened);
        }
      }
      updateMirrorVisuals();

      const wallPrompt = blueprintSolved
        ? 'Bức tường cuối hành lang (Đã đối chiếu 3,2 m)'
        : foundOldPlan
          ? 'Đối chiếu bản vẽ tường (Câu đố 1)'
          : 'Kiểm tra bức tường cuối hành lang';
      for (const mesh of wallMeshes) {
        if (mesh.metadata) mesh.metadata.promptText = wallPrompt;
      }
    };
    syncState(options);
  } catch (err) {
    dispose();
    throw err;
  }

  return {
    id: 'dressing',
    root,
    interactables,
    lights: {
      ambient,
      westLight,
      eastLight,
    },
    mirrorDoor,
    setOfficeDoorPlug,
    setBackstageDoorPlug,
    setRoom13WallPlug: (plugged) => wallPlug?.setPlugged(plugged),
    isRoom13WallPlugged: () => Boolean(wallPlug?.isPlugged()),
    syncState,
    dispose,
  };
}
