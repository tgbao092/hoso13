// Sảnh 3D Nhà Hát Màn Đen (nâng cấp đồ họa theo bảng màu foyer.png) — hệ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { Scene } from '@babylonjs/core/scene';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreateDisc } from '@babylonjs/core/Meshes/Builders/discBuilder';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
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
    target: { x: 0, y: 2.55, z: 6.95 },
    angle: Math.PI / 2.6,
    exponent: 4,
    range: 5.5,
    intensity: 1.15,
  },
  wainscotHeight: 1.15,
  carpet: { x: 0, y: 0.005, z: 3.5, width: 1.5, height: 0.01, depth: 6.6 },
  doors: {
    exterior: { x: 0, y: 1.05, z: 0.04, width: 1.6, height: 2.1, depth: 0.08 },
    auditorium: { x: 0, y: 1.05, z: 6.96, width: 1.5, height: 2.1, frameWidth: 1.7, frameHeight: 2.21, depth: 0.08 },
    office: { x: 3.85, y: 1.05, z: 6.96, width: 0.9, height: 2.1, ajarAngleRad: -0.14 },
  },
  clock: { x: 0, y: 2.74, z: 6.95, diameter: 0.84, depth: 0.08 },
  khoa: { x: -1.25, y: 0, z: 6.1, height: 1.7, colliderWidth: 0.5, colliderDepth: 0.36, yaw: -0.18 },
  notice: { x: -2.95, y: 1.65, z: 6.15, width: 1.4, height: 1.55, depth: 0.1 },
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
  currentPlan: { x: 2.85, y: 0.99, z: 5.98, width: 0.28, height: 0.02, depth: 0.16 },
  waitingChair: {
    basePos: { x: -3.35, y: 0, z: 2.6 },
    baseRotY: 0.42,
    shiftedPos: { x: -2.95, y: 0, z: 3.15 },
    shiftedRotY: 1.28,
    lookHeight: 0.55,
  },
};

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeOffscreenCanvas(width, height) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

// Chuyển heightmap xám trên canvas sang normal map RGB tangent-space chuẩn (nền xanh tím ~128,128,255)
function createNormalMapFromHeight(name, heightCanvas, scene, { strength = 1.8, invertY = true } = {}) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  const normalTex = new DynamicTexture(name, { width: w, height: h }, scene, true);
  const ctx = normalTex.getContext();
  const out = ctx.createImageData(w, h);
  const dst = out.data;

  const sample = (x, y) => {
    const cx = x < 0 ? 0 : x >= w ? w - 1 : x;
    const cy = y < 0 ? 0 : y >= h ? h - 1 : y;
    return src[(cy * w + cx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const gx = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const gy = (bl + 2 * b + br) - (tl + 2 * t + tr);
      const nx = -gx * strength;
      const ny = gy * strength;
      const nz = 1.0;
      const inv = 1.0 / Math.hypot(nx, ny, nz);

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  ctx.putImageData(out, 0, 0);
  normalTex.update(invertY);
  return normalTex;
}

function buildFloorTextures(scene, textures) {
  const size = 512;
  const rng = makeRng(1301);
  const diff = new DynamicTexture('foyer_floor_diff', { width: size, height: size }, scene, true);
  const hCanvas = makeOffscreenCanvas(size, size);
  const dCtx = diff.getContext();
  const hCtx = hCanvas.getContext('2d');

  dCtx.fillStyle = '#3E2F22';
  dCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#B8B8B8';
  hCtx.fillRect(0, 0, size, size);

  const cols = 8;
  const plankW = size / cols;
  for (let c = 0; c < cols; c++) {
    const px = c * plankW;
    const toneShift = Math.round((rng() - 0.5) * 18);
    const r = 68 + toneShift;
    const g = 52 + Math.round(toneShift * 0.78);
    const b = 38 + Math.round(toneShift * 0.62);
    dCtx.fillStyle = `rgb(${r},${g},${b})`;
    dCtx.fillRect(px, 0, plankW, size);

    const hBase = 175 + Math.round((rng() - 0.5) * 20);
    hCtx.fillStyle = `rgb(${hBase},${hBase},${hBase})`;
    hCtx.fillRect(px, 0, plankW, size);

    // Thớ gỗ dọc mảnh
    for (let i = 0; i < 28; i++) {
      const gx = px + rng() * plankW;
      const alpha = 0.06 + rng() * 0.1;
      dCtx.strokeStyle = rng() > 0.45 ? `rgba(28,19,12,${alpha})` : `rgba(104,80,56,${alpha * 0.85})`;
      dCtx.lineWidth = 1 + rng() * 1.4;
      dCtx.beginPath();
      dCtx.moveTo(gx, 0);
      dCtx.bezierCurveTo(
        gx + (rng() - 0.5) * 8,
        size * 0.35,
        gx + (rng() - 0.5) * 8,
        size * 0.7,
        gx + (rng() - 0.5) * 5,
        size
      );
      dCtx.stroke();

      hCtx.strokeStyle = `rgba(130,130,130,${alpha * 0.8})`;
      hCtx.lineWidth = 1;
      hCtx.beginPath();
      hCtx.moveTo(gx, 0);
      hCtx.lineTo(gx + (rng() - 0.5) * 4, size);
      hCtx.stroke();
    }

    // Mối nối ngang so le giữa các tấm ván
    const jointY = Math.round(((c * 173 + 90) % size));
    dCtx.fillStyle = '#1A130D';
    dCtx.fillRect(px, jointY, plankW, 3);
    hCtx.fillStyle = '#181818';
    hCtx.fillRect(px, jointY, plankW, 4);

    // Đinh gỗ cũ cạnh mối nối
    dCtx.fillStyle = 'rgba(20,14,10,0.65)';
    dCtx.fillRect(px + 10, jointY - 8, 3, 3);
    dCtx.fillRect(px + plankW - 13, jointY - 8, 3, 3);
    dCtx.fillRect(px + 10, jointY + 8, 3, 3);
    dCtx.fillRect(px + plankW - 13, jointY + 8, 3, 3);

    // Khe rãnh dọc giữa các tấm ván
    dCtx.fillStyle = '#1A130D';
    dCtx.fillRect(px, 0, 3, size);
    hCtx.fillStyle = '#121212';
    hCtx.fillRect(px, 0, 4, size);
  }

  // Bụi & vết mài nhẹ
  for (let i = 0; i < 160; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 12 + rng() * 34;
    const grad = dCtx.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, rng() > 0.5 ? 'rgba(22,16,12,0.14)' : 'rgba(98,78,56,0.08)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    dCtx.fillStyle = grad;
    dCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  diff.update(true);
  diff.uScale = 3.5;
  diff.vScale = 3.0;
  textures.push(diff);

  const normal = createNormalMapFromHeight('foyer_floor_nrm', hCanvas, scene, { strength: 2.0, invertY: true });
  normal.uScale = 3.5;
  normal.vScale = 3.0;
  textures.push(normal);

  return { diff, normal };
}

function buildWallTextures(scene, textures) {
  const size = 512;
  const rng = makeRng(1302);
  const diff = new DynamicTexture('foyer_wall_diff', { width: size, height: size }, scene, true);
  const hCanvas = makeOffscreenCanvas(size, size);
  const dCtx = diff.getContext();
  const hCtx = hCanvas.getContext('2d');

  // Nền vôi cũ ngả nâu vàng ấm
  const baseGrad = dCtx.createLinearGradient(0, 0, 0, size);
  baseGrad.addColorStop(0, '#463829');
  baseGrad.addColorStop(0.28, '#66543F');
  baseGrad.addColorStop(0.68, '#5B4936');
  baseGrad.addColorStop(1, '#3A2D21');
  dCtx.fillStyle = baseGrad;
  dCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#B2B2B2';
  hCtx.fillRect(0, 0, size, size);

  // Vệt loang ẩm mốc trên trần và chân tường
  for (let i = 0; i < 190; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 18 + rng() * 56;
    const dark = rng() > 0.36;
    const grad = dCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, dark ? `rgba(42,31,22,${0.12 + rng() * 0.14})` : `rgba(148,124,90,${0.08 + rng() * 0.08})`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    dCtx.fillStyle = grad;
    dCtx.fillRect(x - r, y - r, r * 2, r * 2);

    const hGrad = hCtx.createRadialGradient(x, y, 0, x, y, r * 0.7);
    const hv = dark ? 140 : 210;
    hGrad.addColorStop(0, `rgba(${hv},${hv},${hv},0.16)`);
    hGrad.addColorStop(1, 'rgba(178,178,178,0)');
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Mảng vữa bong nhẹ
  for (let i = 0; i < 10; i++) {
    const x = rng() * size;
    const y = 70 + rng() * (size - 160);
    const rw = 16 + rng() * 36;
    const rh = 10 + rng() * 24;
    dCtx.fillStyle = 'rgba(46,35,25,0.42)';
    dCtx.beginPath();
    dCtx.ellipse(x, y, rw, rh, rng() * Math.PI, 0, Math.PI * 2);
    dCtx.fill();

    hCtx.fillStyle = 'rgba(72,72,72,0.55)';
    hCtx.beginPath();
    hCtx.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2);
    hCtx.fill();
  }

  // Vết nứt mảnh
  for (let i = 0; i < 8; i++) {
    let x = rng() * size;
    let y = rng() * size * 0.8;
    dCtx.strokeStyle = 'rgba(28,20,14,0.48)';
    dCtx.lineWidth = 1.2;
    hCtx.strokeStyle = 'rgba(40,40,40,0.75)';
    hCtx.lineWidth = 2;
    dCtx.beginPath();
    hCtx.beginPath();
    dCtx.moveTo(x, y);
    hCtx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (rng() - 0.5) * 24;
      y += 12 + rng() * 22;
      dCtx.lineTo(x, y);
      hCtx.lineTo(x, y);
    }
    dCtx.stroke();
    hCtx.stroke();
  }

  diff.update(true);
  diff.uScale = 2.0;
  diff.vScale = 1.0;
  textures.push(diff);

  const normal = createNormalMapFromHeight('foyer_wall_nrm', hCanvas, scene, { strength: 1.5, invertY: true });
  normal.uScale = 2.0;
  normal.vScale = 1.0;
  textures.push(normal);

  return { diff, normal };
}

function buildWainscotTextures(scene, textures) {
  const w = 512;
  const h = 256;
  const rng = makeRng(1303);
  const diff = new DynamicTexture('foyer_wainscot_diff', { width: w, height: h }, scene, true);
  const hCanvas = makeOffscreenCanvas(w, h);
  const dCtx = diff.getContext();
  const hCtx = hCanvas.getContext('2d');

  // Nền gỗ lam trầm đúng tông #2B2119 / #261C15 / #3B2B1E
  dCtx.fillStyle = '#2B2119';
  dCtx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#B8B8B8';
  hCtx.fillRect(0, 0, w, h);

  // Vân gỗ dọc tinh tế
  for (let i = 0; i < 120; i++) {
    const x = rng() * w;
    dCtx.strokeStyle = rng() > 0.5 ? 'rgba(22,15,10,0.22)' : 'rgba(66,48,34,0.16)';
    dCtx.lineWidth = 1 + rng() * 1.6;
    dCtx.beginPath();
    dCtx.moveTo(x, 0);
    dCtx.lineTo(x + (rng() - 0.5) * 6, h);
    dCtx.stroke();
  }

  // 4 ô pano chìm/nổi cổ điển
  const panelCount = 4;
  const cellW = w / panelCount;
  for (let i = 0; i < panelCount; i++) {
    const x = i * cellW + 14;
    const pw = cellW - 28;
    const y = 24;
    const ph = h - 52;

    // Viền chìm tối
    dCtx.fillStyle = '#201610';
    dCtx.fillRect(x, y, pw, ph);
    hCtx.fillStyle = '#585858';
    hCtx.fillRect(x, y, pw, ph);

    // Mặt pano trong nổi vừa
    dCtx.fillStyle = '#3B2B1E';
    dCtx.fillRect(x + 9, y + 9, pw - 18, ph - 18);
    hCtx.fillStyle = '#DCDCDC';
    hCtx.fillRect(x + 9, y + 9, pw - 18, ph - 18);

    // Gờ highlight mảnh trên/trái
    dCtx.strokeStyle = 'rgba(116,86,58,0.45)';
    dCtx.lineWidth = 2;
    dCtx.strokeRect(x + 9, y + 9, pw - 18, ph - 18);

    // Rãnh tách cột
    dCtx.fillStyle = '#1B130E';
    dCtx.fillRect(i * cellW, 0, 3, h);
    hCtx.fillStyle = '#202020';
    hCtx.fillRect(i * cellW, 0, 4, h);
  }

  // Vệt bụi/ẩm sát chân tường
  const botGrad = dCtx.createLinearGradient(0, h * 0.65, 0, h);
  botGrad.addColorStop(0, 'rgba(0,0,0,0)');
  botGrad.addColorStop(1, 'rgba(18,12,8,0.45)');
  dCtx.fillStyle = botGrad;
  dCtx.fillRect(0, h * 0.65, w, h * 0.35);

  diff.update(true);
  textures.push(diff);

  const normal = createNormalMapFromHeight('foyer_wainscot_nrm', hCanvas, scene, { strength: 1.9, invertY: true });
  textures.push(normal);

  return { diff, normal };
}

function buildCarpetTextures(scene, textures) {
  const w = 256;
  const h = 512;
  const rng = makeRng(1304);
  const diff = new DynamicTexture('foyer_carpet_diff', { width: w, height: h }, scene, true);
  const hCanvas = makeOffscreenCanvas(w, h);
  const dCtx = diff.getContext();
  const hCtx = hCanvas.getContext('2d');

  // Nền đỏ sẫm ngả nâu
  dCtx.fillStyle = '#6C3227';
  dCtx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#9C9C9C';
  hCtx.fillRect(0, 0, w, h);

  // Sợi dệt ngang/dọc nhẹ
  for (let y = 0; y < h; y += 3) {
    dCtx.fillStyle = y % 6 === 0 ? 'rgba(30,10,8,0.14)' : 'rgba(148,74,56,0.08)';
    dCtx.fillRect(0, y, w, 1);
    hCtx.fillStyle = y % 6 === 0 ? '#868686' : '#ACACAC';
    hCtx.fillRect(0, y, w, 1);
  }

  // Viền vàng đồng cũ chạy 2 bên và 2 đầu
  dCtx.strokeStyle = '#744E35';
  dCtx.lineWidth = 10;
  dCtx.strokeRect(14, 14, w - 28, h - 28);
  dCtx.strokeStyle = '#4B281E';
  dCtx.lineWidth = 3;
  dCtx.strokeRect(26, 26, w - 52, h - 52);

  hCtx.strokeStyle = '#E0E0E0';
  hCtx.lineWidth = 10;
  hCtx.strokeRect(14, 14, w - 28, h - 28);

  // Dải mòn dọc lối đi giữa thảm
  const wear = dCtx.createLinearGradient(w * 0.2, 0, w * 0.8, 0);
  wear.addColorStop(0, 'rgba(0,0,0,0)');
  wear.addColorStop(0.5, 'rgba(154,112,86,0.2)');
  wear.addColorStop(1, 'rgba(0,0,0,0)');
  dCtx.fillStyle = wear;
  dCtx.fillRect(w * 0.2, 32, w * 0.6, h - 64);

  // Vệt bụi & vết rách cũ nhỏ
  for (let i = 0; i < 65; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 8 + rng() * 26;
    const grad = dCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, rng() > 0.45 ? 'rgba(34,20,16,0.18)' : 'rgba(128,90,68,0.12)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    dCtx.fillStyle = grad;
    dCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  diff.update(true);
  textures.push(diff);

  const normal = createNormalMapFromHeight('foyer_carpet_nrm', hCanvas, scene, { strength: 1.4, invertY: true });
  textures.push(normal);

  return { diff, normal };
}

function drawClockFaceTexture(texture) {
  const ctx = texture.getContext();
  const size = texture.getSize().width;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.46;

  ctx.clearRect(0, 0, size, size);

  // Nền mặt số ngà cũ ẩm bụi
  const faceGrad = ctx.createRadialGradient(cx, cy - r * 0.12, r * 0.1, cx, cy, r);
  faceGrad.addColorStop(0, '#E4D5B5');
  faceGrad.addColorStop(0.75, '#D8C8A6');
  faceGrad.addColorStop(1, '#A99672');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = faceGrad;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#2A1F16';
  ctx.stroke();

  // Vòng phụ bên trong
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#604E3A';
  ctx.stroke();

  // Vết nứt mảnh trên mặt kính cũ
  ctx.strokeStyle = 'rgba(54,42,30,0.38)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.58, cy + r * 0.25);
  ctx.lineTo(cx - r * 0.22, cy - r * 0.05);
  ctx.lineTo(cx + r * 0.06, cy - r * 0.42);
  ctx.stroke();

  // Vạch 12 giờ
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 3 === 0;
    const inner = r * (isMajor ? 0.68 : 0.77);
    const outer = r * 0.86;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.lineWidth = isMajor ? 10 : 5;
    ctx.strokeStyle = '#1f1812';
    ctx.stroke();
  }

  ctx.fillStyle = '#1f1812';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', cx, cy - r * 0.52);

  // Ô hiển thị số 00:13 rõ ràng ngay dưới tâm
  ctx.fillStyle = '#1d110f';
  ctx.fillRect(cx - 122, cy + 56, 244, 78);
  ctx.strokeStyle = '#9c3632';
  ctx.lineWidth = 5;
  ctx.strokeRect(cx - 122, cy + 56, 244, 78);
  ctx.fillStyle = '#f8d7ce';
  ctx.font = 'bold 64px "Courier New", monospace';
  ctx.fillText('00:13', cx, cy + 97);

  // Kim giờ (~00:13)
  const hourAngle = ((0 + 13 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * r * 0.45, cy + Math.sin(hourAngle) * r * 0.45);
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1a1410';
  ctx.stroke();

  // Kim phút (13 phút)
  const minAngle = (13 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minAngle) * r * 0.68, cy + Math.sin(minAngle) * r * 0.68);
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#842422';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fillStyle = '#2b2016';
  ctx.fill();

  texture.update(false);
}

// Bảng thông báo cải tạo đúng canon (tuyệt đối KHÔNG ghi ngày 14/11/2026)
function drawNoticeBoardTexture(texture) {
  const ctx = texture.getContext();
  const s = 512;

  // Nền nỉ/gỗ tối bên trong tủ #3D392D
  ctx.fillStyle = '#3D392D';
  ctx.fillRect(0, 0, s, s);

  // Bụi & viền tối góc tủ
  const vig = ctx.createRadialGradient(s / 2, s / 2, s * 0.18, s / 2, s / 2, s * 0.72);
  vig.addColorStop(0, 'rgba(92,84,64,0.18)');
  vig.addColorStop(1, 'rgba(18,16,12,0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, s, s);

  const drawPin = (px, py) => {
    ctx.fillStyle = '#2A2016';
    ctx.beginPath();
    ctx.arc(px + 1, py + 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#A8894F';
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
  };

  // Tờ giấy cũ phụ phía trái trên (đã ố vàng/mờ)
  ctx.save();
  ctx.translate(128, 165);
  ctx.rotate(-0.04);
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(-86 + 5, -95 + 6, 172, 190);
  ctx.fillStyle = '#7B6E52';
  ctx.fillRect(-86, -95, 172, 190);
  ctx.strokeStyle = '#5B4E3B';
  ctx.lineWidth = 2;
  ctx.strokeRect(-86, -95, 172, 190);
  ctx.fillStyle = '#2D2419';
  ctx.textAlign = 'center';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('TẠM NGỪNG', 0, -52);
  ctx.fillText('HOẠT ĐỘNG', 0, -34);
  ctx.strokeStyle = '#504434';
  ctx.beginPath();
  ctx.moveTo(-58, -18);
  ctx.lineTo(58, -18);
  ctx.stroke();
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Đêm 14–15/11/2013', 0, 10);
  ctx.fillText('00:13', 0, 32);
  ctx.fillText('Sự cố mất điện', 0, 62);
  ctx.fillText('13 phút', 0, 80);
  drawPin(0, -82);
  ctx.restore();

  // Mẫu giấy lưu cũ nhỏ bên trái dưới
  ctx.save();
  ctx.translate(132, 378);
  ctx.rotate(0.05);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(-68 + 4, -52 + 5, 136, 104);
  ctx.fillStyle = '#75684E';
  ctx.fillRect(-68, -52, 136, 104);
  ctx.fillStyle = 'rgba(42,34,24,0.65)';
  ctx.fillRect(-48, -24, 96, 4);
  ctx.fillRect(-48, -6, 82, 4);
  ctx.fillRect(-48, 12, 90, 4);
  ctx.fillRect(-48, 30, 60, 4);
  drawPin(-48, -40);
  drawPin(48, -40);
  ctx.restore();

  // Tờ thông báo chính (rõ nét, đúng canon) phía phải/giữa
  ctx.save();
  ctx.translate(342, 246);
  ctx.rotate(0.015);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(-132 + 6, -162 + 7, 264, 324);
  ctx.fillStyle = '#8B7D5F';
  ctx.fillRect(-132, -162, 264, 324);
  ctx.fillStyle = 'rgba(150,136,104,0.35)';
  ctx.fillRect(-124, -154, 248, 180);
  ctx.strokeStyle = '#5B4E3B';
  ctx.lineWidth = 3;
  ctx.strokeRect(-122, -152, 244, 304);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#6B231E';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('THÔNG BÁO', 0, -98);

  ctx.fillStyle = '#221B14';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('CẢI TẠO NHÀ HÁT', 0, -64);
  ctx.fillText('MÀN ĐEN', 0, -40);

  ctx.strokeStyle = '#5B4E3B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-92, -20);
  ctx.lineTo(92, -20);
  ctx.stroke();

  ctx.fillStyle = '#221B14';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Thời gian: Tuần tới', 0, 18);

  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#2F261C';
  ctx.fillText('Thị trấn Vọng Lâm • 11/2026', 0, 52);
  ctx.fillText('Hạng mục: Tháo dỡ & đập vách', 0, 88);
  ctx.fillText('khu hậu trường nhà hát.', 0, 112);
  ctx.fillText('Đề nghị bàn giao mặt bằng.', 0, 146);

  drawPin(-98, -142);
  drawPin(98, -142);
  ctx.restore();

  // Mẫu giấy lưu nhỏ phía phải dưới
  ctx.save();
  ctx.translate(344, 456);
  ctx.rotate(-0.02);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(-70 + 3, -24 + 4, 140, 48);
  ctx.fillStyle = '#827456';
  ctx.fillRect(-70, -24, 140, 48);
  ctx.fillStyle = 'rgba(40,32,22,0.58)';
  ctx.fillRect(-52, -8, 104, 4);
  ctx.fillRect(-52, 8, 76, 4);
  drawPin(0, -14);
  ctx.restore();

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

export function createFoyerRoom(scene) {
  const root = new TransformNode('room_foyer', scene);
  const meshes = [];
  const materials = [];
  const textures = [];
  const lights = [];
  const interactables = [];
  const reducedMotion =
    typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  // Sương mùEXP2 nhẹ tạo chiều sâu nhà hát cũ
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.032;
  scene.fogColor = Color3.FromHexString('#0D0B0A');

  const track = (mesh, parent = root) => {
    mesh.parent = parent;
    meshes.push(mesh);
    return mesh;
  };

  const makeMaterial = (name, diffuseRgb, emissiveRgb = null, specularRgb = null) => {
    const mat = new StandardMaterial(name, scene);
    mat.diffuseColor = new Color3(...diffuseRgb);
    if (emissiveRgb) mat.emissiveColor = new Color3(...emissiveRgb);
    mat.specularColor = specularRgb ? new Color3(...specularRgb) : new Color3(0.06, 0.055, 0.05);
    materials.push(mat);
    return mat;
  };

  const tagInteractable = (mesh, interactId, label) => {
    mesh.isPickable = true;
    mesh.metadata = { interactId, label };
    return mesh;
  };

  const makeBox = (name, size, pos, material, { checkCollisions = false, isPickable = true, parent = root } = {}) => {
    const mesh = CreateBox(name, { width: size.x, height: size.y, depth: size.z }, scene);
    mesh.position.set(pos.x, pos.y, pos.z);
    mesh.material = material;
    mesh.checkCollisions = checkCollisions;
    mesh.isPickable = isPickable;
    return track(mesh, parent);
  };

  // --- Ánh sáng: đúng 3 đèn tại Sảnh (+ 1 player_flashlight = 4 đèn tổng cộng) ---
  const ambient = new HemisphericLight('foyer_ambient', new Vector3(0.1, 1, -0.2), scene);
  ambient.intensity = 0.24;
  ambient.diffuse = new Color3(0.5, 0.45, 0.42);
  ambient.groundColor = new Color3(0.14, 0.11, 0.09);
  lights.push(ambient);

  const lampCfg = FOYER_CONFIG.ceilingLamp;
  const ceilingLight = new PointLight(
    'foyer_ceiling_light',
    new Vector3(lampCfg.position.x, lampCfg.position.y, lampCfg.position.z),
    scene
  );
  ceilingLight.intensity = lampCfg.intensity;
  ceilingLight.range = lampCfg.range;
  ceilingLight.diffuse = new Color3(1.0, 0.78, 0.48);
  ceilingLight.specular = new Color3(0.28, 0.22, 0.14);
  ceilingLight.parent = root;
  lights.push(ceilingLight);

  const spotCfg = FOYER_CONFIG.clockSpot;
  const clockLight = new SpotLight(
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
  clockLight.specular = new Color3(0.22, 0.18, 0.12);
  clockLight.parent = root;
  lights.push(clockLight);

  // Vỏ đèn trần (không chắn raycast/va chạm)
  const lampStemMat = makeMaterial('foyer_lamp_stem_mat', [0.36, 0.28, 0.17], null, [0.32, 0.25, 0.15]);
  const lampBulbMat = makeMaterial('foyer_lamp_bulb_mat', [1.0, 0.89, 0.62], [0.95, 0.78, 0.42], [0, 0, 0]);
  const lampStem = CreateCylinder('foyer_lamp_stem', { diameter: 0.06, height: 0.18, tessellation: 12 }, scene);
  lampStem.position.set(lampCfg.position.x, FOYER_CONFIG.bounds.yMax - 0.09, lampCfg.position.z);
  lampStem.material = lampStemMat;
  lampStem.checkCollisions = false;
  lampStem.isPickable = false;
  track(lampStem);

  const lampShade = CreateCylinder('foyer_lamp_shade', { diameterTop: 0.18, diameterBottom: 0.36, height: 0.1, tessellation: 16 }, scene);
  lampShade.position.set(lampCfg.position.x, lampCfg.position.y + 0.02, lampCfg.position.z);
  lampShade.material = lampBulbMat;
  lampShade.checkCollisions = false;
  lampShade.isPickable = false;
  track(lampShade);

  // --- Procedural textures + tangent-space normal maps ---
  const floorTex = buildFloorTextures(scene, textures);
  const wallTex = buildWallTextures(scene, textures);
  const wainscotTex = buildWainscotTextures(scene, textures);
  const carpetTex = buildCarpetTextures(scene, textures);

  const floorMat = makeMaterial('foyer_floor_mat', [0.95, 0.92, 0.88], null, [0.14, 0.11, 0.09]);
  floorMat.diffuseTexture = floorTex.diff;
  floorMat.bumpTexture = floorTex.normal;
  floorMat.bumpTexture.level = 0.5;

  const ceilingMat = makeMaterial('foyer_ceiling_mat', [0.11, 0.09, 0.075], null, [0.02, 0.02, 0.02]);
  const beamMat = makeMaterial('foyer_beam_mat', [0.15, 0.11, 0.08], null, [0.05, 0.04, 0.03]);

  const wallMat = makeMaterial('foyer_wall_mat', [0.92, 0.88, 0.82], null, [0.04, 0.035, 0.03]);
  wallMat.diffuseTexture = wallTex.diff;
  wallMat.bumpTexture = wallTex.normal;
  wallMat.bumpTexture.level = 0.4;

  const wainscotMat = makeMaterial('foyer_wainscot_mat', [0.92, 0.88, 0.84], null, [0.12, 0.1, 0.08]);
  wainscotMat.diffuseTexture = wainscotTex.diff;
  wainscotMat.bumpTexture = wainscotTex.normal;
  wainscotMat.bumpTexture.level = 0.45;

  const trimMat = makeMaterial('foyer_trim_mat', [0.15, 0.105, 0.075], null, [0.12, 0.09, 0.06]);
  const doorTrimMat = makeMaterial('foyer_door_trim_mat', [0.24, 0.165, 0.11], null, [0.12, 0.09, 0.06]);

  // --- Khối bao Sảnh (va chạm & chặn tia raycast) ---
  const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = FOYER_CONFIG.bounds;
  const width = xMax - xMin;
  const depth = zMax - zMin;
  const height = yMax - yMin;
  const cx = (xMin + xMax) / 2;
  const cy = (yMin + yMax) / 2;
  const cz = (zMin + zMax) / 2;

  makeBox('foyer_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, { checkCollisions: true });
  makeBox('foyer_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, { checkCollisions: true });
  makeBox('foyer_wall_south', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMin - t / 2 }, wallMat, { checkCollisions: true });
  makeBox('foyer_wall_west', { x: t, y: height, z: depth }, { x: xMin - t / 2, y: cy, z: cz }, wallMat, { checkCollisions: true });
  makeBox('foyer_wall_east', { x: t, y: height, z: depth }, { x: xMax + t / 2, y: cy, z: cz }, wallMat, { checkCollisions: true });
  makeBox('foyer_wall_north', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMax + t / 2 }, wallMat, { checkCollisions: true });

  // 2 dầm gỗ áp trần tạo chiều sâu
  makeBox('foyer_beam_1', { x: width, y: 0.12, z: 0.18 }, { x: cx, y: yMax - 0.06, z: 2.2 }, beamMat, { isPickable: false });
  makeBox('foyer_beam_2', { x: width, y: 0.12, z: 0.18 }, { x: cx, y: yMax - 0.06, z: 4.8 }, beamMat, { isPickable: false });

  // Tường giật cấp 0.80m ở vách Bắc
  const wingDepth = zMax - FOYER_CONFIG.northWings.protrusionZ;
  const wingCenterZ = FOYER_CONFIG.northWings.protrusionZ + wingDepth / 2;
  const leftWingW = FOYER_CONFIG.northWings.left.xMax - FOYER_CONFIG.northWings.left.xMin;
  const leftWingCx = (FOYER_CONFIG.northWings.left.xMin + FOYER_CONFIG.northWings.left.xMax) / 2;
  makeBox('foyer_wing_left', { x: leftWingW, y: height, z: wingDepth }, { x: leftWingCx, y: cy, z: wingCenterZ }, wallMat, { checkCollisions: true });

  const rightWingW = FOYER_CONFIG.northWings.right.xMax - FOYER_CONFIG.northWings.right.xMin;
  const rightWingCx = (FOYER_CONFIG.northWings.right.xMin + FOYER_CONFIG.northWings.right.xMax) / 2;
  makeBox('foyer_wing_right', { x: rightWingW, y: height, z: wingDepth }, { x: rightWingCx, y: cy, z: wingCenterZ }, wallMat, { checkCollisions: true });

  // --- Lam gỗ chân tường (y=0..1.15m), nẹp đầu lam, phào chân tường & phào trần ---
  const wh = FOYER_CONFIG.wainscotHeight;
  const addWainscotStrip = (name, x, z, w, axis) => {
    const thick = 0.025;
    const isX = axis === 'x';
    const sx = isX ? w : thick;
    const sz = isX ? thick : w;
    makeBox(`${name}_panel`, { x: sx, y: wh, z: sz }, { x, y: wh / 2, z }, wainscotMat, { isPickable: false });
    makeBox(
      `${name}_cap`,
      { x: isX ? w : 0.045, y: 0.05, z: isX ? 0.045 : w },
      { x, y: wh, z },
      trimMat,
      { isPickable: false }
    );
    makeBox(
      `${name}_base`,
      { x: isX ? w : 0.035, y: 0.12, z: isX ? 0.035 : w },
      { x, y: 0.06, z },
      trimMat,
      { isPickable: false }
    );
  };

  // Tường Tây & Đông
  addWainscotStrip('foyer_ws_west', xMin + 0.013, cz, depth, 'z');
  addWainscotStrip('foyer_ws_east', xMax - 0.013, cz, depth, 'z');
  // Tường Nam (chừa hốc cửa chính rộng 1.7m)
  addWainscotStrip('foyer_ws_south_l', (-4.0 + -0.85) / 2, zMin + 0.013, 3.15, 'x');
  addWainscotStrip('foyer_ws_south_r', (0.85 + 4.5) / 2, zMin + 0.013, 3.65, 'x');
  // Mặt trước 2 cánh giật cấp Bắc
  addWainscotStrip('foyer_ws_wing_l', leftWingCx, FOYER_CONFIG.northWings.protrusionZ - 0.013, leftWingW, 'x');
  addWainscotStrip('foyer_ws_wing_r', rightWingCx, FOYER_CONFIG.northWings.protrusionZ - 0.013, rightWingW, 'x');
  // Hai má hốc giữa (tường bên cánh trái/phải)
  addWainscotStrip('foyer_ws_wing_l_side', FOYER_CONFIG.northWings.left.xMax + 0.013, wingCenterZ, wingDepth, 'z');
  addWainscotStrip('foyer_ws_wing_r_side', FOYER_CONFIG.northWings.right.xMin - 0.013, wingCenterZ, wingDepth, 'z');
  addWainscotStrip('foyer_ws_wing_r_east', FOYER_CONFIG.northWings.right.xMax + 0.013, wingCenterZ, wingDepth, 'z');
  // Vách Bắc hai bên hốc cửa Khán phòng
  addWainscotStrip('foyer_ws_north_l', (-1.85 + -0.85) / 2, zMax - 0.013, 1.0, 'x');
  addWainscotStrip('foyer_ws_north_r', (0.85 + 1.35) / 2, zMax - 0.013, 0.5, 'x');

  // Phào trần
  makeBox('foyer_crown_west', { x: 0.06, y: 0.14, z: depth }, { x: xMin + 0.03, y: yMax - 0.07, z: cz }, trimMat, { isPickable: false });
  makeBox('foyer_crown_east', { x: 0.06, y: 0.14, z: depth }, { x: xMax - 0.03, y: yMax - 0.07, z: cz }, trimMat, { isPickable: false });
  makeBox('foyer_crown_south', { x: width, y: 0.14, z: 0.06 }, { x: cx, y: yMax - 0.07, z: zMin + 0.03 }, trimMat, { isPickable: false });
  makeBox('foyer_crown_north', { x: width, y: 0.14, z: 0.06 }, { x: cx, y: yMax - 0.07, z: zMax - 0.03 }, trimMat, { isPickable: false });

  // Thảm đỏ cũ dẫn trục (có normal map dệt vải)
  const carpetCfg = FOYER_CONFIG.carpet;
  const carpetMat = makeMaterial('foyer_carpet_mat', [0.95, 0.9, 0.88], [0.02, 0.008, 0.006], [0.03, 0.025, 0.02]);
  carpetMat.diffuseTexture = carpetTex.diff;
  carpetMat.bumpTexture = carpetTex.normal;
  carpetMat.bumpTexture.level = 0.38;
  makeBox(
    'foyer_carpet',
    { x: carpetCfg.width, y: carpetCfg.height, z: carpetCfg.depth },
    { x: carpetCfg.x, y: carpetCfg.y, z: carpetCfg.z },
    carpetMat,
    { checkCollisions: false, isPickable: true }
  );

  // --- 1. Cửa chính door_foyer_to_ext (vách Nam) ---
  {
    const id = 'door_foyer_to_ext';
    const label = 'Cửa chính';
    const cfg = FOYER_CONFIG.doors.exterior;
    const matWood = makeMaterial(`${id}_wood`, [0.27, 0.185, 0.125]);
    const matSeam = makeMaterial(`${id}_seam`, [0.12, 0.085, 0.06]);
    const matBrass = makeMaterial(`${id}_brass`, [0.7, 0.54, 0.25], null, [0.45, 0.36, 0.18]);

    tagInteractable(makeBox(id, { x: cfg.width, y: cfg.height, z: cfg.depth }, { x: cfg.x, y: cfg.y, z: cfg.z }, matWood), id, label);
    tagInteractable(makeBox(`${id}_trim_l`, { x: 0.09, y: cfg.height + 0.08, z: 0.05 }, { x: cfg.x - cfg.width / 2 - 0.045, y: (cfg.height + 0.08) / 2, z: cfg.z + 0.04 }, doorTrimMat), id, label);
    tagInteractable(makeBox(`${id}_trim_r`, { x: 0.09, y: cfg.height + 0.08, z: 0.05 }, { x: cfg.x + cfg.width / 2 + 0.045, y: (cfg.height + 0.08) / 2, z: cfg.z + 0.04 }, doorTrimMat), id, label);
    tagInteractable(makeBox(`${id}_trim_t`, { x: cfg.width + 0.22, y: 0.1, z: 0.06 }, { x: cfg.x, y: cfg.height + 0.05, z: cfg.z + 0.045 }, doorTrimMat), id, label);
    tagInteractable(makeBox(`${id}_seam`, { x: 0.04, y: cfg.height, z: 0.02 }, { x: cfg.x, y: cfg.y, z: cfg.z + cfg.depth / 2 + 0.01 }, matSeam), id, label);
    tagInteractable(makeBox(`${id}_handle_l`, { x: 0.04, y: 0.22, z: 0.05 }, { x: cfg.x - 0.1, y: 1.0, z: cfg.z + cfg.depth / 2 + 0.025 }, matBrass), id, label);
    tagInteractable(makeBox(`${id}_handle_r`, { x: 0.04, y: 0.22, z: 0.05 }, { x: cfg.x + 0.1, y: 1.0, z: cfg.z + cfg.depth / 2 + 0.025 }, matBrass), id, label);
    interactables.push({ id, label });
  }

  // --- 2. Cửa đôi Khán phòng door_foyer_to_aud (ảnh cắt foyer.png + normal map RGB tangent-space) ---
  {
    const id = 'door_foyer_to_aud';
    const label = 'Cửa vào Khán phòng';
    const cfg = FOYER_CONFIG.doors.auditorium;
    const matFrame = makeMaterial(`${id}_frame`, [0.24, 0.165, 0.11], null, [0.12, 0.09, 0.06]);
    const matLeafBack = makeMaterial(`${id}_leaf_back`, [0.36, 0.18, 0.14]);
    const matBrass = makeMaterial(`${id}_brass`, [0.76, 0.6, 0.28], null, [0.5, 0.4, 0.2]);

    const audDiffTex = new Texture('./3d/foyer/aud_door_leaves.webp', scene);
    const audNormTex = new Texture('./3d/foyer/aud_door_leaves_normal.webp', scene);
    textures.push(audDiffTex, audNormTex);

    const matLeafArt = makeMaterial(`${id}_leaf_art`, [0.96, 0.94, 0.9], null, [0.18, 0.14, 0.1]);
    matLeafArt.diffuseTexture = audDiffTex;
    matLeafArt.bumpTexture = audNormTex;
    matLeafArt.bumpTexture.level = 0.45;

    // Khung hộp nền & bộ nẹp nổi quanh cửa
    tagInteractable(makeBox(`${id}_frame`, { x: cfg.frameWidth, y: cfg.frameHeight, z: cfg.depth }, { x: cfg.x, y: cfg.frameHeight / 2, z: cfg.z }, matFrame), id, label);
    tagInteractable(makeBox(`${id}_trim_l`, { x: 0.1, y: cfg.height + 0.12, z: 0.06 }, { x: cfg.x - cfg.width / 2 - 0.05, y: (cfg.height + 0.12) / 2, z: cfg.z - 0.055 }, doorTrimMat), id, label);
    tagInteractable(makeBox(`${id}_trim_r`, { x: 0.1, y: cfg.height + 0.12, z: 0.06 }, { x: cfg.x + cfg.width / 2 + 0.05, y: (cfg.height + 0.12) / 2, z: cfg.z - 0.055 }, doorTrimMat), id, label);
    tagInteractable(makeBox(`${id}_trim_t`, { x: cfg.width + 0.26, y: 0.12, z: 0.08 }, { x: cfg.x, y: cfg.height + 0.06, z: cfg.z - 0.065 }, doorTrimMat), id, label);
    tagInteractable(makeBox(id, { x: cfg.width, y: cfg.height, z: 0.06 }, { x: cfg.x, y: cfg.y, z: cfg.z - 0.025 }, matLeafBack), id, label);

    // Mặt cánh cửa trước hướng -Z hiển thị texture cắt chuẩn
    const artPlane = CreatePlane(`${id}_art`, { width: cfg.width, height: cfg.height }, scene);
    artPlane.position.set(cfg.x, cfg.y, cfg.z - 0.058);
    artPlane.material = matLeafArt;
    artPlane.checkCollisions = false;
    tagInteractable(track(artPlane), id, label);

    // Tay nắm đồng thau mảnh đặt nhô phía trước
    tagInteractable(makeBox(`${id}_handle_l`, { x: 0.036, y: 0.22, z: 0.032 }, { x: cfg.x - 0.095, y: 1.02, z: cfg.z - 0.076 }, matBrass), id, label);
    tagInteractable(makeBox(`${id}_handle_r`, { x: 0.036, y: 0.22, z: 0.032 }, { x: cfg.x + 0.095, y: 1.02, z: cfg.z - 0.076 }, matBrass), id, label);
    interactables.push({ id, label });
  }

  // --- 3. Cửa đơn Văn phòng door_foyer_to_office (hé nhẹ góc Đông-Bắc) ---
  let officeDoorHinge = null;
  {
    const id = 'door_foyer_to_office';
    const label = 'Cửa vào Văn phòng';
    const cfg = FOYER_CONFIG.doors.office;
    const matFrame = makeMaterial(`${id}_frame`, [0.22, 0.15, 0.1]);
    const matGap = makeMaterial(`${id}_gap`, [0.02, 0.02, 0.025], [0.008, 0.008, 0.01], [0, 0, 0]);
    const matLeaf = makeMaterial(`${id}_leaf`, [0.3, 0.2, 0.13]);
    const matBrass = makeMaterial(`${id}_brass`, [0.74, 0.58, 0.26], null, [0.45, 0.36, 0.18]);

    tagInteractable(makeBox(`${id}_frame`, { x: cfg.width + 0.06, y: cfg.height + 0.06, z: 0.08 }, { x: cfg.x, y: (cfg.height + 0.06) / 2, z: cfg.z }, matFrame), id, label);
    tagInteractable(makeBox(`${id}_trim_l`, { x: 0.07, y: cfg.height + 0.08, z: 0.05 }, { x: cfg.x - cfg.width / 2 - 0.035, y: (cfg.height + 0.08) / 2, z: cfg.z - 0.04 }, doorTrimMat), id, label);
    tagInteractable(makeBox(`${id}_trim_r`, { x: 0.07, y: cfg.height + 0.08, z: 0.05 }, { x: cfg.x + cfg.width / 2 + 0.035, y: (cfg.height + 0.08) / 2, z: cfg.z - 0.04 }, doorTrimMat), id, label);
    tagInteractable(makeBox(`${id}_trim_t`, { x: cfg.width + 0.18, y: 0.09, z: 0.06 }, { x: cfg.x, y: cfg.height + 0.045, z: cfg.z - 0.045 }, doorTrimMat), id, label);
    tagInteractable(makeBox(`${id}_gap`, { x: cfg.width - 0.06, y: cfg.height - 0.04, z: 0.01 }, { x: cfg.x, y: cfg.y - 0.02, z: 6.99 }, matGap), id, label);

    const leafW = cfg.width - 0.06;
    const hingePivot = new TransformNode(`${id}_hinge`, scene);
    hingePivot.parent = root;
    hingePivot.position.set(cfg.x - leafW / 2, cfg.y - 0.02, cfg.z - 0.03);
    hingePivot.rotation.y = cfg.ajarAngleRad;
    officeDoorHinge = hingePivot;

    tagInteractable(makeBox(id, { x: leafW, y: cfg.height - 0.04, z: 0.04 }, { x: leafW / 2, y: 0, z: 0 }, matLeaf, { parent: hingePivot }), id, label);
    tagInteractable(makeBox(`${id}_handle`, { x: 0.05, y: 0.05, z: 0.05 }, { x: leafW - 0.1, y: -0.05, z: -0.04 }, matBrass, { parent: hingePivot }), id, label);
    interactables.push({ id, label });
  }

  // --- 4. Đồng hồ 00:13 foyer_clock ---
  {
    const id = 'foyer_clock';
    const label = 'Đồng hồ 00:13';
    const cfg = FOYER_CONFIG.clock;
    const matRim = makeMaterial(`${id}_rim`, [0.34, 0.24, 0.14], null, [0.35, 0.28, 0.18]);
    const matFace = makeMaterial(`${id}_face`, [0.95, 0.92, 0.85], [0.28, 0.24, 0.18], [0.05, 0.05, 0.05]);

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

  // --- 5. Nhân vật Khoa 3D foyer_khoa (material riêng, không mắt/mũi/miệng góc cạnh, thở nhẹ ±0.008m) ---
  let khoaBreathObserver = null;
  {
    const id = 'foyer_khoa';
    const label = 'Khoa';
    const cfg = FOYER_CONFIG.khoa;
    const khoaRoot = new TransformNode(`${id}_root`, scene);
    khoaRoot.parent = root;
    khoaRoot.position.set(cfg.x, cfg.y, cfg.z);
    khoaRoot.rotation.y = cfg.yaw;

    const khoaUpperBaseY = 0.82;
    const khoaUpper = new TransformNode(`${id}_upper`, scene);
    khoaUpper.parent = khoaRoot;
    khoaUpper.position.y = khoaUpperBaseY;

    const matShoe = makeMaterial(`${id}_shoe`, [0.12, 0.098, 0.078]);
    const matPants = makeMaterial(`${id}_pants`, [0.176, 0.169, 0.141]);
    const matBelt = makeMaterial(`${id}_belt`, [0.1, 0.082, 0.067]);
    const matCoat = makeMaterial(`${id}_coat`, [0.204, 0.235, 0.251], [0.02, 0.024, 0.028]);
    // Sơ mi trong/cổ áo sáng (#5D5344) để tách dáng Khoa khỏi lam gỗ #2B2119/#261C15
    const matShirt = makeMaterial(`${id}_shirt`, [0.365, 0.325, 0.267], [0.05, 0.045, 0.035]);
    const matSkin = makeMaterial(`${id}_skin`, [0.659, 0.518, 0.408], [0.04, 0.03, 0.022]);
    const matHair = makeMaterial(`${id}_hair`, [0.106, 0.094, 0.086]);

    // Chân, giày & thắt lưng (gắn khoaRoot)
    tagInteractable(makeBox(`${id}_shoe_l`, { x: 0.12, y: 0.08, z: 0.24 }, { x: -0.09, y: 0.04, z: -0.03 }, matShoe, { parent: khoaRoot }), id, label);
    tagInteractable(makeBox(`${id}_shoe_r`, { x: 0.12, y: 0.08, z: 0.24 }, { x: 0.09, y: 0.04, z: -0.03 }, matShoe, { parent: khoaRoot }), id, label);
    tagInteractable(makeBox(`${id}_leg_l`, { x: 0.145, y: 0.76, z: 0.18 }, { x: -0.09, y: 0.46, z: 0 }, matPants, { parent: khoaRoot }), id, label);
    tagInteractable(makeBox(`${id}_leg_r`, { x: 0.145, y: 0.76, z: 0.18 }, { x: 0.09, y: 0.46, z: 0 }, matPants, { parent: khoaRoot }), id, label);
    tagInteractable(makeBox(`${id}_belt`, { x: 0.36, y: 0.055, z: 0.22 }, { x: 0, y: 0.84, z: 0 }, matBelt, { parent: khoaRoot }), id, label);

    // Thân trên (gắn khoaUpper để thở nhẹ ±0.008m)
    tagInteractable(makeBox(`${id}_shirt`, { x: 0.34, y: 0.56, z: 0.2 }, { x: 0, y: 0.32, z: -0.01 }, matShirt, { parent: khoaUpper }), id, label);
    tagInteractable(makeBox(`${id}_collar`, { x: 0.18, y: 0.08, z: 0.17 }, { x: 0, y: 0.61, z: -0.02 }, matShirt, { parent: khoaUpper }), id, label);
    // Áo khoác mở 2 vạt phía trước + lưng áo + vai
    tagInteractable(makeBox(`${id}_coat_back`, { x: 0.44, y: 0.62, z: 0.14 }, { x: 0, y: 0.32, z: 0.06 }, matCoat, { parent: khoaUpper }), id, label);
    tagInteractable(makeBox(`${id}_coat_l`, { x: 0.16, y: 0.6, z: 0.14 }, { x: -0.15, y: 0.31, z: -0.06 }, matCoat, { parent: khoaUpper }), id, label);
    tagInteractable(makeBox(`${id}_coat_r`, { x: 0.16, y: 0.6, z: 0.14 }, { x: 0.15, y: 0.31, z: -0.06 }, matCoat, { parent: khoaUpper }), id, label);
    tagInteractable(makeBox(`${id}_shoulder`, { x: 0.48, y: 0.12, z: 0.24 }, { x: 0, y: 0.58, z: 0.01 }, matCoat, { parent: khoaUpper }), id, label);

    const armL = makeBox(`${id}_arm_l`, { x: 0.11, y: 0.52, z: 0.13 }, { x: -0.27, y: 0.31, z: 0 }, matCoat, { parent: khoaUpper });
    armL.rotation.z = -0.08;
    tagInteractable(armL, id, label);
    const armR = makeBox(`${id}_arm_r`, { x: 0.11, y: 0.52, z: 0.13 }, { x: 0.27, y: 0.31, z: 0 }, matCoat, { parent: khoaUpper });
    armR.rotation.z = 0.08;
    tagInteractable(armR, id, label);

    const handL = CreateSphere(`${id}_hand_l`, { diameter: 0.085, segments: 10 }, scene);
    handL.position.set(-0.295, 0.03, -0.01);
    handL.material = matSkin;
    handL.checkCollisions = false;
    tagInteractable(track(handL, khoaUpper), id, label);

    const handR = CreateSphere(`${id}_hand_r`, { diameter: 0.085, segments: 10 }, scene);
    handR.position.set(0.295, 0.03, -0.01);
    handR.material = matSkin;
    handR.checkCollisions = false;
    tagInteractable(track(handR, khoaUpper), id, label);

    // Cổ & đầu oval mượt (không mắt/mũi/miệng góc cạnh) + tóc ôm đầu
    const neck = CreateCylinder(`${id}_neck`, { diameter: 0.105, height: 0.1, tessellation: 14 }, scene);
    neck.position.set(0, 0.66, 0);
    neck.material = matSkin;
    neck.checkCollisions = false;
    tagInteractable(track(neck, khoaUpper), id, label);

    const head = CreateSphere(`${id}_head`, { diameter: 0.23, segments: 18 }, scene);
    head.scaling.set(0.92, 1.12, 0.98);
    head.position.set(0, 0.79, -0.01);
    head.material = matSkin;
    head.checkCollisions = false;
    tagInteractable(track(head, khoaUpper), id, label);

    const hairTop = CreateSphere(`${id}_hair_top`, { diameter: 0.245, segments: 16 }, scene);
    hairTop.scaling.set(0.96, 0.74, 1.02);
    hairTop.position.set(0, 0.855, 0.012);
    hairTop.material = matHair;
    hairTop.checkCollisions = false;
    tagInteractable(track(hairTop, khoaUpper), id, label);

    const hairBack = CreateSphere(`${id}_hair_back`, { diameter: 0.22, segments: 14 }, scene);
    hairBack.scaling.set(0.92, 0.86, 0.75);
    hairBack.position.set(0, 0.785, 0.068);
    hairBack.material = matHair;
    hairBack.checkCollisions = false;
    tagInteractable(track(hairBack, khoaUpper), id, label);

    // Collider vô hình không nhận raycast
    const khoaCollider = CreateBox(`${id}_collider`, { width: cfg.colliderWidth, height: cfg.height, depth: cfg.colliderDepth }, scene);
    khoaCollider.position.set(0, cfg.height / 2, 0);
    khoaCollider.isVisible = false;
    khoaCollider.isPickable = false;
    khoaCollider.checkCollisions = true;
    track(khoaCollider, khoaRoot);

    if (!reducedMotion) {
      let breathTime = 0;
      khoaBreathObserver = scene.onBeforeRenderObservable.add(() => {
        breathTime += Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
        khoaUpper.position.y = khoaUpperBaseY + Math.sin(breathTime * 1.55) * 0.008;
      });
    }

    interactables.push({ id, label });
  }

  // --- 6. Tủ kính & bảng thông báo canon foyer_notice ---
  {
    const id = 'foyer_notice';
    const label = 'Bảng thông báo';
    const cfg = FOYER_CONFIG.notice;
    const matFrame = makeMaterial(`${id}_frame`, [0.184, 0.153, 0.114], null, [0.16, 0.13, 0.1]);
    const matBoard = makeMaterial(`${id}_board`, [0.95, 0.93, 0.88], [0.05, 0.045, 0.032], [0.03, 0.03, 0.03]);
    const matGlass = makeMaterial(`${id}_glass`, [0.478, 0.49, 0.455], null, [0.29, 0.302, 0.27]);
    matGlass.alpha = 0.14;

    const noticeTex = new DynamicTexture('foyer_notice_tex', { width: 512, height: 512 }, scene, true);
    drawNoticeBoardTexture(noticeTex);
    textures.push(noticeTex);
    matBoard.diffuseTexture = noticeTex;

    const innerW = cfg.width - 0.14;
    const innerH = cfg.height - 0.14;
    const frontZ = cfg.z - cfg.depth / 2;

    // Hộp hậu tủ & 4 thanh khung viền + thanh chia giữa
    tagInteractable(makeBox(id, { x: cfg.width, y: cfg.height, z: cfg.depth * 0.6 }, { x: cfg.x, y: cfg.y, z: cfg.z + cfg.depth * 0.2 }, matFrame), id, label);
    tagInteractable(makeBox(`${id}_rim_l`, { x: 0.07, y: cfg.height, z: cfg.depth }, { x: cfg.x - cfg.width / 2 + 0.035, y: cfg.y, z: cfg.z }, matFrame), id, label);
    tagInteractable(makeBox(`${id}_rim_r`, { x: 0.07, y: cfg.height, z: cfg.depth }, { x: cfg.x + cfg.width / 2 - 0.035, y: cfg.y, z: cfg.z }, matFrame), id, label);
    tagInteractable(makeBox(`${id}_rim_t`, { x: cfg.width, y: 0.07, z: cfg.depth }, { x: cfg.x, y: cfg.y + cfg.height / 2 - 0.035, z: cfg.z }, matFrame), id, label);
    tagInteractable(makeBox(`${id}_rim_b`, { x: cfg.width, y: 0.07, z: cfg.depth }, { x: cfg.x, y: cfg.y - cfg.height / 2 + 0.035, z: cfg.z }, matFrame), id, label);
    tagInteractable(makeBox(`${id}_divider`, { x: 0.035, y: innerH, z: 0.04 }, { x: cfg.x, y: cfg.y, z: frontZ + 0.01 }, matFrame), id, label);

    // Mặt bảng nội dung canon (CreatePlane đúng chiều UV)
    const boardPlane = CreatePlane(`${id}_inner`, { width: innerW, height: innerH }, scene);
    boardPlane.position.set(cfg.x, cfg.y, frontZ + 0.03);
    boardPlane.material = matBoard;
    boardPlane.checkCollisions = false;
    tagInteractable(track(boardPlane), id, label);

    // Kính mờ phía trước không chắn raycast
    const glassPlane = CreatePlane(`${id}_glass`, { width: innerW, height: innerH }, scene);
    glassPlane.position.set(cfg.x, cfg.y, frontZ - 0.004);
    glassPlane.material = matGlass;
    glassPlane.checkCollisions = false;
    glassPlane.isPickable = false;
    track(glassPlane);

    interactables.push({ id, label });
  }

  // --- 7. Quầy vé & bệ gỗ foyer_ticket ---
  {
    const id = 'foyer_ticket';
    const label = 'Quầy vé';
    const cfg = FOYER_CONFIG.ticket;
    const matBase = makeMaterial(`${id}_base`, [0.227, 0.157, 0.106]);
    const matLedge = makeMaterial(`${id}_ledge`, [0.29, 0.2, 0.133], null, [0.14, 0.11, 0.08]);
    const matOpening = makeMaterial(`${id}_opening`, [0.05, 0.048, 0.045], [0.015, 0.014, 0.013], [0, 0, 0]);
    const matBar = makeMaterial(`${id}_bar`, [0.24, 0.22, 0.19], null, [0.42, 0.36, 0.28]);

    // Thân dưới & mặt bệ gỗ có collision; KHÔNG đặt hộp chắn phía trên y=0.98
    tagInteractable(makeBox(`${id}_base`, { x: 1.6, y: 0.92, z: 0.26 }, { x: cfg.x, y: 0.46, z: 6.07 }, matBase, { checkCollisions: true }), id, label);
    const ledgeCenterZ = (cfg.ledgeZMin + cfg.ledgeZMax) / 2;
    tagInteractable(
      makeBox(
        `${id}_ledge`,
        { x: cfg.ledgeWidth, y: cfg.ledgeHeight, z: cfg.ledgeDepth },
        { x: cfg.x, y: cfg.ledgeY - cfg.ledgeHeight / 2, z: ledgeCenterZ },
        matLedge,
        { checkCollisions: true }
      ),
      id,
      label
    );

    // Khung cửa sổ quầy vé + gờ mũ gỗ trang trí
    tagInteractable(makeBox(`${id}_frame`, { x: cfg.windowWidth + 0.16, y: cfg.windowHeight + 0.14, z: 0.06 }, { x: cfg.x, y: cfg.y, z: cfg.z }, matBase), id, label);
    tagInteractable(makeBox(`${id}_crown`, { x: cfg.windowWidth + 0.28, y: 0.11, z: 0.09 }, { x: cfg.x, y: cfg.y + cfg.windowHeight / 2 + 0.11, z: cfg.z - 0.02 }, matLedge), id, label);
    tagInteractable(makeBox(id, { x: cfg.windowWidth, y: cfg.windowHeight, z: 0.04 }, { x: cfg.x, y: cfg.y, z: cfg.z - 0.015 }, matOpening), id, label);

    // 5 song sắt đặt isPickable = false để tránh điểm chết raycast
    for (let i = 0; i < cfg.barCount; i++) {
      const bx = 1.8 + i * ((2.9 - 1.8) / (cfg.barCount - 1));
      const bar = CreateCylinder(`${id}_bar_${i}`, { diameter: 0.025, height: cfg.windowHeight, tessellation: 10 }, scene);
      bar.position.set(bx, cfg.y, 6.155);
      bar.material = matBar;
      bar.checkCollisions = false;
      bar.isPickable = false;
      track(bar);
    }
    interactables.push({ id, label });
  }

  // --- 8. Tờ sơ đồ hiện tại ev_current_plan (nằm gọn trên mặt bệ quầy vé) ---
  {
    const id = 'ev_current_plan';
    const label = 'Sơ đồ hiện tại';
    const cfg = FOYER_CONFIG.currentPlan;
    const matPlan = makeMaterial(`${id}_paper`, [0.76, 0.72, 0.6], [0.06, 0.055, 0.042]);
    tagInteractable(makeBox(id, { x: cfg.width, y: cfg.height, z: cfg.depth }, { x: cfg.x, y: cfg.y, z: cfg.z }, matPlan), id, label);
    interactables.push({ id, label });
  }

  // --- 9. Đạo cụ phụ KHÔNG phải vật chứng: ghế gỗ chờ cạnh vách Tây ---
  const chairCfg = FOYER_CONFIG.waitingChair;
  const chairRoot = new TransformNode('foyer_prop_chair_root', scene);
  chairRoot.parent = root;
  chairRoot.position.set(chairCfg.basePos.x, chairCfg.basePos.y, chairCfg.basePos.z);
  chairRoot.rotation.y = chairCfg.baseRotY;
  {
    const matWood = makeMaterial('foyer_prop_chair_wood', [0.27, 0.18, 0.115]);
    const legOffsets = [
      [-0.18, -0.17],
      [0.18, -0.17],
      [-0.18, 0.17],
      [0.18, 0.17],
    ];
    for (let i = 0; i < legOffsets.length; i++) {
      const [lx, lz] = legOffsets[i];
      makeBox(`foyer_prop_chair_leg_${i}`, { x: 0.05, y: 0.44, z: 0.05 }, { x: lx, y: 0.22, z: lz }, matWood, { checkCollisions: false, isPickable: false, parent: chairRoot });
    }
    makeBox('foyer_prop_chair_seat', { x: 0.44, y: 0.04, z: 0.42 }, { x: 0, y: 0.46, z: 0 }, matWood, { checkCollisions: false, isPickable: false, parent: chairRoot });
    makeBox('foyer_prop_chair_back', { x: 0.44, y: 0.44, z: 0.04 }, { x: 0, y: 0.7, z: -0.19 }, matWood, { checkCollisions: false, isPickable: false, parent: chairRoot });
  }

  // --- 10. Hạt bụi chậm ParticleSystem (tắt khi prefers-reduced-motion) ---
  let dustSystem = null;
  if (!reducedMotion) {
    const dustTex = createDustParticleTexture(scene);
    dustSystem = new ParticleSystem('foyer_dust', 32, scene);
    dustSystem.particleTexture = dustTex;
    dustSystem.emitter = new Vector3(0, 1.9, 5.1);
    dustSystem.minEmitBox = new Vector3(-2.6, -1.0, -1.8);
    dustSystem.maxEmitBox = new Vector3(2.6, 1.1, 1.3);
    dustSystem.emitRate = 5;
    dustSystem.minLifeTime = 5.5;
    dustSystem.maxLifeTime = 9.5;
    dustSystem.minSize = 0.014;
    dustSystem.maxSize = 0.036;
    dustSystem.minEmitPower = 0.015;
    dustSystem.maxEmitPower = 0.045;
    dustSystem.direction1 = new Vector3(-0.25, 0.12, -0.2);
    dustSystem.direction2 = new Vector3(0.25, 0.35, 0.2);
    dustSystem.color1 = new Color4(0.95, 0.86, 0.68, 0.22);
    dustSystem.color2 = new Color4(0.88, 0.78, 0.6, 0.14);
    dustSystem.colorDead = new Color4(0.85, 0.75, 0.58, 0.0);
    dustSystem.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    dustSystem.start();
  }

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (khoaBreathObserver) {
      scene.onBeforeRenderObservable.remove(khoaBreathObserver);
      khoaBreathObserver = null;
    }
    if (dustSystem) {
      dustSystem.dispose(true);
      dustSystem = null;
    }
    for (const m of meshes) m.dispose(false, false);
    for (const tObj of textures) tObj.dispose();
    for (const mat of materials) mat.dispose();
    for (const light of lights) light.dispose();
    root.dispose();
  };

  return {
    id: 'foyer',
    root,
    interactables,
    lights: {
      ambient,
      ceilingLight,
      clockLight,
      lampBulbMat,
      ceilingBaseIntensity: ceilingLight.intensity,
      clockBaseIntensity: clockLight.intensity,
      ambientBaseIntensity: ambient.intensity,
    },
    officeDoorHinge,
    movableProp: {
      node: chairRoot,
      ...chairCfg,
    },
    dispose,
  };
}
