// Sảnh 3D Nhà Hát Màn Đen — phong cách minh họa nét mực truyện tranh (Hướng 1A + Khoa sprite 2.5D 2A).
// Hệ tọa độ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { Scene } from '@babylonjs/core/scene';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreateDisc } from '@babylonjs/core/Meshes/Builders/discBuilder';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { SpotLight } from '@babylonjs/core/Lights/spotLight';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
// Bắt buộc để Babylon 9 gắn createEffectForParticles vào AbstractEngine
import '@babylonjs/core/Particles/particleSystemComponent';
import { ParticleSystem } from '@babylonjs/core/Particles/particleSystem';
import { createKhoaEntity } from '../entities/khoa.js';
import { loadTex, makeWorldBoxUVs } from '../texture-utils.js';
import { addPendant, addRoomCrown, createRoomTracker, createWainscotBuilder, createDoorPanelTexture } from '../room-utils.js';
import { createWallPlug } from '../seamless-world.js';
import {
  addCatenaryCable,
  addFloorContactShadow,
  addVietnameseWallSwitch,
  createGrimeStripTexture,
  createVolumetricCone,
} from '../atmosphere.js';

export const FOYER_CONFIG = {
  bounds: {
    xMin: -4.0,
    xMax: 4.5,
    yMin: 0.0,
    yMax: 3.4,
    zMin: 0.0,
    zMax: 7.0,
    wallThickness: 0.2,
  },
  northWings: {
    protrusionZ: 6.2,
    left: { xMin: -4.0, xMax: -1.85 },
    right: { xMin: 1.35, xMax: 3.3 },
  },
  ceilingLamp: { position: { x: 0, y: 3.22, z: 6.2 }, range: 10.5, intensity: 1.45 },
  clockSpot: {
    position: { x: 0, y: 3.24, z: 6.15 },
    target: { x: 0, y: 2.52, z: 6.95 },
    angle: Math.PI * 0.68,
    exponent: 6.5,
    range: 5.5,
    intensity: 1.15,
  },
  wainscotHeight: 1.15,
  carpet: { x: 0, y: 0.005, z: 3.5, width: 1.5, height: 0.01, depth: 6.6 },
  doors: {
    exterior: { x: 0, y: 1.05, z: 0.04, width: 1.6, height: 2.1, depth: 0.08 },
    auditorium: { x: 0, y: 1.05, z: 6.96, width: 1.5, height: 2.1, frameWidth: 1.7, frameHeight: 2.21, depth: 0.08 },
    office: { x: 3.85, y: 1.05, z: 6.96, width: 0.9, height: 2.1, ajarAngleRad: 0.14 },
  },
  clock: { x: 0, y: 2.68, z: 6.95, diameter: 0.84, depth: 0.08 },
  khoa: {
    x: -1.25,
    y: 0,
    z: 6.1,
    height: 1.7,
    colliderWidth: 0.5,
    colliderDepth: 0.36,
    yaw: -0.18,
    patrol: {
      waypoints: [
        { x: -1.25, z: 6.1 },
        { x: -2.55, z: 4.9 },
        { x: -1.15, z: 3.65 },
      ],
      speed: 0.92,
      pauseDistance: 1.6,
      idleMinSec: 3.2,
      idleMaxSec: 4.8,
    },
  },
  notice: { x: -2.95, y: 1.92, z: 6.15, width: 1.38, height: 1.40, depth: 0.1 },
  ticket: {
    x: 2.35,
    y: 1.55,
    z: 6.18,
    ledgeY: 0.98,
    ledgeWidth: 1.65,
    ledgeHeight: 0.06,
    ledgeDepth: 0.3,
    ledgeZMin: 5.9,
    ledgeZMax: 6.2,
    windowWidth: 1.46,
    windowHeight: 1.06,
    barCount: 5,
  },
  currentPlan: { x: 2.82, y: 0.99, z: 5.915, width: 0.34, height: 0.018, depth: 0.23 },
  waitingChair: {
    basePos: { x: -3.45, y: 0, z: 2.55 },
    baseRotY: 0.42,
    shiftedPos: { x: -3.05, y: 0, z: 3.1 },
    shiftedRotY: 1.28,
    lookHeight: 0.55,
  },
};

const INK_HEX = '#14100d';

// Decal alpha vết rách thảm đỏ viền răng cưa bất đối xứng lộ ván gỗ nâu bên dưới
function drawCarpetTearTexture(texture) {
  const ctx = texture.getContext();
  const s = texture.getSize().width;
  ctx.clearRect(0, 0, s, s);

  const outline = [
    [42, 238], [62, 206], [90, 214], [116, 178], [148, 186],
    [172, 148], [210, 162], [238, 134], [276, 152], [308, 128],
    [346, 156], [378, 142], [412, 178], [446, 170], [472, 214],
    [452, 250], [468, 286], [428, 304], [402, 336], [362, 318],
    [328, 356], [286, 334], [248, 366], [208, 340], [166, 358],
    [134, 322], [96, 334], [74, 294], [48, 284], [58, 256],
  ];

  // Viền sợi thảm sờn vàng nâu phía ngoài
  ctx.save();
  ctx.beginPath();
  outline.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.lineJoin = 'miter';
  ctx.lineWidth = 22;
  ctx.strokeStyle = '#6B4330';
  ctx.stroke();
  ctx.lineWidth = 11;
  ctx.strokeStyle = '#80543B';
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK_HEX;
  ctx.stroke();
  ctx.restore();

  // Tua chỉ sờn ngắn không đều dọc mép rách
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < outline.length; i++) {
    const [x, y] = outline[i];
    const [nx, ny] = outline[(i + 1) % outline.length];
    const vx = nx - x;
    const vy = ny - y;
    const len = Math.hypot(vx, vy) || 1;
    // Pháp tuyến hướng vào/ra dựa theo tâm
    const dx = x - s * 0.5;
    const dy = y - s * 0.5;
    const dlen = Math.hypot(dx, dy) || 1;
    const outX = dx / dlen;
    const outY = dy / dlen;
    const tColors = ['#6B4330', '#8A5B3F', '#682B22'];

    for (let k = 0; k < 2; k++) {
      const f = (k + 0.3 + ((i * 7) % 5) * 0.08) / 2;
      const sx = x + vx * f;
      const sy = y + vy * f;
      const jitter = ((i * 13 + k * 5) % 9) - 4;
      const reach = 12 + ((i * 11 + k * 7) % 16);
      ctx.strokeStyle = tColors[(i + k) % tColors.length];
      ctx.lineWidth = k === 0 ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + outX * reach + (vx / len) * jitter, sy + outY * reach + (vy / len) * jitter);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Phần lõi lộ ván gỗ nâu (#513E2C / #674E36) chạy dọc theo trục Y canvas -> dọc trục Z thế giới
  ctx.save();
  ctx.beginPath();
  outline.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.clip();

  const plankPalette = ['#513E2C', '#674E36', '#5C4632', '#674E36', '#513E2C'];
  const plankCount = plankPalette.length;
  const plankW = s / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const px = Math.floor(i * plankW);
    const pw = Math.ceil(plankW) + 1;
    ctx.fillStyle = plankPalette[i];
    ctx.fillRect(px, 0, pw, s);

    // Mạch gỗ mảnh chạy dọc
    ctx.strokeStyle = 'rgba(20,16,13,0.32)';
    ctx.lineWidth = 2;
    for (let g = 0; g < 3; g++) {
      const gx = px + 16 + g * (pw * 0.3) + ((i + g) % 2) * 6;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(gx + 8, s * 0.33, gx - 9, s * 0.66, gx + 4, s);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(138, 107, 74, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px + pw * 0.42, 0);
    ctx.bezierCurveTo(px + pw * 0.34, s * 0.4, px + pw * 0.52, s * 0.72, px + pw * 0.4, s);
    ctx.stroke();

    // Khe ghép ván nét mực #14100d
    ctx.strokeStyle = INK_HEX;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, s);
    ctx.stroke();
  }

  // Bóng đổ rất nhẹ sát mép trên-trái (không phủ tối cả hố rách)
  const edgeShade = ctx.createLinearGradient(0, 120, 0, 260);
  edgeShade.addColorStop(0, 'rgba(20,16,13,0.24)');
  edgeShade.addColorStop(1, 'rgba(20,16,13,0)');
  ctx.fillStyle = edgeShade;
  ctx.fillRect(0, 0, s, s);
  const leftShade = ctx.createLinearGradient(40, 0, 165, 0);
  leftShade.addColorStop(0, 'rgba(20,16,13,0.22)');
  leftShade.addColorStop(1, 'rgba(20,16,13,0)');
  ctx.fillStyle = leftShade;
  ctx.fillRect(0, 0, s, s);
  ctx.restore();

  // Một mẩu mép thảm quăn ngược nhẹ ở góc trên phải
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(308, 128);
  ctx.lineTo(346, 156);
  ctx.lineTo(378, 142);
  ctx.lineTo(356, 114);
  ctx.lineTo(324, 112);
  ctx.closePath();
  ctx.fillStyle = '#4D1E19';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK_HEX;
  ctx.stroke();
  ctx.strokeStyle = '#6B4330';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(318, 124);
  ctx.lineTo(345, 146);
  ctx.lineTo(368, 136);
  ctx.stroke();
  ctx.restore();

  // Viền mực nâu đen #14100d chốt mép trong vết rách
  ctx.beginPath();
  outline.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.lineWidth = 3.5;
  ctx.lineJoin = 'miter';
  ctx.strokeStyle = INK_HEX;
  ctx.stroke();

  texture.update(true);
}

// Đồng hồ 00:13 phong cách đồng hồ cổ nứt (kim rõ nét, nhãn đồng nhỏ dưới viền thay hộp chữ nhật giữa mặt)
function drawClockFaceTexture(texture) {
  const ctx = texture.getContext();
  const size = texture.getSize().width;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.46;

  ctx.clearRect(0, 0, size, size);

  // Vành đồng cổ bọc ngoài viền mực dày
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.03, 0, Math.PI * 2);
  ctx.fillStyle = '#7B5A32';
  ctx.fill();
  ctx.lineWidth = 18;
  ctx.strokeStyle = INK_HEX;
  ctx.stroke();

  // Nền mặt số ngà cũ ố vàng (#DFD1AC -> #D0BE95 -> #C6B084 -> #947F5B)
  const faceGrad = ctx.createRadialGradient(cx, cy - r * 0.14, r * 0.08, cx, cy, r * 0.94);
  faceGrad.addColorStop(0, '#DFD1AC');
  faceGrad.addColorStop(0.55, '#D0BE95');
  faceGrad.addColorStop(0.82, '#C6B084');
  faceGrad.addColorStop(1, '#947F5B');
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.93, 0, Math.PI * 2);
  ctx.fillStyle = faceGrad;
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.strokeStyle = INK_HEX;
  ctx.stroke();

  // Nét gạch chéo bóng mực nhẹ sát mép trong
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.91, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(20,16,13,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85);
    ctx.lineTo(cx + Math.cos(a + 0.05) * r * 0.94, cy + Math.sin(a + 0.05) * r * 0.94);
    ctx.stroke();
  }
  ctx.restore();

  // Vòng chia phút trong cùng
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.83, 0, Math.PI * 2);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK_HEX;
  ctx.stroke();

  // Vết nứt mực sắc tự nhiên trên mặt ngà cũ
  ctx.strokeStyle = INK_HEX;
  ctx.lineCap = 'round';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.62, cy + r * 0.24);
  ctx.lineTo(cx - r * 0.26, cy - r * 0.02);
  ctx.lineTo(cx - r * 0.06, cy - r * 0.14);
  ctx.lineTo(cx + r * 0.14, cy - r * 0.48);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.26, cy - r * 0.02);
  ctx.lineTo(cx - r * 0.34, cy - r * 0.32);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.06, cy - r * 0.14);
  ctx.lineTo(cx + r * 0.24, cy - r * 0.04);
  ctx.stroke();
  // Nhánh nứt nhỏ phía dưới phải
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.16, cy + r * 0.16);
  ctx.lineTo(cx + r * 0.36, cy + r * 0.34);
  ctx.lineTo(cx + r * 0.54, cy + r * 0.32);
  ctx.stroke();
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.36, cy + r * 0.34);
  ctx.lineTo(cx + r * 0.42, cy + r * 0.56);
  ctx.stroke();

  // 60 vạch phút mảnh & 12 vạch giờ đậm (nhấn nhẹ vạch phút 13)
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const isMajor = i % 15 === 0;
    const isMin13 = i === 13;
    const inner = r * (isMajor ? 0.65 : isHour ? 0.72 : isMin13 ? 0.75 : 0.78);
    const outer = r * 0.83;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.lineWidth = isMajor ? 11 : isHour ? 6.5 : isMin13 ? 4.5 : 2;
    ctx.strokeStyle = isMin13 ? '#7A1F1C' : INK_HEX;
    ctx.stroke();
  }

  ctx.fillStyle = INK_HEX;
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', cx, cy - r * 0.49);
  ctx.fillText('3', cx + r * 0.51, cy);
  ctx.fillText('9', cx - r * 0.51, cy);

  // Tấm nhãn đồng cổ rất nhỏ ở sát viền dưới khung mặt đồng hồ
  const plateW = 114;
  const plateH = 32;
  const plateX = cx - plateW / 2;
  const plateY = cy + r * 0.69 - plateH / 2;
  ctx.fillStyle = '#382819';
  ctx.fillRect(plateX, plateY, plateW, plateH);
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK_HEX;
  ctx.strokeRect(plateX, plateY, plateW, plateH);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#8C6B3A';
  ctx.strokeRect(plateX + 3, plateY + 3, plateW - 6, plateH - 6);
  // 2 đinh tán nhỏ hai bên nhãn đồng
  for (const rx of [plateX + 9, plateX + plateW - 9]) {
    ctx.beginPath();
    ctx.arc(rx, plateY + plateH / 2, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#A88248';
    ctx.fill();
  }
  ctx.fillStyle = '#F0E2C0';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('00:13', cx, plateY + plateH / 2 + 1);

  // Kim giờ cổ dạng lưỡi mác (~00:13) viền mực đậm
  const hourAngle = ((0 + 13 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(hourAngle);
  ctx.beginPath();
  ctx.moveTo(-r * 0.14, 0);
  ctx.lineTo(-r * 0.08, -7);
  ctx.lineTo(r * 0.25, -8.5);
  ctx.lineTo(r * 0.34, -14);
  ctx.lineTo(r * 0.48, 0);
  ctx.lineTo(r * 0.34, 14);
  ctx.lineTo(r * 0.25, 8.5);
  ctx.lineTo(-r * 0.08, 7);
  ctx.closePath();
  ctx.fillStyle = '#1D1713';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK_HEX;
  ctx.stroke();
  ctx.restore();

  // Kim phút cổ mảnh sắc nét (13 phút) chỉ đúng vạch 13, sống kim đỏ thẫm nhẹ
  const minAngle = (13 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(minAngle);
  ctx.beginPath();
  ctx.moveTo(-r * 0.18, 0);
  ctx.lineTo(-r * 0.1, -5.5);
  ctx.lineTo(r * 0.42, -5.5);
  ctx.lineTo(r * 0.56, -8.5);
  ctx.lineTo(r * 0.74, 0);
  ctx.lineTo(r * 0.56, 8.5);
  ctx.lineTo(r * 0.42, 5.5);
  ctx.lineTo(-r * 0.1, 5.5);
  ctx.closePath();
  ctx.fillStyle = INK_HEX;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(r * 0.64, 0);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#7A1F1C';
  ctx.stroke();
  ctx.restore();

  // Chốt đồng trung tâm
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.fillStyle = '#7B5A32';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK_HEX;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fillStyle = INK_HEX;
  ctx.fill();

  texture.update(false);
}

// Bảng thông báo cải tạo đúng canon (tuyệt đối KHÔNG ghi ngày 14/11/2026) — chia gọn 2 ngăn tránh thanh gỗ giữa
function drawNoticeBoardTexture(texture) {
  const ctx = texture.getContext();
  const s = 512;

  ctx.fillStyle = '#4E483A';
  ctx.fillRect(0, 0, s, s);

  const vig = ctx.createRadialGradient(s / 2, s / 2, s * 0.2, s / 2, s / 2, s * 0.72);
  vig.addColorStop(0, 'rgba(116,106,82,0.16)');
  vig.addColorStop(1, 'rgba(20,16,13,0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, s, s);

  // Bóng đổ mực gạch chéo nhẹ phía sau tờ giấy
  const drawHatchedShadow = (x, y, w, h) => {
    ctx.fillStyle = 'rgba(20,16,13,0.42)';
    ctx.fillRect(x + 6, y + 7, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 6, y + 7, w, h);
    ctx.clip();
    ctx.strokeStyle = 'rgba(20,16,13,0.38)';
    ctx.lineWidth = 2;
    for (let i = -h; i < w + h; i += 10) {
      ctx.beginPath();
      ctx.moveTo(x + i, y);
      ctx.lineTo(x + i - h, y + h + 10);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawPin = (px, py) => {
    ctx.fillStyle = INK_HEX;
    ctx.beginPath();
    ctx.arc(px + 2, py + 3, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C49C56';
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK_HEX;
    ctx.stroke();
  };

  // Ngăn trái (x=0..236): tờ thông báo cũ đêm 14–15/11/2013
  ctx.save();
  ctx.translate(124, 178);
  ctx.rotate(-0.025);
  drawHatchedShadow(-92, -107, 184, 214);
  ctx.fillStyle = '#B8A67F';
  ctx.fillRect(-92, -107, 184, 214);
  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 5;
  ctx.strokeRect(-92, -107, 184, 214);
  ctx.fillStyle = INK_HEX;
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px "Segoe UI", Arial, sans-serif';
  ctx.fillText('TẠM NGỪNG', 0, -58);
  ctx.fillText('HOẠT ĐỘNG', 0, -36);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-66, -18);
  ctx.lineTo(66, -18);
  ctx.stroke();
  ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
  ctx.fillText('đêm 14 rạng sáng 15/11/2013', 0, 12, 168);
  ctx.fillText('00:13', 0, 38);
  ctx.fillText('Sự cố mất điện', 0, 68);
  ctx.fillText('13 phút', 0, 90);
  drawPin(0, -90);
  ctx.restore();

  // Ngăn trái dưới: mẫu giấy lưu cũ nhỏ
  ctx.save();
  ctx.translate(124, 394);
  ctx.rotate(0.03);
  drawHatchedShadow(-78, -48, 156, 96);
  ctx.fillStyle = '#A99874';
  ctx.fillRect(-78, -48, 156, 96);
  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 4;
  ctx.strokeRect(-78, -48, 156, 96);
  ctx.fillStyle = 'rgba(20,16,13,0.72)';
  ctx.fillRect(-54, -22, 108, 4);
  ctx.fillRect(-54, -6, 92, 4);
  ctx.fillRect(-54, 10, 100, 4);
  ctx.fillRect(-54, 26, 68, 4);
  drawPin(-54, -36);
  drawPin(54, -36);
  ctx.restore();

  // Ngăn phải (x=278..500): tờ thông báo cải tạo chính rõ chữ T, cách xa thanh chia x=256
  ctx.save();
  ctx.translate(388, 224);
  ctx.rotate(0.01);
  drawHatchedShadow(-106, -161, 212, 322);
  ctx.fillStyle = '#C6B58D';
  ctx.fillRect(-106, -161, 212, 322);
  ctx.fillStyle = 'rgba(242,230,196,0.34)';
  ctx.fillRect(-98, -153, 196, 176);
  // Nếp gấp góc giấy nét mực
  ctx.beginPath();
  ctx.moveTo(82, 161);
  ctx.lineTo(106, 136);
  ctx.lineTo(106, 161);
  ctx.closePath();
  ctx.fillStyle = '#92825E';
  ctx.fill();
  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 6;
  ctx.strokeRect(-106, -161, 212, 322);
  ctx.lineWidth = 3;
  ctx.strokeRect(-96, -151, 192, 302);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#6E1814';
  ctx.font = 'bold 26px "Segoe UI", Arial, sans-serif';
  ctx.fillText('THÔNG BÁO', 0, -104);

  ctx.fillStyle = INK_HEX;
  ctx.font = 'bold 15px "Segoe UI", Arial, sans-serif';
  ctx.fillText('CẢI TẠO NHÀ HÁT', 0, -72);
  ctx.fillText('MÀN ĐEN', 0, -50);

  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-78, -32);
  ctx.lineTo(78, -32);
  ctx.stroke();

  ctx.fillStyle = INK_HEX;
  ctx.font = 'bold 16px "Segoe UI", Arial, sans-serif';
  ctx.fillText('Thời gian: Tuần tới', 0, 4);

  ctx.font = '14.5px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = INK_HEX;
  ctx.fillText('Thị trấn Vọng Lâm', 0, 34);
  ctx.fillText('11/2026', 0, 56);
  ctx.fillText('Tháo dỡ & đập vách', 0, 84);
  ctx.fillText('khu hậu trường.', 0, 104);
  ctx.fillText('Bàn giao mặt bằng.', 0, 124);

  drawPin(-78, -141);
  drawPin(78, -141);
  ctx.restore();

  // Ngăn phải dưới: mẫu giấy lưu nhỏ
  ctx.save();
  ctx.translate(388, 444);
  ctx.rotate(-0.015);
  drawHatchedShadow(-70, -23, 140, 46);
  ctx.fillStyle = '#B2A17B';
  ctx.fillRect(-70, -23, 140, 46);
  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 4;
  ctx.strokeRect(-70, -23, 140, 46);
  ctx.fillStyle = 'rgba(20,16,13,0.7)';
  ctx.fillRect(-50, -8, 100, 4);
  ctx.fillRect(-50, 8, 72, 4);
  drawPin(0, -13);
  ctx.restore();

  texture.update(true);
}

// Hậu cảnh sâu bên trong buồng quầy vé: vách gỗ tối sâu, ánh đèn bàn hổ phách le lói phía sau & giá vé mờ
function drawTicketBoothBackTexture(texture) {
  const ctx = texture.getContext();
  const s = texture.getSize().width;

  // Deep interior booth cavity (very dark perimeter, warm dim tungsten glow deep inside)
  const bg = ctx.createRadialGradient(s * 0.52, s * 0.56, s * 0.04, s * 0.5, s * 0.5, s * 0.72);
  bg.addColorStop(0, '#5a3d22');
  bg.addColorStop(0.32, '#2d2016');
  bg.addColorStop(0.68, '#17110d');
  bg.addColorStop(1, '#0b0907');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  // Recessed interior back wall vertical tongue-and-groove timber lines
  ctx.strokeStyle = 'rgba(8,6,5,0.45)';
  ctx.lineWidth = 2;
  for (let x = 22; x < s; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, s);
    ctx.stroke();
  }

  // Dim interior wooden pigeonhole ticket rack silhouette on back wall
  ctx.fillStyle = 'rgba(18,13,10,0.68)';
  ctx.fillRect(s * 0.18, s * 0.24, s * 0.64, s * 0.42);
  ctx.strokeStyle = 'rgba(92,66,40,0.26)';
  ctx.lineWidth = 2;
  for (let row = 0; row <= 3; row++) {
    const ry = s * (0.24 + row * 0.14);
    ctx.beginPath();
    ctx.moveTo(s * 0.18, ry);
    ctx.lineTo(s * 0.82, ry);
    ctx.stroke();
  }
  for (let col = 0; col <= 4; col++) {
    const rx = s * (0.18 + col * 0.16);
    ctx.beginPath();
    ctx.moveTo(rx, s * 0.24);
    ctx.lineTo(rx, s * 0.66);
    ctx.stroke();
  }

  // Faint warm glow of a small brass desk lamp tucked deep on the interior counter
  const lampPool = ctx.createRadialGradient(s * 0.66, s * 0.72, s * 0.02, s * 0.66, s * 0.72, s * 0.28);
  lampPool.addColorStop(0, 'rgba(235, 168, 86, 0.34)');
  lampPool.addColorStop(0.45, 'rgba(164, 102, 42, 0.14)');
  lampPool.addColorStop(1, 'rgba(164, 102, 42, 0)');
  ctx.fillStyle = lampPool;
  ctx.fillRect(0, 0, s, s);

  // Dark interior counter surface in lower quarter
  ctx.fillStyle = 'rgba(15,11,8,0.82)';
  ctx.fillRect(0, s * 0.78, s, s * 0.22);
  ctx.strokeStyle = 'rgba(118,84,48,0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.78);
  ctx.lineTo(s, s * 0.78);
  ctx.stroke();

  // Deep frame inner-recess drop shadow around all 4 edges (sells real 3D interior depth!)
  const topSh = ctx.createLinearGradient(0, 0, 0, s * 0.22);
  topSh.addColorStop(0, 'rgba(4,3,2,0.88)');
  topSh.addColorStop(1, 'rgba(4,3,2,0)');
  ctx.fillStyle = topSh;
  ctx.fillRect(0, 0, s, s * 0.22);

  const leftSh = ctx.createLinearGradient(0, 0, s * 0.18, 0);
  leftSh.addColorStop(0, 'rgba(4,3,2,0.84)');
  leftSh.addColorStop(1, 'rgba(4,3,2,0)');
  ctx.fillStyle = leftSh;
  ctx.fillRect(0, 0, s * 0.18, s);

  const rightSh = ctx.createLinearGradient(s, 0, s * 0.82, 0);
  rightSh.addColorStop(0, 'rgba(4,3,2,0.84)');
  rightSh.addColorStop(1, 'rgba(4,3,2,0)');
  ctx.fillStyle = rightSh;
  ctx.fillRect(s * 0.82, 0, s * 0.18, s);

  // Bóng đổ mềm bao quanh khe bán vé hình vòm ở đáy giữa
  const slotShadow = ctx.createRadialGradient(s * 0.5, s * 0.92, s * 0.06, s * 0.5, s * 0.9, s * 0.24);
  slotShadow.addColorStop(0, 'rgba(4,3,2,0.85)');
  slotShadow.addColorStop(1, 'rgba(4,3,2,0)');
  ctx.fillStyle = slotShadow;
  ctx.fillRect(0, s * 0.62, s, s * 0.38);

  texture.update(true);
}

// Sơ đồ hiện tại (ev_current_plan): nét mực kiến trúc đậm trên giấy ngà ố vàng, thiếu Phòng 13
function drawCurrentPlanTexture(texture) {
  const ctx = texture.getContext();
  const w = texture.getSize().width;
  const h = texture.getSize().height;

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.1, w * 0.5, h * 0.5, w * 0.65);
  bg.addColorStop(0, '#F0E3BF');
  bg.addColorStop(0.75, '#DEC998');
  bg.addColorStop(1, '#BEA571');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Nếp gấp giấy nhẹ ở giữa
  ctx.strokeStyle = 'rgba(20,16,13,0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.stroke();

  // Viền khung đôi nét mực đậm
  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.lineWidth = 4;
  ctx.strokeRect(23, 23, w - 46, h - 46);

  ctx.fillStyle = INK_HEX;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('SƠ ĐỒ HIỆN TẠI', w / 2, 48);

  // Các ô phòng (Sảnh, Khán phòng, Văn phòng, Hậu trường, Hóa trang)
  const drawRoom = (x, y, rw, rh, label, hatched = false) => {
    ctx.fillStyle = hatched ? 'rgba(20,16,13,0.16)' : 'rgba(250,242,216,0.55)';
    ctx.fillRect(x, y, rw, rh);
    if (hatched) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, rw, rh);
      ctx.clip();
      ctx.strokeStyle = 'rgba(20,16,13,0.4)';
      ctx.lineWidth = 2;
      for (let i = -rh; i < rw + rh; i += 12) {
        ctx.beginPath();
        ctx.moveTo(x + i, y);
        ctx.lineTo(x + i - rh, y + rh);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.strokeStyle = INK_HEX;
    ctx.lineWidth = 6;
    ctx.strokeRect(x, y, rw, rh);
    ctx.fillStyle = INK_HEX;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(label, x + rw / 2, y + rh / 2);
  };

  drawRoom(56, 86, 176, 106, 'HẬU TRƯỜNG');
  drawRoom(240, 86, 114, 106, 'HÓA TRANG');
  drawRoom(362, 86, 94, 106, '', true); // Góc tường đặc đã bị lấp kín
  drawRoom(56, 200, 290, 96, 'KHÁN PHÒNG');
  drawRoom(354, 200, 102, 96, 'VĂN PHÒNG');
  drawRoom(118, 304, 276, 46, 'SẢNH CHÍNH');

  // Chú thích thang tỷ lệ
  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(42, 344);
  ctx.lineTo(96, 344);
  ctx.moveTo(42, 338);
  ctx.lineTo(42, 350);
  ctx.moveTo(96, 338);
  ctx.lineTo(96, 350);
  ctx.stroke();
  ctx.font = '11px Georgia, serif';
  ctx.fillText('Tỉ lệ 1:100', 69, 329);

  texture.update(true);
}

function createDustParticleTexture(scene) {
  const tex = new DynamicTexture('foyer_dust_tex', { width: 64, height: 64 }, scene, true);
  tex.hasAlpha = true;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, 64, 64);
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 240, 208, 0.85)');
  grad.addColorStop(0.45, 'rgba(244, 224, 184, 0.42)');
  grad.addColorStop(1, 'rgba(244, 224, 184, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  tex.update(true);
  return tex;
}

export function createFoyerRoom(scene, options = {}) {
  const sharedLighting = Boolean(options.sharedLighting);
  const externalLighting = Boolean(options.externalLighting);
  const useExternalLights = sharedLighting || externalLighting;
  const root = new TransformNode('room_foyer', scene);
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
  } = createRoomTracker(scene, root, {
    defaultInkWidth: 0.75,
    defaultSpecular: [0.01, 0.01, 0.01],
    defaultPickable: true,
  });
  const reducedMotion =
    typeof options.reducedMotion === 'boolean'
      ? options.reducedMotion
      : typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  // Sương mù EXP2 nhẹ tạo chiều sâu nhà hát cũ (chỉ ghi khi không dùng externalLighting)
  if (!externalLighting) {
    scene.fogMode = Scene.FOGMODE_EXP2;
    scene.fogDensity = 0.032;
    scene.fogColor = Color3.FromHexString('#0D0B0A');
  }

  // --- Ánh sáng: externalLighting nhường rig 4 đèn cho SeamlessWorldManager ---
  let ambient = null;
  let ceilingLight = null;
  let clockLight = null;
  let ceilingBaseIntensity = 1.65;
  let ambientBaseIntensity = 0.38;
  let clockBaseIntensity = 0;

  const lampCfg = FOYER_CONFIG.ceilingLamp;
  if (!externalLighting) {
    ambient = new HemisphericLight('foyer_ambient', new Vector3(0.1, 1, -0.2), scene);
    ambient.intensity = 0.38;
    ambient.diffuse = new Color3(0.56, 0.5, 0.44);
    ambient.groundColor = new Color3(0.2, 0.16, 0.13);
    lights.push(ambient);

    ceilingLight = new PointLight(
      'foyer_ceiling_light',
      new Vector3(lampCfg.position.x, lampCfg.position.y, lampCfg.position.z),
      scene
    );
    ceilingLight.intensity = sharedLighting ? 1.65 : lampCfg.intensity;
    ceilingLight.range = sharedLighting ? 11.5 : lampCfg.range;
    ceilingLight.diffuse = new Color3(1.0, 0.78, 0.48);
    ceilingLight.specular = new Color3(0.18, 0.14, 0.09);
    ceilingLight.parent = root;
    lights.push(ceilingLight);

    ceilingBaseIntensity = ceilingLight.intensity;
    ambientBaseIntensity = ambient.intensity;

    if (!sharedLighting) {
      const spotCfg = FOYER_CONFIG.clockSpot;
      clockLight = new SpotLight(
        'foyer_clock_spot',
        new Vector3(spotCfg.position.x, spotCfg.position.y, spotCfg.position.z),
        new Vector3(
          spotCfg.target.x - spotCfg.position.x,
          spotCfg.target.y - spotCfg.position.y,
          spotCfg.target.z - spotCfg.position.z
        ).normalize(),
        spotCfg.angle,
        spotCfg.exponent,
        scene
      );
      clockLight.intensity = spotCfg.intensity;
      clockLight.range = spotCfg.range;
      clockLight.diffuse = new Color3(1.0, 0.82, 0.52);
      clockLight.specular = new Color3(0.16, 0.13, 0.08);
      clockLight.parent = root;
      clockBaseIntensity = clockLight.intensity;
      lights.push(clockLight);
    }
  }

  let lampFactor = 1;
  let foyerVolCone = null;
  const setLampFactor = (factor) => {
    lampFactor = Math.max(0, Math.min(1, Number(factor)));
    lampBulbMat.emissiveColor.set(0.95 * lampFactor, 0.78 * lampFactor, 0.42 * lampFactor);
    foyerVolCone?.setOpacity(0.125 * lampFactor);
    if (!useExternalLights) {
      if (ceilingLight) ceilingLight.intensity = ceilingBaseIntensity * lampFactor;
      if (clockLight) clockLight.intensity = clockBaseIntensity * lampFactor;
      if (ambient) ambient.intensity = 0.16 + (ambientBaseIntensity - 0.16) * lampFactor;
    }
  };

  // Vỏ đèn trần (mặt cong, KHÔNG bật EdgesRenderer, không chắn raycast/va chạm)
  const lampStemMat = makeMaterial('foyer_lamp_stem_mat', [0.36, 0.28, 0.17], null, [0.16, 0.13, 0.07]);
  const lampBulbMat = makeMaterial('foyer_lamp_bulb_mat', [1.0, 0.89, 0.62], [0.95, 0.78, 0.42], [0, 0, 0]);
  addPendant(scene, track, 'foyer_lamp', lampCfg.position, FOYER_CONFIG.bounds.yMax, {
    stemMat: lampStemMat,
    shadeMat: lampBulbMat,
    stemDiameter: 0.06,
    stemHeight: 0.18,
    stemTess: 12,
    shadeTop: 0.18,
    shadeBottom: 0.36,
    shadeHeight: 0.1,
    shadeTess: 16,
  });

  // Prompt 10: Warm volumetric tungsten light shaft descending from the foyer ceiling pendant
  foyerVolCone = createVolumetricCone(scene, {
    name: 'foyer_pendant_vol_cone',
    parent: root,
    position: { x: lampCfg.position.x, y: 1.72, z: lampCfg.position.z - 0.22 },
    topDiameter: 0.36,
    bottomDiameter: 4.3,
    height: 2.95,
    color: '#ffd086',
    opacity: 0.125,
    rotation: { x: 0.12, y: 0, z: 0 },
  });

  // --- Kích thước bao Sảnh ---
  const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = FOYER_CONFIG.bounds;
  const width = xMax - xMin;
  const depth = zMax - zMin;
  const height = yMax - yMin;
  const cx = (xMin + xMax) / 2;
  const cy = (yMin + yMax) / 2;
  const cz = (zMin + zMax) / 2;

  // --- LỚP 1: Texture vẽ tay WebP từ public/3d/foyer/ (cache dùng chung qua texture-utils) ---
  // Xoay mặt sàn topBaseAt=2 để thớ ván gỗ chạy dọc trục Z (từ cửa vào hướng về Khán phòng)
  const floorTexOpts = {
    uScale: depth / 2.2,
    vScale: width / 2.2,
    wrapU: Texture.WRAP_ADDRESSMODE,
    wrapV: Texture.MIRROR_ADDRESSMODE,
  };
  const floorDiffTex = loadTex(scene, './3d/foyer/floor_planks.webp', floorTexOpts, textures);
  const floorNormTex = loadTex(scene, './3d/foyer/floor_planks_normal.webp', floorTexOpts, textures);

  const wallTex = loadTex(
    scene,
    './3d/foyer/wall_plaster_damask.webp',
    { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.CLAMP_ADDRESSMODE },
    textures
  );
  const wainscotTex = loadTex(
    scene,
    './3d/foyer/wall_wainscot.webp',
    { wrapU: Texture.MIRROR_ADDRESSMODE, wrapV: Texture.CLAMP_ADDRESSMODE },
    textures
  );
  const carpetTex = loadTex(
    scene,
    './3d/foyer/carpet_runner_tile.webp',
    { uScale: 1, vScale: 2.2, wrapU: Texture.CLAMP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE },
    textures
  );

  const floorMat = makeMaterial('foyer_floor_mat', [0.92, 0.89, 0.85], null, [0.004, 0.003, 0.002]);
  floorMat.diffuseTexture = floorDiffTex;
  floorMat.bumpTexture = floorNormTex;
  floorMat.bumpTexture.level = 0.16;

  const ceilingMat = makeMaterial('foyer_ceiling_mat', [0.11, 0.09, 0.075], null, [0, 0, 0]);
  const beamMat = makeMaterial('foyer_beam_mat', [0.15, 0.11, 0.08], null, [0.01, 0.008, 0.006]);

  const wallMat = makeMaterial('foyer_wall_mat', [0.92, 0.89, 0.84], null, [0, 0, 0]);
  wallMat.diffuseTexture = wallTex;

  const wainscotMat = makeMaterial('foyer_wainscot_mat', [0.92, 0.89, 0.85], null, [0.01, 0.008, 0.006]);
  wainscotMat.diffuseTexture = wainscotTex;

  const trimMat = makeMaterial('foyer_trim_mat', [0.15, 0.105, 0.075], null, [0.01, 0.008, 0.006]);
  const doorTrimMat = makeMaterial('foyer_door_trim_mat', [0.24, 0.165, 0.11], null, [0.01, 0.008, 0.006]);

  // --- Khối bao Sảnh (UV tỉ lệ rộng 4.8m chống lặp vết rách vữa, V=0 ngay đỉnh lam gỗ y=1.15m) ---
  const wh = FOYER_CONFIG.wainscotHeight;
  const wallTileW = 4.8;
  const wallVMin = -wh / (height - wh);
  const wallUV = (size, uOffset) =>
    makeWorldBoxUVs(size, wallTileW, height - wh, { vMin: wallVMin, vMax: 1.0, uOffset });

  makeBox('foyer_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, {
    checkCollisions: true,
    wrap: true,
    topBaseAt: 2,
  });
  makeBox('foyer_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, {
    checkCollisions: true,
  });

  const southSize = { x: width + t * 2, y: height, z: t };
  const westSize = { x: t, y: height, z: depth };
  const eastSize = { x: t, y: height, z: depth };

  makeBox('foyer_wall_south', southSize, { x: cx, y: cy, z: zMin - t / 2 }, wallMat, {
    checkCollisions: true,
    wrap: true,
    faceUV: wallUV(southSize, 0.44),
  });
  makeBox('foyer_wall_west', westSize, { x: xMin - t / 2, y: cy, z: cz }, wallMat, {
    checkCollisions: true,
    wrap: true,
    faceUV: wallUV(westSize, 0.14),
  });
  makeBox('foyer_wall_east', eastSize, { x: xMax + t / 2, y: cy, z: cz }, wallMat, {
    checkCollisions: true,
    wrap: true,
    faceUV: wallUV(eastSize, 0.58),
  });

  // Khoét lỗ cửa đôi đỏ x ∈ [-0.75, +0.75] VÀ cửa đơn Văn phòng x ∈ [3.40, 4.30], giữ liên tục UV
  const northDepth = useExternalLights ? 0.1 : t;
  const northZ = zMax + northDepth / 2;
  const audDoorCfg = FOYER_CONFIG.doors.auditorium;
  const offDoorCfg = FOYER_CONFIG.doors.office;
  const doorHalfW = audDoorCfg.width / 2;
  const doorH = audDoorCfg.height;
  const offDoorX0 = offDoorCfg.x - offDoorCfg.width / 2;
  const offDoorX1 = offDoorCfg.x + offDoorCfg.width / 2;
  const northXStart = xMin - t;
  const northXEnd = xMax + t;
  const northSegmentUV = (segX0, segX1, segY0, segY1) =>
    makeWorldBoxUVs(
      { x: segX1 - segX0, y: segY1 - segY0, z: northDepth },
      wallTileW,
      height - wh,
      {
        vMin: (segY0 - wh) / (height - wh),
        vMax: (segY1 - wh) / (height - wh),
        uOffset: 0.27 + (segX0 - northXStart) / wallTileW,
      }
    );

  const northLeftW = -doorHalfW - northXStart;
  makeBox(
    'foyer_wall_north_left',
    { x: northLeftW, y: height, z: northDepth },
    { x: (northXStart - doorHalfW) / 2, y: cy, z: northZ },
    wallMat,
    { checkCollisions: true, wrap: true, faceUV: northSegmentUV(northXStart, -doorHalfW, yMin, yMax) }
  );

  const lintelH = yMax - doorH;
  makeBox(
    'foyer_wall_north_lintel',
    { x: audDoorCfg.width, y: lintelH, z: northDepth },
    { x: 0, y: doorH + lintelH / 2, z: northZ },
    wallMat,
    { checkCollisions: true, wrap: true, faceUV: northSegmentUV(-doorHalfW, doorHalfW, doorH, yMax) }
  );

  makeBox(
    'foyer_wall_north_mid',
    { x: offDoorX0 - doorHalfW, y: height, z: northDepth },
    { x: (doorHalfW + offDoorX0) / 2, y: cy, z: northZ },
    wallMat,
    { checkCollisions: true, wrap: true, faceUV: northSegmentUV(doorHalfW, offDoorX0, yMin, yMax) }
  );

  const offLintelH = yMax - offDoorCfg.height;
  makeBox(
    'foyer_wall_north_office_lintel',
    { x: offDoorCfg.width, y: offLintelH, z: northDepth },
    { x: offDoorCfg.x, y: offDoorCfg.height + offLintelH / 2, z: northZ },
    wallMat,
    { checkCollisions: true, wrap: true, faceUV: northSegmentUV(offDoorX0, offDoorX1, offDoorCfg.height, yMax) }
  );

  makeBox(
    'foyer_wall_north_east_end',
    { x: northXEnd - offDoorX1, y: height, z: northDepth },
    { x: (offDoorX1 + northXEnd) / 2, y: cy, z: northZ },
    wallMat,
    { checkCollisions: true, wrap: true, faceUV: northSegmentUV(offDoorX1, northXEnd, yMin, yMax) }
  );

  // 2 mảnh bịt tạm (isPickable=false, checkCollisions=false) chống rò sáng khi hàng xóm chưa nạp.
  const audWallPlug = createWallPlug(
    makeBox,
    'foyer_wall_north_aud_plug',
    { x: audDoorCfg.width, y: doorH, z: 0.016 },
    { x: 0, y: doorH / 2, z: 7.094 },
    wallMat,
    { wrap: true, faceUV: northSegmentUV(-doorHalfW, doorHalfW, yMin, doorH) }
  );
  const officeWallPlug = createWallPlug(
    makeBox,
    'foyer_wall_north_office_plug',
    { x: offDoorCfg.width, y: offDoorCfg.height, z: 0.016 },
    { x: offDoorCfg.x, y: offDoorCfg.height / 2, z: 7.145 },
    wallMat,
    { wrap: true, faceUV: northSegmentUV(offDoorX0, offDoorX1, yMin, offDoorCfg.height) }
  );

  // 2 dầm gỗ áp trần (viền mực cạnh thẳng)
  makeBox('foyer_beam_1', { x: width, y: 0.12, z: 0.18 }, { x: cx, y: yMax - 0.06, z: 2.2 }, beamMat, {
    isPickable: false,
    inkEdges: 0.9,
  });
  makeBox('foyer_beam_2', { x: width, y: 0.12, z: 0.18 }, { x: cx, y: yMax - 0.06, z: 4.8 }, beamMat, {
    isPickable: false,
    inkEdges: 0.9,
  });

  // Tường giật cấp 0.80m ở vách Bắc
  const wingDepth = zMax - FOYER_CONFIG.northWings.protrusionZ;
  const wingCenterZ = FOYER_CONFIG.northWings.protrusionZ + wingDepth / 2;
  const leftWingW = FOYER_CONFIG.northWings.left.xMax - FOYER_CONFIG.northWings.left.xMin;
  const leftWingCx = (FOYER_CONFIG.northWings.left.xMin + FOYER_CONFIG.northWings.left.xMax) / 2;
  const leftWingSize = { x: leftWingW, y: height, z: wingDepth };
  makeBox('foyer_wing_left', leftWingSize, { x: leftWingCx, y: cy, z: wingCenterZ }, wallMat, {
    checkCollisions: true,
    wrap: true,
    faceUV: wallUV(leftWingSize, 0.06),
  });

  const rightWingW = FOYER_CONFIG.northWings.right.xMax - FOYER_CONFIG.northWings.right.xMin;
  const rightWingCx = (FOYER_CONFIG.northWings.right.xMin + FOYER_CONFIG.northWings.right.xMax) / 2;
  const rightWingSize = { x: rightWingW, y: height, z: wingDepth };
  makeBox('foyer_wing_right', rightWingSize, { x: rightWingCx, y: cy, z: wingCenterZ }, wallMat, {
    checkCollisions: true,
    wrap: true,
    faceUV: wallUV(rightWingSize, 1.32),
  });

  // --- Lam gỗ chân tường (y=0..1.15m), nẹp đầu lam & phào chân tường có viền mực ---
  const { addWainscot: addWainscotStrip } = createWainscotBuilder(makeBox, {
    height: wh,
    panelMat: wainscotMat,
    trimMat,
    tileW: wh * 2,
    panelDepth: 0.025,
    capDepth: 0.045,
    capHeight: 0.05,
    baseDepth: 0.035,
    baseHeight: 0.12,
    baseInkEdges: 0.65,
  });

  const westWsLen = FOYER_CONFIG.northWings.protrusionZ - 0.02;
  addWainscotStrip('foyer_ws_west', xMin + 0.013, westWsLen / 2, westWsLen, 'z');
  addWainscotStrip('foyer_ws_east', xMax - 0.013, cz, depth, 'z');
  addWainscotStrip('foyer_ws_south_l', (-4.0 + -0.85) / 2, zMin + 0.013, 3.15, 'x');
  addWainscotStrip('foyer_ws_south_r', (0.85 + 4.5) / 2, zMin + 0.013, 3.65, 'x');
  addWainscotStrip('foyer_ws_wing_l', leftWingCx + 0.014, FOYER_CONFIG.northWings.protrusionZ - 0.013, leftWingW + 0.028, 'x');
  addWainscotStrip('foyer_ws_wing_r', rightWingCx, FOYER_CONFIG.northWings.protrusionZ - 0.013, rightWingW + 0.028, 'x');
  addWainscotStrip('foyer_ws_wing_l_side', FOYER_CONFIG.northWings.left.xMax + 0.013, wingCenterZ, wingDepth, 'z');
  addWainscotStrip('foyer_ws_wing_r_side', FOYER_CONFIG.northWings.right.xMin - 0.013, wingCenterZ, wingDepth, 'z');
  addWainscotStrip('foyer_ws_wing_r_east', FOYER_CONFIG.northWings.right.xMax + 0.013, wingCenterZ, wingDepth, 'z');
  addWainscotStrip('foyer_ws_north_l', (-1.85 + -0.85) / 2, zMax - 0.013, 1.0, 'x');
  addWainscotStrip('foyer_ws_north_r', (0.85 + 1.35) / 2, zMax - 0.013, 0.5, 'x');

  // Phào trần có viền mực
  addRoomCrown(makeBox, 'foyer', FOYER_CONFIG.bounds, trimMat, {
    depth: 0.06,
    height: 0.14,
    inkEdges: 0.75,
    longNames: true,
  });

  // Prompt 15, 39 & 90: Baseboard damp/grime transition strips, sagging ceiling cable & VN Bakelite switches
  {
    const grimeTex = createGrimeStripTexture(scene, 'foyer_grime_tex', { maxAlpha: 0.36 }, textures);
    const grimeMat = makeMaterial('foyer_grime_mat', '#ffffff', null, [0, 0, 0], 1, { skipEmissiveBoost: true });
    grimeMat.diffuseTexture = grimeTex;
    grimeMat.useAlphaFromDiffuseTexture = true;
    grimeMat.disableDepthWrite = true;
    const grimePlanes = [
      { name: 'foyer_grime_west', w: westWsLen, x: xMin + 0.036, z: westWsLen / 2, rotY: -Math.PI / 2 },
      { name: 'foyer_grime_east', w: depth, x: xMax - 0.036, z: cz, rotY: Math.PI / 2 },
      { name: 'foyer_grime_wing_l', w: leftWingW, x: leftWingCx, z: FOYER_CONFIG.northWings.protrusionZ - 0.036, rotY: 0 },
      { name: 'foyer_grime_wing_r', w: rightWingW, x: rightWingCx, z: FOYER_CONFIG.northWings.protrusionZ - 0.036, rotY: 0 },
    ];
    for (const gp of grimePlanes) {
      const p = CreatePlane(gp.name, { width: gp.w, height: 0.32 }, scene);
      p.position.set(gp.x, 0.16, gp.z);
      p.rotation.y = gp.rotY;
      p.material = grimeMat;
      p.isPickable = false;
      p.checkCollisions = false;
      track(p);
    }

    const vnConduitMat = makeMaterial('foyer_vn_conduit_metal', '#2a2d32');
    const vnBakeliteMat = makeMaterial('foyer_vn_bakelite_box', '#171514');
    const vnBrassMat = makeMaterial('foyer_vn_switch_brass', '#b08b46');
    const vnWireMat = makeMaterial('foyer_vn_cable_mat', '#161515');
    // Surface-mounted Vietnamese Bakelite switch + conduit beside office doorway & near notice wing
    addVietnameseWallSwitch(makeBox, 'foyer_sw_office', { x: 4.38, y: 1.32, z: 6.99 }, 'z-', {
      metalMat: vnConduitMat,
      bakeliteMat: vnBakeliteMat,
      brassMat: vnBrassMat,
      ceilingY: yMax - 0.12,
    });
    addVietnameseWallSwitch(makeBox, 'foyer_sw_notice', { x: -3.98, y: 1.32, z: 5.55 }, 'x+', {
      metalMat: vnConduitMat,
      bakeliteMat: vnBakeliteMat,
      brassMat: vnBrassMat,
      ceilingY: yMax - 0.12,
    });
    // Catenary sagging electrical wire from north beam to ceiling pendant rose & clock
    addCatenaryCable(
      scene,
      track,
      'foyer_pendant_cable',
      { x: 0.04, y: yMax - 0.10, z: 4.82 },
      { x: 0.02, y: yMax - 0.04, z: lampCfg.position.z - 0.06 },
      vnWireMat,
      { sag: 0.11, radius: 0.008 }
    );
    // Two distinct vintage framed theater posters breaking up bare East & West lobby walls (Prompt 25 & 33)
    const makePosterTex = (name, { bgTop, bgMid, bgBot, title, subtitle, footer, motif }) => {
      const tex = new DynamicTexture(name, { width: 256, height: 384 }, scene, true);
      textures.push(tex);
      const pctx = tex.getContext();
      const pg = pctx.createLinearGradient(0, 0, 0, 384);
      pg.addColorStop(0, bgTop);
      pg.addColorStop(0.55, bgMid);
      pg.addColorStop(1, bgBot);
      pctx.fillStyle = pg;
      pctx.fillRect(0, 0, 256, 384);
      pctx.strokeStyle = '#c4a266';
      pctx.lineWidth = 6;
      pctx.strokeRect(14, 14, 228, 356);
      pctx.lineWidth = 2;
      pctx.strokeRect(24, 24, 208, 336);
      pctx.fillStyle = '#efe0bc';
      pctx.textAlign = 'center';
      pctx.font = 'bold 18px Georgia, serif';
      pctx.fillText(title, 128, 72, 186);
      pctx.font = 'italic 14px Georgia, serif';
      pctx.fillStyle = '#dfc896';
      pctx.fillText(subtitle, 128, 108, 186);
      pctx.fillStyle = 'rgba(26,16,12,0.62)';
      pctx.fillRect(46, 134, 164, 148);
      pctx.strokeStyle = '#a8844c';
      pctx.lineWidth = 2.5;
      pctx.strokeRect(46, 134, 164, 148);
      pctx.strokeStyle = '#d8b474';
      pctx.lineWidth = 3;
      if (motif === 'arch') {
        pctx.beginPath();
        pctx.arc(128, 220, 52, Math.PI, 0);
        pctx.lineTo(180, 280);
        pctx.moveTo(76, 220);
        pctx.lineTo(76, 280);
        pctx.stroke();
      } else {
        // Vintage theater mask / lantern silhouette for West wall variant
        pctx.beginPath();
        pctx.ellipse(128, 204, 38, 48, 0, 0, Math.PI * 2);
        pctx.stroke();
        pctx.beginPath();
        pctx.arc(114, 194, 7, 0, Math.PI * 2);
        pctx.arc(142, 194, 7, 0, Math.PI * 2);
        pctx.moveTo(112, 224);
        pctx.quadraticCurveTo(128, 214, 144, 224);
        pctx.stroke();
      }
      pctx.fillStyle = '#e8d4a6';
      pctx.font = 'bold 15px Georgia, serif';
      pctx.fillText(footer, 128, 326, 186);
      tex.update(true);
      return tex;
    };
    const posterEastTex = makePosterTex('foyer_poster_east_tex', {
      bgTop: '#56382b', bgMid: '#6f4032', bgBot: '#3c251d',
      title: 'NHÀ HÁT MÀN ĐEN', subtitle: '— ĐÊM DIỄN MÙA THU —', footer: 'VỌNG LÂM • 2013', motif: 'arch',
    });
    const posterWestTex = makePosterTex('foyer_poster_west_tex', {
      bgTop: '#333a44', bgMid: '#483834', bgBot: '#292224',
      title: 'BÓNG ĐÊM SÂN KHẤU', subtitle: '— KỊCH NÓI CỔ ĐIỂN —', footer: 'ĐÊM KHAI MÀN • 1998', motif: 'mask',
    });
    const posterFrameMat = makeMaterial('foyer_poster_frame_mat', '#1c130e');
    posterFrameMat._needsFallbackWood = false;
    posterFrameMat.metallicTexture = null;
    posterFrameMat.roughness = 0.86;
    posterFrameMat.specularIntensity = 0.14;
    posterFrameMat.environmentIntensity = 0.24;
    const posterEastMat = makeMaterial('foyer_poster_east_paper_mat', '#e0d3b8', [0.06, 0.05, 0.036]);
    posterEastMat.diffuseTexture = posterEastTex;
    const posterWestMat = makeMaterial('foyer_poster_west_paper_mat', '#dcd0b8', [0.06, 0.05, 0.038]);
    posterWestMat.diffuseTexture = posterWestTex;
    for (const [tag, px, pz, rotY, pMat] of [
      ['east', xMax - 0.032, 3.1, Math.PI / 2, posterEastMat],
      ['west', xMin + 0.032, 3.85, -Math.PI / 2, posterWestMat],
    ]) {
      const fSize = { x: 0.048, y: 1.18, z: 0.82 };
      makeBox(`foyer_poster_${tag}_frame`, fSize, { x: px, y: 2.04, z: pz }, posterFrameMat, { isPickable: false });
      const art = CreatePlane(`foyer_poster_${tag}_art`, { width: 0.72, height: 1.06 }, scene);
      art.position.set(px + (tag === 'east' ? -0.026 : 0.026), 2.04, pz);
      art.rotation.y = rotY;
      art.material = pMat;
      art.isPickable = false;
      art.checkCollisions = false;
      track(art);
    }
  }

  // Thảm đỏ 1.50 × 6.60 m (wrap: true giữ viền vàng chạy dọc trục Z, không xoay 90°)
  const carpetCfg = FOYER_CONFIG.carpet;
  const carpetMat = makeMaterial('foyer_carpet_mat', [0.96, 0.93, 0.9], [0.015, 0.006, 0.005], [0, 0, 0]);
  carpetMat.diffuseTexture = carpetTex;
  makeBox(
    'foyer_carpet',
    { x: carpetCfg.width, y: carpetCfg.height, z: carpetCfg.depth },
    { x: carpetCfg.x, y: carpetCfg.y, z: carpetCfg.z },
    carpetMat,
    { checkCollisions: false, isPickable: true, wrap: true }
  );
  // Aged brass runner retainer rods anchoring carpet ends
  {
    const runnerBrassMat = makeMaterial('foyer_runner_brass_mat', '#b38c46');
    for (const [tag, rz] of [['s', 0.25], ['n', 6.72]]) {
      const rod = CreateCylinder(`foyer_carpet_rod_${tag}`, { diameter: 0.018, height: carpetCfg.width + 0.08, tessellation: 12 }, scene);
      rod.rotation.z = Math.PI / 2;
      rod.position.set(carpetCfg.x, 0.014, rz);
      rod.material = runnerBrassMat;
      rod.isPickable = false;
      rod.checkCollisions = false;
      track(rod);
    }
  }

  // 2 miếng decal rách thảm viền răng cưa bất đối xứng lộ ván gỗ nâu (y = 0.012m chống z-fighting)
  const tearTex = new DynamicTexture('foyer_carpet_tear_tex', { width: 512, height: 512 }, scene, true);
  tearTex.hasAlpha = true;
  drawCarpetTearTexture(tearTex);
  textures.push(tearTex);
  const tearMat = makeMaterial('foyer_carpet_tear_mat', [1, 1, 1], null, [0, 0, 0]);
  tearMat.diffuseTexture = tearTex;
  tearMat.useAlphaFromDiffuseTexture = true;

  const tearConfigs = [
    { name: 'foyer_carpet_tear_1', x: -0.24, z: 2.45, w: 0.44, h: 0.24, rotY: 0.14 },
    { name: 'foyer_carpet_tear_2', x: 0.26, z: 4.55, w: 0.36, h: 0.2, rotY: -0.18 },
  ];
  for (const tc of tearConfigs) {
    const decal = CreatePlane(tc.name, { width: tc.w, height: tc.h }, scene);
    decal.position.set(tc.x, 0.012, tc.z);
    decal.rotation.x = Math.PI / 2;
    decal.rotation.y = tc.rotY;
    decal.material = tearMat;
    decal.isPickable = false;
    decal.checkCollisions = false;
    track(decal);
  }

  // --- Mảnh vữa bong vụn mỏng sát chân tường (không pickable/va chạm/viền mực) ---
  const debrisLightMat = makeMaterial('foyer_debris_mat', [0.52, 0.45, 0.36], null, [0, 0, 0]);
  const debrisDarkMat = makeMaterial('foyer_debris_dark_mat', [0.36, 0.3, 0.23], null, [0, 0, 0]);
  const debrisSpecs = [
    { x: -3.82, z: 1.45, w: 0.13, d: 0.09, h: 0.01, rotY: 0.4, mat: debrisLightMat },
    { x: -3.72, z: 1.62, w: 0.06, d: 0.05, h: 0.008, rotY: 1.1, mat: debrisDarkMat },
    { x: -3.78, z: 4.75, w: 0.15, d: 0.08, h: 0.011, rotY: -0.5, mat: debrisLightMat },
    { x: -2.62, z: 6.08, w: 0.12, d: 0.07, h: 0.009, rotY: 0.22, mat: debrisLightMat },
    { x: -2.48, z: 6.12, w: 0.06, d: 0.05, h: 0.007, rotY: 0.95, mat: debrisDarkMat },
    { x: 4.32, z: 2.15, w: 0.14, d: 0.09, h: 0.01, rotY: -0.35, mat: debrisLightMat },
    { x: 4.24, z: 2.34, w: 0.07, d: 0.06, h: 0.008, rotY: 0.7, mat: debrisDarkMat },
    { x: 4.3, z: 5.38, w: 0.11, d: 0.07, h: 0.009, rotY: 1.45, mat: debrisLightMat },
  ];
  debrisSpecs.forEach((d, idx) => {
    const chip = makeBox(
      `foyer_debris_${idx}`,
      { x: d.w, y: d.h, z: d.d },
      { x: d.x, y: d.h / 2, z: d.z },
      d.mat,
      { checkCollisions: false, isPickable: false }
    );
    chip.rotation.y = d.rotY;
  });

  // --- 1. Cửa chính door_foyer_to_ext (vách Nam — panel gỗ cổ + phào tối ăn khớp lam tường + tay nắm đồng) ---
  {
    const id = 'door_foyer_to_ext';
    const label = 'Cửa chính';
    const cfg = FOYER_CONFIG.doors.exterior;
    const extPanelTex = createDoorPanelTexture(
      scene,
      'foyer_ext_door_panel_tex',
      { tint: 'rgba(24, 14, 9, 0.16)', isDisposed: () => disposed },
      textures
    );
    const matWood = makeMaterial(`${id}_wood`, [0.68, 0.56, 0.46]);
    matWood.diffuseTexture = extPanelTex;
    matWood.roughness = 0.82;
    matWood.specularIntensity = 0.22;
    matWood.environmentIntensity = 0.34;
    const matTrim = makeMaterial(`${id}_trim`, [0.15, 0.105, 0.075], null, [0.01, 0.008, 0.006]);
    const matSeam = makeMaterial(`${id}_seam`, [0.09, 0.065, 0.048], null, [0, 0, 0]);
    const matBrass = makeMaterial(`${id}_brass`, [0.7, 0.54, 0.25], null, [0.18, 0.14, 0.08]);

    tagInteractable(makeBox(id, { x: cfg.width, y: cfg.height, z: cfg.depth }, { x: cfg.x, y: cfg.y, z: cfg.z }, matWood, { wrap: true }), id, label);
    tagInteractable(makeBox(`${id}_trim_l`, { x: 0.10, y: cfg.height + 0.08, z: 0.055 }, { x: cfg.x - cfg.width / 2 - 0.05, y: (cfg.height + 0.08) / 2, z: cfg.z + 0.04 }, matTrim), id, label);
    tagInteractable(makeBox(`${id}_trim_r`, { x: 0.10, y: cfg.height + 0.08, z: 0.055 }, { x: cfg.x + cfg.width / 2 + 0.05, y: (cfg.height + 0.08) / 2, z: cfg.z + 0.04 }, matTrim), id, label);
    tagInteractable(makeBox(`${id}_trim_t`, { x: cfg.width + 0.24, y: 0.11, z: 0.065 }, { x: cfg.x, y: cfg.height + 0.055, z: cfg.z + 0.045 }, matTrim), id, label);
    tagInteractable(makeBox(`${id}_seam`, { x: 0.036, y: cfg.height, z: 0.02 }, { x: cfg.x, y: cfg.y, z: cfg.z + cfg.depth / 2 + 0.01 }, matSeam), id, label);
    tagInteractable(makeBox(`${id}_plate_l`, { x: 0.062, y: 0.26, z: 0.012 }, { x: cfg.x - 0.13, y: 1.0, z: cfg.z + cfg.depth / 2 + 0.008 }, matBrass), id, label);
    tagInteractable(makeBox(`${id}_plate_r`, { x: 0.062, y: 0.26, z: 0.012 }, { x: cfg.x + 0.13, y: 1.0, z: cfg.z + cfg.depth / 2 + 0.008 }, matBrass), id, label);
    // 3D projecting brass pull bars with top/bottom standoff brackets
    for (const [sideTag, hx] of [['l', cfg.x - 0.13], ['r', cfg.x + 0.13]]) {
      tagInteractable(makeBox(`${id}_handle_${sideTag}`, { x: 0.022, y: 0.18, z: 0.024 }, { x: hx, y: 1.0, z: cfg.z + cfg.depth / 2 + 0.042 }, matBrass), id, label);
      tagInteractable(makeBox(`${id}_handle_${sideTag}_top`, { x: 0.022, y: 0.022, z: 0.032 }, { x: hx, y: 1.08, z: cfg.z + cfg.depth / 2 + 0.026 }, matBrass), id, label);
      tagInteractable(makeBox(`${id}_handle_${sideTag}_bot`, { x: 0.022, y: 0.022, z: 0.032 }, { x: hx, y: 0.92, z: cfg.z + cfg.depth / 2 + 0.026 }, matBrass), id, label);
    }
    tagInteractable(makeBox(`${id}_kickplate`, { x: cfg.width - 0.08, y: 0.16, z: 0.008 }, { x: cfg.x, y: 0.085, z: cfg.z + cfg.depth / 2 + 0.006 }, matBrass), id, label);
    interactables.push({ id, label });
  }

  // --- 2. Cửa đôi Khán phòng door_foyer_to_aud (2 cánh bản lề thật xoay mở +Z vào Khán phòng) ---
  let auditoriumDoor = null;
  let syncAudDoorSeamHit = null;
  let officeDoorHinge = null;
  let officeDoor = null;
  let doorAnimObserver = null;
  {
    const id = 'door_foyer_to_aud';
    const label = 'Cửa vào Khán phòng';
    const cfg = FOYER_CONFIG.doors.auditorium;
    const matFrame = makeMaterial(`${id}_frame`, [0.24, 0.165, 0.11], null, [0.01, 0.008, 0.006]);
    const matLeafBack = makeMaterial(`${id}_leaf_back`, [0.32, 0.16, 0.13]);
    const matBrass = makeMaterial(`${id}_brass`, [0.72, 0.56, 0.26], null, [0.18, 0.14, 0.08]);

    const audDoorLeftOpts = {
      wrapU: Texture.CLAMP_ADDRESSMODE,
      wrapV: Texture.CLAMP_ADDRESSMODE,
      uScale: 0.5,
      uOffset: 0.0,
    };
    const audDoorRightOpts = {
      wrapU: Texture.CLAMP_ADDRESSMODE,
      wrapV: Texture.CLAMP_ADDRESSMODE,
      uScale: 0.5,
      uOffset: 0.5,
    };
    const audDiffLeftTex = loadTex(scene, './3d/foyer/aud_door_padded.webp', audDoorLeftOpts, textures);
    const audDiffRightTex = loadTex(scene, './3d/foyer/aud_door_padded.webp', audDoorRightOpts, textures);
    const audNormLeftTex = loadTex(scene, './3d/foyer/aud_door_padded_normal.webp', audDoorLeftOpts, textures);
    const audNormRightTex = loadTex(scene, './3d/foyer/aud_door_padded_normal.webp', audDoorRightOpts, textures);

    const matLeafLeftHalf = makeMaterial(`${id}_leaf_art_l`, [0.95, 0.93, 0.9], null, [0.02, 0.016, 0.012]);
    matLeafLeftHalf.diffuseTexture = audDiffLeftTex;
    matLeafLeftHalf.bumpTexture = audNormLeftTex;
    matLeafLeftHalf.bumpTexture.level = 0.2;

    const matLeafRightHalf = makeMaterial(`${id}_leaf_art_r`, [0.95, 0.93, 0.9], null, [0.02, 0.016, 0.012]);
    matLeafRightHalf.diffuseTexture = audDiffRightTex;
    matLeafRightHalf.bumpTexture = audNormRightTex;
    matLeafRightHalf.bumpTexture.level = 0.2;

    // Lót khuôn cửa & bệ sàn liền mạch xuyên tường (z ∈ [6.98, 7.22]) chống hở sáng & hụt chân (nhô 2mm tránh z-fighting mép cắt)
    makeBox(`${id}_jamb_l`, { x: 0.032, y: cfg.height, z: 0.24 }, { x: -cfg.width / 2 - 0.014, y: cfg.height / 2, z: 7.1 }, doorTrimMat, { isPickable: false, inkEdges: 0.7 });
    makeBox(`${id}_jamb_r`, { x: 0.032, y: cfg.height, z: 0.24 }, { x: cfg.width / 2 + 0.014, y: cfg.height / 2, z: 7.1 }, doorTrimMat, { isPickable: false, inkEdges: 0.7 });
    makeBox(`${id}_jamb_t`, { x: cfg.width + 0.064, y: 0.036, z: 0.24 }, { x: cfg.x, y: cfg.height + 0.016, z: 7.1 }, doorTrimMat, { isPickable: false, inkEdges: 0.7 });
    const floorBridge = makeBox(`${id}_floor_bridge`, { x: 1.8, y: t, z: 0.36 }, { x: cfg.x, y: yMin - t / 2, z: 7.1 }, trimMat, { checkCollisions: true, isPickable: false });
    floorBridge.isVisible = false;
    makeBox(`${id}_sill`, { x: cfg.width, y: 0.008, z: 0.22 }, { x: cfg.x, y: 0.004, z: 7.1 }, doorTrimMat, { checkCollisions: false, isPickable: false });

    // Phào khung cửa phía Sảnh (rỗng giữa, không chặn lối)
    makeBox(`${id}_trim_l`, { x: 0.1, y: cfg.height + 0.12, z: 0.06 }, { x: cfg.x - cfg.width / 2 - 0.05, y: (cfg.height + 0.12) / 2, z: 6.97 }, doorTrimMat, { isPickable: false, inkEdges: 0.75 });
    makeBox(`${id}_trim_r`, { x: 0.1, y: cfg.height + 0.12, z: 0.06 }, { x: cfg.x + cfg.width / 2 + 0.05, y: (cfg.height + 0.12) / 2, z: 6.97 }, doorTrimMat, { isPickable: false, inkEdges: 0.75 });
    makeBox(`${id}_trim_t`, { x: cfg.width + 0.26, y: 0.12, z: 0.08 }, { x: cfg.x, y: cfg.height + 0.06, z: 6.97 }, doorTrimMat, { isPickable: false, inkEdges: 0.75 });

    const openingW = cfg.width;
    const seamGap = 0.008;
    const leafW = (openingW - seamGap) / 2;
    const leafH = cfg.height;
    const leafD = 0.05;
    const hingeZ = 7.08;
    const openAngle = Math.PI / 2;
    const audDoorMeshes = [];

    const registerDoorMesh = (mesh) => {
      tagInteractable(mesh, id, label);
      audDoorMeshes.push(mesh);
      return mesh;
    };

    // Cánh trái — pivot tại (-0.75, 0, 7.08)
    const leftHinge = new TransformNode(`${id}_hinge_l`, scene);
    leftHinge.parent = root;
    leftHinge.position.set(-openingW / 2, 0, hingeZ);
    childNodes.push(leftHinge);
    registerDoorMesh(
      makeBox(`${id}_leaf_l`, { x: leafW, y: leafH, z: leafD }, { x: leafW / 2, y: leafH / 2, z: -leafD / 2 }, matLeafBack, {
        parent: leftHinge,
        checkCollisions: false,
        inkEdges: 0.65,
      })
    );
    const leftFrontArt = CreatePlane(`${id}_art_l_front`, { width: leafW, height: leafH }, scene);
    leftFrontArt.position.set(leafW / 2, leafH / 2, -leafD - 0.002);
    leftFrontArt.material = matLeafLeftHalf;
    leftFrontArt.checkCollisions = false;
    registerDoorMesh(track(leftFrontArt, leftHinge));

    const leftBackArt = CreatePlane(`${id}_art_l_back`, { width: leafW, height: leafH }, scene);
    leftBackArt.position.set(leafW / 2, leafH / 2, 0.002);
    leftBackArt.rotation.y = Math.PI;
    leftBackArt.material = matLeafRightHalf;
    leftBackArt.checkCollisions = false;
    registerDoorMesh(track(leftBackArt, leftHinge));

    // Sculpted brass push plates, pull bars & bottom kickplates (matching 2D ref foyer.png)
    registerDoorMesh(makeBox(`${id}_plate_l_front`, { x: 0.064, y: 0.28, z: 0.01 }, { x: leafW - 0.158, y: 1.0, z: -leafD - 0.007 }, matBrass, { parent: leftHinge }));
    registerDoorMesh(makeBox(`${id}_handle_l_front`, { x: 0.024, y: 0.18, z: 0.026 }, { x: leafW - 0.158, y: 1.0, z: -leafD - 0.024 }, matBrass, { parent: leftHinge }));
    registerDoorMesh(makeBox(`${id}_handle_l_back`, { x: 0.028, y: 0.2, z: 0.024 }, { x: leafW - 0.158, y: 1.0, z: 0.014 }, matBrass, { parent: leftHinge }));
    registerDoorMesh(makeBox(`${id}_kickplate_l_front`, { x: leafW - 0.05, y: 0.18, z: 0.008 }, { x: leafW / 2, y: 0.095, z: -leafD - 0.006 }, matBrass, { parent: leftHinge }));

    // Cánh phải — pivot tại (+0.75, 0, 7.08)
    const rightHinge = new TransformNode(`${id}_hinge_r`, scene);
    rightHinge.parent = root;
    rightHinge.position.set(openingW / 2, 0, hingeZ);
    childNodes.push(rightHinge);
    registerDoorMesh(
      makeBox(`${id}_leaf_r`, { x: leafW, y: leafH, z: leafD }, { x: -leafW / 2, y: leafH / 2, z: -leafD / 2 }, matLeafBack, {
        parent: rightHinge,
        checkCollisions: false,
        inkEdges: 0.65,
      })
    );
    const rightFrontArt = CreatePlane(`${id}_art_r_front`, { width: leafW, height: leafH }, scene);
    rightFrontArt.position.set(-leafW / 2, leafH / 2, -leafD - 0.002);
    rightFrontArt.material = matLeafRightHalf;
    rightFrontArt.checkCollisions = false;
    registerDoorMesh(track(rightFrontArt, rightHinge));

    const rightBackArt = CreatePlane(`${id}_art_r_back`, { width: leafW, height: leafH }, scene);
    rightBackArt.position.set(-leafW / 2, leafH / 2, 0.002);
    rightBackArt.rotation.y = Math.PI;
    rightBackArt.material = matLeafLeftHalf;
    rightBackArt.checkCollisions = false;
    registerDoorMesh(track(rightBackArt, rightHinge));

    registerDoorMesh(makeBox(`${id}_plate_r_front`, { x: 0.064, y: 0.28, z: 0.01 }, { x: -leafW + 0.158, y: 1.0, z: -leafD - 0.007 }, matBrass, { parent: rightHinge }));
    registerDoorMesh(makeBox(`${id}_handle_r_front`, { x: 0.024, y: 0.18, z: 0.026 }, { x: -leafW + 0.158, y: 1.0, z: -leafD - 0.024 }, matBrass, { parent: rightHinge }));
    registerDoorMesh(makeBox(`${id}_handle_r_back`, { x: 0.028, y: 0.2, z: 0.024 }, { x: -leafW + 0.158, y: 1.0, z: 0.014 }, matBrass, { parent: rightHinge }));
    registerDoorMesh(makeBox(`${id}_kickplate_r_front`, { x: leafW - 0.05, y: 0.18, z: 0.008 }, { x: -leafW / 2, y: 0.095, z: -leafD - 0.006 }, matBrass, { parent: rightHinge }));

    // Collider chặn khi đóng, gỡ ngay khi mở
    const doorCollider = makeBox(`${id}_collider`, { x: 1.54, y: leafH, z: 0.16 }, { x: 0, y: leafH / 2, z: 7.06 }, matFrame, {
      checkCollisions: true,
      isPickable: false,
    });
    doorCollider.isVisible = false;
    doorCollider.metadata = { isCollider: true };

    // Hit-proxy vô hình che khe hở 8 mm tại tâm x = 0 (interaction.js lọc visibility <= 0 nên dùng alpha = 0).
    // Đặt mặt trước tại z = hingeZ - leafD - 0.0015 (sau mặt art_front 0.5 mm) để giữ nguyên tầm pick 3 m và góc sát mép trên/dưới.
    const matSeamHit = makeMaterial(`${id}_seam_hit_mat`, [0, 0, 0], null, [0, 0, 0], 0, {
      skipEmissiveBoost: true,
    });
    matSeamHit.disableLighting = true;
    matSeamHit.disableDepthWrite = true;
    matSeamHit.disableColorWrite = true;
    matSeamHit.fogEnabled = false;
    const seamHitDepth = 0.02;
    const audDoorSeamHit = registerDoorMesh(
      makeBox(
        'foyer_aud_door_seam_hit',
        { x: 0.06, y: leafH, z: seamHitDepth },
        { x: cfg.x, y: leafH / 2, z: hingeZ - leafD - 0.0015 + seamHitDepth / 2 },
        matSeamHit,
        { checkCollisions: false, isPickable: true }
      )
    );

    let doorTargetOpen = false;
    let doorProgress = 0;
    let officeDoorTargetOpen = false;
    let officeDoorProgress = 0;
    let officeDoorAjarAngle = 0.06;
    let officeDoorHingeRef = null;
    const doorAnimDuration = reducedMotion ? 0.15 : 0.85;
    const applyDoorAngles = (progress) => {
      const eased = progress * progress * (3 - 2 * progress);
      leftHinge.rotation.y = -openAngle * eased;
      rightHinge.rotation.y = openAngle * eased;
    };
    const applyOfficeDoorAngle = (progress) => {
      if (!officeDoorHingeRef) return;
      const eased = progress * progress * (3 - 2 * progress);
      officeDoorHingeRef.rotation.y = officeDoorAjarAngle * (1 - eased) + (-Math.PI / 2) * eased;
    };
    syncAudDoorSeamHit = () => {
      const closed = !doorTargetOpen && doorProgress <= 0.001 && Boolean(audWallPlug?.isPlugged());
      if (audDoorSeamHit.isEnabled() !== closed) {
        audDoorSeamHit.setEnabled(closed);
        if (closed) {
          audDoorSeamHit.computeWorldMatrix(true);
          audDoorSeamHit.refreshBoundingInfo(true);
        }
      }
      audDoorSeamHit.isPickable = closed;
    };
    applyDoorAngles(0);
    syncAudDoorSeamHit();

    doorAnimObserver = scene.onBeforeRenderObservable.add(() => {
      const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
      const step = dt / doorAnimDuration;
      const target = doorTargetOpen ? 1 : 0;
      if (doorProgress !== target) {
        doorProgress = target > doorProgress ? Math.min(1, doorProgress + step) : Math.max(0, doorProgress - step);
        applyDoorAngles(doorProgress);
        syncAudDoorSeamHit();
      }
      const offTarget = officeDoorTargetOpen ? 1 : 0;
      if (officeDoorProgress !== offTarget) {
        officeDoorProgress =
          offTarget > officeDoorProgress
            ? Math.min(1, officeDoorProgress + step)
            : Math.max(0, officeDoorProgress - step);
        applyOfficeDoorAngle(officeDoorProgress);
      }
    });

    const setOpen = (open, { immediate = false } = {}) => {
      doorTargetOpen = Boolean(open);
      if (doorTargetOpen) {
        doorCollider.checkCollisions = false;
        doorCollider.setEnabled(false);
      } else {
        doorCollider.setEnabled(true);
        doorCollider.checkCollisions = true;
      }
      if (immediate) {
        doorProgress = doorTargetOpen ? 1 : 0;
        applyDoorAngles(doorProgress);
      }
      syncAudDoorSeamHit();
    };

    const setPrompt = (promptText) => {
      for (const mesh of audDoorMeshes) {
        mesh.metadata = { interactId: id, label, ...(promptText ? { promptText } : {}) };
      }
    };

    auditoriumDoor = {
      setOpen,
      isOpen: () => doorTargetOpen,
      getProgress: () => doorProgress,
      getClearWidth: () => Number((openingW - 2 * leafD).toFixed(2)),
      setPrompt,
      leftHinge,
      rightHinge,
      collider: doorCollider,
    };
    interactables.push({ id, label });

    // --- 3. Cửa đơn Văn phòng door_foyer_to_office (bản lề thật mở +Z vào Văn phòng, pivot tại (3.41, 0, 7.104)) ---
    {
      const offId = 'door_foyer_to_office';
      const offLabel = 'Cửa vào Văn phòng';
      const offCfg = FOYER_CONFIG.doors.office;
      const offHalfW = offCfg.width / 2;
      const offH = offCfg.height;

      const matOffLeaf = makeMaterial(`${offId}_leaf`, [0.85, 0.72, 0.58], [0.018, 0.012, 0.008], [0.015, 0.012, 0.008]);
      const offPanelTex = createDoorPanelTexture(
        scene,
        'foyer_office_door_panel_tex',
        { tint: 'rgba(28, 17, 10, 0.06)', isDisposed: () => disposed },
        textures
      );
      matOffLeaf.diffuseTexture = offPanelTex;
      const matOffBrass = makeMaterial(`${offId}_brass`, [0.74, 0.58, 0.26], null, [0.18, 0.14, 0.08]);

      // Lót khuôn sâu 0.20 m (z ∈ [6.998, 7.198], KHÔNG nhô vào vách trong auditorium z=7.20)
      makeBox(`${offId}_jamb_l`, { x: 0.032, y: offH, z: 0.2 }, { x: offCfg.x - offHalfW - 0.014, y: offH / 2, z: 7.098 }, doorTrimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${offId}_jamb_r`, { x: 0.032, y: offH, z: 0.2 }, { x: offCfg.x + offHalfW + 0.014, y: offH / 2, z: 7.098 }, doorTrimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${offId}_jamb_t`, { x: offCfg.width + 0.064, y: 0.036, z: 0.2 }, { x: offCfg.x, y: offH + 0.016, z: 7.098 }, doorTrimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${offId}_sill`, { x: offCfg.width, y: 0.008, z: 0.2 }, { x: offCfg.x, y: 0.004, z: 7.098 }, doorTrimMat, { checkCollisions: false, isPickable: false });

      // Phào khung cửa phía Sảnh (rỗng giữa, không chặn raycast/va chạm)
      makeBox(`${offId}_trim_l`, { x: 0.07, y: offH + 0.08, z: 0.05 }, { x: offCfg.x - offHalfW - 0.035, y: (offH + 0.08) / 2, z: 6.97 }, doorTrimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${offId}_trim_r`, { x: 0.07, y: offH + 0.08, z: 0.05 }, { x: offCfg.x + offHalfW + 0.035, y: (offH + 0.08) / 2, z: 6.97 }, doorTrimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${offId}_trim_t`, { x: offCfg.width + 0.18, y: 0.09, z: 0.06 }, { x: offCfg.x, y: offH + 0.045, z: 6.97 }, doorTrimMat, { isPickable: false, inkEdges: 0.7 });

      // Cầu sàn dày 0.20 m (đỉnh y = 0.00 m) chống hụt capsule qua khe 0.20 m giữa Sảnh và Văn phòng
      const offFloorBridge = makeBox(
        `${offId}_floor_bridge`,
        { x: 1.2, y: 0.2, z: 0.36 },
        { x: offCfg.x, y: -0.1, z: 7.1 },
        trimMat,
        { checkCollisions: true, isPickable: false }
      );
      offFloorBridge.isVisible = false;
      offFloorBridge.metadata = { isCollider: true };

      const offDoorMeshes = [];
      const registerOffMesh = (mesh) => {
        tagInteractable(mesh, offId, offLabel);
        offDoorMeshes.push(mesh);
        return mesh;
      };

      const offLeafW = 0.88;
      const offLeafH = 2.08;
      const offLeafD = 0.044;
      const hingePivot = new TransformNode(`${offId}_hinge`, scene);
      hingePivot.parent = root;
      hingePivot.position.set(3.41, 0, 7.104);
      childNodes.push(hingePivot);
      officeDoorHingeRef = hingePivot;
      officeDoorHinge = hingePivot;

      registerOffMesh(
        makeBox(
          offId,
          { x: offLeafW, y: offLeafH, z: offLeafD },
          { x: offLeafW / 2, y: offLeafH / 2, z: -offLeafD / 2 },
          matOffLeaf,
          { parent: hingePivot, wrap: true, checkCollisions: false, inkEdges: 0.65 }
        )
      );
      registerOffMesh(makeBox(`${offId}_plate_front`, { x: 0.044, y: 0.15, z: 0.01 }, { x: 0.78, y: 1.0, z: -0.049 }, matOffBrass, { parent: hingePivot }));
      registerOffMesh(makeBox(`${offId}_handle_front`, { x: 0.105, y: 0.022, z: 0.024 }, { x: 0.74, y: 1.01, z: -0.068 }, matOffBrass, { parent: hingePivot }));
      registerOffMesh(makeBox(`${offId}_handle_back`, { x: 0.095, y: 0.024, z: 0.024 }, { x: 0.745, y: 1.01, z: 0.022 }, matOffBrass, { parent: hingePivot }));

      const offDoorCollider = makeBox(
        `${offId}_collider`,
        { x: 0.94, y: offH, z: 0.16 },
        { x: offCfg.x, y: offH / 2, z: 7.06 },
        matFrame,
        { checkCollisions: true, isPickable: false }
      );
      offDoorCollider.isVisible = false;
      offDoorCollider.metadata = { isCollider: true };

      applyOfficeDoorAngle(0);

      officeDoor = {
        setOpen: (open, { immediate = false } = {}) => {
          officeDoorTargetOpen = Boolean(open);
          if (officeDoorTargetOpen) {
            officeDoorAjarAngle = 0;
            offDoorCollider.checkCollisions = false;
            offDoorCollider.setEnabled(false);
          } else {
            offDoorCollider.setEnabled(true);
            offDoorCollider.checkCollisions = true;
          }
          if (immediate) {
            officeDoorProgress = officeDoorTargetOpen ? 1 : 0;
            applyOfficeDoorAngle(officeDoorProgress);
          }
        },
        isOpen: () => officeDoorTargetOpen,
        getProgress: () => officeDoorProgress,
        setAjarAngle: (rad) => {
          if (officeDoorTargetOpen) return;
          officeDoorAjarAngle = Math.max(0, Math.min(0.14, Number(rad) || 0));
          applyOfficeDoorAngle(officeDoorProgress);
        },
        setPrompt: (promptText) => {
          for (const mesh of offDoorMeshes) {
            mesh.metadata = { interactId: offId, label: offLabel, ...(promptText ? { promptText } : {}) };
          }
        },
        hinge: hingePivot,
        collider: offDoorCollider,
      };
      interactables.push({ id: offId, label: offLabel });
    }
  }

  // --- 4. Đồng hồ 00:13 foyer_clock (mặt cong KHÔNG bật EdgesRenderer) ---
  {
    const id = 'foyer_clock';
    const label = 'Đồng hồ 00:13';
    const cfg = FOYER_CONFIG.clock;
    const matRim = makeMaterial(`${id}_rim`, [0.32, 0.22, 0.13], null, [0.16, 0.13, 0.07]);
    const matFace = makeMaterial(
      `${id}_face`,
      [0.96, 0.93, 0.86],
      useExternalLights ? [0.34, 0.28, 0.19] : [0.24, 0.2, 0.14],
      [0, 0, 0]
    );

    const clockTex = new DynamicTexture('foyer_clock_tex', { width: 512, height: 512 }, scene, true);
    drawClockFaceTexture(clockTex);
    textures.push(clockTex);
    matFace.diffuseTexture = clockTex;
    matFace.emissiveTexture = clockTex;

    const casing = CreateCylinder(id, { diameter: cfg.diameter, height: cfg.depth, tessellation: 32 }, scene);
    casing.rotation.x = Math.PI / 2;
    casing.position.set(cfg.x, cfg.y, cfg.z);
    casing.material = matRim;
    casing.checkCollisions = false;
    tagInteractable(track(casing), id, label);

    const face = CreateDisc(`${id}_face`, { radius: cfg.diameter * 0.45, tessellation: 32 }, scene);
    face.position.set(cfg.x, cfg.y, cfg.z - cfg.depth / 2 - 0.005);
    face.material = matFace;
    face.checkCollisions = false;
    tagInteractable(track(face), id, label);
    interactables.push({ id, label });
  }

  // --- 5. Nhân vật Khoa sprite 2.5D vẽ tay foyer_khoa (2A: BILLBOARDMODE_Y, tỷ lệ ảnh 356x1024) ---
  const khoaCfg = FOYER_CONFIG.khoa;
  const khoa = createKhoaEntity(scene, {
    parent: root,
    id: 'foyer_khoa',
    label: 'Khoa',
    position: { x: khoaCfg.x, y: khoaCfg.y, z: khoaCfg.z },
    yaw: khoaCfg.yaw,
    height: khoaCfg.height,
    spriteHeight: 1.72,
    colliderWidth: khoaCfg.colliderWidth,
    colliderDepth: khoaCfg.colliderDepth,
    reducedMotion,
    patrol: khoaCfg.patrol,
  });
  interactables.push({ id: khoa.id, label: khoa.label });

  // --- 6. Tủ kính & bảng thông báo canon foyer_notice (viền mực khung tủ, KHÔNG bật trên kính) ---
  {
    const id = 'foyer_notice';
    const label = 'Bảng thông báo';
    const cfg = FOYER_CONFIG.notice;
    const matFrame = makeMaterial(`${id}_frame`, [0.28, 0.20, 0.14], null, [0.01, 0.01, 0.01]);
    // Gentle recessed display-case warm fill so small Vietnamese notice text stays sharp and legible from foyer entrance
    const matBoard = makeMaterial(`${id}_board`, [0.96, 0.94, 0.89], [0.26, 0.22, 0.16], [0, 0, 0]);
    matBoard.emissiveColor = new Color3(0.058, 0.048, 0.034);
    const matGlass = makeMaterial(`${id}_glass`, [0.478, 0.49, 0.455], null, [0.09, 0.09, 0.08]);
    matGlass.alpha = 0.06;
    const matNoticeBrass = makeMaterial(`${id}_brass`, '#b58e48');

    const noticeTex = new DynamicTexture('foyer_notice_tex', { width: 512, height: 512 }, scene, true);
    drawNoticeBoardTexture(noticeTex);
    textures.push(noticeTex);
    matBoard.diffuseTexture = noticeTex;

    const innerW = cfg.width - 0.14;
    const innerH = cfg.height - 0.14;
    const frontZ = cfg.z - cfg.depth / 2;

    tagInteractable(makeBox(id, { x: cfg.width, y: cfg.height, z: cfg.depth * 0.6 }, { x: cfg.x, y: cfg.y, z: cfg.z + cfg.depth * 0.2 }, matFrame), id, label);
    tagInteractable(makeBox(`${id}_rim_l`, { x: 0.07, y: cfg.height, z: cfg.depth }, { x: cfg.x - cfg.width / 2 + 0.035, y: cfg.y, z: cfg.z }, matFrame, { inkEdges: 0.65 }), id, label);
    tagInteractable(makeBox(`${id}_rim_r`, { x: 0.07, y: cfg.height, z: cfg.depth }, { x: cfg.x + cfg.width / 2 - 0.035, y: cfg.y, z: cfg.z }, matFrame, { inkEdges: 0.65 }), id, label);
    tagInteractable(makeBox(`${id}_rim_t`, { x: cfg.width, y: 0.07, z: cfg.depth }, { x: cfg.x, y: cfg.y + cfg.height / 2 - 0.035, z: cfg.z }, matFrame, { inkEdges: 0.65 }), id, label);
    tagInteractable(makeBox(`${id}_rim_b`, { x: cfg.width, y: 0.07, z: cfg.depth }, { x: cfg.x, y: cfg.y - cfg.height / 2 + 0.035, z: cfg.z }, matFrame, { inkEdges: 0.65 }), id, label);
    tagInteractable(makeBox(`${id}_divider`, { x: 0.024, y: innerH, z: 0.024 }, { x: cfg.x, y: cfg.y, z: frontZ + 0.012 }, matFrame, { inkEdges: 0.65 }), id, label);
    // Brass corner hinges & latch on the wooden notice display cabinet
    tagInteractable(makeBox(`${id}_latch`, { x: 0.026, y: 0.055, z: 0.014 }, { x: cfg.x + 0.02, y: cfg.y, z: frontZ - 0.008 }, matNoticeBrass), id, label);
    for (const dy of [-0.34, 0.34]) {
      tagInteractable(makeBox(`${id}_hinge_l_${dy > 0 ? 't' : 'b'}`, { x: 0.02, y: 0.055, z: 0.016 }, { x: cfg.x - cfg.width / 2 + 0.02, y: cfg.y + dy, z: frontZ - 0.004 }, matNoticeBrass), id, label);
      tagInteractable(makeBox(`${id}_hinge_r_${dy > 0 ? 't' : 'b'}`, { x: 0.02, y: 0.055, z: 0.016 }, { x: cfg.x + cfg.width / 2 - 0.02, y: cfg.y + dy, z: frontZ - 0.004 }, matNoticeBrass), id, label);
    }

    const boardPlane = CreatePlane(`${id}_inner`, { width: innerW, height: innerH }, scene);
    boardPlane.position.set(cfg.x, cfg.y, frontZ + 0.03);
    boardPlane.material = matBoard;
    boardPlane.checkCollisions = false;
    tagInteractable(track(boardPlane), id, label);

    const glassPlane = CreatePlane(`${id}_glass`, { width: innerW, height: innerH }, scene);
    glassPlane.position.set(cfg.x, cfg.y, frontZ - 0.004);
    glassPlane.material = matGlass;
    glassPlane.checkCollisions = false;
    glassPlane.isPickable = false;
    track(glassPlane);

    interactables.push({ id, label });
  }

  // --- 7. Quầy vé & silhouette nâng cấp foyer_ticket (không CSG) ---
  {
    const id = 'foyer_ticket';
    const label = 'Quầy vé';
    const cfg = FOYER_CONFIG.ticket;
    const matBase = makeMaterial(`${id}_base`, [0.227, 0.157, 0.106], null, [0.01, 0.008, 0.006]);
    const matLedge = makeMaterial(`${id}_ledge`, [0.29, 0.2, 0.133], null, [0.015, 0.012, 0.008]);
    const matPlaque = makeMaterial(`${id}_plaque`, [0.42, 0.31, 0.16], null, [0.12, 0.1, 0.05]);
    const ticketRecessTex = new DynamicTexture('foyer_ticket_recess_tex', { width: 256, height: 256 }, scene, true);
    drawTicketBoothBackTexture(ticketRecessTex);
    textures.push(ticketRecessTex);
    const matOpening = makeMaterial(`${id}_opening`, [1, 1, 1], [0.16, 0.115, 0.068], [0, 0, 0]);
    matOpening.diffuseTexture = ticketRecessTex;
    matOpening.roughness = 0.94;
    matOpening.specularIntensity = 0.08;
    matOpening.environmentIntensity = 0.14;
    const matSlotHole = makeMaterial(`${id}_slot_hole`, [0.025, 0.020, 0.016], null, [0, 0, 0]);
    const matBar = makeMaterial(`${id}_bar`, '#4e3e29', null, [0.12, 0.1, 0.08]);
    matBar.metallicTexture = null;
    matBar.metallic = 0.56;
    matBar.roughness = 0.52;
    matBar.specularIntensity = 0.45;
    matBar.environmentIntensity = 0.45;

    // Thân dưới & mặt bệ gỗ có collision; KHÔNG đặt hộp chắn phía trên y=0.98
    tagInteractable(makeBox(`${id}_base`, { x: 1.6, y: 0.92, z: 0.26 }, { x: cfg.x, y: 0.46, z: 6.07 }, matBase, { checkCollisions: true, inkEdges: 0.75 }), id, label);
    const ledgeCenterZ = (cfg.ledgeZMin + cfg.ledgeZMax) / 2;
    tagInteractable(
      makeBox(
        `${id}_ledge`,
        { x: cfg.ledgeWidth, y: cfg.ledgeHeight, z: cfg.ledgeDepth },
        { x: cfg.x, y: cfg.ledgeY - cfg.ledgeHeight / 2, z: ledgeCenterZ },
        matLedge,
        { checkCollisions: true, inkEdges: 0.7 }
      ),
      id,
      label
    );

    // 2 giá đỡ cong (corbel) dưới bệ y=0.98
    for (const side of [-1, 1]) {
      const tag = side < 0 ? 'l' : 'r';
      const bx = cfg.x + side * 0.66;
      tagInteractable(makeBox(`${id}_corbel_${tag}_top`, { x: 0.08, y: 0.09, z: 0.16 }, { x: bx, y: 0.875, z: 5.99 }, matLedge, { inkEdges: 0.6 }), id, label);
      const scroll = CreateCylinder(`${id}_corbel_${tag}_scroll`, { diameter: 0.11, height: 0.075, tessellation: 14 }, scene);
      scroll.rotation.z = Math.PI / 2;
      scroll.position.set(bx, 0.785, 6.015);
      scroll.material = matLedge;
      scroll.checkCollisions = false;
      tagInteractable(track(scroll), id, label);
      tagInteractable(makeBox(`${id}_corbel_${tag}_tail`, { x: 0.07, y: 0.15, z: 0.07 }, { x: bx, y: 0.7, z: 6.04 }, matBase, { inkEdges: 0.55 }), id, label);
    }

    // Hollow 4-piece molded ticket booth window surround framing a REAL recessed dark glazed interior cavity!
    const fZ = 6.145;
    const jambW = 0.085;
    tagInteractable(makeBox(`${id}_frame`, { x: jambW, y: cfg.windowHeight + 0.14, z: 0.065 }, { x: cfg.x - cfg.windowWidth / 2 - jambW / 2, y: cfg.y, z: fZ }, matBase, { inkEdges: 0.75 }), id, label);
    tagInteractable(makeBox(`${id}_frame_r`, { x: jambW, y: cfg.windowHeight + 0.14, z: 0.065 }, { x: cfg.x + cfg.windowWidth / 2 + jambW / 2, y: cfg.y, z: fZ }, matBase, { inkEdges: 0.75 }), id, label);
    tagInteractable(makeBox(`${id}_frame_t`, { x: cfg.windowWidth + jambW * 2, y: 0.075, z: 0.065 }, { x: cfg.x, y: cfg.y + cfg.windowHeight / 2 + 0.035, z: fZ }, matBase, { inkEdges: 0.75 }), id, label);
    tagInteractable(makeBox(`${id}_frame_b`, { x: cfg.windowWidth + jambW * 2, y: 0.055, z: 0.065 }, { x: cfg.x, y: cfg.y - cfg.windowHeight / 2 - 0.025, z: fZ }, matBase, { inkEdges: 0.75 }), id, label);
    tagInteractable(makeBox(`${id}_crown`, { x: cfg.windowWidth + 0.28, y: 0.11, z: 0.09 }, { x: cfg.x, y: cfg.y + cfg.windowHeight / 2 + 0.11, z: cfg.z - 0.02 }, matLedge, { inkEdges: 0.7 }), id, label);
    tagInteractable(makeBox(`${id}_crest_base`, { x: 0.94, y: 0.08, z: 0.08 }, { x: cfg.x, y: 2.275, z: cfg.z - 0.02 }, matBase, { inkEdges: 0.65 }), id, label);
    tagInteractable(makeBox(`${id}_crest_side_l`, { x: 0.22, y: 0.055, z: 0.075 }, { x: cfg.x - 0.52, y: 2.26, z: cfg.z - 0.02 }, matLedge, { inkEdges: 0.6 }), id, label);
    tagInteractable(makeBox(`${id}_crest_side_r`, { x: 0.22, y: 0.055, z: 0.075 }, { x: cfg.x + 0.52, y: 2.26, z: cfg.z - 0.02 }, matLedge, { inkEdges: 0.6 }), id, label);

    const crestArch = CreateCylinder(`${id}_crest_arch`, { diameter: 0.64, height: 0.065, tessellation: 24 }, scene);
    crestArch.rotation.x = Math.PI / 2;
    crestArch.scaling.set(1.22, 1, 0.58);
    crestArch.position.set(cfg.x, 2.31, cfg.z - 0.02);
    crestArch.material = matLedge;
    crestArch.checkCollisions = false;
    tagInteractable(track(crestArch), id, label);

    const crestPlaque = CreateDisc(`${id}_crest_plaque`, { radius: 0.14, tessellation: 20 }, scene);
    crestPlaque.scaling.set(1.3, 0.72, 1);
    crestPlaque.position.set(cfg.x, 2.33, cfg.z - 0.056);
    crestPlaque.material = matPlaque;
    crestPlaque.checkCollisions = false;
    tagInteractable(track(crestPlaque), id, label);

    // Recessed shadowed booth interior backplane cleanly visible through the hollow frame & dusty glass!
    tagInteractable(makeBox(id, { x: cfg.windowWidth, y: cfg.windowHeight, z: 0.020 }, { x: cfg.x, y: cfg.y, z: 6.184 }, matOpening, { wrap: true }), id, label);
    tagInteractable(makeBox(`${id}_slot_base`, { x: 0.26, y: 0.08, z: 0.016 }, { x: cfg.x, y: 1.02, z: 6.148 }, matSlotHole), id, label);

    const slotRim = CreateDisc(`${id}_slot_rim`, { radius: 0.155, arc: 0.5, tessellation: 16 }, scene);
    slotRim.position.set(cfg.x, 1.06, 6.148);
    slotRim.material = matLedge;
    slotRim.checkCollisions = false;
    tagInteractable(track(slotRim), id, label);

    const slotArch = CreateDisc(`${id}_slot_arch`, { radius: 0.13, arc: 0.5, tessellation: 16 }, scene);
    slotArch.position.set(cfg.x, 1.06, 6.142);
    slotArch.material = matSlotHole;
    slotArch.checkCollisions = false;
    tagInteractable(track(slotArch), id, label);

    // 5 antique brass grille bars evenly spaced in front of recessed booth glass
    for (let i = 0; i < cfg.barCount; i++) {
      const bx = 1.8 + i * ((2.9 - 1.8) / (cfg.barCount - 1));
      const isCenter = i === 2;
      const barH = isCenter ? 0.87 : cfg.windowHeight;
      const barY = isCenter ? 1.645 : cfg.y;
      const bar = CreateCylinder(`${id}_bar_${i}`, { diameter: 0.022, height: barH, tessellation: 10 }, scene);
      bar.position.set(bx, barY, 6.126);
      bar.material = matBar;
      bar.checkCollisions = false;
      bar.isPickable = true;
      bar.metadata = { interactId: id, label, isCollider: true };
      track(bar);
    }
    // Dusty antique booth glass behind grille bars with soft diagonal reflection & zero harsh point speculars
    const boothGlassTex = new DynamicTexture('foyer_booth_glass_tex', { width: 256, height: 256 }, scene, true);
    boothGlassTex.hasAlpha = true;
    textures.push(boothGlassTex);
    {
      const gctx = boothGlassTex.getContext();
      gctx.clearRect(0, 0, 256, 256);
      gctx.fillStyle = 'rgba(20, 26, 30, 0.16)';
      gctx.fillRect(0, 0, 256, 256);
      gctx.save();
      gctx.translate(128, 128);
      gctx.rotate(-0.48);
      const glg = gctx.createLinearGradient(-160, 0, 160, 0);
      glg.addColorStop(0, 'rgba(220, 198, 168, 0.02)');
      glg.addColorStop(0.38, 'rgba(240, 214, 172, 0.06)');
      glg.addColorStop(0.50, 'rgba(255, 226, 184, 0.20)');
      glg.addColorStop(0.62, 'rgba(232, 206, 168, 0.05)');
      glg.addColorStop(1, 'rgba(180, 172, 160, 0.02)');
      gctx.fillStyle = glg;
      gctx.fillRect(-180, -180, 360, 360);
      gctx.restore();
      gctx.strokeStyle = 'rgba(110, 98, 84, 0.26)';
      gctx.lineWidth = 16;
      gctx.strokeRect(0, 0, 256, 256);
      boothGlassTex.update(true);
    }
    const matBoothGlass = makeMaterial(`${id}_glass_pane`, '#d8cbb4', null, [0.1, 0.1, 0.1], 1, { skipEmissiveBoost: true });
    matBoothGlass.diffuseTexture = boothGlassTex;
    matBoothGlass.useAlphaFromDiffuseTexture = true;
    matBoothGlass.disableDepthWrite = true;
    matBoothGlass.clearCoat.isEnabled = false;
    matBoothGlass.directIntensity = 0.14;
    matBoothGlass.specularIntensity = 0.18;
    matBoothGlass.roughness = 0.22;
    matBoothGlass.environmentIntensity = 0.35;
    const boothGlass = CreatePlane(`${id}_glass`, { width: cfg.windowWidth - 0.02, height: cfg.windowHeight - 0.02 }, scene);
    boothGlass.position.set(cfg.x, cfg.y, 6.152);
    boothGlass.material = matBoothGlass;
    boothGlass.isPickable = false;
    boothGlass.checkCollisions = false;
    track(boothGlass);

    tagInteractable(makeBox(`${id}_ledge_brass_lip`, { x: cfg.ledgeWidth + 0.01, y: 0.014, z: 0.014 }, { x: cfg.x, y: cfg.ledgeY - 0.01, z: cfg.ledgeZMin - 0.004 }, matPlaque), id, label);

    // Vintage brass service call bell (left side of ledge, well clear of ev_current_plan at x=2.35)
    const bellBase = CreateCylinder(`${id}_bell_base`, { diameter: 0.095, height: 0.018, tessellation: 16 }, scene);
    bellBase.position.set(1.70, cfg.ledgeY + 0.009, 5.95);
    bellBase.material = matBar;
    bellBase.checkCollisions = false;
    tagInteractable(track(bellBase), id, label);
    const bellDome = CreateSphere(`${id}_bell_dome`, { diameter: 0.078, segments: 12 }, scene);
    bellDome.scaling.set(1, 0.62, 1);
    bellDome.position.set(1.70, cfg.ledgeY + 0.026, 5.95);
    bellDome.material = matPlaque;
    bellDome.checkCollisions = false;
    tagInteractable(track(bellDome), id, label);
    const bellBtn = CreateCylinder(`${id}_bell_btn`, { diameter: 0.016, height: 0.016, tessellation: 10 }, scene);
    bellBtn.position.set(1.70, cfg.ledgeY + 0.056, 5.95);
    bellBtn.material = matPlaque;
    bellBtn.checkCollisions = false;
    tagInteractable(track(bellBtn), id, label);

    // Vintage brass ticket roll dispenser (right side of ledge)
    const rollStand = makeBox(`${id}_roll_stand`, { x: 0.08, y: 0.014, z: 0.11 }, { x: 2.94, y: cfg.ledgeY + 0.007, z: 5.96 }, matBar);
    tagInteractable(rollStand, id, label);
    const rollSpool = CreateCylinder(`${id}_roll_spool`, { diameter: 0.085, height: 0.042, tessellation: 16 }, scene);
    rollSpool.rotation.z = Math.PI / 2;
    rollSpool.position.set(2.94, cfg.ledgeY + 0.06, 5.96);
    rollSpool.material = matPlaque;
    rollSpool.checkCollisions = false;
    tagInteractable(track(rollSpool), id, label);

    // Grounded contact shadow beneath the ticket booth base
    addFloorContactShadow(scene, track, makeMaterial, textures, 'foyer_ticket_contact_shadow', { x: cfg.x, y: 0.006, z: 5.98 }, 1.95, 0.68, 0.56);
    interactables.push({ id, label });
  }

  // --- 8. Tờ sơ đồ hiện tại ev_current_plan (nét mực kiến trúc, mép trước nhô khỏi bệ gỗ) ---
  {
    const id = 'ev_current_plan';
    const label = 'Sơ đồ hiện tại';
    const cfg = FOYER_CONFIG.currentPlan;
    const planTex = new DynamicTexture('foyer_current_plan_tex', { width: 512, height: 384 }, scene, true);
    drawCurrentPlanTexture(planTex);
    textures.push(planTex);
    const matPlan = makeMaterial(`${id}_paper`, [0.96, 0.94, 0.88], [0.16, 0.145, 0.11], [0, 0, 0]);
    matPlan.diffuseTexture = planTex;
    const planMesh = makeBox(id, { x: cfg.width, y: cfg.height, z: cfg.depth }, { x: cfg.x, y: cfg.y, z: cfg.z }, matPlan, {
      wrap: true,
      checkCollisions: false,
      isPickable: true,
    });
    planMesh.rotation.y = 0.12;
    tagInteractable(planMesh, id, label);
    interactables.push({ id, label });
  }

  // --- 9. Đạo cụ phụ KHÔNG phải vật chứng: ghế gỗ chờ cạnh vách Tây ---
  const chairCfg = FOYER_CONFIG.waitingChair;
  const chairRoot = new TransformNode('foyer_prop_chair_root', scene);
  chairRoot.parent = root;
  chairRoot.position.set(chairCfg.basePos.x, chairCfg.basePos.y, chairCfg.basePos.z);
  chairRoot.rotation.y = chairCfg.baseRotY;
  childNodes.push(chairRoot);
  let chairCollider = null;
  {
    const matWood = makeMaterial('foyer_prop_chair_wood', [0.27, 0.18, 0.115], null, [0.01, 0.008, 0.006]);
    const legOffsets = [
      [-0.18, -0.17],
      [0.18, -0.17],
      [-0.18, 0.17],
      [0.18, 0.17],
    ];
    for (let i = 0; i < legOffsets.length; i++) {
      const [lx, lz] = legOffsets[i];
      makeBox(`foyer_prop_chair_leg_${i}`, { x: 0.05, y: 0.44, z: 0.05 }, { x: lx, y: 0.22, z: lz }, matWood, {
        checkCollisions: false,
        isPickable: false,
        parent: chairRoot,
      });
    }
    makeBox('foyer_prop_chair_seat', { x: 0.44, y: 0.04, z: 0.42 }, { x: 0, y: 0.46, z: 0 }, matWood, {
      checkCollisions: false,
      isPickable: false,
      parent: chairRoot,
    });
    makeBox('foyer_prop_chair_back', { x: 0.44, y: 0.44, z: 0.04 }, { x: 0, y: 0.7, z: -0.19 }, matWood, {
      checkCollisions: false,
      isPickable: false,
      parent: chairRoot,
    });
    chairCollider = makeBox(
      'foyer_prop_chair_collider',
      { x: 0.48, y: 0.94, z: 0.46 },
      { x: 0, y: 0.47, z: 0 },
      matWood,
      { checkCollisions: true, isPickable: false, parent: chairRoot }
    );
    chairCollider.isVisible = false;
    chairCollider.metadata = { isCollider: true };
    addFloorContactShadow(scene, track, makeMaterial, textures, 'foyer_chair_contact_shadow', { x: chairCfg.basePos.x, y: 0.006, z: chairCfg.basePos.z }, 0.72, 0.68, 0.54);
  }

  // --- 10. 120 hạt bụi mờ nổi trong chùm đèn trần (Prompts 70 & 85: isLocal + TransformNode emitter bám theo rebase) ---
  let dustSystem = null;
  let dustEmitter = null;
  let ambientMotionObserver = null;
  if (!reducedMotion) {
    dustEmitter = new TransformNode('foyer_dust_emitter', scene);
    dustEmitter.parent = root;
    dustEmitter.position.set(0, 1.95, 5.1);
    childNodes.push(dustEmitter);

    const dustTex = createDustParticleTexture(scene);
    dustSystem = new ParticleSystem('foyer_dust', 120, scene);
    dustSystem.particleTexture = dustTex;
    dustSystem.emitter = dustEmitter;
    dustSystem.isLocal = true;
    dustSystem.minEmitBox = new Vector3(-2.8, -1.15, -2.2);
    dustSystem.maxEmitBox = new Vector3(2.8, 1.15, 1.45);
    dustSystem.emitRate = 12;
    dustSystem.minLifeTime = 5.0;
    dustSystem.maxLifeTime = 9.5;
    dustSystem.minSize = 0.006;
    dustSystem.maxSize = 0.015;
    dustSystem.minEmitPower = 0.012;
    dustSystem.maxEmitPower = 0.042;
    dustSystem.direction1 = new Vector3(-0.22, -0.08, -0.18);
    dustSystem.direction2 = new Vector3(0.22, 0.28, 0.18);
    dustSystem.color1 = new Color4(1.0, 0.90, 0.72, 0.24);
    dustSystem.color2 = new Color4(0.94, 0.82, 0.64, 0.14);
    dustSystem.colorDead = new Color4(0.85, 0.75, 0.58, 0.0);
    dustSystem.blendMode = ParticleSystem.BLENDMODE_ADD;
    dustSystem.preWarmCycles = 40;
    dustSystem.preWarmStepOffset = 5;
    dustSystem.start();

    // Prompt 85: Subtle living filament breathing on foyer ceiling pendant (2% micro-shimmer, respects outage & reducedMotion)
    let ambTime = 0;
    ambientMotionObserver = scene.onBeforeRenderObservable.add(() => {
      if (disposed || lampFactor < 0.4) return;
      ambTime += Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
      const pulse = 1.0 + 0.025 * Math.sin(ambTime * 2.1) + 0.014 * Math.sin(ambTime * 5.7);
      lampBulbMat.emissiveColor.set(0.95 * lampFactor * pulse, 0.78 * lampFactor * pulse, 0.42 * lampFactor * pulse);
      foyerVolCone?.setOpacity(0.125 * lampFactor * (0.96 + 0.04 * Math.sin(ambTime * 1.4)));
    });
  }

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (ambientMotionObserver) {
      scene.onBeforeRenderObservable.remove(ambientMotionObserver);
      ambientMotionObserver = null;
    }
    if (foyerVolCone) {
      foyerVolCone.dispose();
      foyerVolCone = null;
    }
    if (doorAnimObserver) {
      scene.onBeforeRenderObservable.remove(doorAnimObserver);
      doorAnimObserver = null;
    }
    khoa.dispose();
    if (dustSystem) {
      dustSystem.dispose(true);
      dustSystem = null;
    }
    disposeResources();
  };

  return {
    id: 'foyer',
    root,
    khoa,
    dustSystem,
    interactables,
    lights: {
      ambient,
      ceilingLight,
      clockLight,
      lampBulbMat,
      ceilingBaseIntensity,
      clockBaseIntensity,
      ambientBaseIntensity,
    },
    setLampFactor,
    getLampFactor: () => lampFactor,
    setAudWallPlug: (plugged) => {
      audWallPlug?.setPlugged(plugged);
      syncAudDoorSeamHit?.();
    },
    isAudWallPlugged: () => Boolean(audWallPlug?.isPlugged()),
    setOfficeWallPlug: (plugged) => officeWallPlug?.setPlugged(plugged),
    isOfficeWallPlugged: () => Boolean(officeWallPlug?.isPlugged()),
    onRebase: () => {
      dustEmitter?.computeWorldMatrix?.(true);
    },
    auditoriumDoor,
    officeDoor,
    officeDoorHinge,
    movableProp: {
      node: chairRoot,
      collider: chairCollider,
      ...chairCfg,
    },
    dispose,
  };
}
