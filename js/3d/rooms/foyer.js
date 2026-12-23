// Phòng hộp (greybox) Sảnh theo docs/FLOORPLAN_Tap_1.md — hệ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreateDisc } from '@babylonjs/core/Meshes/Builders/discBuilder';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';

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
  ceilingLamp: { position: { x: 0, y: 3.25, z: 6.6 }, range: 8.5, intensity: 1.35 },
  carpet: { x: 0, y: 0.005, z: 3.5, width: 1.5, height: 0.01, depth: 6.6 },
  doors: {
    exterior: { x: 0, y: 1.05, z: 0.04, width: 1.6, height: 2.1, depth: 0.08 },
    auditorium: { x: 0, y: 1.05, z: 6.96, width: 1.5, height: 2.1, frameWidth: 1.7, frameHeight: 2.21, depth: 0.08 },
    office: { x: 3.85, y: 1.05, z: 6.96, width: 0.9, height: 2.1, ajarAngleRad: -0.14 },
  },
  clock: { x: 0, y: 2.74, z: 6.95, diameter: 0.84, depth: 0.08 },
  khoa: { x: -1.25, y: 0, z: 6.1, height: 1.7, colliderWidth: 0.5, colliderDepth: 0.36 },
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

function drawClockFaceTexture(texture) {
  const ctx = texture.getContext();
  const size = texture.getSize().width;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.46;

  ctx.clearRect(0, 0, size, size);

  // Nền mặt số ngà cổ
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f2e7cf';
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#2b2016';
  ctx.stroke();

  // Vòng phụ bên trong
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#6c5a44';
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

  // Số 12 nổi bật phía trên
  ctx.fillStyle = '#1f1812';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', cx, cy - r * 0.52);

  // Ô hiển thị số 00:13 rõ ràng ngay dưới tâm để đọc được từ cửa vào
  ctx.fillStyle = '#1f1210';
  ctx.fillRect(cx - 122, cy + 56, 244, 78);
  ctx.strokeStyle = '#b43e3b';
  ctx.lineWidth = 5;
  ctx.strokeRect(cx - 122, cy + 56, 244, 78);
  ctx.fillStyle = '#ffdfd6';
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
  ctx.strokeStyle = '#8e2422';
  ctx.stroke();

  // Trục kim
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fillStyle = '#2b2016';
  ctx.fill();

  // DiscBuilder gán v=0 ở đỉnh (+Y) và v=1 ở đáy (-Y) khi useOpenGLOrientationForUV=false -> invertY=false
  texture.update(false);
}

export function createFoyerRoom(scene) {
  const root = new TransformNode('room_foyer', scene);
  const meshes = [];
  const materials = [];
  const textures = [];
  const lights = [];
  const interactables = [];

  const track = (mesh, parent = root) => {
    mesh.parent = parent;
    meshes.push(mesh);
    return mesh;
  };

  const makeMaterial = (name, diffuseRgb, emissiveRgb = null, specularRgb = null) => {
    const mat = new StandardMaterial(name, scene);
    mat.diffuseColor = new Color3(...diffuseRgb);
    if (emissiveRgb) mat.emissiveColor = new Color3(...emissiveRgb);
    mat.specularColor = specularRgb ? new Color3(...specularRgb) : new Color3(0.08, 0.08, 0.08);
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

  // --- Ánh sáng (tổng cộng 3 nguồn sáng cùng đèn pin: nhẹ cho GPU tích hợp) ---
  const ambient = new HemisphericLight('foyer_ambient', new Vector3(0.1, 1, -0.2), scene);
  ambient.intensity = 0.28;
  ambient.diffuse = new Color3(0.45, 0.48, 0.62);
  ambient.groundColor = new Color3(0.14, 0.11, 0.12);
  lights.push(ambient);

  const lampCfg = FOYER_CONFIG.ceilingLamp;
  const ceilingLight = new PointLight(
    'foyer_ceiling_light',
    new Vector3(lampCfg.position.x, lampCfg.position.y, lampCfg.position.z),
    scene
  );
  ceilingLight.intensity = lampCfg.intensity;
  ceilingLight.range = lampCfg.range;
  ceilingLight.diffuse = new Color3(1.0, 0.78, 0.46);
  ceilingLight.specular = new Color3(0.3, 0.24, 0.14);
  ceilingLight.parent = root;
  lights.push(ceilingLight);

  // Vỏ đèn trần placeholder (không chắn raycast/va chạm)
  const lampStemMat = makeMaterial('foyer_lamp_stem_mat', [0.42, 0.34, 0.2], null, [0.35, 0.28, 0.18]);
  const lampBulbMat = makeMaterial('foyer_lamp_bulb_mat', [1.0, 0.9, 0.62], [0.95, 0.78, 0.42], [0, 0, 0]);
  const lampStem = CreateCylinder('foyer_lamp_stem', { diameter: 0.06, height: 0.16, tessellation: 12 }, scene);
  lampStem.position.set(lampCfg.position.x, FOYER_CONFIG.bounds.yMax - 0.08, lampCfg.position.z);
  lampStem.material = lampStemMat;
  lampStem.checkCollisions = false;
  lampStem.isPickable = false;
  track(lampStem);

  const lampShade = CreateCylinder('foyer_lamp_shade', { diameterTop: 0.18, diameterBottom: 0.34, height: 0.1, tessellation: 16 }, scene);
  lampShade.position.set(lampCfg.position.x, lampCfg.position.y + 0.02, lampCfg.position.z);
  lampShade.material = lampBulbMat;
  lampShade.checkCollisions = false;
  lampShade.isPickable = false;
  track(lampShade);

  // --- Khối bao Sảnh (tất cả tường/sàn/trần đều có va chạm và chặn tia raycast) ---
  const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = FOYER_CONFIG.bounds;
  const width = xMax - xMin;
  const depth = zMax - zMin;
  const height = yMax - yMin;
  const cx = (xMin + xMax) / 2;
  const cy = (yMin + yMax) / 2;
  const cz = (zMin + zMax) / 2;

  const floorMat = makeMaterial('foyer_floor_mat', [0.24, 0.22, 0.2]);
  const ceilingMat = makeMaterial('foyer_ceiling_mat', [0.15, 0.15, 0.17]);
  const wallMat = makeMaterial('foyer_wall_mat', [0.42, 0.41, 0.39]);
  const wingWallMat = makeMaterial('foyer_wing_wall_mat', [0.47, 0.44, 0.4]);

  makeBox('foyer_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, { checkCollisions: true });
  makeBox('foyer_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, { checkCollisions: true });
  makeBox('foyer_wall_south', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMin - t / 2 }, wallMat, { checkCollisions: true });
  makeBox('foyer_wall_west', { x: t, y: height, z: depth }, { x: xMin - t / 2, y: cy, z: cz }, wallMat, { checkCollisions: true });
  makeBox('foyer_wall_east', { x: t, y: height, z: depth }, { x: xMax + t / 2, y: cy, z: cz }, wallMat, { checkCollisions: true });
  makeBox('foyer_wall_north', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMax + t / 2 }, wallMat, { checkCollisions: true });

  // Tường giật cấp 0.80m ở vách Bắc (cánh trái Bảng thông báo & cánh phải Quầy vé)
  const wingDepth = zMax - FOYER_CONFIG.northWings.protrusionZ;
  const wingCenterZ = FOYER_CONFIG.northWings.protrusionZ + wingDepth / 2;

  const leftWingW = FOYER_CONFIG.northWings.left.xMax - FOYER_CONFIG.northWings.left.xMin;
  const leftWingCx = (FOYER_CONFIG.northWings.left.xMin + FOYER_CONFIG.northWings.left.xMax) / 2;
  makeBox('foyer_wing_left', { x: leftWingW, y: height, z: wingDepth }, { x: leftWingCx, y: cy, z: wingCenterZ }, wingWallMat, { checkCollisions: true });

  const rightWingW = FOYER_CONFIG.northWings.right.xMax - FOYER_CONFIG.northWings.right.xMin;
  const rightWingCx = (FOYER_CONFIG.northWings.right.xMin + FOYER_CONFIG.northWings.right.xMax) / 2;
  makeBox('foyer_wing_right', { x: rightWingW, y: height, z: wingDepth }, { x: rightWingCx, y: cy, z: wingCenterZ }, wingWallMat, { checkCollisions: true });

  // Thảm đỏ dẫn trục (không tương tác)
  const carpetCfg = FOYER_CONFIG.carpet;
  const carpetMat = makeMaterial('foyer_carpet_mat', [0.48, 0.08, 0.11], [0.05, 0.01, 0.01]);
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
    const matWood = makeMaterial(`${id}_wood`, [0.3, 0.21, 0.14]);
    const matSeam = makeMaterial(`${id}_seam`, [0.14, 0.1, 0.07]);
    const matBrass = makeMaterial(`${id}_brass`, [0.76, 0.6, 0.28], null, [0.5, 0.4, 0.2]);

    tagInteractable(makeBox(id, { x: cfg.width, y: cfg.height, z: cfg.depth }, { x: cfg.x, y: cfg.y, z: cfg.z }, matWood), id, label);
    tagInteractable(makeBox(`${id}_seam`, { x: 0.04, y: cfg.height, z: 0.02 }, { x: cfg.x, y: cfg.y, z: cfg.z + cfg.depth / 2 + 0.01 }, matSeam), id, label);
    tagInteractable(makeBox(`${id}_handle_l`, { x: 0.04, y: 0.22, z: 0.05 }, { x: cfg.x - 0.1, y: 1.0, z: cfg.z + cfg.depth / 2 + 0.025 }, matBrass), id, label);
    tagInteractable(makeBox(`${id}_handle_r`, { x: 0.04, y: 0.22, z: 0.05 }, { x: cfg.x + 0.1, y: 1.0, z: cfg.z + cfg.depth / 2 + 0.025 }, matBrass), id, label);
    interactables.push({ id, label });
  }

  // --- 2. Cửa đôi Khán phòng door_foyer_to_aud (hốc giữa vách Bắc) ---
  {
    const id = 'door_foyer_to_aud';
    const label = 'Cửa vào Khán phòng';
    const cfg = FOYER_CONFIG.doors.auditorium;
    const matFrame = makeMaterial(`${id}_frame`, [0.24, 0.16, 0.11]);
    const matLeaf = makeMaterial(`${id}_leaf`, [0.52, 0.1, 0.13]);
    const matBrass = makeMaterial(`${id}_brass`, [0.8, 0.64, 0.3], null, [0.5, 0.4, 0.2]);

    tagInteractable(makeBox(`${id}_frame`, { x: cfg.frameWidth, y: cfg.frameHeight, z: cfg.depth }, { x: cfg.x, y: cfg.frameHeight / 2, z: cfg.z }, matFrame), id, label);
    tagInteractable(makeBox(id, { x: cfg.width, y: cfg.height, z: 0.06 }, { x: cfg.x, y: cfg.y, z: cfg.z - 0.025 }, matLeaf), id, label);
    tagInteractable(makeBox(`${id}_seam`, { x: 0.03, y: cfg.height, z: 0.02 }, { x: cfg.x, y: cfg.y, z: cfg.z - 0.06 }, matFrame), id, label);
    tagInteractable(makeBox(`${id}_handle_l`, { x: 0.04, y: 0.22, z: 0.05 }, { x: cfg.x - 0.1, y: 1.0, z: cfg.z - 0.08 }, matBrass), id, label);
    tagInteractable(makeBox(`${id}_handle_r`, { x: 0.04, y: 0.22, z: 0.05 }, { x: cfg.x + 0.1, y: 1.0, z: cfg.z - 0.08 }, matBrass), id, label);
    interactables.push({ id, label });
  }

  // --- 3. Cửa đơn Văn phòng door_foyer_to_office (hé nhẹ góc Đông-Bắc) ---
  let officeDoorHinge = null;
  {
    const id = 'door_foyer_to_office';
    const label = 'Cửa vào Văn phòng';
    const cfg = FOYER_CONFIG.doors.office;
    const matFrame = makeMaterial(`${id}_frame`, [0.22, 0.15, 0.1]);
    const matGap = makeMaterial(`${id}_gap`, [0.02, 0.02, 0.03], [0.01, 0.01, 0.015], [0, 0, 0]);
    const matLeaf = makeMaterial(`${id}_leaf`, [0.36, 0.24, 0.15]);
    const matBrass = makeMaterial(`${id}_brass`, [0.78, 0.62, 0.28], null, [0.5, 0.4, 0.2]);

    tagInteractable(makeBox(`${id}_frame`, { x: cfg.width + 0.06, y: cfg.height + 0.06, z: 0.08 }, { x: cfg.x, y: (cfg.height + 0.06) / 2, z: cfg.z }, matFrame), id, label);
    tagInteractable(makeBox(`${id}_gap`, { x: cfg.width - 0.06, y: cfg.height - 0.04, z: 0.01 }, { x: cfg.x, y: cfg.y - 0.02, z: 6.99 }, matGap), id, label);

    // Xoay cánh cửa quanh bản lề trái để cạnh phải mở hé vào trong (+Z)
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
    const matFace = makeMaterial(`${id}_face`, [0.95, 0.92, 0.85], [0.3, 0.26, 0.2], [0.05, 0.05, 0.05]);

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

    // Disc mặc định hướng mặt -Z (về phía người chơi) và đúng chiều chữ không bị lật
    const face = CreateDisc(`${id}_face`, { radius: cfg.diameter * 0.45, tessellation: 32 }, scene);
    face.position.set(cfg.x, cfg.y, cfg.z - cfg.depth / 2 - 0.005);
    face.material = matFace;
    face.checkCollisions = false;
    tagInteractable(track(face), id, label);
    interactables.push({ id, label });
  }

  // --- 5. Silhouette Khoa foyer_khoa ---
  {
    const id = 'foyer_khoa';
    const label = 'Khoa';
    const cfg = FOYER_CONFIG.khoa;
    const khoaRoot = new TransformNode(`${id}_root`, scene);
    khoaRoot.parent = root;
    khoaRoot.position.set(cfg.x, cfg.y, cfg.z);

    const matCoat = makeMaterial(`${id}_coat`, [0.24, 0.34, 0.44]);
    const matPants = makeMaterial(`${id}_pants`, [0.16, 0.19, 0.24]);
    const matSkin = makeMaterial(`${id}_head`, [0.58, 0.5, 0.45]);

    tagInteractable(makeBox(`${id}_legs`, { x: 0.34, y: 0.82, z: 0.22 }, { x: 0, y: 0.41, z: 0 }, matPants, { parent: khoaRoot }), id, label);
    tagInteractable(makeBox(`${id}_torso`, { x: 0.46, y: 0.64, z: 0.26 }, { x: 0, y: 1.12, z: 0 }, matCoat, { parent: khoaRoot }), id, label);
    tagInteractable(makeBox(`${id}_arm_l`, { x: 0.1, y: 0.56, z: 0.14 }, { x: -0.28, y: 1.1, z: 0 }, matCoat, { parent: khoaRoot }), id, label);
    tagInteractable(makeBox(`${id}_arm_r`, { x: 0.1, y: 0.56, z: 0.14 }, { x: 0.28, y: 1.1, z: 0 }, matCoat, { parent: khoaRoot }), id, label);

    const head = CreateSphere(`${id}_head`, { diameter: 0.24, segments: 16 }, scene);
    head.position.set(0, 1.58, 0);
    head.material = matSkin;
    head.checkCollisions = false;
    tagInteractable(track(head, khoaRoot), id, label);

    // Collider vô hình riêng để chặn người chơi đi xuyên qua Khoa
    const khoaCollider = CreateBox(`${id}_collider`, { width: cfg.colliderWidth, height: cfg.height, depth: cfg.colliderDepth }, scene);
    khoaCollider.position.set(0, cfg.height / 2, 0);
    khoaCollider.isVisible = false;
    khoaCollider.isPickable = false;
    khoaCollider.checkCollisions = true;
    track(khoaCollider, khoaRoot);

    interactables.push({ id, label });
  }

  // --- 6. Bảng thông báo foyer_notice ---
  {
    const id = 'foyer_notice';
    const label = 'Bảng thông báo';
    const cfg = FOYER_CONFIG.notice;
    const matFrame = makeMaterial(`${id}_frame`, [0.3, 0.2, 0.13]);
    const matBoard = makeMaterial(`${id}_board`, [0.28, 0.36, 0.29]);
    const matPaper = makeMaterial(`${id}_paper`, [0.85, 0.82, 0.72]);

    tagInteractable(makeBox(id, { x: cfg.width, y: cfg.height, z: cfg.depth }, { x: cfg.x, y: cfg.y, z: cfg.z }, matFrame), id, label);
    tagInteractable(makeBox(`${id}_inner`, { x: cfg.width - 0.16, y: cfg.height - 0.16, z: 0.02 }, { x: cfg.x, y: cfg.y, z: cfg.z - cfg.depth / 2 - 0.005 }, matBoard), id, label);

    const frontZ = cfg.z - cfg.depth / 2 - 0.02;
    tagInteractable(makeBox(`${id}_note_1`, { x: 0.34, y: 0.44, z: 0.01 }, { x: cfg.x - 0.32, y: cfg.y + 0.28, z: frontZ }, matPaper), id, label);
    tagInteractable(makeBox(`${id}_note_2`, { x: 0.42, y: 0.32, z: 0.01 }, { x: cfg.x + 0.24, y: cfg.y + 0.2, z: frontZ }, matPaper), id, label);
    tagInteractable(makeBox(`${id}_note_3`, { x: 0.56, y: 0.38, z: 0.01 }, { x: cfg.x - 0.04, y: cfg.y - 0.34, z: frontZ }, matPaper), id, label);
    interactables.push({ id, label });
  }

  // --- 7. Quầy vé & bệ gỗ foyer_ticket ---
  {
    const id = 'foyer_ticket';
    const label = 'Quầy vé';
    const cfg = FOYER_CONFIG.ticket;
    const matBase = makeMaterial(`${id}_base`, [0.34, 0.22, 0.14]);
    const matLedge = makeMaterial(`${id}_ledge`, [0.46, 0.3, 0.18]);
    const matOpening = makeMaterial(`${id}_opening`, [0.06, 0.06, 0.08], [0.02, 0.02, 0.03], [0, 0, 0]);
    const matBar = makeMaterial(`${id}_bar`, [0.22, 0.22, 0.24], null, [0.4, 0.4, 0.42]);

    // Thân dưới & mặt bệ gỗ có checkCollisions = true; KHÔNG đặt hộp chắn vô hình phía trên y=0.98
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

    // Khung song sắt trên vách z = 6.20
    tagInteractable(makeBox(`${id}_frame`, { x: cfg.windowWidth + 0.16, y: cfg.windowHeight + 0.14, z: 0.06 }, { x: cfg.x, y: cfg.y, z: cfg.z }, matBase), id, label);
    tagInteractable(makeBox(id, { x: cfg.windowWidth, y: cfg.windowHeight, z: 0.04 }, { x: cfg.x, y: cfg.y, z: cfg.z - 0.015 }, matOpening), id, label);

    for (let i = 0; i < cfg.barCount; i++) {
      const bx = 1.8 + i * ((2.9 - 1.8) / (cfg.barCount - 1));
      const bar = CreateCylinder(`${id}_bar_${i}`, { diameter: 0.025, height: cfg.windowHeight, tessellation: 10 }, scene);
      bar.position.set(bx, cfg.y, 6.155);
      bar.material = matBar;
      bar.checkCollisions = false;
      tagInteractable(track(bar), id, label);
    }
    interactables.push({ id, label });
  }

  // --- 8. Tờ sơ đồ hiện tại ev_current_plan (nằm gọn trên mặt bệ quầy vé) ---
  {
    const id = 'ev_current_plan';
    const label = 'Sơ đồ hiện tại';
    const cfg = FOYER_CONFIG.currentPlan;
    const matPlan = makeMaterial(`${id}_paper`, [0.76, 0.84, 0.9], [0.08, 0.11, 0.14]);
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
    const matWood = makeMaterial('foyer_prop_chair_wood', [0.33, 0.22, 0.14]);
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

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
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
      lampBulbMat,
      ceilingBaseIntensity: lampCfg.intensity,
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
