// Văn phòng giám đốc 3D (tông ấm / gỗ / giấy lưu trữ; tái dùng texture foyer & auditorium + DynamicTexture).
// Hệ tọa độ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreateDisc } from '@babylonjs/core/Meshes/Builders/discBuilder';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { CreateTube } from '@babylonjs/core/Meshes/Builders/tubeBuilder';
import '@babylonjs/core/Particles/particleSystemComponent';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { boxFaceUV, createPaperTexture, loadTex, makeWorldBoxUVs } from '../texture-utils.js';
import {
  addPendant,
  addRoomCrown,
  createDoorPanelTexture,
  createRoomTracker,
  createWainscotBuilder,
  saveRoomAtmosphere,
} from '../room-utils.js';
import { enhanceCharacterGlbMaterials } from '../pbr-materials.js';
import { createWallPlug } from '../seamless-world.js';
import {
  addCatenaryCable,
  addFloorContactShadow,
  addVietnameseWallSwitch,
  createGrimeStripTexture,
  createRoomDustMotes,
  createVolumetricCone,
} from '../atmosphere.js';

export const OFFICE_CONFIG = {
  bounds: {
    xMin: -2.7,
    xMax: 2.7,
    yMin: 0.0,
    yMax: 3.2,
    zMin: 0.0,
    zMax: 4.8,
    wallThickness: 0.2,
  },
  wainscotHeight: 1.1,
  doors: {
    foyer: { x: 0.0, y: 1.05, z: 0.04, width: 0.9, height: 2.1 },
    dressing: { x: 1.65, y: 1.05, z: 4.76, width: 0.9, height: 2.1 },
  },
  desk: { x: 0.0, y: 0.0, z: 2.95, width: 1.9, height: 0.78, depth: 0.86 },
  cabinet: { x: -2.42, y: 0.0, z: 2.7, width: 0.54, height: 1.44, depth: 1.65 },
  deskLamp: { x: -0.78, y: 1.14, z: 3.18 },
  ceilingLight: { x: -0.45, y: 3.02, z: 2.35 },
  hoa: { x: 0.05, y: 0.0, z: 3.62 },
  van: { x: 2.12, y: 0.0, z: 2.9 },
};

const OFFICE_FOG = Color3.FromHexString('#0F0B09');
const OFFICE_CLEAR = new Color4(0.059, 0.043, 0.035, 1);
const INK_HEX = '#14100d';
const FONT_VN = '"Segoe UI", Arial, sans-serif';

// Bản vẽ kỹ thuật hậu trường 2009 (cùng phong cách giấy ngà nét mực ev_current_plan ở foyer.js, KHÔNG dùng aud_program_paper.webp).
function drawOldPlanTexture(tex) {
  const ctx = tex.getContext();
  const w = tex.getSize().width;
  const h = tex.getSize().height;

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.08, w * 0.5, h * 0.5, w * 0.66);
  bg.addColorStop(0, '#F0E3BF');
  bg.addColorStop(0.75, '#DEC998');
  bg.addColorStop(1, '#BEA571');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Lưới kỹ thuật mờ
  ctx.strokeStyle = 'rgba(62, 46, 28, 0.12)';
  ctx.lineWidth = 1;
  for (let gx = 32; gx < w - 24; gx += 24) {
    ctx.beginPath();
    ctx.moveTo(gx, 24);
    ctx.lineTo(gx, h - 24);
    ctx.stroke();
  }
  for (let gy = 32; gy < h - 24; gy += 24) {
    ctx.beginPath();
    ctx.moveTo(24, gy);
    ctx.lineTo(w - 24, gy);
    ctx.stroke();
  }

  // Nếp gấp giấy giữa
  ctx.strokeStyle = 'rgba(20, 16, 13, 0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.stroke();

  // Viền khung đôi nét mực đậm
  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 11;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.lineWidth = 3.5;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  ctx.fillStyle = INK_HEX;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 20px ${FONT_VN}`;
  ctx.fillText('SƠ ĐỒ HẬU TRƯỜNG — BẢN LƯU 2009', w / 2, 48);

  // Đường kích thước tổng chiều dài hành lang: 16 m
  const dimY = 82;
  ctx.strokeStyle = '#7a1f28';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(52, dimY);
  ctx.lineTo(460, dimY);
  ctx.moveTo(52, dimY - 10);
  ctx.lineTo(52, dimY + 12);
  ctx.moveTo(460, dimY - 10);
  ctx.lineTo(460, dimY + 12);
  ctx.stroke();
  ctx.fillStyle = '#7a1f28';
  ctx.beginPath();
  ctx.moveTo(52, dimY);
  ctx.lineTo(66, dimY - 6);
  ctx.lineTo(66, dimY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(460, dimY);
  ctx.lineTo(446, dimY - 6);
  ctx.lineTo(446, dimY + 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#EFE1BA';
  ctx.fillRect(w / 2 - 48, dimY - 14, 96, 26);
  ctx.fillStyle = '#7a1f28';
  ctx.font = `bold 22px ${FONT_VN}`;
  ctx.fillText('16 m', w / 2, dimY - 1);

  const drawRoom = (x, y, rw, rh, lines, opts = {}) => {
    ctx.fillStyle = opts.fill || 'rgba(250, 242, 216, 0.56)';
    ctx.fillRect(x, y, rw, rh);
    ctx.strokeStyle = opts.stroke || INK_HEX;
    ctx.lineWidth = opts.lineWidth || 5;
    ctx.strokeRect(x, y, rw, rh);
    ctx.fillStyle = opts.textColor || INK_HEX;
    ctx.font = opts.font || `bold 14px ${FONT_VN}`;
    if (Array.isArray(lines)) {
      lines.forEach((line, idx) => {
        ctx.fillText(line, x + rw / 2, y + rh / 2 + (idx - (lines.length - 1) / 2) * 18);
      });
    } else {
      ctx.fillText(lines, x + rw / 2, y + rh / 2);
    }
  };

  drawRoom(52, 108, 168, 108, 'HẬU TRƯỜNG');
  drawRoom(228, 108, 128, 108, ['HÓA TRANG', '(1–12)']);
  drawRoom(362, 108, 98, 108, ['PHÒNG 13', '2009'], {
    fill: 'rgba(122, 31, 40, 0.22)',
    stroke: '#7a1f28',
    lineWidth: 6,
    textColor: '#5f131b',
    font: `bold 15px ${FONT_VN}`,
  });
  drawRoom(52, 224, 294, 88, 'KHÁN PHÒNG');
  drawRoom(354, 224, 106, 88, 'VĂN PHÒNG');

  // Ký hiệu cửa gương nối phòng 12 -> phòng 13 (nhỏ gọn, không chạm chữ P)
  ctx.fillStyle = '#EFE1BA';
  ctx.fillRect(352, 150, 12, 24);
  ctx.strokeStyle = '#7a1f28';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(356, 152);
  ctx.lineTo(356, 174);
  ctx.moveTo(356, 152);
  ctx.arc(356, 152, 14, 0, Math.PI * 0.45);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5f131b';
  ctx.font = `bold 12px ${FONT_VN}`;
  ctx.fillText('Cửa gương', 411, 203);

  ctx.fillStyle = INK_HEX;
  ctx.font = `bold 14px ${FONT_VN}`;
  ctx.fillText('13 phòng hóa trang • Bản lưu 2009', w / 2 + 44, 340);

  // Thang tỉ lệ
  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(46, 344);
  ctx.lineTo(106, 344);
  ctx.moveTo(46, 338);
  ctx.lineTo(46, 350);
  ctx.moveTo(106, 338);
  ctx.lineTo(106, 350);
  ctx.stroke();
  ctx.font = `12px ${FONT_VN}`;
  ctx.fillText('Tỉ lệ 1:100', 76, 329);

  tex.update(true);
}

// Thư của Hòa — nguyên văn canon js/data.js (ev_hoa_letter).
function drawHoaLetter(ctx, w, h) {
  ctx.strokeStyle = 'rgba(89, 60, 40, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Dòng kẻ thư mờ
  ctx.strokeStyle = 'rgba(92, 68, 42, 0.16)';
  ctx.lineWidth = 1.5;
  for (let ly = 112; ly <= 292; ly += 42) {
    ctx.beginPath();
    ctx.moveTo(42, ly);
    ctx.lineTo(w - 42, ly);
    ctx.stroke();
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#5c181d';
  ctx.font = `bold 24px ${FONT_VN}`;
  ctx.fillText('Gửi bộ phận sửa chữa:', 44, 48);

  ctx.fillStyle = '#1b120d';
  ctx.font = `21px ${FONT_VN}`;
  ctx.fillText('Xây kín cửa phụ sau phòng hóa trang.', 44, 108);
  ctx.fillText('Xóa ký hiệu phòng 13 khỏi bản sao', 44, 152);
  ctx.fillText('sơ đồ mới.', 44, 194);
  ctx.fillText('Không ghi lý do vào hồ sơ công khai.', 44, 240);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#24140d';
  ctx.font = `italic bold 28px ${FONT_VN}`;
  ctx.fillText('— Hòa', w - 92, 300);
}

// Biên bản niêm phong — nguyên văn canon js/data.js (ev_seal_record).
function drawSealRecord(ctx, w, h) {
  // Gáy bìa hồ sơ tối bên trái
  ctx.fillStyle = 'rgba(34, 21, 13, 0.72)';
  ctx.fillRect(0, 0, 30, h);
  ctx.strokeStyle = '#1a110a';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 26, w - 62, h - 52);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2c1e14';
  ctx.font = `bold 16px ${FONT_VN}`;
  ctx.fillText('HỒ SƠ LƯU TRỮ', w / 2 + 12, 62);

  ctx.strokeStyle = '#4a3525';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(72, 82);
  ctx.lineTo(w - 48, 82);
  ctx.stroke();

  ctx.fillStyle = '#1a120d';
  ctx.font = `bold 29px ${FONT_VN}`;
  ctx.fillText('BIÊN BẢN', w / 2 + 12, 126);
  ctx.fillText('NIÊM PHONG', w / 2 + 12, 162);

  // Dấu đỏ niêm phong
  ctx.save();
  ctx.translate(w / 2 + 24, 232);
  ctx.rotate(-0.14);
  ctx.fillStyle = 'rgba(122, 31, 40, 0.14)';
  ctx.fillRect(-108, -24, 216, 48);
  ctx.strokeStyle = '#7a1f28';
  ctx.lineWidth = 4;
  ctx.strokeRect(-108, -24, 216, 48);
  ctx.fillStyle = '#7a1f28';
  ctx.font = `bold 22px ${FONT_VN}`;
  ctx.fillText('ĐÃ NIÊM PHONG', 0, 2);
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1d140e';
  ctx.font = `bold 16px ${FONT_VN}`;
  ctx.fillText('Khu vực:', 58, 304);
  ctx.font = `16px ${FONT_VN}`;
  ctx.fillText('Khu phụ sau phòng hóa trang', 58, 330);
  ctx.fillText('Ngay sau đêm Phúc mất tích', 58, 356);

  ctx.font = `bold 16px ${FONT_VN}`;
  ctx.fillText('Lý do an toàn:', 58, 392);
  ctx.font = `italic 15px ${FONT_VN}`;
  ctx.fillText('(không ghi cụ thể)', 176, 392);

  ctx.font = `bold 16px ${FONT_VN}`;
  ctx.fillText('Giám đốc ký:', 58, 438);
  ctx.strokeStyle = '#1c2430';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(176, 444);
  ctx.bezierCurveTo(196, 420, 212, 456, 234, 434);
  ctx.bezierCurveTo(250, 418, 266, 446, 286, 436);
  ctx.stroke();
  ctx.font = `italic bold 19px ${FONT_VN}`;
  ctx.fillText('Hòa', 298, 438);
}

export function createOfficeRoom(scene, options = {}) {
  const externalLighting = Boolean(options.externalLighting);
  const reducedMotion = Boolean(options.reducedMotion);
  const root = new TransformNode('room_office', scene);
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

  let vanClearObserver = null;
  let doorAnimObserver = null;
  let hoaGlb = null;
  let vanGlb = null;
  const vanGlbMeshes = [];
  const extraDisposables = [];
  let vanArrivedState = Boolean(options.vanArrived);

  const clearVanColliderObserver = () => {
    if (vanClearObserver) {
      scene.onBeforeRenderObservable.remove(vanClearObserver);
      vanClearObserver = null;
    }
  };

  const disposeGlb = (glb) => {
    if (!glb) return;
    for (const mat of glb.container?.materials || []) {
      if (mat && mat.emissiveTexture && mat.emissiveTexture === mat.albedoTexture) {
        mat.emissiveTexture = null;
      }
    }
    if (glb.root && !glb.root.isDisposed?.()) {
      glb.root.parent = null;
    }
    glb.dispose();
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    clearVanColliderObserver();
    if (doorAnimObserver) {
      scene.onBeforeRenderObservable.remove(doorAnimObserver);
      doorAnimObserver = null;
    }
    disposeGlb(hoaGlb);
    hoaGlb = null;
    disposeGlb(vanGlb);
    vanGlb = null;
    vanGlbMeshes.length = 0;
    for (const d of extraDisposables) d?.dispose?.();
    extraDisposables.length = 0;
    atmosphere?.restore();
    disposeResources();
  };

  let ambient = null;
  let deskLamp = null;
  let ceilingLight = null;
  let dressingDoor = null;
  let setFoyerDoorPlug = () => {};
  let setDressingWallPlug = () => {};
  let setVanArrived = () => {};

  try {
    if (!externalLighting) {
      atmosphere?.apply({ fogDensity: 0.028, fogColor: OFFICE_FOG, clearColor: OFFICE_CLEAR });

      // Đúng 3 đèn (+ player_flashlight = 4 đèn toàn scene, giữ <= 4).
      ambient = new HemisphericLight('office_ambient', new Vector3(0.1, 1, -0.15), scene);
      ambient.intensity = 0.28;
      ambient.diffuse = Color3.FromHexString('#685648');
      ambient.groundColor = Color3.FromHexString('#1e1612');
      lights.push(ambient);

      deskLamp = new PointLight(
        'office_desk_lamp',
        new Vector3(OFFICE_CONFIG.deskLamp.x, OFFICE_CONFIG.deskLamp.y, OFFICE_CONFIG.deskLamp.z),
        scene
      );
      deskLamp.intensity = 0.95;
      deskLamp.range = 5.2;
      deskLamp.diffuse = Color3.FromHexString('#f5c97a');
      deskLamp.specular = Color3.FromHexString('#2e2416');
      deskLamp.parent = root;
      lights.push(deskLamp);

      ceilingLight = new PointLight(
        'office_ceiling_light',
        new Vector3(OFFICE_CONFIG.ceilingLight.x, OFFICE_CONFIG.ceilingLight.y, OFFICE_CONFIG.ceilingLight.z),
        scene
      );
      ceilingLight.intensity = 0.62;
      ceilingLight.range = 8.5;
      ceilingLight.diffuse = Color3.FromHexString('#e0ae6e');
      ceilingLight.specular = Color3.FromHexString('#1f170f');
      ceilingLight.parent = root;
      lights.push(ceilingLight);
    }

    // --- Kích thước bao phòng 5.40 × 4.80 × 3.20 m ---
    const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = OFFICE_CONFIG.bounds;
    const width = xMax - xMin;
    const depth = zMax - zMin;
    const height = yMax - yMin;
    const cx = (xMin + xMax) / 2;
    const cy = (yMin + yMax) / 2;
    const cz = (zMin + zMax) / 2;
    const wh = OFFICE_CONFIG.wainscotHeight;

    // --- Texture dùng lại từ public/3d/foyer & auditorium + đúng wrap mode ---
    const floorDiffTex = loadTex(
      scene,
      './3d/foyer/floor_planks.webp',
      {
        wrapU: Texture.WRAP_ADDRESSMODE,
        wrapV: Texture.MIRROR_ADDRESSMODE,
        uScale: depth / 2.2,
        vScale: width / 2.2,
      },
      textures
    );
    const floorNormTex = loadTex(
      scene,
      './3d/foyer/floor_planks_normal.webp',
      {
        wrapU: Texture.WRAP_ADDRESSMODE,
        wrapV: Texture.MIRROR_ADDRESSMODE,
        uScale: depth / 2.2,
        vScale: width / 2.2,
      },
      textures
    );
    const wallTex = loadTex(
      scene,
      './3d/foyer/wall_plaster_damask.webp',
      { wrapU: Texture.MIRROR_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 1, vScale: 1 },
      textures
    );
    const wainscotTex = loadTex(
      scene,
      './3d/foyer/wall_wainscot.webp',
      { wrapU: Texture.MIRROR_ADDRESSMODE, wrapV: Texture.CLAMP_ADDRESSMODE, uScale: 1, vScale: 1 },
      textures
    );
    const ceilingTex = loadTex(
      scene,
      './3d/auditorium/aud_ceiling.webp',
      { wrapU: Texture.MIRROR_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 2.2, vScale: 2.0 },
      textures
    );
    const rugTex = loadTex(
      scene,
      './3d/auditorium/aud_seat_velvet.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 2.6, vScale: 2.0 },
      textures
    );
    const woodTex = loadTex(
      scene,
      './3d/auditorium/aud_wood_wainscot.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.CLAMP_ADDRESSMODE, uScale: 1, vScale: 1 },
      textures
    );
    const deskWoodDiffTex = loadTex(
      scene,
      './3d/foyer/floor_planks.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 1.5, vScale: 0.7 },
      textures
    );
    const deskWoodNormTex = loadTex(
      scene,
      './3d/foyer/floor_planks_normal.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.MIRROR_ADDRESSMODE, uScale: 1.5, vScale: 0.7 },
      textures
    );
    const doorPanelTex = createDoorPanelTexture(
      scene,
      'office_door_panel_tex',
      {
        tint: 'rgba(28, 17, 10, 0.06)',
        isDisposed: () => disposed,
        panelOptions: {
          highlightStyle: 'rgba(218, 178, 128, 0.28)',
          innerShadowStyle: 'rgba(20, 12, 8, 0.6)',
        },
      },
      textures
    );

    // --- Vật liệu ấm lì (specularColor ≈ 0, maxSimultaneousLights = 4) ---
    const floorMat = makeMaterial('office_floor_mat', '#826f5f', null, [0.004, 0.003, 0.002]);
    floorMat.diffuseTexture = floorDiffTex;
    floorMat.bumpTexture = floorNormTex;
    floorMat.bumpTexture.level = 0.16;

    const rugMat = makeMaterial('office_rug_mat', '#7d2d36', '#0c0406', [0, 0, 0]);
    rugMat.diffuseTexture = rugTex;

    const ceilingMat = makeMaterial('office_ceiling_mat', '#5c4e43', null, [0, 0, 0]);
    ceilingMat.diffuseTexture = ceilingTex;

    const wallMat = makeMaterial('office_wall_mat', '#7a624f', null, [0, 0, 0]);
    wallMat.diffuseTexture = wallTex;

    const wainscotMat = makeMaterial('office_wainscot_mat', '#705846', null, [0.008, 0.006, 0.005]);
    wainscotMat.diffuseTexture = wainscotTex;

    const trimMat = makeMaterial('office_trim_mat', '#1b110c');

    const woodDeskMat = makeMaterial('office_desk_mat', '#7c5c46', null, [0.015, 0.012, 0.008]);
    woodDeskMat.diffuseTexture = deskWoodDiffTex;
    woodDeskMat.bumpTexture = deskWoodNormTex;
    woodDeskMat.bumpTexture.level = 0.08;

    const woodCabinetMat = makeMaterial('office_cabinet_mat', '#8a644a', null, [0.01, 0.008, 0.006]);
    woodCabinetMat.diffuseTexture = woodTex;

    const cabinetDrawerMat = makeMaterial('office_cabinet_drawer_mat', '#86624a', null, [0.01, 0.008, 0.006]);
    cabinetDrawerMat.diffuseTexture = deskWoodDiffTex;

    const doorFoyerPlugLeafMat = makeMaterial('office_foyer_door_plug_leaf_mat', '#c09a78', null, [0.01, 0.008, 0.006]);
    doorFoyerPlugLeafMat.diffuseTexture = doorPanelTex;
    const doorFoyerPlugBrassMat = makeMaterial('office_foyer_door_plug_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);

    const doorDressingMat = makeMaterial('office_door_dressing_mat', '#b48f70', null, [0.01, 0.008, 0.006]);
    doorDressingMat.diffuseTexture = doorPanelTex;
    const doorDressingBrassMat = makeMaterial('office_door_dressing_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);

    const chairLeatherMat = makeMaterial('office_chair_leather_mat', '#382420');
    const brassMat = makeMaterial('office_brass_mat', '#b8924d', null, [0.18, 0.14, 0.08]);
    const lampShadeMat = makeMaterial('office_lamp_shade_mat', '#d4b36e', '#9c783c', [0, 0, 0]);
    // Authentic deep translucent antique dark-emerald glass banker's lampshade (tamed directIntensity so overhead key never turns it Kelly-green!)
    const bankerShadeMat = makeMaterial('office_banker_emerald_mat', '#02150a', null, [0.02, 0.04, 0.02]);
    bankerShadeMat.emissiveColor = new Color3(0.0006, 0.0048, 0.0018);
    bankerShadeMat.metallic = 0.0;
    bankerShadeMat.roughness = 0.24;
    bankerShadeMat.directIntensity = 0.24;
    bankerShadeMat.environmentIntensity = 0.28;
    bankerShadeMat.clearCoat.isEnabled = true;
    bankerShadeMat.clearCoat.intensity = 0.36;
    bankerShadeMat.clearCoat.roughness = 0.14;
    const bankerBulbMat = makeMaterial('office_banker_bulb_mat', '#ffdfa0', '#e6a84c', [0, 0, 0], 1, { skipEmissiveBoost: true });
    bankerBulbMat.emissiveIntensity = 1.4;
    const lampStemMat = makeMaterial('office_lamp_stem_mat', '#9c7a3e', null, [0.18, 0.14, 0.08]);
    const shutterMat = makeMaterial('office_shutter_mat', '#211916');
    const windowVoidMat = makeMaterial('office_window_void_mat', '#0e1824', '#081320', [0, 0, 0]);

    // Vật liệu tách riêng từng interactable (matOverlaps = 0) — zero emissive so blueprint & scroll NEVER clip white!
    const planPaperMat = makeMaterial('office_old_plan_mat', '#cfc3aa', null, [0, 0, 0]);
    const planRollMat = makeMaterial('office_old_plan_roll_mat', '#8e7552', null, [0, 0, 0]);
    const planRibbonMat = makeMaterial('office_old_plan_ribbon_mat', '#5c181d', null, [0, 0, 0]);

    const letterDrawerMat = makeMaterial('office_hoa_letter_drawer_mat', '#805c44', null, [0.012, 0.01, 0.007]);
    letterDrawerMat.diffuseTexture = deskWoodDiffTex;
    const letterPullMat = makeMaterial('office_hoa_letter_pull_mat', '#a88446', null, [0.18, 0.14, 0.08]);
    const letterPaperMat = makeMaterial('office_hoa_letter_mat', '#f2ead8', '#1f1911', [0, 0, 0]);
    const letterSealMat = makeMaterial('office_hoa_letter_seal_mat', '#7a1f28', '#1f070a', [0, 0, 0]);

    const sealFolderMat = makeMaterial('office_seal_record_mat', '#e6d8be', '#1b150e', [0, 0, 0]);
    const sealDrawerMat = makeMaterial('office_seal_record_drawer_mat', '#6c4d3a', null, [0.01, 0.008, 0.006]);
    sealDrawerMat.diffuseTexture = deskWoodDiffTex;
    const sealPullMat = makeMaterial('office_seal_record_pull_mat', '#a88446', null, [0.18, 0.14, 0.08]);

    const phoneBodyMat = makeMaterial('office_phone_bakelite_mat', '#0c0d10', null, [0.1, 0.1, 0.1]);
    const phoneDialMat = makeMaterial('office_phone_brass_dial_mat', '#c6a256', '#2a2214', [0.18, 0.14, 0.08]);
    const phoneCordMat = makeMaterial('office_phone_cord_mat', '#121316');

    const chairSeatWoodMat = makeMaterial('office_hoa_chair_seat_mat', '#6f4c34', null, [0.012, 0.01, 0.007]);
    chairSeatWoodMat.diffuseTexture = deskWoodDiffTex;
    chairSeatWoodMat.bumpTexture = deskWoodNormTex;
    chairSeatWoodMat.bumpTexture.level = 0.08;

    const chairFrameWoodMat = makeMaterial('office_hoa_chair_frame_mat', '#523624', null, [0.012, 0.01, 0.007]);
    chairFrameWoodMat.diffuseTexture = woodTex;

    const contactShadowTex = new DynamicTexture('office_contact_shadow_tex', { width: 128, height: 128 }, scene, true);
    contactShadowTex.hasAlpha = true;
    {
      const ctx = contactShadowTex.getContext();
      ctx.clearRect(0, 0, 128, 128);
      const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
      grad.addColorStop(0, 'rgba(10, 7, 5, 0.62)');
      grad.addColorStop(0.55, 'rgba(10, 7, 5, 0.28)');
      grad.addColorStop(1, 'rgba(10, 7, 5, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
      contactShadowTex.update(true);
    }
    textures.push(contactShadowTex);

    const contactShadowMat = makeMaterial('office_contact_shadow_mat', '#ffffff', null, [0, 0, 0], 1, {
      skipEmissiveBoost: true,
    });
    contactShadowMat.diffuseTexture = contactShadowTex;
    contactShadowMat.useAlphaFromDiffuseTexture = true;
    contactShadowMat.disableDepthWrite = true;

    const makeContactShadow = (name, width, depth, pos, parent) => {
      const s = CreatePlane(name, { width, height: depth }, scene);
      s.position.set(pos.x, pos.y, pos.z);
      s.rotation.x = Math.PI / 2;
      s.material = contactShadowMat;
      s.isPickable = false;
      s.checkCollisions = false;
      return track(s, parent);
    };

    // Mỗi tường nằm gọn trong 1 ô UV [0, 1] để giữ wrap MIRROR/MIRROR mà không lộ nếp gấp đối xứng giữa phòng.
    const wallUV = (size, spanW, uOffset = 0) =>
      makeWorldBoxUVs(size, spanW, height - wh, { vMin: -wh / (height - wh), vMax: 1.0, uOffset });

    makeBox('office_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, {
      checkCollisions: true,
      wrap: true,
      topBaseAt: 2,
    });
    makeBox('office_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, {
      checkCollisions: true,
      wrap: true,
    });

    const sideSize = { x: t, y: height, z: depth };

    // Khoét tường Nam (cửa về Sảnh x ∈ [-0.45, +0.45]) & tường Bắc (cửa sang Phòng hóa trang x ∈ [1.20, 2.10])
    const wallHalfDepth = 0.1;
    const southDoorCfg = OFFICE_CONFIG.doors.foyer;
    const southDoorX0 = southDoorCfg.x - southDoorCfg.width / 2;
    const southDoorX1 = southDoorCfg.x + southDoorCfg.width / 2;
    const southZ = zMin - wallHalfDepth / 2;
    const officeWallXStart = xMin - t;
    const officeWallXEnd = xMax + t;
    const totalSpanW = officeWallXEnd - officeWallXStart;
    const nsSegmentUV = (segX0, segX1, segY0, segY1) =>
      makeWorldBoxUVs(
        { x: segX1 - segX0, y: segY1 - segY0, z: wallHalfDepth },
        totalSpanW,
        height - wh,
        {
          vMin: (segY0 - wh) / (height - wh),
          vMax: (segY1 - wh) / (height - wh),
          uOffset: (segX0 - officeWallXStart) / totalSpanW,
        }
      );

    makeBox(
      'office_wall_south_left',
      { x: southDoorX0 - officeWallXStart, y: height, z: wallHalfDepth },
      { x: (officeWallXStart + southDoorX0) / 2, y: cy, z: southZ },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: nsSegmentUV(officeWallXStart, southDoorX0, yMin, yMax) }
    );
    makeBox(
      'office_wall_south_right',
      { x: officeWallXEnd - southDoorX1, y: height, z: wallHalfDepth },
      { x: (southDoorX1 + officeWallXEnd) / 2, y: cy, z: southZ },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: nsSegmentUV(southDoorX1, officeWallXEnd, yMin, yMax) }
    );
    const southLintelH = yMax - southDoorCfg.height;
    makeBox(
      'office_wall_south_lintel',
      { x: southDoorCfg.width, y: southLintelH, z: wallHalfDepth },
      { x: southDoorCfg.x, y: southDoorCfg.height + southLintelH / 2, z: southZ },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: nsSegmentUV(southDoorX0, southDoorX1, southDoorCfg.height, yMax) }
    );

    const northDoorCfg = OFFICE_CONFIG.doors.dressing;
    const northDoorX0 = northDoorCfg.x - northDoorCfg.width / 2;
    const northDoorX1 = northDoorCfg.x + northDoorCfg.width / 2;
    const northZ = zMax + wallHalfDepth / 2;
    makeBox(
      'office_wall_north_left',
      { x: northDoorX0 - officeWallXStart, y: height, z: wallHalfDepth },
      { x: (officeWallXStart + northDoorX0) / 2, y: cy, z: northZ },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: nsSegmentUV(officeWallXStart, northDoorX0, yMin, yMax) }
    );
    makeBox(
      'office_wall_north_right',
      { x: officeWallXEnd - northDoorX1, y: height, z: wallHalfDepth },
      { x: (northDoorX1 + officeWallXEnd) / 2, y: cy, z: northZ },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: nsSegmentUV(northDoorX1, officeWallXEnd, yMin, yMax) }
    );
    const northLintelH = yMax - northDoorCfg.height;
    makeBox(
      'office_wall_north_lintel',
      { x: northDoorCfg.width, y: northLintelH, z: wallHalfDepth },
      { x: northDoorCfg.x, y: northDoorCfg.height + northLintelH / 2, z: northZ },
      wallMat,
      { checkCollisions: true, wrap: true, faceUV: nsSegmentUV(northDoorX0, northDoorX1, northDoorCfg.height, yMax) }
    );

    const dressingWallPlug = createWallPlug(
      makeBox,
      'office_wall_north_dressing_plug',
      { x: northDoorCfg.width, y: northDoorCfg.height, z: 0.016 },
      { x: northDoorCfg.x, y: northDoorCfg.height / 2, z: 4.892 },
      wallMat,
      { wrap: true, faceUV: nsSegmentUV(northDoorX0, northDoorX1, yMin, northDoorCfg.height) }
    );
    setDressingWallPlug = (plugged) => dressingWallPlug.setPlugged(plugged);

    makeBox('office_wall_west', sideSize, { x: xMin - t / 2, y: cy, z: cz }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: wallUV(sideSize, sideSize.z, 0),
    });
    makeBox('office_wall_east', sideSize, { x: xMax + t / 2, y: cy, z: cz }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: wallUV(sideSize, sideSize.z, 0),
    });

    // Lam gỗ chân tường & phào trần
    const { addWainscot } = createWainscotBuilder(makeBox, {
      height: wh,
      panelMat: wainscotMat,
      trimMat,
      tileW: wh * 2,
      capHeight: 0.05,
      baseHeight: 0.12,
    });
    addWainscot('office_ws_west', xMin + 0.015, cz, depth, 'z');
    addWainscot('office_ws_east', xMax - 0.015, cz, depth, 'z');
    addWainscot('office_ws_south_l', (-2.7 - 0.52) / 2, zMin + 0.015, 2.18, 'x');
    addWainscot('office_ws_south_r', (0.52 + 2.7) / 2, zMin + 0.015, 2.18, 'x');
    addWainscot('office_ws_north_l', (-2.7 + 1.13) / 2, zMax - 0.015, 3.83, 'x');
    addWainscot('office_ws_north_r', (2.17 + 2.7) / 2, zMax - 0.015, 0.53, 'x');

    addRoomCrown(makeBox, 'office', OFFICE_CONFIG.bounds, trimMat, { depth: 0.08, height: 0.14, inkEdges: 0.7 });

    // Thảm sàn nhung đỏ trầm dưới khu vực bàn làm việc
    makeBox('office_rug', { x: 3.2, y: 0.012, z: 2.5 }, { x: 0.0, y: 0.006, z: 2.65 }, rugMat, {
      wrap: true,
      inkEdges: 0.55,
    });

    // Đèn trần treo (hình khối trang trí, không va chạm/pickable)
    addPendant(scene, track, 'office_pendant', OFFICE_CONFIG.ceilingLight, yMax, {
      stemMat: lampStemMat,
      shadeMat: lampShadeMat,
      stemDiameter: 0.04,
      stemHeight: 0.24,
      shadeTop: 0.16,
      shadeBottom: 0.4,
      shadeHeight: 0.12,
      shadeTess: 14,
      shadeYOffset: -0.02,
    });

    // Cửa sổ đóng chớp tối trên vách Đông
    makeBox('office_window_frame', { x: 0.08, y: 1.65, z: 1.25 }, { x: xMax - 0.03, y: 1.85, z: 2.6 }, trimMat, {
      inkEdges: 0.7,
    });
    makeBox('office_window_void', { x: 0.05, y: 1.48, z: 1.08 }, { x: xMax - 0.048, y: 1.85, z: 2.6 }, windowVoidMat);
    for (let i = 0; i < 6; i++) {
      makeBox(
        `office_window_slat_${i}`,
        { x: 0.04, y: 0.07, z: 1.04 },
        { x: xMax - 0.07, y: 1.28 + i * 0.22, z: 2.6 },
        shutterMat
      );
    }

    // --- Cửa 1: door_office_to_foyer (khung rỗng + office_foyer_door_plug_root tương tác được khi foyer tắt) ---
    {
      const id = 'door_office_to_foyer';
      const label = 'Cửa về Sảnh';
      const promptText = 'Mở cửa về Sảnh';
      const cfg = OFFICE_CONFIG.doors.foyer;

      makeBox(`${id}_trim_l`, { x: 0.09, y: cfg.height + 0.1, z: 0.05 }, { x: cfg.x - cfg.width / 2 - 0.045, y: (cfg.height + 0.1) / 2, z: 0.025 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_r`, { x: 0.09, y: cfg.height + 0.1, z: 0.05 }, { x: cfg.x + cfg.width / 2 + 0.045, y: (cfg.height + 0.1) / 2, z: 0.025 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_t`, { x: cfg.width + 0.18, y: 0.1, z: 0.06 }, { x: cfg.x, y: cfg.height + 0.05, z: 0.03 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });

      const plugRoot = new TransformNode('office_foyer_door_plug_root', scene);
      plugRoot.parent = root;
      childNodes.push(plugRoot);

      const plugLeaf = makeBox(
        'office_foyer_door_plug_leaf',
        { x: cfg.width, y: cfg.height, z: 0.1 },
        { x: cfg.x, y: cfg.height / 2, z: -0.05 },
        doorFoyerPlugLeafMat,
        { parent: plugRoot, wrap: true, checkCollisions: true, isPickable: true, inkEdges: 0.7 }
      );
      tagInteractable(plugLeaf, id, label, promptText);

      const plugHandle = makeBox(
        'office_foyer_door_plug_handle',
        { x: 0.05, y: 0.05, z: 0.06 },
        { x: cfg.x + 0.32, y: 1.0, z: 0.03 },
        doorFoyerPlugBrassMat,
        { parent: plugRoot, isPickable: true }
      );
      tagInteractable(plugHandle, id, label, promptText);

      const plugMeshes = [plugLeaf, plugHandle];
      setFoyerDoorPlug = (enabled) => {
        const on = Boolean(enabled);
        plugRoot.setEnabled(on);
        for (const m of plugMeshes) {
          m.setEnabled(on);
          m.isPickable = on;
          m.checkCollisions = on && m === plugLeaf;
        }
      };
      setFoyerDoorPlug(true);
      interactables.push({ id, label });
    }

    // --- Cửa 2: door_office_to_dressing (bản lề thật mở -Z vào Văn phòng, pivot tại (2.09, 0, 4.796)) ---
    {
      const id = 'door_office_to_dressing';
      const label = 'Cửa sang Phòng hóa trang';
      const cfg = OFFICE_CONFIG.doors.dressing;
      const halfW = cfg.width / 2;

      makeBox(`${id}_jamb_l`, { x: 0.032, y: cfg.height, z: 0.24 }, { x: cfg.x - halfW - 0.014, y: cfg.height / 2, z: 4.9 }, trimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${id}_jamb_r`, { x: 0.032, y: cfg.height, z: 0.24 }, { x: cfg.x + halfW + 0.014, y: cfg.height / 2, z: 4.9 }, trimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${id}_jamb_t`, { x: cfg.width + 0.064, y: 0.036, z: 0.24 }, { x: cfg.x, y: cfg.height + 0.016, z: 4.9 }, trimMat, { isPickable: false, inkEdges: 0.7 });
      makeBox(`${id}_sill`, { x: cfg.width, y: 0.008, z: 0.22 }, { x: cfg.x, y: 0.004, z: 4.9 }, trimMat, { checkCollisions: false, isPickable: false });

      makeBox(`${id}_trim_l`, { x: 0.09, y: cfg.height + 0.1, z: 0.05 }, { x: cfg.x - halfW - 0.045, y: (cfg.height + 0.1) / 2, z: 4.775 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_r`, { x: 0.09, y: cfg.height + 0.1, z: 0.05 }, { x: cfg.x + halfW + 0.045, y: (cfg.height + 0.1) / 2, z: 4.775 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });
      makeBox(`${id}_trim_t`, { x: cfg.width + 0.18, y: 0.1, z: 0.06 }, { x: cfg.x, y: cfg.height + 0.05, z: 4.77 }, trimMat, { isPickable: false, checkCollisions: false, inkEdges: 0.72 });

      const floorBridge = makeBox(
        `${id}_floor_bridge`,
        { x: 1.2, y: 0.2, z: 0.36 },
        { x: cfg.x, y: -0.1, z: 4.9 },
        trimMat,
        { checkCollisions: true, isPickable: false }
      );
      floorBridge.isVisible = false;
      floorBridge.metadata = { isCollider: true };

      const doorMeshes = [];
      const registerDoorMesh = (mesh) => {
        tagInteractable(mesh, id, label, 'Mở cửa Phòng hóa trang');
        doorMeshes.push(mesh);
        return mesh;
      };

      const leafW = 0.88;
      const leafH = 2.08;
      const leafD = 0.044;
      const hingePivot = new TransformNode(`${id}_hinge`, scene);
      hingePivot.parent = root;
      hingePivot.position.set(2.09, 0, 4.796);
      childNodes.push(hingePivot);

      registerDoorMesh(
        makeBox(
          id,
          { x: leafW, y: leafH, z: leafD },
          { x: -leafW / 2, y: leafH / 2, z: leafD / 2 },
          doorDressingMat,
          { parent: hingePivot, wrap: true, checkCollisions: false, inkEdges: 0.65 }
        )
      );
      registerDoorMesh(makeBox(`${id}_handle_front`, { x: 0.05, y: 0.05, z: 0.048 }, { x: -0.76, y: 1.0, z: -0.024 }, doorDressingBrassMat, { parent: hingePivot }));
      registerDoorMesh(makeBox(`${id}_handle_back`, { x: 0.05, y: 0.05, z: 0.048 }, { x: -0.76, y: 1.0, z: 0.068 }, doorDressingBrassMat, { parent: hingePivot }));

      const doorCollider = makeBox(
        `${id}_collider`,
        { x: 0.94, y: cfg.height, z: 0.16 },
        { x: cfg.x, y: cfg.height / 2, z: 4.86 },
        trimMat,
        { checkCollisions: true, isPickable: false }
      );
      doorCollider.isVisible = false;
      doorCollider.metadata = { isCollider: true };

      let targetOpen = false;
      let progress = 0;
      const duration = reducedMotion ? 0.15 : 0.85;
      const applyAngle = (p) => {
        const eased = p * p * (3 - 2 * p);
        hingePivot.rotation.y = (-Math.PI / 2) * eased;
      };
      applyAngle(0);

      doorAnimObserver = scene.onBeforeRenderObservable.add(() => {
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
          for (const mesh of doorMeshes) {
            mesh.metadata = { interactId: id, label, ...(promptText ? { promptText } : {}) };
          }
        },
        hinge: hingePivot,
        collider: doorCollider,
      };
      interactables.push({ id, label });
    }

    // --- Bàn làm việc giám đốc ---
    const d = OFFICE_CONFIG.desk;
    const deskTopSize = { x: d.width, y: 0.06, z: d.depth };
    makeBox('office_desk_top', deskTopSize, { x: d.x, y: d.height - 0.03, z: d.z }, woodDeskMat, {
      checkCollisions: true,
      wrap: true,
      topBaseAt: 1,
      inkEdges: 0.75,
    });
    const deskPedSize = { x: 0.44, y: d.height - 0.06, z: d.depth - 0.12 };
    const deskPedUV = makeWorldBoxUVs(deskPedSize, 1.6, deskPedSize.y, { vMin: 0, vMax: 1 });
    makeBox('office_desk_ped_l', deskPedSize, { x: d.x - 0.68, y: deskPedSize.y / 2, z: d.z }, woodCabinetMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: deskPedUV,
      inkEdges: 0.7,
    });
    makeBox('office_desk_ped_r', deskPedSize, { x: d.x + 0.68, y: deskPedSize.y / 2, z: d.z }, woodCabinetMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: deskPedUV,
      inkEdges: 0.7,
    });
    const deskFrontSize = { x: 0.94, y: 0.6, z: 0.05 };
    makeBox('office_desk_front', deskFrontSize, { x: d.x, y: 0.42, z: d.z - 0.31 }, wainscotMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: makeWorldBoxUVs(deskFrontSize, 1.2, deskFrontSize.y, { vMin: 0, vMax: 1 }),
    });
    for (const sx of [-0.68, 0.68]) {
      for (const py of [0.26, 0.52]) {
        makeBox(`office_desk_pull_${sx < 0 ? 'l' : 'r'}_${Math.round(py * 100)}`, { x: 0.12, y: 0.025, z: 0.03 }, { x: d.x + sx, y: py, z: d.z - d.depth / 2 + 0.04 }, brassMat);
      }
    }

    // Sculpted emerald-green glass banker's lamp + warm glow strip + storytelling desk props (Prompt 21 & 36)
    const lp = OFFICE_CONFIG.deskLamp;
    const lampBase = CreateCylinder('office_banker_base', { diameterTop: 0.14, diameterBottom: 0.19, height: 0.036, tessellation: 18 }, scene);
    lampBase.position.set(lp.x, d.height + 0.018, lp.z);
    lampBase.material = brassMat;
    lampBase.checkCollisions = false;
    lampBase.isPickable = false;
    track(lampBase);

    const lampNeck = CreateTube(
      'office_banker_arm',
      {
        path: [
          new Vector3(lp.x, d.height + 0.036, lp.z),
          new Vector3(lp.x - 0.03, d.height + 0.22, lp.z + 0.02),
          new Vector3(lp.x + 0.02, lp.y + 0.04, lp.z),
        ],
        radius: 0.012,
        tessellation: 8,
      },
      scene
    );
    lampNeck.material = lampStemMat;
    lampNeck.checkCollisions = false;
    lampNeck.isPickable = false;
    track(lampNeck);

    // Semi-cylindrical emerald glass shade + brass end-caps + pull-chain + glowing warm underside bulb
    const lampShade = CreateCylinder('office_banker_shade', { diameter: 0.155, height: 0.25, arc: 0.54, tessellation: 18 }, scene);
    lampShade.rotation.z = Math.PI / 2;
    lampShade.rotation.y = 0.28;
    lampShade.rotation.x = -0.35;
    lampShade.position.set(lp.x + 0.04, lp.y - 0.01, lp.z - 0.02);
    lampShade.material = bankerShadeMat;
    lampShade.checkCollisions = false;
    lampShade.isPickable = false;
    track(lampShade);

    for (const side of [-1, 1]) {
      const cap = CreateCylinder(`office_banker_cap_${side < 0 ? 'l' : 'r'}`, { diameter: 0.16, height: 0.014, arc: 0.54, tessellation: 16 }, scene);
      cap.rotation.z = Math.PI / 2;
      cap.rotation.y = 0.28;
      cap.rotation.x = -0.35;
      cap.position.set(lp.x + 0.04 + side * 0.122 * Math.cos(0.28), lp.y - 0.01, lp.z - 0.02 - side * 0.122 * Math.sin(0.28));
      cap.material = brassMat;
      cap.checkCollisions = false;
      cap.isPickable = false;
      track(cap);
    }
    const pullChain = CreateCylinder('office_banker_chain', { diameter: 0.005, height: 0.11, tessellation: 6 }, scene);
    pullChain.position.set(lp.x + 0.01, lp.y - 0.09, lp.z - 0.01);
    pullChain.material = brassMat;
    pullChain.checkCollisions = false;
    pullChain.isPickable = false;
    track(pullChain);

    const lampGlow = CreateCylinder('office_banker_bulb', { diameter: 0.032, height: 0.17, tessellation: 10 }, scene);
    lampGlow.rotation.z = Math.PI / 2;
    lampGlow.rotation.y = 0.28;
    lampGlow.position.set(lp.x + 0.045, lp.y - 0.032, lp.z - 0.028);
    lampGlow.material = bankerBulbMat;
    lampGlow.checkCollisions = false;
    lampGlow.isPickable = false;
    track(lampGlow);

    // Storytelling desk accessories: glazed celadon teacup with handle & shadow, inkwell & fountain pen
    {
      const porcelainMat = makeMaterial('office_cup_porcelain_mat', '#9c927f');
      porcelainMat.roughness = 0.26;
      porcelainMat.clearCoat.isEnabled = true;
      porcelainMat.clearCoat.intensity = 0.45;
      const teaMat = makeMaterial('office_tea_liquid_mat', '#381e0c');
      teaMat.roughness = 0.08;
      const inkGlassMat = makeMaterial('office_inkwell_glass_mat', '#141a24');
      inkGlassMat.roughness = 0.14;
      inkGlassMat.clearCoat.isEnabled = true;
      inkGlassMat.clearCoat.intensity = 0.7;

      makeContactShadow('office_teacup_shadow', 0.18, 0.18, { x: 0.32, y: d.height + 0.003, z: 3.16 }, root);
      const saucer = CreateCylinder('office_teacup_saucer', { diameterTop: 0.132, diameterBottom: 0.088, height: 0.012, tessellation: 16 }, scene);
      saucer.position.set(0.32, d.height + 0.006, 3.16);
      saucer.material = porcelainMat;
      saucer.isPickable = false;
      saucer.checkCollisions = false;
      track(saucer);
      const cup = CreateCylinder('office_teacup_body', { diameterTop: 0.074, diameterBottom: 0.052, height: 0.066, tessellation: 16 }, scene);
      cup.position.set(0.32, d.height + 0.043, 3.16);
      cup.material = porcelainMat;
      cup.isPickable = false;
      cup.checkCollisions = false;
      track(cup);
      const cupHandle = CreateTube(
        'office_teacup_handle',
        {
          path: [
            new Vector3(0.354, d.height + 0.064, 3.16),
            new Vector3(0.376, d.height + 0.056, 3.16),
            new Vector3(0.374, d.height + 0.036, 3.16),
            new Vector3(0.348, d.height + 0.028, 3.16),
          ],
          radius: 0.0045,
          tessellation: 6,
        },
        scene
      );
      cupHandle.material = porcelainMat;
      cupHandle.isPickable = false;
      cupHandle.checkCollisions = false;
      track(cupHandle);
      const tea = CreateDisc('office_teacup_tea', { radius: 0.031, tessellation: 14 }, scene);
      tea.rotation.x = Math.PI / 2;
      tea.position.set(0.32, d.height + 0.069, 3.16);
      tea.material = teaMat;
      tea.isPickable = false;
      tea.checkCollisions = false;
      track(tea);

      // Inkwell & brass pen near blueprint
      const inkwell = CreateCylinder('office_inkwell', { diameterTop: 0.042, diameterBottom: 0.058, height: 0.052, tessellation: 12 }, scene);
      inkwell.position.set(0.14, d.height + 0.026, 2.74);
      inkwell.material = inkGlassMat;
      inkwell.isPickable = false;
      inkwell.checkCollisions = false;
      track(inkwell);
      const pen = CreateCylinder('office_fountain_pen', { diameter: 0.01, height: 0.15, tessellation: 8 }, scene);
      pen.rotation.z = Math.PI / 2;
      pen.rotation.y = 0.42;
      pen.position.set(0.19, d.height + 0.006, 2.66);
      pen.material = brassMat;
      pen.isPickable = false;
      pen.checkCollisions = false;
      track(pen);

      // Desk lamp cord draping off back edge of desk + grounded floor shadows under desk & cabinet
      addCatenaryCable(
        scene,
        track,
        'office_lamp_cord',
        { x: lp.x - 0.08, y: d.height + 0.01, z: lp.z + 0.06 },
        { x: -1.42, y: 0.25, z: 3.55 },
        phoneCordMat,
        { sag: 0.16, radius: 0.007 }
      );
      addFloorContactShadow(scene, track, makeMaterial, textures, 'office_desk_shadow', { x: d.x, y: 0.013, z: d.z }, 2.15, 1.05, 0.52);
      addFloorContactShadow(scene, track, makeMaterial, textures, 'office_cabinet_shadow', { x: OFFICE_CONFIG.cabinet.x + 0.08, y: 0.006, z: OFFICE_CONFIG.cabinet.z }, 0.82, 1.85, 0.54);
    }

    // Prompt 10, 70 & 90: Warm pendant/banker volumetric cones, cold East window moonlight shafts, VN wall switch & dust motes
    {
      extraDisposables.push(
        createVolumetricCone(scene, {
          name: 'office_pendant_vol_cone',
          parent: root,
          position: { x: OFFICE_CONFIG.ceilingLight.x, y: 1.65, z: OFFICE_CONFIG.ceilingLight.z + 0.15 },
          topDiameter: 0.36,
          bottomDiameter: 3.6,
          height: 2.65,
          color: '#ffce80',
          opacity: 0.085,
        })
      );
      extraDisposables.push(
        createVolumetricCone(scene, {
          name: 'office_banker_vol_cone',
          parent: root,
          position: { x: lp.x + 0.06, y: d.height + 0.18, z: lp.z - 0.04 },
          topDiameter: 0.16,
          bottomDiameter: 0.92,
          height: 0.38,
          color: '#ffcb74',
          opacity: 0.11,
        })
      );
      // Cold midnight moonlight shaft slanting through East window shutters (warm vs cold contrast!)
      extraDisposables.push(
        createVolumetricCone(scene, {
          name: 'office_moonlight_shaft',
          parent: root,
          position: { x: xMax - 0.92, y: 1.42, z: 2.58 },
          topDiameter: 0.65,
          bottomDiameter: 1.85,
          height: 2.45,
          color: '#7ab2d6',
          opacity: 0.065,
          rotation: { x: 0, y: 0, z: -0.92 },
        })
      );

      const ofDustEmitter = new TransformNode('office_dust_emitter', scene);
      ofDustEmitter.parent = root;
      ofDustEmitter.position.set(0, 1.75, 2.75);
      childNodes.push(ofDustEmitter);
      const ofDust = createRoomDustMotes(scene, {
        name: 'office_dust',
        emitter: ofDustEmitter,
        minEmitBox: new Vector3(-2.0, -0.9, -1.6),
        maxEmitBox: new Vector3(2.0, 0.9, 1.6),
        capacity: 90,
        emitRate: 12,
        minSize: 0.011,
        maxSize: 0.028,
        reducedMotion,
      });
      ofDust.ps.isLocal = true;
      extraDisposables.push(ofDust);

      const ofConduitMat = makeMaterial('office_vn_conduit_metal', '#2a2d32');
      const ofBakeliteMat = makeMaterial('office_vn_bakelite_box', '#171514');
      addVietnameseWallSwitch(makeBox, 'office_sw_foyer', { x: 0.72, y: 1.32, z: 0.02 }, 'z+', {
        metalMat: ofConduitMat,
        bakeliteMat: ofBakeliteMat,
        brassMat,
        ceilingY: yMax - 0.12,
      });

      const grimeTex = createGrimeStripTexture(scene, 'office_grime_tex', { maxAlpha: 0.34 }, textures);
      const grimeMat = makeMaterial('office_grime_mat', '#ffffff', null, [0, 0, 0], 1, { skipEmissiveBoost: true });
      grimeMat.diffuseTexture = grimeTex;
      grimeMat.useAlphaFromDiffuseTexture = true;
      grimeMat.disableDepthWrite = true;
      for (const [tag, gx, rotY] of [['w', xMin + 0.036, -Math.PI / 2], ['e', xMax - 0.036, Math.PI / 2]]) {
        const gp = CreatePlane(`office_grime_${tag}`, { width: depth - 0.1, height: 0.30 }, scene);
        gp.position.set(gx, 0.15, cz);
        gp.rotation.y = rotY;
        gp.material = grimeMat;
        gp.isPickable = false;
        gp.checkCollisions = false;
        track(gp);
      }
    }

    // Ghế giám đốc sau bàn
    const addChair = (name, x, z, rotY, backHeight, collide) => {
      const chRoot = new TransformNode(`${name}_root`, scene);
      chRoot.parent = root;
      chRoot.position.set(x, 0, z);
      chRoot.rotation.y = rotY;
      childNodes.push(chRoot);
      for (const [lx, lz] of [
        [-0.2, -0.19],
        [0.2, -0.19],
        [-0.2, 0.19],
        [0.2, 0.19],
      ]) {
        makeBox(`${name}_leg_${lx > 0 ? 'r' : 'l'}_${lz > 0 ? 'f' : 'b'}`, { x: 0.05, y: 0.44, z: 0.05 }, { x: lx, y: 0.22, z: lz }, trimMat, {
          parent: chRoot,
        });
      }
      makeBox(`${name}_seat`, { x: 0.48, y: 0.06, z: 0.46 }, { x: 0, y: 0.46, z: 0 }, chairLeatherMat, {
        parent: chRoot,
        checkCollisions: collide,
        inkEdges: 0.65,
      });
      makeBox(`${name}_back`, { x: 0.48, y: backHeight, z: 0.06 }, { x: 0, y: 0.49 + backHeight / 2, z: 0.21 }, chairLeatherMat, {
        parent: chRoot,
        inkEdges: 0.65,
      });
    };
    // Ghế gỗ cổ riêng cho bà Hòa ngồi sau bàn giám đốc (seatTopY = 0.435 m, KHÔNG dựng of_van_chair).
    {
      const chRoot = new TransformNode('of_hoa_chair', scene);
      chRoot.parent = root;
      chRoot.position.set(0.05, 0, 3.86);
      chRoot.rotation.y = 0;
      childNodes.push(chRoot);

      const addChairWoodBox = (name, size, pos, mat, tileW = 1.2, tileH = 0.8) =>
        makeBox(name, size, pos, mat, {
          parent: chRoot,
          wrap: true,
          faceUV: makeWorldBoxUVs(size, tileW, tileH, { vMin: 0, vMax: 1 }),
          inkEdges: 0.65,
        });

      const seatSize = { x: 0.54, y: 0.05, z: 0.31 };
      addChairWoodBox('of_hoa_chair_seat', seatSize, { x: 0, y: 0.41, z: -0.035 }, chairSeatWoodMat, 0.8, 0.5);

      for (const [lx, lz] of [
        [-0.23, -0.155],
        [0.23, -0.155],
        [-0.23, 0.09],
        [0.23, 0.09],
      ]) {
        addChairWoodBox(
          `of_hoa_chair_leg_${lx > 0 ? 'r' : 'l'}_${lz > 0 ? 'b' : 'f'}`,
          { x: 0.048, y: 0.385, z: 0.048 },
          { x: lx, y: 0.1925, z: lz },
          chairFrameWoodMat,
          0.4,
          0.6
        );
      }

      // Yếm ghế 4 phía + thanh giằng thấp hai bên/phía sau (để trống phía trước cho chân)
      addChairWoodBox('of_hoa_chair_apron_f', { x: 0.46, y: 0.05, z: 0.032 }, { x: 0, y: 0.36, z: -0.155 }, chairFrameWoodMat, 0.8, 0.4);
      addChairWoodBox('of_hoa_chair_apron_b', { x: 0.46, y: 0.05, z: 0.032 }, { x: 0, y: 0.36, z: 0.09 }, chairFrameWoodMat, 0.8, 0.4);
      addChairWoodBox('of_hoa_chair_apron_l', { x: 0.032, y: 0.05, z: 0.21 }, { x: -0.23, y: 0.36, z: -0.0325 }, chairFrameWoodMat, 0.8, 0.4);
      addChairWoodBox('of_hoa_chair_apron_r', { x: 0.032, y: 0.05, z: 0.21 }, { x: 0.23, y: 0.36, z: -0.0325 }, chairFrameWoodMat, 0.8, 0.4);
      addChairWoodBox('of_hoa_chair_stretcher_l', { x: 0.028, y: 0.032, z: 0.21 }, { x: -0.23, y: 0.14, z: -0.0325 }, chairFrameWoodMat, 0.6, 0.3);
      addChairWoodBox('of_hoa_chair_stretcher_r', { x: 0.028, y: 0.032, z: 0.21 }, { x: 0.23, y: 0.14, z: -0.0325 }, chairFrameWoodMat, 0.6, 0.3);
      addChairWoodBox('of_hoa_chair_stretcher_b', { x: 0.43, y: 0.032, z: 0.028 }, { x: 0, y: 0.14, z: 0.09 }, chairFrameWoodMat, 0.6, 0.3);

      // Lưng ghế gỗ cổ (trụ dọc, đỉnh chạm đơn giản, thanh dưới, 3 nan dọc sát lưng bà Hòa)
      addChairWoodBox('of_hoa_chair_stile_l', { x: 0.048, y: 0.635, z: 0.044 }, { x: -0.23, y: 0.7525, z: 0.095 }, chairFrameWoodMat, 0.4, 0.8);
      addChairWoodBox('of_hoa_chair_stile_r', { x: 0.048, y: 0.635, z: 0.044 }, { x: 0.23, y: 0.7525, z: 0.095 }, chairFrameWoodMat, 0.4, 0.8);
      addChairWoodBox('of_hoa_chair_crest', { x: 0.54, y: 0.09, z: 0.048 }, { x: 0, y: 1.04, z: 0.095 }, chairFrameWoodMat, 0.8, 0.4);
      addChairWoodBox('of_hoa_chair_back_rail_low', { x: 0.46, y: 0.045, z: 0.036 }, { x: 0, y: 0.53, z: 0.095 }, chairFrameWoodMat, 0.8, 0.3);
      for (const sx of [-0.12, 0, 0.12]) {
        addChairWoodBox(
          `of_hoa_chair_slat_${sx === 0 ? 'c' : sx < 0 ? 'l' : 'r'}`,
          { x: 0.055, y: 0.45, z: 0.024 },
          { x: sx, y: 0.775, z: 0.095 },
          chairFrameWoodMat,
          0.3,
          0.6
        );
      }

      makeContactShadow('of_hoa_chair_shadow', 0.68, 0.44, { x: 0, y: 0.014, z: -0.03 }, chRoot);

      const chairCollider = CreateBox(
        'of_hoa_chair_collider',
        { width: 0.58, height: 1.08, depth: 0.36 },
        scene
      );
      chairCollider.position.set(0, 0.54, -0.03);
      chairCollider.checkCollisions = true;
      chairCollider.isVisible = false;
      chairCollider.isPickable = false;
      chairCollider.metadata = { isCollider: true };
      track(chairCollider, chRoot);
    }
    addChair('office_guest_chair', 1.9, 1.85, -2.15, 0.46, true);

    // --- Vật chứng 1: ev_old_plan (bản vẽ kỹ thuật 2009 DynamicTexture trên mặt bàn) ---
    {
      const id = 'ev_old_plan';
      const label = 'Bản vẽ cũ (2009)';
      const promptText = 'Xem Bản vẽ cũ (2009)';

      const oldPlanTex = new DynamicTexture('office_old_plan_tex', { width: 512, height: 384 }, scene, true);
      oldPlanTex.wrapU = Texture.CLAMP_ADDRESSMODE;
      oldPlanTex.wrapV = Texture.CLAMP_ADDRESSMODE;
      drawOldPlanTexture(oldPlanTex);
      textures.push(oldPlanTex);
      planPaperMat.diffuseTexture = oldPlanTex;

      const sheet = makeBox(id, { x: 0.52, y: 0.016, z: 0.36 }, { x: -0.28, y: d.height + 0.008, z: 2.78 }, planPaperMat, {
        wrap: true,
        topBaseAt: 1,
        faceUV: boxFaceUV(4),
        inkEdges: 0.6,
      });
      sheet.rotation.y = 0.08;
      tagInteractable(sheet, id, label, promptText);

      const roll = CreateCylinder(`${id}_roll`, { diameter: 0.065, height: 0.42, tessellation: 14 }, scene);
      roll.rotation.x = Math.PI / 2;
      roll.rotation.z = 0.14;
      roll.position.set(-0.56, d.height + 0.032, 2.74);
      roll.material = planRollMat;
      roll.checkCollisions = false;
      tagInteractable(track(roll), id, label, promptText);
      const ribbon = CreateCylinder(`${id}_roll_ribbon`, { diameter: 0.069, height: 0.022, tessellation: 14 }, scene);
      ribbon.rotation.x = Math.PI / 2;
      ribbon.rotation.z = 0.14;
      ribbon.position.set(-0.56, d.height + 0.032, 2.74);
      ribbon.material = planRibbonMat;
      ribbon.checkCollisions = false;
      tagInteractable(track(ribbon), id, label, promptText);
      interactables.push({ id, label });
    }

    // --- Tủ hồ sơ vách Tây + ev_hoa_letter + ev_seal_record ---
    const cab = OFFICE_CONFIG.cabinet;
    const cabSize = { x: cab.width, y: cab.height, z: cab.depth };
    makeBox('office_cabinet_body', cabSize, { x: cab.x, y: cab.height / 2, z: cab.z }, woodCabinetMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: makeWorldBoxUVs(cabSize, 1.8, cabSize.y, { vMin: 0, vMax: 1 }),
      inkEdges: 0.78,
    });
    for (const dz of [-0.42, 0.42]) {
      for (const dy of [0.28, 0.66]) {
        const drawerSize = { x: 0.035, y: 0.3, z: 0.72 };
        makeBox(`office_cabinet_drawer_${dz < 0 ? 's' : 'n'}_${Math.round(dy * 100)}`, drawerSize, { x: cab.x + cab.width / 2 + 0.015, y: dy, z: cab.z + dz }, cabinetDrawerMat, {
          wrap: true,
          inkEdges: 0.6,
        });
        makeBox(`office_cabinet_pull_${dz < 0 ? 's' : 'n'}_${Math.round(dy * 100)}`, { x: 0.035, y: 0.03, z: 0.14 }, { x: cab.x + cab.width / 2 + 0.04, y: dy, z: cab.z + dz }, brassMat);
      }
    }

    // Vật chứng 2: ev_hoa_letter (phôi aud_program_paper.webp + DynamicTexture canon)
    {
      const id = 'ev_hoa_letter';
      const label = 'Thư của Hòa';
      const promptText = 'Đọc thư của Hòa (Tủ hồ sơ)';

      const hoaLetterTex = createPaperTexture(
        scene,
        'office_hoa_letter_tex',
        {
          width: 512,
          height: 384,
          isDisposed: () => disposed,
          draw: drawHoaLetter,
        },
        textures
      );
      letterPaperMat.diffuseTexture = hoaLetterTex;

      const letterDrawerSize = { x: 0.34, y: 0.24, z: 0.72 };
      tagInteractable(
        makeBox(`${id}_drawer`, letterDrawerSize, { x: -2.06, y: 1.04, z: 2.25 }, letterDrawerMat, {
          wrap: true,
          inkEdges: 0.68,
        }),
        id,
        label,
        promptText
      );
      tagInteractable(
        makeBox(`${id}_pull`, { x: 0.04, y: 0.03, z: 0.14 }, { x: -1.875, y: 1.04, z: 2.25 }, letterPullMat),
        id,
        label,
        promptText
      );
      const env = makeBox(id, { x: 0.18, y: 0.022, z: 0.26 }, { x: -2.02, y: 1.172, z: 2.25 }, letterPaperMat, {
        wrap: true,
        topBaseAt: 2,
        faceUV: boxFaceUV(4),
        inkEdges: 0.55,
      });
      env.rotation.y = 0.22;
      tagInteractable(env, id, label, promptText);
      const wax = CreateCylinder(`${id}_seal`, { diameter: 0.045, height: 0.014, tessellation: 12 }, scene);
      wax.position.set(-1.96, 1.186, 2.32);
      wax.material = letterSealMat;
      wax.checkCollisions = false;
      tagInteractable(track(wax), id, label, promptText);
      interactables.push({ id, label });
    }

    // Vật chứng 3: ev_seal_record (bìa hồ sơ niêm phong DynamicTexture trên nền giấy cổ tối)
    {
      const id = 'ev_seal_record';
      const label = 'Biên bản niêm phong';
      const promptText = 'Xem biên bản niêm phong (Tủ hồ sơ)';

      const sealRecordTex = createPaperTexture(
        scene,
        'office_seal_record_tex',
        {
          width: 384,
          height: 512,
          tint: 'rgba(66, 46, 28, 0.26)',
          isDisposed: () => disposed,
          draw: drawSealRecord,
        },
        textures
      );
      sealFolderMat.diffuseTexture = sealRecordTex;

      const folder = makeBox(id, { x: 0.38, y: 0.05, z: 0.28 }, { x: -2.35, y: cab.height + 0.025, z: 3.1 }, sealFolderMat, {
        wrap: true,
        topBaseAt: 2,
        faceUV: boxFaceUV(4, [0.60, 0.41, 0.88, 0.47]),
        inkEdges: 0.65,
      });
      folder.rotation.y = -0.12;
      tagInteractable(folder, id, label, promptText);

      const sealDrawerSize = { x: 0.04, y: 0.3, z: 0.72 };
      tagInteractable(
        makeBox(`${id}_drawer`, sealDrawerSize, { x: cab.x + cab.width / 2 + 0.018, y: 1.06, z: 3.12 }, sealDrawerMat, {
          wrap: true,
          inkEdges: 0.6,
        }),
        id,
        label,
        promptText
      );
      tagInteractable(
        makeBox(`${id}_pull`, { x: 0.035, y: 0.03, z: 0.14 }, { x: cab.x + cab.width / 2 + 0.042, y: 1.06, z: 3.12 }, sealPullMat),
        id,
        label,
        promptText
      );
      interactables.push({ id, label });
    }

    // --- Điện thoại bàn cổ of_phone (mặt bàn phải — Bakelite đen bóng + mặt số đồng + dây xoắn) ---
    {
      const id = 'of_phone';
      const label = 'Điện thoại bàn cũ';
      const promptText = 'Dùng điện thoại gọi bà Vân';
      const px = 0.58;
      const pz = 2.86;
      const baseY = d.height;
      // Stepped sculpted Bakelite base + slanted front body + brass cradle prongs
      tagInteractable(makeBox(id, { x: 0.23, y: 0.045, z: 0.19 }, { x: px, y: baseY + 0.0225, z: pz }, phoneBodyMat), id, label, promptText);
      const upperBody = makeBox(`${id}_upper`, { x: 0.18, y: 0.072, z: 0.14 }, { x: px, y: baseY + 0.072, z: pz + 0.015 }, phoneBodyMat);
      upperBody.rotation.x = 0.18;
      tagInteractable(upperBody, id, label, promptText);

      // Brass rotary dial rim + circular finger wheel
      const dialRim = CreateCylinder(`${id}_dial_rim`, { diameter: 0.104, height: 0.016, tessellation: 20 }, scene);
      dialRim.position.set(px, baseY + 0.082, pz - 0.052);
      dialRim.rotation.x = Math.PI * 0.34;
      dialRim.material = phoneDialMat;
      dialRim.checkCollisions = false;
      tagInteractable(track(dialRim), id, label, promptText);

      // Crisp rotary dial face with 10 circular finger-wheel holes & center card
      const dialFaceTex = new DynamicTexture('office_phone_dial_tex', { width: 128, height: 128 }, scene, true);
      textures.push(dialFaceTex);
      {
        const dctx = dialFaceTex.getContext();
        dctx.fillStyle = '#141518';
        dctx.fillRect(0, 0, 128, 128);
        dctx.strokeStyle = '#9c844c';
        dctx.lineWidth = 4;
        dctx.beginPath();
        dctx.arc(64, 64, 58, 0, Math.PI * 2);
        dctx.stroke();
        // Ivory center number card
        dctx.fillStyle = '#cfc2a4';
        dctx.beginPath();
        dctx.arc(64, 64, 22, 0, Math.PI * 2);
        dctx.fill();
        dctx.fillStyle = '#1a1510';
        dctx.font = 'bold 11px Georgia, serif';
        dctx.textAlign = 'center';
        dctx.textBaseline = 'middle';
        dctx.fillText('13-09', 64, 64);
        // 10 circular rotary finger holes
        for (let hi = 0; hi < 10; hi++) {
          const ang = -0.35 + hi * 0.44;
          const hx = 64 + Math.cos(ang) * 41;
          const hy = 64 + Math.sin(ang) * 41;
          dctx.fillStyle = '#d4c8ae';
          dctx.beginPath();
          dctx.arc(hx, hy, 7.2, 0, Math.PI * 2);
          dctx.fill();
          dctx.fillStyle = '#161412';
          dctx.beginPath();
          dctx.arc(hx, hy, 5.2, 0, Math.PI * 2);
          dctx.fill();
        }
        dialFaceTex.update(true);
      }
      const phoneDialFaceMat = makeMaterial('office_phone_dial_face_mat', '#dcd6c8');
      phoneDialFaceMat.diffuseTexture = dialFaceTex;
      phoneDialFaceMat.roughness = 0.25;

      const dial = CreateDisc(`${id}_dial`, { radius: 0.046, tessellation: 20 }, scene);
      dial.position.set(px, baseY + 0.089, pz - 0.061);
      dial.rotation.x = Math.PI * 0.34;
      dial.material = phoneDialFaceMat;
      dial.checkCollisions = false;
      tagInteractable(track(dial), id, label, promptText);

      // Dual cradle prongs
      for (const sx of [-0.055, 0.055]) {
        const prong = makeBox(`${id}_prong_${sx < 0 ? 'l' : 'r'}`, { x: 0.018, y: 0.045, z: 0.022 }, { x: px + sx, y: baseY + 0.122, z: pz + 0.036 }, phoneDialMat);
        tagInteractable(prong, id, label, promptText);
      }

      // Contoured handset + flared ear/mouth cups + curved cord
      const handset = CreateCylinder(`${id}_handset`, { diameter: 0.034, height: 0.25, tessellation: 14 }, scene);
      handset.rotation.z = Math.PI / 2;
      handset.position.set(px, baseY + 0.145, pz + 0.036);
      handset.material = phoneBodyMat;
      handset.checkCollisions = false;
      tagInteractable(track(handset), id, label, promptText);

      for (const ex of [-0.118, 0.118]) {
        const cup = CreateCylinder(`${id}_cup_${ex < 0 ? 'l' : 'r'}`, { diameterTop: 0.042, diameterBottom: 0.064, height: 0.048, tessellation: 14 }, scene);
        cup.position.set(px + ex, baseY + 0.132, pz + 0.036);
        cup.rotation.z = ex < 0 ? 0.35 : -0.35;
        cup.material = phoneBodyMat;
        cup.checkCollisions = false;
        tagInteractable(track(cup), id, label, promptText);
      }
      const cord = CreateTube(
        `${id}_cord`,
        {
          path: [
            new Vector3(px - 0.115, baseY + 0.115, pz + 0.042),
            new Vector3(px - 0.155, baseY + 0.042, pz + 0.095),
            new Vector3(px - 0.095, baseY + 0.018, pz + 0.125),
            new Vector3(px - 0.02, baseY + 0.028, pz + 0.095),
          ],
          radius: 0.006,
          tessellation: 8,
        },
        scene
      );
      cord.material = phoneCordMat;
      cord.checkCollisions = false;
      tagInteractable(track(cord), id, label, promptText);
      interactables.push({ id, label });
    }

    // --- Nhân vật 3D GLB (bà Hòa ngồi trên of_hoa_chair, bà Vân đứng cạnh of_phone) ---
    // Hướng mặt đã kiểm trong dữ liệu đỉnh & ảnh gốc: cả 2 GLB quay mặt về -Z ở rotation.y = 0 (Babylon __root__ giữ trục Z).
    const makeHiddenBox = (name, size, pos, parent, { checkCollisions = false, isPickable = false, metadata = null } = {}) => {
      const box = CreateBox(name, { width: size.x, height: size.y, depth: size.z }, scene);
      box.position.set(pos.x, pos.y, pos.z);
      box.checkCollisions = checkCollisions;
      box.isVisible = false;
      box.isPickable = isPickable;
      if (metadata) box.metadata = metadata;
      return track(box, parent);
    };

    const measureLoadedBounds = (loaded) => {
      loaded.root.computeWorldMatrix?.(true);
      const min = new Vector3(Infinity, Infinity, Infinity);
      const max = new Vector3(-Infinity, -Infinity, -Infinity);
      let found = false;
      for (const m of loaded.meshes) {
        if ((m.getTotalVertices?.() ?? 0) <= 0) continue;
        m.computeWorldMatrix?.(true);
        const bb = m.getBoundingInfo?.()?.boundingBox;
        if (!bb) continue;
        found = true;
        min.minimizeInPlace(bb.minimumWorld);
        max.maximizeInPlace(bb.maximumWorld);
      }
      if (!found) return null;
      return { min, max, height: max.y - min.y };
    };

    const tuneGlbPbrMaterials = (loaded, prefix) => {
      const seen = new Set([
        ...(loaded.container?.materials || []),
        ...loaded.meshes.map((m) => m.material).filter(Boolean),
      ]);
      enhanceCharacterGlbMaterials(scene, [...seen], { maxLights: 4 });
      let idx = 0;
      for (const mat of seen) {
        const isPbr = 'metallic' in mat || mat.getClassName?.().includes('PBR');
        if (!isPbr) continue;
        mat.name = `${prefix}_pbr_${idx++}`;
        mat.metadata = { ...(mat.metadata || {}), skipEmissiveBoost: true };
      }
    };

    const makeHitboxMat = (name) => {
      const mat = makeMaterial(name, '#1b1411', null, [0, 0, 0]);
      mat.disableDepthWrite = true;
      mat.metadata = { skipEmissiveBoost: true };
      return mat;
    };
    const hoaHitboxMat = makeHitboxMat('office_hoa_hitbox_mat');
    const vanHitboxMat = makeHitboxMat('office_van_hitbox_mat');

    const hoaMeta = {
      interactId: 'of_hoa',
      label: 'Bà Hòa',
      promptText: 'Nói chuyện với bà Hòa',
      skipEmissiveBoost: true,
    };
    const hoaRoot = new TransformNode('of_hoa_root', scene);
    hoaRoot.parent = root;
    hoaRoot.position.set(OFFICE_CONFIG.hoa.x, OFFICE_CONFIG.hoa.y, OFFICE_CONFIG.hoa.z);
    hoaRoot.rotation.y = 0;
    childNodes.push(hoaRoot);

    makeHiddenBox(
      'of_hoa_collider',
      { x: 0.54, y: 1.38, z: 0.48 },
      { x: 0, y: 0.69, z: 0.06 },
      hoaRoot,
      { checkCollisions: true, isPickable: false, metadata: { isCollider: true } }
    );
    const hoaHitbox = CreateBox('of_hoa', { width: 0.56, height: 1.38, depth: 0.52 }, scene);
    hoaHitbox.position.set(0, 0.69, 0.06);
    hoaHitbox.material = hoaHitboxMat;
    hoaHitbox.checkCollisions = false;
    hoaHitbox.isVisible = true;
    hoaHitbox.visibility = 0.01;
    hoaHitbox.isPickable = true;
    hoaHitbox.metadata = hoaMeta;
    track(hoaHitbox, hoaRoot);
    makeContactShadow('of_hoa_shadow', 0.46, 0.34, { x: -0.09, y: 0.0155, z: -0.1 }, hoaRoot);
    interactables.push({ id: 'of_hoa', label: 'Bà Hòa' });

    const vanMeta = {
      interactId: 'of_van',
      label: 'Bà Vân',
      promptText: 'Nói chuyện với bà Vân',
      skipEmissiveBoost: true,
    };
    const vanRoot = new TransformNode('of_van_root', scene);
    vanRoot.parent = root;
    vanRoot.position.set(OFFICE_CONFIG.van.x, OFFICE_CONFIG.van.y, OFFICE_CONFIG.van.z);
    // Mặt gốc hướng -Z; xoay +0.40*PI để hướng Tây-Tây Nam về phía of_phone và bàn giám đốc.
    vanRoot.rotation.y = Math.PI * 0.4;
    childNodes.push(vanRoot);

    const vanCollider = makeHiddenBox(
      'of_van_collider',
      { x: 0.52, y: 1.66, z: 0.42 },
      { x: 0, y: 0.83, z: 0 },
      vanRoot,
      { checkCollisions: false, isPickable: false, metadata: { isCollider: true } }
    );
    const vanHitbox = CreateBox('of_van', { width: 0.54, height: 1.64, depth: 0.44 }, scene);
    vanHitbox.position.set(0, 0.82, 0);
    vanHitbox.material = vanHitboxMat;
    vanHitbox.checkCollisions = false;
    vanHitbox.isVisible = vanArrivedState;
    vanHitbox.visibility = 0.01;
    vanHitbox.isPickable = vanArrivedState;
    vanHitbox.metadata = vanMeta;
    track(vanHitbox, vanRoot);
    makeContactShadow('of_van_shadow', 0.56, 0.42, { x: 0, y: 0.004, z: 0 }, vanRoot);
    interactables.push({ id: 'of_van', label: 'Bà Vân' });

    const VAN_CLEAR_RADIUS = 0.75; // > nửa đường chéo collider (0.334m) + bán kính người chơi (0.32m)
    const isPlayerOverlappingVan = (playerPosition = null) => {
      const pos = playerPosition || scene.activeCamera?.position;
      if (!pos) return false;
      vanRoot.computeWorldMatrix?.(true);
      const vanWorld = vanRoot.getAbsolutePosition?.() || vanRoot.position;
      return Math.hypot(pos.x - vanWorld.x, pos.z - vanWorld.z) < VAN_CLEAR_RADIUS;
    };

    const enableVanCollider = () => {
      vanCollider.checkCollisions = true;
      vanCollider.computeWorldMatrix?.(true);
      vanCollider.refreshBoundingInfo?.(true);
    };

    setVanArrived = (arrived, { playerPosition = null } = {}) => {
      if (disposed) return;
      vanArrivedState = Boolean(arrived);
      clearVanColliderObserver();
      vanRoot.setEnabled(vanArrivedState);
      const useVanHitbox = !vanGlb;
      vanHitbox.isVisible = vanArrivedState && useVanHitbox;
      vanHitbox.isPickable = vanArrivedState && useVanHitbox;
      if (vanGlb && !vanGlb.root.isDisposed?.()) {
        vanGlb.root.setEnabled(vanArrivedState);
      }
      for (const m of vanGlbMeshes) {
        if (!m.isDisposed?.()) m.isPickable = vanArrivedState;
      }
      if (!vanArrivedState) {
        vanCollider.checkCollisions = false;
        return;
      }
      if (!isPlayerOverlappingVan(playerPosition)) {
        enableVanCollider();
        return;
      }
      // Chờ người chơi bước ra ngoài vùng bà Vân theo tọa độ thế giới trước khi bật va chạm.
      vanCollider.checkCollisions = false;
      vanClearObserver = scene.onBeforeRenderObservable.add(() => {
        if (disposed) {
          clearVanColliderObserver();
          return;
        }
        if (!isPlayerOverlappingVan()) {
          enableVanCollider();
          clearVanColliderObserver();
        }
      });
    };
    setVanArrived(vanArrivedState, { playerPosition: options.playerPosition || null });

    const HOA_TARGET_HEIGHT = 1.36;
    const HOA_FEET_Y = 0.016; // Sát mặt thảm đỏ office_rug (y = 0.012), trên bóng chân (y = 0.0155), đỉnh đầu ~1.376 m.
    const VAN_TARGET_HEIGHT = 1.62;

    const loadCharacterGlb = async (url, rootName, onReady) => {
      try {
        const { loadStyledGlb } = await import('../gltf-loader.js');
        if (disposed || scene.isDisposed) return;

        const loaded = await loadStyledGlb(scene, url, {
          maxLights: 4,
          roughness: 0.9,
          metallic: 0.0,
          rootName,
        });
        if (disposed || scene.isDisposed) {
          disposeGlb(loaded);
          return;
        }
        onReady(loaded);
      } catch (err) {
        if (disposed || scene.isDisposed) return;
        console.warn(`[office] Failed to load ${url}:`, err);
      }
    };

    void loadCharacterGlb('./3d/office/hoa_seated.glb', 'of_hoa_model', (loaded) => {
      const bounds = measureLoadedBounds(loaded);
      if (!bounds || !(bounds.height > 0.01)) {
        disposeGlb(loaded);
        return;
      }
      const scale = HOA_TARGET_HEIGHT / bounds.height;
      loaded.root.scaling.setAll(scale);
      loaded.root.position.set(-0.055, HOA_FEET_Y - bounds.min.y * scale, -0.025);
      loaded.root.rotation.y = 0;
      loaded.root.parent = hoaRoot;
      hoaGlb = loaded;
      tuneGlbPbrMaterials(loaded, 'of_hoa');
      // Gắn metadata lên mesh hiển thị rồi ẩn hitbox dự phòng.
      for (const m of loaded.meshes) {
        if ((m.getTotalVertices?.() ?? 0) <= 0) continue;
        m.isPickable = true;
        m.checkCollisions = false;
        m.metadata = hoaMeta;
      }
      hoaHitbox.isVisible = false;
      hoaHitbox.isPickable = false;
    });

    void loadCharacterGlb('./3d/office/van_standing.glb', 'of_van_model', (loaded) => {
      const bounds = measureLoadedBounds(loaded);
      if (!bounds || !(bounds.height > 0.01)) {
        disposeGlb(loaded);
        return;
      }
      const scale = VAN_TARGET_HEIGHT / bounds.height;
      loaded.root.scaling.setAll(scale);
      loaded.root.position.set(0, -bounds.min.y * scale, 0);
      loaded.root.rotation.y = 0;
      loaded.root.parent = vanRoot;
      vanGlb = loaded;
      tuneGlbPbrMaterials(loaded, 'of_van');
      vanGlbMeshes.length = 0;
      for (const m of loaded.meshes) {
        if ((m.getTotalVertices?.() ?? 0) <= 0) continue;
        m.isPickable = vanArrivedState;
        m.checkCollisions = false;
        m.metadata = vanMeta;
        vanGlbMeshes.push(m);
      }
      vanHitbox.isVisible = false;
      vanHitbox.isPickable = false;
      loaded.root.setEnabled(vanArrivedState);
    });
  } catch (err) {
    dispose();
    throw err;
  }

  return {
    id: 'office',
    root,
    interactables,
    lights: {
      ambient,
      deskLamp,
      ceilingLight,
    },
    dressingDoor,
    setFoyerDoorPlug,
    setDressingWallPlug,
    setVanArrived,
    dispose,
  };
}
