// Hành lang Phòng hóa trang 3D greybox (màu phẳng mờ, chưa dùng texture .webp).
// Hệ tọa độ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { Scene } from '@babylonjs/core/scene';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
// Bắt buộc để Babylon 9 gắn enableEdgesRendering lên AbstractMesh.
import '@babylonjs/core/Rendering/edgesRenderer';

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
  blueprintWall: { x: 11.45, y: 1.66, z: 1.65, width: 1.28, height: 1.12 },
  mirror: { x: 12.71, y: 1.11, z: 0.0, width: 1.06, height: 2.22, openOffsetZ: 1.12 },
  lights: {
    westLight: { x: 3.6, y: 2.86, z: 0.0 },
    eastLight: { x: 10.6, y: 2.86, z: 0.0 },
  },
};

const DRESSING_FOG = Color3.FromHexString('#0D0A0A');
const DRESSING_CLEAR = new Color4(0.051, 0.039, 0.039, 1);
const INK_EDGE_COLOR = Color4.FromHexString('#140F0EFF');

export function createDressingRoom(scene, options = {}) {
  const root = new TransformNode('room_dressing', scene);
  const childNodes = [];
  const meshes = [];
  const materials = [];
  const lights = [];
  const interactables = [];
  let disposed = false;

  const prevFogMode = scene.fogMode;
  const prevFogDensity = scene.fogDensity;
  const prevFogColor = scene.fogColor ? scene.fogColor.clone() : null;
  const prevClearColor = scene.clearColor ? scene.clearColor.clone() : null;

  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.024;
  scene.fogColor = DRESSING_FOG.clone();
  scene.clearColor = DRESSING_CLEAR.clone();

  const track = (mesh, parent = root) => {
    mesh.parent = parent;
    meshes.push(mesh);
    return mesh;
  };

  const makeMaterial = (name, hex, emissiveHex = null, specularRgb = [0.01, 0.01, 0.01]) => {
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
    { checkCollisions = false, isPickable = false, parent = root, inkEdges = 0 } = {}
  ) => {
    const mesh = CreateBox(name, { width: size.x, height: size.y, depth: size.z }, scene);
    mesh.position.set(pos.x, pos.y, pos.z);
    mesh.material = material;
    mesh.checkCollisions = checkCollisions;
    mesh.isPickable = isPickable;
    if (inkEdges > 0) applyInkEdges(mesh, inkEdges);
    return track(mesh, parent);
  };

  // Đúng 3 đèn phòng (+ player_flashlight = 4 đèn toàn scene, giữ <= 4).
  const ambient = new HemisphericLight('dressing_ambient', new Vector3(0.08, 1, -0.1), scene);
  ambient.intensity = 0.25;
  ambient.diffuse = Color3.FromHexString('#5c5048');
  ambient.groundColor = Color3.FromHexString('#1a1513');
  lights.push(ambient);

  const westLight = new PointLight(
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

  const eastLight = new PointLight(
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

  // Vật liệu màu phẳng mờ cho kiến trúc và nội thất trang trí.
  const floorMat = makeMaterial('dr_floor_mat', '#2a211c');
  const rugMat = makeMaterial('dr_runner_mat', '#4d1b22', '#0b0305', [0, 0, 0]);
  const ceilingMat = makeMaterial('dr_ceiling_mat', '#161212');
  const wallMat = makeMaterial('dr_wall_mat', '#302724');
  const wainscotMat = makeMaterial('dr_wainscot_mat', '#201815');
  const trimMat = makeMaterial('dr_trim_mat', '#18110f');
  const cubicleDoorMat = makeMaterial('dr_cubicle_door_mat', '#372821');
  const brassMat = makeMaterial('dr_brass_mat', '#9d7c43', null, [0.14, 0.11, 0.06]);
  const woodMat = makeMaterial('dr_wood_mat', '#3c2a20');
  const woodDarkMat = makeMaterial('dr_wood_dark_mat', '#271a14');
  const rackMetalMat = makeMaterial('dr_rack_metal_mat', '#26282e');
  const clothBurgundyMat = makeMaterial('dr_cloth_burgundy_mat', '#4f2027');
  const clothSlateMat = makeMaterial('dr_cloth_slate_mat', '#2f3540');
  const clothOliveMat = makeMaterial('dr_cloth_olive_mat', '#3f3b2c');
  const lampShadeOnMat = makeMaterial('dr_lamp_shade_on_mat', '#ecc982', '#d2a152', [0, 0, 0]);
  const lampShadeOffMat = makeMaterial('dr_lamp_shade_off_mat', '#4a423a', null, [0, 0, 0]);
  const lampStemMat = makeMaterial('dr_lamp_stem_mat', '#2b2420');
  const vanityGlassMat = makeMaterial('dr_vanity_glass_mat', '#2b323b', '#090c10', [0.06, 0.07, 0.08]);

  // Vật liệu tách riêng từng điểm tương tác để hover highlight không loang sang 12 cửa ô.
  const exitBsFrameMat = makeMaterial('dr_exit_bs_frame_mat', '#181210');
  const exitBsLeafMat = makeMaterial('dr_exit_bs_leaf_mat', '#3f2c20');
  const exitBsBrassMat = makeMaterial('dr_exit_bs_brass_mat', '#ad8849', null, [0.16, 0.13, 0.07]);
  const exitOfficeFrameMat = makeMaterial('dr_exit_office_frame_mat', '#181210');
  const exitOfficeLeafMat = makeMaterial('dr_exit_office_leaf_mat', '#472a23');
  const exitOfficeBrassMat = makeMaterial('dr_exit_office_brass_mat', '#ad8849', null, [0.16, 0.13, 0.07]);

  const photoFrameMat = makeMaterial('dr_photo_frame_mat', '#4a3122');
  const photoPaperMat = makeMaterial('dr_photo_paper_mat', '#d7cbb4', '#241e14', [0, 0, 0]);
  const photoAccentMat = makeMaterial('dr_photo_accent_mat', '#6c5a4d');

  const schedBoardMat = makeMaterial('dr_sched_board_mat', '#3f2b1f');
  const schedPaperMat = makeMaterial('dr_sched_paper_mat', '#e0d1ae', '#261e12', [0, 0, 0]);
  const schedMarkMat = makeMaterial('dr_sched_mark_mat', '#8a232a', '#26080b', [0, 0, 0]);

  const patchWallMat = makeMaterial('dr_patch_wall_mat', '#3b322e');
  const chalkLineMat = makeMaterial('dr_chalk_line_mat', '#c8c0ad', '#282520', [0, 0, 0]);

  const mirrorFrameMat = makeMaterial('dr_mirror_frame_mat', '#231712');
  const mirrorGlassMat = makeMaterial('dr_mirror_glass_mat', '#2a3542', '#0b1118', [0.14, 0.16, 0.2]);
  const mirrorCrackMat = makeMaterial('dr_mirror_crack_mat', '#c5d6e0', '#445966', [0, 0, 0]);
  const mirrorSeamGlowMat = makeMaterial('dr_mirror_seam_glow_mat', '#8ecae6', '#569bb8', [0, 0, 0]);

  const portalFrameMat = makeMaterial('dr_room13_frame_mat', '#14171d');
  const portalVoidMat = makeMaterial('dr_room13_void_mat', '#020408', '#040b14', [0, 0, 0]);
  portalVoidMat.metadata = { skipEmissiveBoost: true };

  // --- Khối bao hành lang 12.80 × 3.40 × 3.10 m ---
  const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = DRESSING_CONFIG.bounds;
  const width = xMax - xMin;
  const depth = zMax - zMin;
  const height = yMax - yMin;
  const cx = (xMin + xMax) / 2;
  const cy = (yMin + yMax) / 2;
  const cz = (zMin + zMax) / 2;
  const wh = DRESSING_CONFIG.wainscotHeight;

  makeBox('dr_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, {
    checkCollisions: true,
  });
  makeBox('dr_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, {
    checkCollisions: true,
  });
  makeBox('dr_wall_west', { x: t, y: height, z: depth }, { x: xMin - t / 2, y: cy, z: cz }, wallMat, {
    checkCollisions: true,
  });
  makeBox('dr_wall_east', { x: t, y: height, z: depth }, { x: xMax + t / 2, y: cy, z: cz }, wallMat, {
    checkCollisions: true,
  });
  makeBox('dr_wall_south', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMin - t / 2 }, wallMat, {
    checkCollisions: true,
  });
  makeBox('dr_wall_north', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMax + t / 2 }, wallMat, {
    checkCollisions: true,
  });

  // Thảm chạy dọc hành lang (11.4 × 1.16 × 0.01 m)
  makeBox('dr_runner_rug', { x: 11.4, y: 0.01, z: 1.16 }, { x: 6.3, y: 0.005, z: 0.0 }, rugMat, {
    inkEdges: 0.5,
  });

  // Helper vẽ đoạn lam chân tường ngắt gọn tại cửa thoát & 12 ô phòng hóa trang
  const addWainscotSpan = (name, fixedCoord, from, to, axis) => {
    const len = to - from;
    if (len <= 0.05) return;
    const mid = (from + to) / 2;
    const isX = axis === 'x';
    const x = isX ? mid : fixedCoord;
    const z = isX ? fixedCoord : mid;
    makeBox(`${name}_panel`, { x: isX ? len : 0.03, y: wh, z: isX ? 0.03 : len }, { x, y: wh / 2, z }, wainscotMat);
    makeBox(`${name}_cap`, { x: isX ? len : 0.055, y: 0.045, z: isX ? 0.055 : len }, { x, y: wh, z }, trimMat, {
      inkEdges: 0.65,
    });
    makeBox(`${name}_base`, { x: isX ? len : 0.04, y: 0.11, z: isX ? 0.04 : len }, { x, y: 0.055, z }, trimMat);
  };

  const addSegmentedWainscot = (prefix, fixedCoord, minBound, maxBound, gaps, axis) => {
    const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
    let cursor = minBound;
    let idx = 0;
    for (const [start, end] of sorted) {
      if (start > cursor + 0.05) {
        addWainscotSpan(`${prefix}_${idx++}`, fixedCoord, cursor, start, axis);
      }
      cursor = Math.max(cursor, end);
    }
    if (maxBound > cursor + 0.05) {
      addWainscotSpan(`${prefix}_${idx}`, fixedCoord, cursor, maxBound, axis);
    }
  };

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
  makeBox('dr_crown_n', { x: width, y: 0.12, z: 0.08 }, { x: cx, y: yMax - 0.06, z: zMax - 0.04 }, trimMat, { inkEdges: 0.6 });
  makeBox('dr_crown_s', { x: width, y: 0.12, z: 0.08 }, { x: cx, y: yMax - 0.06, z: zMin + 0.04 }, trimMat, { inkEdges: 0.6 });
  makeBox('dr_crown_w', { x: 0.08, y: 0.12, z: depth }, { x: xMin + 0.04, y: yMax - 0.06, z: cz }, trimMat, { inkEdges: 0.6 });
  makeBox('dr_crown_e', { x: 0.08, y: 0.12, z: depth }, { x: xMax - 0.04, y: yMax - 0.06, z: cz }, trimMat, { inkEdges: 0.6 });
  for (const bx of [2.0, 6.0, 10.0]) {
    makeBox(`dr_beam_${bx}`, { x: 0.16, y: 0.14, z: depth }, { x: bx, y: yMax - 0.07, z: cz }, trimMat, { inkEdges: 0.65 });
  }

  // 3 chao đèn trần trang trí (chỉ 2 đầu sáng ứng với 2 PointLight; chao giữa mờ tắt).
  const addPendant = (name, x, y, z, shadeMat) => {
    const stem = CreateCylinder(`${name}_stem`, { diameter: 0.035, height: Math.max(0.12, yMax - y), tessellation: 10 }, scene);
    stem.position.set(x, (yMax + y) / 2, z);
    stem.material = lampStemMat;
    stem.checkCollisions = false;
    stem.isPickable = false;
    track(stem);

    const shade = CreateCylinder(
      `${name}_shade`,
      { diameterTop: 0.12, diameterBottom: 0.34, height: 0.1, tessellation: 12 },
      scene
    );
    shade.position.set(x, y + 0.02, z);
    shade.material = shadeMat;
    shade.checkCollisions = false;
    shade.isPickable = false;
    track(shade);
  };
  addPendant('dr_pendant_west', DRESSING_CONFIG.lights.westLight.x, DRESSING_CONFIG.lights.westLight.y, 0.0, lampShadeOnMat);
  addPendant('dr_pendant_mid', 7.1, 2.86, 0.0, lampShadeOffMat);
  addPendant('dr_pendant_east', DRESSING_CONFIG.lights.eastLight.x, DRESSING_CONFIG.lights.eastLight.y, 0.0, lampShadeOnMat);

  // --- Đủ 12 cửa/ô phòng hóa trang (Bắc: 1, 3, 5, 7, 9, 11; Nam: 2, 4, 6, 8, 10, 12) ---
  {
    const cd = DRESSING_CONFIG.cubicleDoor;
    DRESSING_CONFIG.cubicleX.forEach((x, idx) => {
      const sides = [
        { num: idx * 2 + 1, wallZ: zMax, inward: -1 },
        { num: idx * 2 + 2, wallZ: zMin, inward: 1 },
      ];
      for (const side of sides) {
        const prefix = `dr_cubicle_${side.num}`;
        makeBox(`${prefix}_frame`, { x: cd.frameWidth, y: cd.frameHeight, z: 0.06 }, { x, y: cd.frameHeight / 2, z: side.wallZ + side.inward * 0.03 }, trimMat, {
          inkEdges: 0.65,
        });
        makeBox(`${prefix}_leaf`, { x: cd.width, y: cd.height, z: 0.04 }, { x, y: cd.height / 2, z: side.wallZ + side.inward * 0.055 }, cubicleDoorMat, {
          inkEdges: 0.55,
        });
        makeBox(`${prefix}_handle`, { x: 0.04, y: 0.04, z: 0.04 }, { x: x + 0.27, y: 0.98, z: side.wallZ + side.inward * 0.085 }, brassMat);
        makeBox(`${prefix}_plate`, { x: 0.14, y: 0.075, z: 0.015 }, { x, y: 1.62, z: side.wallZ + side.inward * 0.08 }, brassMat);
      }
    });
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

    makeBox('dr_rack_post_w', { x: 0.045, y: rk.height, z: 0.045 }, { x: rk.x - rk.width / 2 + 0.04, y: rk.height / 2, z: rk.z }, rackMetalMat);
    makeBox('dr_rack_post_e', { x: 0.045, y: rk.height, z: 0.045 }, { x: rk.x + rk.width / 2 - 0.04, y: rk.height / 2, z: rk.z }, rackMetalMat);
    makeBox('dr_rack_bar', { x: rk.width - 0.04, y: 0.045, z: 0.045 }, { x: rk.x, y: rk.height - 0.05, z: rk.z }, rackMetalMat);
    makeBox('dr_rack_base', { x: rk.width, y: 0.05, z: rk.depth - 0.04 }, { x: rk.x, y: 0.025, z: rk.z }, rackMetalMat);

    const garments = [
      { dx: -0.28, h: 1.05, mat: clothBurgundyMat },
      { dx: 0.02, h: 1.18, mat: clothSlateMat },
      { dx: 0.3, h: 0.96, mat: clothOliveMat },
    ];
    garments.forEach((g, i) => {
      makeBox(`dr_rack_garment_${i}`, { x: 0.22, y: g.h, z: 0.16 }, { x: rk.x + g.dx, y: rk.height - 0.12 - g.h / 2, z: rk.z }, g.mat, {
        inkEdges: 0.55,
      });
    });
  }

  // --- Bàn trang điểm / đạo cụ cuối hành lang (vách Nam) ---
  const van = DRESSING_CONFIG.vanity;
  {
    const topY = van.height;
    makeBox('dr_vanity_top', { x: van.width, y: 0.055, z: van.depth }, { x: van.x, y: topY - 0.0275, z: van.z }, woodMat, {
      checkCollisions: true,
      inkEdges: 0.72,
    });
    makeBox('dr_vanity_ped_w', { x: 0.36, y: topY - 0.055, z: van.depth - 0.06 }, { x: van.x - van.width / 2 + 0.2, y: (topY - 0.055) / 2, z: van.z }, woodDarkMat, {
      checkCollisions: true,
      inkEdges: 0.65,
    });
    makeBox('dr_vanity_ped_e', { x: 0.36, y: topY - 0.055, z: van.depth - 0.06 }, { x: van.x + van.width / 2 - 0.2, y: (topY - 0.055) / 2, z: van.z }, woodDarkMat, {
      checkCollisions: true,
      inkEdges: 0.65,
    });
    // Gương bàn trang điểm nhỏ áp vách Nam (trang trí, không pickable)
    makeBox('dr_vanity_mirror_frame', { x: 1.46, y: 0.92, z: 0.05 }, { x: van.x, y: topY + 0.5, z: zMin + 0.04 }, woodDarkMat, {
      inkEdges: 0.65,
    });
    makeBox('dr_vanity_mirror_glass', { x: 1.32, y: 0.78, z: 0.025 }, { x: van.x, y: topY + 0.5, z: zMin + 0.065 }, vanityGlassMat);
    for (let i = 0; i < 4; i++) {
      makeBox(`dr_vanity_bulb_${i}`, { x: 0.055, y: 0.055, z: 0.04 }, { x: van.x - 0.54 + i * 0.36, y: topY + 0.94, z: zMin + 0.08 }, lampShadeOffMat);
    }
    // Ghế đẩu sát gầm bàn (không va chạm để tránh vướng chân)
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

  // --- Hotspot 1: dr_photo (Ảnh đội diễn — ev_cast_photo) ---
  {
    const id = 'dr_photo';
    const label = 'Ảnh đội diễn';
    const promptText = 'Xem Ảnh đội diễn (14/11/2013)';
    const px = 10.65;
    const py = 0.87;
    const pz = -1.3;
    const frame = makeBox(id, { x: 0.26, y: 0.2, z: 0.03 }, { x: px, y: py, z: pz }, photoFrameMat, { inkEdges: 0.65 });
    frame.rotation.x = 0.18;
    frame.rotation.y = 0.22;
    tagInteractable(frame, id, label, promptText);

    const paper = makeBox(`${id}_paper`, { x: 0.21, y: 0.15, z: 0.015 }, { x: px, y: py, z: pz + 0.016 }, photoPaperMat);
    paper.rotation.x = 0.18;
    paper.rotation.y = 0.22;
    tagInteractable(paper, id, label, promptText);

    const silhouette = makeBox(`${id}_mark`, { x: 0.09, y: 0.09, z: 0.01 }, { x: px - 0.03, y: py - 0.01, z: pz + 0.024 }, photoAccentMat);
    silhouette.rotation.x = 0.18;
    silhouette.rotation.y = 0.22;
    tagInteractable(silhouette, id, label, promptText);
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
    const board = makeBox(id, { x: 0.34, y: 0.024, z: 0.26 }, { x: sx, y: sy, z: sz }, schedBoardMat, { inkEdges: 0.6 });
    board.rotation.y = -0.18;
    tagInteractable(board, id, label, promptText);

    const sheet = makeBox(`${id}_sheet`, { x: 0.28, y: 0.014, z: 0.21 }, { x: sx, y: sy + 0.014, z: sz }, schedPaperMat);
    sheet.rotation.y = -0.18;
    tagInteractable(sheet, id, label, promptText);

    const mark = makeBox(`${id}_mark`, { x: 0.12, y: 0.008, z: 0.04 }, { x: sx + 0.04, y: sy + 0.022, z: sz - 0.03 }, schedMarkMat);
    mark.rotation.y = -0.18;
    tagInteractable(mark, id, label, promptText);
    interactables.push({ id, label });
  }

  // --- Hotspot 3: dr_wall (Đối chiếu bản vẽ tường — vách Bắc cạnh gương nứt) ---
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
      makeBox(id, { x: bw.width, y: bw.height, z: 0.045 }, { x: bw.x, y: bw.y, z: bw.z }, patchWallMat, { inkEdges: 0.72 })
    );
    addWallPart(
      makeBox(`${id}_mark_h`, { x: bw.width - 0.18, y: 0.022, z: 0.015 }, { x: bw.x, y: bw.y - 0.18, z: bw.z - 0.028 }, chalkLineMat)
    );
    addWallPart(
      makeBox(`${id}_mark_l`, { x: 0.024, y: 0.28, z: 0.015 }, { x: bw.x - bw.width / 2 + 0.1, y: bw.y - 0.18, z: bw.z - 0.028 }, chalkLineMat)
    );
    addWallPart(
      makeBox(`${id}_mark_r`, { x: 0.024, y: 0.28, z: 0.015 }, { x: bw.x + bw.width / 2 - 0.1, y: bw.y - 0.18, z: bw.z - 0.028 }, chalkLineMat)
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

  // --- Hotspot 5: dr_mirror (Tủ gương nứt trên vách Đông, trượt sang Bắc khi mở) ---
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
        inkEdges: 0.8,
      })
    );
    addMirror(
      makeBox(id, { x: 0.03, y: mc.height - 0.18, z: mc.width - 0.18 }, { x: mc.x - 0.03, y: mc.y, z: mc.z }, mirrorGlassMat, {
        parent: mirrorPanelRoot,
      })
    );

    // 4 thanh nứt chéo trên mặt kính gương
    const cracks = [
      { dy: 0.14, dz: 0.02, len: 1.05, rotX: 0.72 },
      { dy: -0.22, dz: -0.14, len: 0.62, rotX: -0.58 },
      { dy: 0.36, dz: -0.18, len: 0.42, rotX: 1.15 },
      { dy: -0.05, dz: 0.24, len: 0.48, rotX: -1.05 },
    ];
    cracks.forEach((cr, idx) => {
      const crack = makeBox(
        `${id}_crack_${idx}`,
        { x: 0.012, y: 0.018, z: cr.len },
        { x: mc.x - 0.05, y: mc.y + cr.dy, z: mc.z + cr.dz },
        mirrorCrackMat,
        { parent: mirrorPanelRoot }
      );
      crack.rotation.x = cr.rotX;
      addMirror(crack);
    });

    // Khe sáng lạnh chạy dọc cạnh tủ gương khi đã giải câu đố bản vẽ (tách khỏi mirrorPanelRoot, ẩn khi đã mở)
    mirrorSeamGlow = makeBox(
      `${id}_seam_glow`,
      { x: 0.018, y: mc.height - 0.1, z: 0.035 },
      { x: mc.x - 0.015, y: mc.y, z: mc.z - mc.width / 2 - 0.01 },
      mirrorSeamGlowMat
    );
    addMirror(mirrorSeamGlow);
    interactables.push({ id, label });
  }

  // --- Helper dựng 2 cửa thoát 2 chiều (dùng vật liệu tách riêng) ---
  const buildExitDoor = (id, label, promptText, cfg, mats, axis) => {
    const isWest = axis === 'west';
    const frameSize = isWest
      ? { x: 0.08, y: cfg.height + 0.1, z: cfg.width + 0.18 }
      : { x: cfg.width + 0.18, y: cfg.height + 0.1, z: 0.08 };
    const leafSize = isWest
      ? { x: 0.05, y: cfg.height, z: cfg.width }
      : { x: cfg.width, y: cfg.height, z: 0.05 };
    const leafPos = isWest
      ? { x: cfg.x + 0.03, y: cfg.y, z: cfg.z }
      : { x: cfg.x, y: cfg.y, z: cfg.z + 0.03 };
    const handlePos = isWest
      ? { x: cfg.x + 0.075, y: 1.0, z: cfg.z + 0.32 }
      : { x: cfg.x + 0.32, y: 1.0, z: cfg.z + 0.075 };

    const parts = [
      makeBox(`${id}_frame`, frameSize, { x: cfg.x, y: (cfg.height + 0.1) / 2, z: cfg.z }, mats.frame, { inkEdges: 0.75 }),
      makeBox(id, leafSize, leafPos, mats.leaf, { inkEdges: 0.7 }),
      makeBox(`${id}_handle`, { x: 0.05, y: 0.05, z: 0.05 }, handlePos, mats.brass),
    ];
    for (const part of parts) tagInteractable(part, id, label, promptText);
    interactables.push({ id, label });
  };

  buildExitDoor(
    'door_dressing_to_bs',
    'Cửa về Hậu trường',
    'Quay lại Hậu trường',
    DRESSING_CONFIG.doors.backstage,
    { frame: exitBsFrameMat, leaf: exitBsLeafMat, brass: exitBsBrassMat },
    'west'
  );
  buildExitDoor(
    'door_dressing_to_office',
    'Cửa Văn phòng giám đốc',
    'Sang Văn phòng giám đốc',
    DRESSING_CONFIG.doors.office,
    { frame: exitOfficeFrameMat, leaf: exitOfficeLeafMat, brass: exitOfficeBrassMat },
    'south'
  );

  const syncState = ({
    foundOldPlan = false,
    blueprintSolved = false,
    canOpenHiddenDoor = false,
    hiddenDoorOpened = false,
  } = {}) => {
    const opened = Boolean(hiddenDoorOpened);
    mirrorPanelRoot.position.z = opened ? DRESSING_CONFIG.mirror.openOffsetZ : 0;
    for (const mesh of room13PortalMeshes) {
      mesh.setEnabled(opened);
    }
    if (mirrorSeamGlow) {
      mirrorSeamGlow.setEnabled(Boolean(blueprintSolved && !opened));
    }

    const mirrorPrompt = opened
      ? 'Lối vào Phòng 13 (00:13)'
      : canOpenHiddenDoor
        ? 'Mở gương nứt — Lối vào Phòng 13'
        : 'Kiểm tra chiếc gương nứt';
    for (const mesh of mirrorMeshes) {
      if (mesh.metadata) mesh.metadata.promptText = mirrorPrompt;
    }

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
    for (const node of childNodes) node.dispose();
    for (const mat of materials) mat.dispose();
    for (const light of lights) light.dispose();
    root.dispose();
  };

  return {
    id: 'dressing',
    root,
    interactables,
    lights: {
      ambient,
      westLight,
      eastLight,
    },
    syncState,
    dispose,
  };
}
