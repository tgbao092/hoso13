// Văn phòng giám đốc 3D greybox (màu phẳng mờ, chưa dùng texture .webp).
// Hệ tọa độ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { Scene } from '@babylonjs/core/scene';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreateDisc } from '@babylonjs/core/Meshes/Builders/discBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
// Bắt buộc để Babylon 9 gắn enableEdgesRendering lên AbstractMesh.
import '@babylonjs/core/Rendering/edgesRenderer';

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
  van: { x: 1.88, y: 0.0, z: 2.55 },
};

const OFFICE_FOG = Color3.FromHexString('#0F0B09');
const OFFICE_CLEAR = new Color4(0.059, 0.043, 0.035, 1);
const INK_EDGE_COLOR = Color4.FromHexString('#14100DFF');

export function createOfficeRoom(scene, options = {}) {
  const root = new TransformNode('room_office', scene);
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
  scene.fogDensity = 0.028;
  scene.fogColor = OFFICE_FOG.clone();
  scene.clearColor = OFFICE_CLEAR.clone();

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

  // Đúng 3 đèn (+ player_flashlight = 4 đèn toàn scene, giữ <= 4).
  const ambient = new HemisphericLight('office_ambient', new Vector3(0.1, 1, -0.15), scene);
  ambient.intensity = 0.28;
  ambient.diffuse = Color3.FromHexString('#685648');
  ambient.groundColor = Color3.FromHexString('#1e1612');
  lights.push(ambient);

  const deskLamp = new PointLight(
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

  const ceilingLight = new PointLight(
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

  // Vật liệu màu phẳng mờ theo tông tối nhà hát.
  const floorMat = makeMaterial('office_floor_mat', '#2e2018');
  const rugMat = makeMaterial('office_rug_mat', '#4d1b22', '#0b0305', [0, 0, 0]);
  const ceilingMat = makeMaterial('office_ceiling_mat', '#1a1411');
  const wallMat = makeMaterial('office_wall_mat', '#322822');
  const wainscotMat = makeMaterial('office_wainscot_mat', '#221610');
  const trimMat = makeMaterial('office_trim_mat', '#1b110c');
  const woodDeskMat = makeMaterial('office_desk_mat', '#442b1c', null, [0.03, 0.02, 0.015]);
  const woodCabinetMat = makeMaterial('office_cabinet_mat', '#392519');
  const doorFoyerFrameMat = makeMaterial('office_door_foyer_frame_mat', '#1b110c');
  const doorFoyerMat = makeMaterial('office_door_foyer_mat', '#402c1e');
  const doorFoyerBrassMat = makeMaterial('office_door_foyer_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);
  const doorDressingFrameMat = makeMaterial('office_door_dressing_frame_mat', '#1b110c');
  const doorDressingMat = makeMaterial('office_door_dressing_mat', '#2d1f16');
  const doorDressingBrassMat = makeMaterial('office_door_dressing_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);
  const chairLeatherMat = makeMaterial('office_chair_leather_mat', '#2b1b18');
  const brassMat = makeMaterial('office_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);
  const lampShadeMat = makeMaterial('office_lamp_shade_mat', '#d4b36e', '#9c783c', [0, 0, 0]);
  const bankerShadeMat = makeMaterial('office_banker_shade_mat', '#6e5a3a', '#3a2c16', [0.02, 0.02, 0.01]);
  const lampStemMat = makeMaterial('office_lamp_stem_mat', '#42331f', null, [0.15, 0.12, 0.07]);
  const shutterMat = makeMaterial('office_shutter_mat', '#1a1513');
  const windowVoidMat = makeMaterial('office_window_void_mat', '#0c1118', '#05080d', [0, 0, 0]);
  const planPaperMat = makeMaterial('office_old_plan_mat', '#d8c59a', '#261f12', [0, 0, 0]);
  const crimsonAccentMat = makeMaterial('office_crimson_accent_mat', '#7a1f28', '#1f070a', [0, 0, 0]);
  const letterDrawerMat = makeMaterial('office_hoa_letter_drawer_mat', '#442b1c', null, [0.03, 0.02, 0.015]);
  const letterPullMat = makeMaterial('office_hoa_letter_pull_mat', '#a88446', null, [0.18, 0.14, 0.08]);
  const letterPaperMat = makeMaterial('office_hoa_letter_mat', '#e2d0ad', '#281f14', [0, 0, 0]);
  const letterSealMat = makeMaterial('office_hoa_letter_seal_mat', '#7a1f28', '#1f070a', [0, 0, 0]);
  const sealFolderMat = makeMaterial('office_seal_record_mat', '#ccb892', '#221b12', [0, 0, 0]);
  const sealStampMat = makeMaterial('office_seal_record_stamp_mat', '#7a1f28', '#1f070a', [0, 0, 0]);
  const sealDrawerMat = makeMaterial('office_seal_record_drawer_mat', '#221610');
  const sealPullMat = makeMaterial('office_seal_record_pull_mat', '#a88446', null, [0.18, 0.14, 0.08]);
  const phoneBodyMat = makeMaterial('office_phone_body_mat', '#1d1f24', null, [0.08, 0.08, 0.08]);
  const phoneDialMat = makeMaterial('office_phone_dial_mat', '#d8cfb8', '#1e1a12', [0, 0, 0]);
  const hoaCoatMat = makeMaterial('office_hoa_coat_mat', '#5e1f27', '#0e0507', [0, 0, 0]);
  const hoaSkinMat = makeMaterial('office_hoa_skin_mat', '#685040', null, [0, 0, 0]);
  const hoaHairMat = makeMaterial('office_hoa_hair_mat', '#6d6966', null, [0, 0, 0]);
  const hoaCollarMat = makeMaterial('office_hoa_collar_mat', '#5c5040', null, [0, 0, 0]);
  const hoaGlassesMat = makeMaterial('office_hoa_glasses_mat', '#6b5330', null, [0.04, 0.03, 0.015]);
  const vanCoatMat = makeMaterial('office_van_coat_mat', '#3a2f39', '#09070a', [0, 0, 0]);
  const vanSkinMat = makeMaterial('office_van_skin_mat', '#725846', null, [0, 0, 0]);
  const vanHairMat = makeMaterial('office_van_hair_mat', '#1e1b20', null, [0, 0, 0]);
  const vanCollarMat = makeMaterial('office_van_collar_mat', '#5c5040', null, [0, 0, 0]);
  for (const mat of [hoaSkinMat, hoaHairMat, hoaCollarMat, hoaGlassesMat, vanSkinMat, vanCollarMat]) {
    mat.metadata = { skipEmissiveBoost: true };
  }

  // --- Khối bao phòng 5.40 × 4.80 × 3.20 m ---
  const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = OFFICE_CONFIG.bounds;
  const width = xMax - xMin;
  const depth = zMax - zMin;
  const height = yMax - yMin;
  const cx = (xMin + xMax) / 2;
  const cy = (yMin + yMax) / 2;
  const cz = (zMin + zMax) / 2;
  const wh = OFFICE_CONFIG.wainscotHeight;

  makeBox('office_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, {
    checkCollisions: true,
  });
  makeBox('office_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, {
    checkCollisions: true,
  });
  makeBox('office_wall_south', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMin - t / 2 }, wallMat, {
    checkCollisions: true,
  });
  makeBox('office_wall_north', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMax + t / 2 }, wallMat, {
    checkCollisions: true,
  });
  makeBox('office_wall_west', { x: t, y: height, z: depth }, { x: xMin - t / 2, y: cy, z: cz }, wallMat, {
    checkCollisions: true,
  });
  makeBox('office_wall_east', { x: t, y: height, z: depth }, { x: xMax + t / 2, y: cy, z: cz }, wallMat, {
    checkCollisions: true,
  });

  // Lam gỗ chân tường & phào trần
  const addWainscot = (name, x, z, len, axis) => {
    const isX = axis === 'x';
    makeBox(`${name}_panel`, { x: isX ? len : 0.03, y: wh, z: isX ? 0.03 : len }, { x, y: wh / 2, z }, wainscotMat);
    makeBox(`${name}_cap`, { x: isX ? len : 0.055, y: 0.05, z: isX ? 0.055 : len }, { x, y: wh, z }, trimMat, {
      inkEdges: 0.65,
    });
    makeBox(`${name}_base`, { x: isX ? len : 0.04, y: 0.12, z: isX ? 0.04 : len }, { x, y: 0.06, z }, trimMat);
  };
  addWainscot('office_ws_west', xMin + 0.015, cz, depth, 'z');
  addWainscot('office_ws_east', xMax - 0.015, cz, depth, 'z');
  addWainscot('office_ws_south_l', (-2.7 - 0.52) / 2, zMin + 0.015, 2.18, 'x');
  addWainscot('office_ws_south_r', (0.52 + 2.7) / 2, zMin + 0.015, 2.18, 'x');
  addWainscot('office_ws_north_l', (-2.7 + 1.13) / 2, zMax - 0.015, 3.83, 'x');
  addWainscot('office_ws_north_r', (2.17 + 2.7) / 2, zMax - 0.015, 0.53, 'x');

  makeBox('office_crown_w', { x: 0.08, y: 0.14, z: depth }, { x: xMin + 0.04, y: yMax - 0.07, z: cz }, trimMat, { inkEdges: 0.7 });
  makeBox('office_crown_e', { x: 0.08, y: 0.14, z: depth }, { x: xMax - 0.04, y: yMax - 0.07, z: cz }, trimMat, { inkEdges: 0.7 });
  makeBox('office_crown_s', { x: width, y: 0.14, z: 0.08 }, { x: cx, y: yMax - 0.07, z: zMin + 0.04 }, trimMat, { inkEdges: 0.7 });
  makeBox('office_crown_n', { x: width, y: 0.14, z: 0.08 }, { x: cx, y: yMax - 0.07, z: zMax - 0.04 }, trimMat, { inkEdges: 0.7 });

  // Thảm sàn tối dưới khu vực bàn làm việc
  makeBox('office_rug', { x: 3.2, y: 0.012, z: 2.5 }, { x: 0.0, y: 0.006, z: 2.65 }, rugMat, {
    inkEdges: 0.55,
  });

  // Đèn trần treo (hình khối trang trí, không va chạm/pickable)
  const pStem = CreateCylinder('office_pendant_stem', { diameter: 0.04, height: 0.24, tessellation: 10 }, scene);
  pStem.position.set(OFFICE_CONFIG.ceilingLight.x, yMax - 0.12, OFFICE_CONFIG.ceilingLight.z);
  pStem.material = lampStemMat;
  pStem.checkCollisions = false;
  pStem.isPickable = false;
  track(pStem);

  const pShade = CreateCylinder(
    'office_pendant_shade',
    { diameterTop: 0.16, diameterBottom: 0.4, height: 0.12, tessellation: 14 },
    scene
  );
  pShade.position.set(OFFICE_CONFIG.ceilingLight.x, OFFICE_CONFIG.ceilingLight.y - 0.02, OFFICE_CONFIG.ceilingLight.z);
  pShade.material = lampShadeMat;
  pShade.checkCollisions = false;
  pShade.isPickable = false;
  track(pShade);

  // Cửa sổ đóng chớp tối trên vách Đông (tạo không khí)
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

  // --- Cửa 1: door_office_to_foyer (vách Nam) ---
  {
    const id = 'door_office_to_foyer';
    const label = 'Cửa về Sảnh';
    const promptText = 'Quay về Sảnh';
    const cfg = OFFICE_CONFIG.doors.foyer;

    tagInteractable(
      makeBox(`${id}_frame`, { x: cfg.width + 0.18, y: cfg.height + 0.1, z: 0.08 }, { x: cfg.x, y: (cfg.height + 0.1) / 2, z: cfg.z }, doorFoyerFrameMat, {
        inkEdges: 0.75,
      }),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox(id, { x: cfg.width, y: cfg.height, z: 0.05 }, { x: cfg.x, y: cfg.y, z: cfg.z + 0.03 }, doorFoyerMat, {
        inkEdges: 0.7,
      }),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox(`${id}_handle`, { x: 0.05, y: 0.05, z: 0.06 }, { x: cfg.x + 0.32, y: 1.0, z: cfg.z + 0.075 }, doorFoyerBrassMat),
      id,
      label,
      promptText
    );
    interactables.push({ id, label });
  }

  // --- Cửa 2: door_office_to_dressing (vách Bắc) ---
  {
    const id = 'door_office_to_dressing';
    const label = 'Cửa sang Phòng hóa trang';
    const promptText = 'Mở cửa Phòng hóa trang';
    const cfg = OFFICE_CONFIG.doors.dressing;

    tagInteractable(
      makeBox(`${id}_frame`, { x: cfg.width + 0.18, y: cfg.height + 0.1, z: 0.08 }, { x: cfg.x, y: (cfg.height + 0.1) / 2, z: cfg.z }, doorDressingFrameMat, {
        inkEdges: 0.75,
      }),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox(id, { x: cfg.width, y: cfg.height, z: 0.05 }, { x: cfg.x, y: cfg.y, z: cfg.z - 0.03 }, doorDressingMat, {
        inkEdges: 0.7,
      }),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox(`${id}_handle`, { x: 0.05, y: 0.05, z: 0.06 }, { x: cfg.x - 0.32, y: 1.0, z: cfg.z - 0.075 }, doorDressingBrassMat),
      id,
      label,
      promptText
    );
    interactables.push({ id, label });
  }

  // --- Bàn làm việc giám đốc ---
  const d = OFFICE_CONFIG.desk;
  makeBox('office_desk_top', { x: d.width, y: 0.06, z: d.depth }, { x: d.x, y: d.height - 0.03, z: d.z }, woodDeskMat, {
    checkCollisions: true,
    inkEdges: 0.75,
  });
  makeBox('office_desk_ped_l', { x: 0.44, y: d.height - 0.06, z: d.depth - 0.12 }, { x: d.x - 0.68, y: (d.height - 0.06) / 2, z: d.z }, woodCabinetMat, {
    checkCollisions: true,
    inkEdges: 0.7,
  });
  makeBox('office_desk_ped_r', { x: 0.44, y: d.height - 0.06, z: d.depth - 0.12 }, { x: d.x + 0.68, y: (d.height - 0.06) / 2, z: d.z }, woodCabinetMat, {
    checkCollisions: true,
    inkEdges: 0.7,
  });
  makeBox('office_desk_front', { x: 0.94, y: 0.6, z: 0.05 }, { x: d.x, y: 0.42, z: d.z - 0.31 }, wainscotMat, {
    checkCollisions: true,
  });
  for (const sx of [-0.68, 0.68]) {
    for (const py of [0.26, 0.52]) {
      makeBox(`office_desk_pull_${sx < 0 ? 'l' : 'r'}_${Math.round(py * 100)}`, { x: 0.12, y: 0.025, z: 0.03 }, { x: d.x + sx, y: py, z: d.z - d.depth / 2 + 0.04 }, brassMat);
    }
  }

  // Đèn bàn phía trái sau mặt bàn
  const lp = OFFICE_CONFIG.deskLamp;
  const lampBase = CreateCylinder('office_banker_base', { diameter: 0.18, height: 0.04, tessellation: 12 }, scene);
  lampBase.position.set(lp.x, d.height + 0.02, lp.z);
  lampBase.material = brassMat;
  lampBase.checkCollisions = false;
  lampBase.isPickable = false;
  track(lampBase);

  const lampStem = CreateCylinder('office_banker_stem', { diameter: 0.03, height: 0.34, tessellation: 10 }, scene);
  lampStem.position.set(lp.x, d.height + 0.2, lp.z);
  lampStem.material = lampStemMat;
  lampStem.checkCollisions = false;
  lampStem.isPickable = false;
  track(lampStem);

  const lampShade = makeBox('office_banker_shade', { x: 0.26, y: 0.11, z: 0.16 }, { x: lp.x + 0.03, y: lp.y - 0.02, z: lp.z }, bankerShadeMat, {
    inkEdges: 0.65,
  });
  lampShade.rotation.z = -0.15;

  // Ghế giám đốc sau bàn
  const addChair = (name, x, z, rotY, backHeight, collide) => {
    const chRoot = new TransformNode(`${name}_root`, scene);
    chRoot.parent = root;
    chRoot.position.set(x, 0, z);
    chRoot.rotation.y = rotY;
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
  addChair('office_exec_chair', 0.05, 3.82, 0.0, 0.62, false);
  addChair('office_guest_chair', 1.9, 1.85, -2.15, 0.46, true);

  // --- Vật chứng 1: ev_old_plan (trên mặt bàn trái-giữa) ---
  {
    const id = 'ev_old_plan';
    const label = 'Bản vẽ cũ (2009)';
    const promptText = 'Xem Bản vẽ cũ (2009)';
    const sheet = makeBox(id, { x: 0.52, y: 0.016, z: 0.36 }, { x: -0.28, y: d.height + 0.008, z: 2.78 }, planPaperMat, {
      inkEdges: 0.6,
    });
    sheet.rotation.y = 0.08;
    tagInteractable(sheet, id, label, promptText);

    const accent = makeBox(`${id}_mark`, { x: 0.14, y: 0.02, z: 0.24 }, { x: -0.14, y: d.height + 0.011, z: 2.79 }, crimsonAccentMat);
    accent.rotation.y = 0.08;
    tagInteractable(accent, id, label, promptText);

    const roll = CreateCylinder(`${id}_roll`, { diameter: 0.065, height: 0.42, tessellation: 12 }, scene);
    roll.rotation.x = Math.PI / 2;
    roll.rotation.z = 0.14;
    roll.position.set(-0.56, d.height + 0.032, 2.74);
    roll.material = planPaperMat;
    roll.checkCollisions = false;
    tagInteractable(track(roll), id, label, promptText);
    interactables.push({ id, label });
  }

  // --- Tủ hồ sơ vách Tây + ev_hoa_letter + ev_seal_record ---
  const cab = OFFICE_CONFIG.cabinet;
  makeBox('office_cabinet_body', { x: cab.width, y: cab.height, z: cab.depth }, { x: cab.x, y: cab.height / 2, z: cab.z }, woodCabinetMat, {
    checkCollisions: true,
    inkEdges: 0.78,
  });
  // Cạnh ngăn dưới trang trí
  for (const dz of [-0.42, 0.42]) {
    for (const dy of [0.28, 0.66]) {
      makeBox(`office_cabinet_drawer_${dz < 0 ? 's' : 'n'}_${Math.round(dy * 100)}`, { x: 0.035, y: 0.3, z: 0.72 }, { x: cab.x + cab.width / 2 + 0.015, y: dy, z: cab.z + dz }, wainscotMat, {
        inkEdges: 0.6,
      });
      makeBox(`office_cabinet_pull_${dz < 0 ? 's' : 'n'}_${Math.round(dy * 100)}`, { x: 0.035, y: 0.03, z: 0.14 }, { x: cab.x + cab.width / 2 + 0.04, y: dy, z: cab.z + dz }, brassMat);
    }
  }

  // Vật chứng 2: ev_hoa_letter (ngăn trên cánh Nam tủ hồ sơ hơi kéo mở)
  {
    const id = 'ev_hoa_letter';
    const label = 'Thư của Hòa';
    const promptText = 'Đọc thư của Hòa (Tủ hồ sơ)';
    tagInteractable(
      makeBox(`${id}_drawer`, { x: 0.34, y: 0.24, z: 0.72 }, { x: -2.06, y: 1.04, z: 2.25 }, letterDrawerMat, {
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
      inkEdges: 0.55,
    });
    env.rotation.y = 0.22;
    tagInteractable(env, id, label, promptText);
    const wax = CreateCylinder(`${id}_seal`, { diameter: 0.045, height: 0.014, tessellation: 12 }, scene);
    wax.position.set(-2.0, 1.186, 2.25);
    wax.material = letterSealMat;
    wax.checkCollisions = false;
    tagInteractable(track(wax), id, label, promptText);
    interactables.push({ id, label });
  }

  // Vật chứng 3: ev_seal_record (cặp hồ sơ dày trên nóc tủ phía Bắc + mặt ngăn trên)
  {
    const id = 'ev_seal_record';
    const label = 'Biên bản niêm phong';
    const promptText = 'Xem biên bản niêm phong (Tủ hồ sơ)';
    const folder = makeBox(id, { x: 0.38, y: 0.05, z: 0.28 }, { x: -2.35, y: cab.height + 0.025, z: 3.1 }, sealFolderMat, {
      inkEdges: 0.65,
    });
    folder.rotation.y = -0.12;
    tagInteractable(folder, id, label, promptText);
    const stamp = makeBox(`${id}_stamp`, { x: 0.16, y: 0.014, z: 0.06 }, { x: -2.3, y: cab.height + 0.056, z: 3.06 }, sealStampMat);
    stamp.rotation.y = -0.12;
    tagInteractable(stamp, id, label, promptText);
    tagInteractable(
      makeBox(`${id}_drawer`, { x: 0.04, y: 0.3, z: 0.72 }, { x: cab.x + cab.width / 2 + 0.018, y: 1.06, z: 3.12 }, sealDrawerMat, {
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

  // --- Điện thoại bàn cổ of_phone (mặt bàn phải) ---
  {
    const id = 'of_phone';
    const label = 'Điện thoại bàn cũ';
    const promptText = 'Dùng điện thoại gọi bà Vân';
    const px = 0.58;
    const pz = 2.86;
    const baseY = d.height;
    tagInteractable(
      makeBox(id, { x: 0.24, y: 0.11, z: 0.2 }, { x: px, y: baseY + 0.055, z: pz }, phoneBodyMat, {
        inkEdges: 0.65,
      }),
      id,
      label,
      promptText
    );
    const dial = CreateDisc(`${id}_dial`, { radius: 0.058, tessellation: 18 }, scene);
    dial.position.set(px, baseY + 0.112, pz - 0.03);
    dial.rotation.x = Math.PI * 0.34;
    dial.material = phoneDialMat;
    dial.checkCollisions = false;
    tagInteractable(track(dial), id, label, promptText);

    const handset = CreateCylinder(`${id}_handset`, { diameter: 0.042, height: 0.28, tessellation: 10 }, scene);
    handset.rotation.z = Math.PI / 2;
    handset.position.set(px, baseY + 0.145, pz + 0.045);
    handset.material = phoneBodyMat;
    handset.checkCollisions = false;
    tagInteractable(track(handset), id, label, promptText);

    for (const ex of [-0.13, 0.13]) {
      const cup = CreateCylinder(`${id}_cup_${ex < 0 ? 'l' : 'r'}`, { diameter: 0.068, height: 0.04, tessellation: 10 }, scene);
      cup.position.set(px + ex, baseY + 0.135, pz + 0.045);
      cup.material = phoneBodyMat;
      cup.checkCollisions = false;
      tagInteractable(track(cup), id, label, promptText);
    }
    interactables.push({ id, label });
  }

  // Hàm dựng hình khối người greybox gọn (bà Hòa / bà Vân)
  const buildFigure = (
    id,
    label,
    promptText,
    pos,
    yaw,
    coatMat,
    skinMat,
    hairMat,
    collarMat,
    { spectacles = false, bun = false, glassesMat = null } = {}
  ) => {
    const figRoot = new TransformNode(`${id}_root`, scene);
    figRoot.parent = root;
    figRoot.position.set(pos.x, pos.y, pos.z);
    figRoot.rotation.y = yaw;
    const figMeshes = [];

    const addPart = (mesh) => {
      tagInteractable(mesh, id, label, promptText);
      figMeshes.push(mesh);
      return mesh;
    };

    const collider = makeBox(`${id}_collider`, { x: 0.52, y: 1.66, z: 0.42 }, { x: 0, y: 0.83, z: 0 }, coatMat, {
      parent: figRoot,
      checkCollisions: true,
    });
    collider.isVisible = false;
    collider.metadata = { isCollider: true };

    // Chân & áo khoác dài
    addPart(makeBox(`${id}_skirt`, { x: 0.42, y: 0.68, z: 0.28 }, { x: 0, y: 0.34, z: 0 }, coatMat, { parent: figRoot, inkEdges: 0.65 }));
    addPart(makeBox(`${id}_torso`, { x: 0.44, y: 0.6, z: 0.24 }, { x: 0, y: 0.98, z: 0 }, coatMat, { parent: figRoot, inkEdges: 0.65 }));
    addPart(makeBox(`${id}_collar`, { x: 0.22, y: 0.08, z: 0.22 }, { x: 0, y: 1.29, z: 0 }, collarMat, { parent: figRoot }));

    const head = CreateCylinder(`${id}_head`, { diameter: 0.24, height: 0.28, tessellation: 14 }, scene);
    head.position.set(0, 1.46, 0);
    head.material = skinMat;
    head.checkCollisions = false;
    addPart(track(head, figRoot));

    const hair = CreateCylinder(`${id}_hair`, { diameter: 0.265, height: 0.14, tessellation: 14 }, scene);
    hair.position.set(0, 1.56, -0.02);
    hair.material = hairMat;
    hair.checkCollisions = false;
    addPart(track(hair, figRoot));

    if (bun) {
      const bunMesh = CreateCylinder(`${id}_bun`, { diameter: 0.13, height: 0.09, tessellation: 12 }, scene);
      bunMesh.position.set(0, 1.62, -0.1);
      bunMesh.rotation.x = Math.PI / 2;
      bunMesh.material = hairMat;
      bunMesh.checkCollisions = false;
      addPart(track(bunMesh, figRoot));
    }
    if (spectacles) {
      addPart(
        makeBox(`${id}_glasses`, { x: 0.18, y: 0.026, z: 0.03 }, { x: 0, y: 1.47, z: 0.12 }, glassesMat || brassMat, {
          parent: figRoot,
        })
      );
    }

    interactables.push({ id, label });
    return { figRoot, collider, figMeshes };
  };

  // --- Bà Hòa (đứng sau bàn nhìn về Nam) ---
  buildFigure('of_hoa', 'Bà Hòa', 'Nói chuyện với bà Hòa', OFFICE_CONFIG.hoa, Math.PI, hoaCoatMat, hoaSkinMat, hoaHairMat, hoaCollarMat, {
    spectacles: true,
    bun: true,
    glassesMat: hoaGlassesMat,
  });

  // --- Bà Vân (phía phải phòng, chỉ hiện khi van_arrived = true) ---
  const VAN_CLEAR_RADIUS = 0.75; // > nửa đường chéo collider (0.334m) + bán kính người chơi (0.32m)
  let vanClearObserver = null;
  const clearVanColliderObserver = () => {
    if (vanClearObserver) {
      scene.onBeforeRenderObservable.remove(vanClearObserver);
      vanClearObserver = null;
    }
  };
  const isPlayerOverlappingVan = (playerPosition = null) => {
    const pos = playerPosition || scene.activeCamera?.position;
    if (!pos) return false;
    return Math.hypot(pos.x - OFFICE_CONFIG.van.x, pos.z - OFFICE_CONFIG.van.z) < VAN_CLEAR_RADIUS;
  };

  const van = buildFigure('of_van', 'Bà Vân', 'Nói chuyện với bà Vân', OFFICE_CONFIG.van, -Math.PI * 0.62, vanCoatMat, vanSkinMat, vanHairMat, vanCollarMat);
  const setVanArrived = (arrived, { playerPosition = null } = {}) => {
    const show = Boolean(arrived);
    clearVanColliderObserver();
    van.figRoot.setEnabled(show);
    for (const m of van.figMeshes) {
      m.isPickable = show;
    }
    if (!show) {
      van.collider.checkCollisions = false;
      return;
    }
    if (!isPlayerOverlappingVan(playerPosition)) {
      van.collider.checkCollisions = true;
      return;
    }
    // Chờ người chơi bước ra ngoài vùng (1.88, 2.55) trước khi bật va chạm của bà Vân.
    van.collider.checkCollisions = false;
    vanClearObserver = scene.onBeforeRenderObservable.add(() => {
      if (disposed) {
        clearVanColliderObserver();
        return;
      }
      if (!isPlayerOverlappingVan()) {
        van.collider.checkCollisions = true;
        clearVanColliderObserver();
      }
    });
  };
  setVanArrived(Boolean(options.vanArrived), { playerPosition: options.playerPosition || null });

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    clearVanColliderObserver();
    scene.fogMode = prevFogMode;
    scene.fogDensity = prevFogDensity;
    if (prevFogColor) scene.fogColor = prevFogColor;
    if (prevClearColor) scene.clearColor = prevClearColor;
    for (const m of meshes) {
      m.disableEdgesRendering?.();
      m.dispose(false, false);
    }
    for (const mat of materials) mat.dispose();
    for (const light of lights) light.dispose();
    root.dispose();
  };

  return {
    id: 'office',
    root,
    interactables,
    lights: {
      ambient,
      deskLamp,
      ceilingLight,
    },
    setVanArrived,
    dispose,
  };
}
