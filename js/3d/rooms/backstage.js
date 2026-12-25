// Hậu trường 3D greybox (màu phẳng mờ, chưa dùng texture .webp).
// Hệ tọa độ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { Scene } from '@babylonjs/core/scene';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreateTube } from '@babylonjs/core/Meshes/Builders/tubeBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
// Bắt buộc để Babylon 9 gắn enableEdgesRendering lên AbstractMesh.
import '@babylonjs/core/Rendering/edgesRenderer';

export const BACKSTAGE_CONFIG = {
  bounds: {
    xMin: -3.8,
    xMax: 3.8,
    yMin: 0.0,
    yMax: 3.8,
    zMin: 0.0,
    zMax: 6.0,
    wallThickness: 0.2,
  },
  wainscotHeight: 1.05,
  doors: {
    auditorium: { x: 0.0, y: 1.05, z: 0.04, width: 1.05, height: 2.1 },
    booth: { x: -3.76, y: 1.05, z: 2.4, width: 0.95, height: 2.1 },
    dressing: { x: 3.76, y: 1.05, z: 2.8, width: 0.95, height: 2.1 },
  },
  propCabinet: { x: -2.25, y: 0.51, z: 5.56, width: 1.5, height: 1.02, depth: 0.76 },
  propShelf: { x: -3.45, y: 0.0, z: 4.45, width: 0.56, height: 2.15, depth: 1.55 },
  keyCabinet: { x: -0.15, y: 1.56, z: 5.86, width: 0.72, height: 0.88, depth: 0.22 },
  storage: { x: 2.05, y: 1.06, z: 5.92, width: 1.08, height: 2.12 },
  wallSpeaker: { x: 3.64, y: 2.35, z: 4.55 },
  workLight: { x: -1.2, y: 3.42, z: 4.35 },
  storageLight: { x: 2.1, y: 3.42, z: 3.35 },
};

const BACKSTAGE_FOG = Color3.FromHexString('#0C0B0A');
const BACKSTAGE_CLEAR = new Color4(0.047, 0.043, 0.039, 1);
const INK_EDGE_COLOR = Color4.FromHexString('#14100DFF');

export function createBackstageRoom(scene, options = {}) {
  const root = new TransformNode('room_backstage', scene);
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
  scene.fogColor = BACKSTAGE_FOG.clone();
  scene.clearColor = BACKSTAGE_CLEAR.clone();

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
  const ambient = new HemisphericLight('bs_ambient', new Vector3(0.1, 1, -0.15), scene);
  ambient.intensity = 0.25;
  ambient.diffuse = Color3.FromHexString('#5b524a');
  ambient.groundColor = Color3.FromHexString('#1a1715');
  lights.push(ambient);

  const workLight = new PointLight(
    'bs_work_light',
    new Vector3(BACKSTAGE_CONFIG.workLight.x, BACKSTAGE_CONFIG.workLight.y, BACKSTAGE_CONFIG.workLight.z),
    scene
  );
  workLight.intensity = 1.45;
  workLight.range = 9.5;
  workLight.diffuse = Color3.FromHexString('#f0c47e');
  workLight.specular = Color3.FromHexString('#261d12');
  workLight.parent = root;
  lights.push(workLight);

  const storageLight = new PointLight(
    'bs_storage_light',
    new Vector3(BACKSTAGE_CONFIG.storageLight.x, BACKSTAGE_CONFIG.storageLight.y, BACKSTAGE_CONFIG.storageLight.z),
    scene
  );
  storageLight.intensity = 0.85;
  storageLight.range = 7.5;
  storageLight.diffuse = Color3.FromHexString('#d8b684');
  storageLight.specular = Color3.FromHexString('#1c150f');
  storageLight.parent = root;
  lights.push(storageLight);

  // Vật liệu màu phẳng mờ tông hậu trường gỗ cũ & thép tối.
  const floorMat = makeMaterial('bs_floor_mat', '#29221c');
  const ceilingMat = makeMaterial('bs_ceiling_mat', '#161413');
  const wallMat = makeMaterial('bs_wall_mat', '#2d2824');
  const wainscotMat = makeMaterial('bs_wainscot_mat', '#1f1814');
  const trimMat = makeMaterial('bs_trim_mat', '#171210');
  const beamMat = makeMaterial('bs_beam_mat', '#202124');
  const woodCabMat = makeMaterial('bs_wood_cab_mat', '#3e2c20');
  const dustTopMat = makeMaterial('bs_dust_top_mat', '#595046');
  const cleanMarkMat = makeMaterial('bs_clean_mark_mat', '#2e1d13');
  const crateMat = makeMaterial('bs_crate_mat', '#4d3724');
  const crateDarkMat = makeMaterial('bs_crate_dark_mat', '#372619');
  const backdropRollMat = makeMaterial('bs_backdrop_roll_mat', '#463d39');
  const speakerBodyMat = makeMaterial('bs_speaker_body_mat', '#181a1e', null, [0.05, 0.05, 0.05]);
  const speakerGrilleMat = makeMaterial('bs_speaker_grille_mat', '#2c3036');
  const wireMat = makeMaterial('bs_speaker_wire_mat', '#101215', '#171a1f', [0.06, 0.06, 0.06]);
  const doorAudMat = makeMaterial('bs_door_aud_mat', '#432520');
  const doorBoothMat = makeMaterial('bs_door_booth_mat', '#2a2d33');
  const doorDressingMat = makeMaterial('bs_door_dressing_mat', '#3b291f');
  const storageFrameMat = makeMaterial('bs_storage_frame_mat', '#251d18');
  const storageMeshMat = makeMaterial('bs_storage_slat_mat', '#1c1d21');
  const brassMat = makeMaterial('bs_brass_mat', '#a88446', null, [0.18, 0.14, 0.08]);
  const keyBookMat = makeMaterial('bs_key_book_mat', '#5c3127');
  const paperMat = makeMaterial('bs_paper_mat', '#dccaa0', '#241d12', [0, 0, 0]);
  const ribbonMat = makeMaterial('bs_ribbon_mat', '#801f26', '#1e0608', [0, 0, 0]);
  const lampShadeMat = makeMaterial('bs_lamp_shade_mat', '#e8c47a', '#cf9f50', [0, 0, 0]);
  const lampStemMat = makeMaterial('bs_lamp_stem_mat', '#332d26');

  // --- Khối bao phòng 7.60 × 6.00 × 3.80 m ---
  const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = BACKSTAGE_CONFIG.bounds;
  const width = xMax - xMin;
  const depth = zMax - zMin;
  const height = yMax - yMin;
  const cx = (xMin + xMax) / 2;
  const cy = (yMin + yMax) / 2;
  const cz = (zMin + zMax) / 2;
  const wh = BACKSTAGE_CONFIG.wainscotHeight;

  makeBox('bs_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, {
    checkCollisions: true,
  });
  makeBox('bs_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, {
    checkCollisions: true,
  });
  makeBox('bs_wall_south', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMin - t / 2 }, wallMat, {
    checkCollisions: true,
  });
  makeBox('bs_wall_north', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMax + t / 2 }, wallMat, {
    checkCollisions: true,
  });
  makeBox('bs_wall_west', { x: t, y: height, z: depth }, { x: xMin - t / 2, y: cy, z: cz }, wallMat, {
    checkCollisions: true,
  });
  makeBox('bs_wall_east', { x: t, y: height, z: depth }, { x: xMax + t / 2, y: cy, z: cz }, wallMat, {
    checkCollisions: true,
  });

  // Lam chân tường ngắt gọn tại 3 cửa + khung kho hậu trường
  const addWainscot = (name, x, z, len, axis) => {
    if (len <= 0.05) return;
    const isX = axis === 'x';
    makeBox(`${name}_panel`, { x: isX ? len : 0.03, y: wh, z: isX ? 0.03 : len }, { x, y: wh / 2, z }, wainscotMat);
    makeBox(`${name}_cap`, { x: isX ? len : 0.055, y: 0.05, z: isX ? 0.055 : len }, { x, y: wh, z }, trimMat, {
      inkEdges: 0.65,
    });
    makeBox(`${name}_base`, { x: isX ? len : 0.04, y: 0.12, z: isX ? 0.04 : len }, { x, y: 0.06, z }, trimMat);
  };
  // Tường Nam (cửa Khán phòng: x ∈ [-0.62, +0.62])
  addWainscot('bs_ws_south_l', (-3.8 - 0.62) / 2, zMin + 0.015, 3.18, 'x');
  addWainscot('bs_ws_south_r', (0.62 + 3.8) / 2, zMin + 0.015, 3.18, 'x');
  // Tường Tây (cửa Phòng điều khiển: z ∈ [1.83, 2.97])
  addWainscot('bs_ws_west_s', xMin + 0.015, 1.83 / 2, 1.83, 'z');
  addWainscot('bs_ws_west_n', xMin + 0.015, (2.97 + 6.0) / 2, 3.03, 'z');
  // Tường Đông (cửa Phòng hóa trang: z ∈ [2.23, 3.37])
  addWainscot('bs_ws_east_s', xMax - 0.015, 2.23 / 2, 2.23, 'z');
  addWainscot('bs_ws_east_n', xMax - 0.015, (3.37 + 6.0) / 2, 2.63, 'z');
  // Tường Bắc (khung kho hậu trường: x ∈ [1.41, 2.69])
  addWainscot('bs_ws_north_l', (-3.8 + 1.41) / 2, zMax - 0.015, 5.21, 'x');
  addWainscot('bs_ws_north_r', (2.69 + 3.8) / 2, zMax - 0.015, 1.11, 'x');

  // Phào trần & 2 dầm thép/gỗ treo dàn đèn áp trần (y = 3.68)
  makeBox('bs_crown_w', { x: 0.08, y: 0.14, z: depth }, { x: xMin + 0.04, y: yMax - 0.07, z: cz }, trimMat, { inkEdges: 0.65 });
  makeBox('bs_crown_e', { x: 0.08, y: 0.14, z: depth }, { x: xMax - 0.04, y: yMax - 0.07, z: cz }, trimMat, { inkEdges: 0.65 });
  makeBox('bs_crown_s', { x: width, y: 0.14, z: 0.08 }, { x: cx, y: yMax - 0.07, z: zMin + 0.04 }, trimMat, { inkEdges: 0.65 });
  makeBox('bs_crown_n', { x: width, y: 0.14, z: 0.08 }, { x: cx, y: yMax - 0.07, z: zMax - 0.04 }, trimMat, { inkEdges: 0.65 });
  makeBox('bs_beam_1', { x: width, y: 0.18, z: 0.2 }, { x: cx, y: 3.68, z: 1.9 }, beamMat, { inkEdges: 0.72 });
  makeBox('bs_beam_2', { x: width, y: 0.18, z: 0.2 }, { x: cx, y: 3.68, z: 4.1 }, beamMat, { inkEdges: 0.72 });

  // 2 chao đèn treo trần tương ứng 2 PointLight (trang trí, không va chạm/pickable)
  const addPendant = (name, pos) => {
    const stem = CreateCylinder(`${name}_stem`, { diameter: 0.04, height: Math.max(0.12, yMax - pos.y), tessellation: 10 }, scene);
    stem.position.set(pos.x, (yMax + pos.y) / 2, pos.z);
    stem.material = lampStemMat;
    stem.checkCollisions = false;
    stem.isPickable = false;
    track(stem);

    const shade = CreateCylinder(
      `${name}_shade`,
      { diameterTop: 0.14, diameterBottom: 0.36, height: 0.11, tessellation: 12 },
      scene
    );
    shade.position.set(pos.x, pos.y + 0.02, pos.z);
    shade.material = lampShadeMat;
    shade.checkCollisions = false;
    shade.isPickable = false;
    track(shade);
  };
  addPendant('bs_pendant_work', BACKSTAGE_CONFIG.workLight);
  addPendant('bs_pendant_storage', BACKSTAGE_CONFIG.storageLight);

  // --- Nội thất phụ: kệ đạo cụ vách Tây & cụm thùng/phông góc Đông-Nam ---
  {
    const sh = BACKSTAGE_CONFIG.propShelf;
    const shelfCollider = makeBox(
      'bs_prop_shelf_collider',
      { x: sh.width, y: sh.height, z: sh.depth },
      { x: sh.x, y: sh.height / 2, z: sh.z },
      woodCabMat,
      { checkCollisions: true }
    );
    shelfCollider.isVisible = false;

    for (const [dx, dz] of [
      [-sh.width / 2 + 0.03, -sh.depth / 2 + 0.03],
      [sh.width / 2 - 0.03, -sh.depth / 2 + 0.03],
      [-sh.width / 2 + 0.03, sh.depth / 2 - 0.03],
      [sh.width / 2 - 0.03, sh.depth / 2 - 0.03],
    ]) {
      makeBox(`bs_shelf_post_${dx > 0 ? 'e' : 'w'}_${dz > 0 ? 'n' : 's'}`, { x: 0.055, y: sh.height, z: 0.055 }, { x: sh.x + dx, y: sh.height / 2, z: sh.z + dz }, trimMat, {
        inkEdges: 0.65,
      });
    }
    for (const sy of [0.22, 0.92, 1.62]) {
      makeBox(`bs_shelf_board_${Math.round(sy * 100)}`, { x: sh.width, y: 0.045, z: sh.depth }, { x: sh.x, y: sy, z: sh.z }, woodCabMat, {
        inkEdges: 0.65,
      });
    }
    makeBox('bs_shelf_box_a', { x: 0.36, y: 0.3, z: 0.44 }, { x: sh.x + 0.02, y: 0.39, z: sh.z - 0.34 }, crateMat, { inkEdges: 0.6 });
    makeBox('bs_shelf_box_b', { x: 0.32, y: 0.24, z: 0.36 }, { x: sh.x + 0.04, y: 1.06, z: sh.z + 0.25 }, crateDarkMat, { inkEdges: 0.6 });
    const roll = CreateCylinder('bs_shelf_backdrop_roll', { diameter: 0.16, height: 1.25, tessellation: 12 }, scene);
    roll.rotation.x = Math.PI / 2;
    roll.position.set(sh.x + 0.05, 1.72, sh.z - 0.05);
    roll.material = backdropRollMat;
    roll.checkCollisions = false;
    roll.isPickable = false;
    track(roll);
  }

  // Cụm thùng gỗ & tấm phông dựng góc Đông-Nam (tránh bs_from_dressing & bs_from_auditorium)
  makeBox('bs_crate_se_1', { x: 0.85, y: 0.62, z: 0.72 }, { x: 2.95, y: 0.31, z: 0.85 }, crateMat, {
    checkCollisions: true,
    inkEdges: 0.7,
  });
  makeBox('bs_crate_se_2', { x: 0.54, y: 0.42, z: 0.5 }, { x: 2.88, y: 0.83, z: 0.8 }, crateDarkMat, {
    checkCollisions: true,
    inkEdges: 0.65,
  });
  const flatPanel = makeBox('bs_backdrop_flat', { x: 0.08, y: 2.15, z: 1.15 }, { x: 3.55, y: 1.075, z: 0.85 }, backdropRollMat, {
    checkCollisions: true,
    inkEdges: 0.7,
  });
  flatPanel.rotation.z = 0.08;

  // --- Hotspot 1: bs_propbox (Tủ đạo cụ + vệt vuông sạch bụi + hộp đạo cụ + loa nhỏ + nhánh dây loa) ---
  {
    const id = 'bs_propbox';
    const label = 'Hộp đạo cụ & Dấu bụi';
    const promptText = 'Kiểm tra hộp đạo cụ & dấu bụi';
    const cab = BACKSTAGE_CONFIG.propCabinet;
    const topY = cab.height;

    tagInteractable(
      makeBox('bs_prop_cabinet', { x: cab.width, y: cab.height, z: cab.depth }, { x: cab.x, y: cab.y, z: cab.z }, woodCabMat, {
        checkCollisions: true,
        inkEdges: 0.75,
      }),
      id,
      label,
      promptText
    );
    // Mặt nóc phủ bụi dày và vệt vuông sạch bụi sắc mép (ev_prop_dust) ở nửa phải
    tagInteractable(
      makeBox('bs_prop_dust_layer', { x: cab.width - 0.04, y: 0.012, z: cab.depth - 0.04 }, { x: cab.x, y: topY + 0.006, z: cab.z }, dustTopMat),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox('bs_prop_clean_mark', { x: 0.26, y: 0.008, z: 0.24 }, { x: cab.x + 0.34, y: topY + 0.014, z: cab.z - 0.04 }, cleanMarkMat, {
        inkEdges: 0.75,
      }),
      id,
      label,
      promptText
    );

    // Hộp đạo cụ mở hé ở nửa trái mặt tủ + loa nhỏ giấu bên trong
    const bx = cab.x - 0.34;
    const bz = cab.z - 0.04;
    tagInteractable(
      makeBox(id, { x: 0.56, y: 0.34, z: 0.44 }, { x: bx, y: topY + 0.17, z: bz }, crateMat, { inkEdges: 0.72 }),
      id,
      label,
      promptText
    );
    const lid = makeBox(`${id}_lid`, { x: 0.58, y: 0.04, z: 0.44 }, { x: bx, y: topY + 0.46, z: bz + 0.17 }, crateDarkMat, {
      inkEdges: 0.68,
    });
    lid.rotation.x = -0.92;
    tagInteractable(lid, id, label, promptText);

    tagInteractable(
      makeBox(`${id}_speaker`, { x: 0.18, y: 0.14, z: 0.14 }, { x: bx - 0.02, y: topY + 0.37, z: bz }, speakerBodyMat, {
        inkEdges: 0.65,
      }),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox(`${id}_speaker_grille`, { x: 0.14, y: 0.1, z: 0.02 }, { x: bx - 0.02, y: topY + 0.37, z: bz - 0.075 }, speakerGrilleMat),
      id,
      label,
      promptText
    );

    // Nhánh dây loa đen mới chạy từ mép tường Nam-Tây dọc chân tường Tây vào loa trong hộp đạo cụ
    const wirePath = [
      new Vector3(-2.35, 0.025, 0.06),
      new Vector3(-3.35, 0.025, 0.55),
      new Vector3(-3.72, 0.025, 1.45),
      new Vector3(-3.72, 0.025, 3.65),
      new Vector3(-3.72, 0.025, 5.25),
      new Vector3(-3.1, 0.025, 5.6),
      new Vector3(-3.04, 0.55, 5.56),
      new Vector3(-2.98, topY + 0.06, 5.54),
      new Vector3(-2.82, topY + 0.36, 5.53),
      new Vector3(bx - 0.09, topY + 0.37, bz),
    ];
    const wireTube = CreateTube(`${id}_wire`, { path: wirePath, radius: 0.015, tessellation: 8 }, scene);
    wireTube.material = wireMat;
    wireTube.checkCollisions = false;
    tagInteractable(track(wireTube), id, label, promptText);
    interactables.push({ id, label });
  }

  // --- Hotspot 2: bs_keycabinet (Tủ giao chìa khóa + kệ hẹp + sổ giao chìa ev_key_log) ---
  {
    const id = 'bs_keycabinet';
    const label = 'Tủ giao chìa khóa';
    const promptText = 'Xem tủ & sổ giao chìa khóa';
    const kc = BACKSTAGE_CONFIG.keyCabinet;

    tagInteractable(
      makeBox(id, { x: kc.width, y: kc.height, z: kc.depth }, { x: kc.x, y: kc.y, z: kc.z }, woodCabMat, {
        inkEdges: 0.72,
      }),
      id,
      label,
      promptText
    );
    const door = makeBox(`${id}_door`, { x: 0.34, y: 0.8, z: 0.04 }, { x: kc.x - 0.44, y: kc.y, z: kc.z - 0.18 }, crateDarkMat, {
      inkEdges: 0.65,
    });
    door.rotation.y = 0.9;
    tagInteractable(door, id, label, promptText);

    // Móc chìa đồng bên trong tủ
    for (const rowY of [kc.y + 0.2, kc.y - 0.05]) {
      for (const colX of [kc.x - 0.18, kc.x, kc.x + 0.18]) {
        tagInteractable(
          makeBox(`${id}_hook_${Math.round(rowY * 100)}_${Math.round(colX * 100)}`, { x: 0.03, y: 0.09, z: 0.03 }, { x: colX, y: rowY, z: kc.z - 0.12 }, brassMat),
          id,
          label,
          promptText
        );
      }
    }

    // Bàn/kệ hẹp bên dưới đặt sổ giao chìa khóa mở (ev_key_log)
    tagInteractable(
      makeBox(`${id}_shelf`, { x: 0.86, y: 0.06, z: 0.34 }, { x: kc.x, y: 0.96, z: 5.76 }, woodCabMat, {
        checkCollisions: true,
        inkEdges: 0.68,
      }),
      id,
      label,
      promptText
    );
    makeBox(`${id}_leg_l`, { x: 0.06, y: 0.93, z: 0.28 }, { x: kc.x - 0.36, y: 0.465, z: 5.76 }, trimMat, {
      checkCollisions: true,
    });
    makeBox(`${id}_leg_r`, { x: 0.06, y: 0.93, z: 0.28 }, { x: kc.x + 0.36, y: 0.465, z: 5.76 }, trimMat, {
      checkCollisions: true,
    });
    tagInteractable(
      makeBox('ev_key_log_cover', { x: 0.38, y: 0.025, z: 0.25 }, { x: kc.x + 0.04, y: 1.003, z: 5.75 }, keyBookMat, {
        inkEdges: 0.6,
      }),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox('ev_key_log_pages', { x: 0.34, y: 0.014, z: 0.21 }, { x: kc.x + 0.04, y: 1.022, z: 5.75 }, paperMat),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox('ev_key_log_ribbon', { x: 0.02, y: 0.018, z: 0.22 }, { x: kc.x + 0.04, y: 1.026, z: 5.75 }, ribbonMat),
      id,
      label,
      promptText
    );
    interactables.push({ id, label });
  }

  // --- Hotspot 3: bs_storage (Kho hậu trường khóa bằng ổ khóa đồng cho tới khi confronted_khoa) ---
  const storageMeshes = [];
  let storagePadlock = null;
  {
    const id = 'bs_storage';
    const label = 'Kho hậu trường';
    const st = BACKSTAGE_CONFIG.storage;
    const addStorage = (mesh) => {
      tagInteractable(mesh, id, label, 'Kho hậu trường (Đang khóa)');
      storageMeshes.push(mesh);
      return mesh;
    };

    addStorage(
      makeBox(`${id}_frame`, { x: st.width + 0.18, y: st.height + 0.1, z: 0.1 }, { x: st.x, y: (st.height + 0.1) / 2, z: st.z }, storageFrameMat, {
        inkEdges: 0.78,
      })
    );
    addStorage(
      makeBox(id, { x: st.width, y: st.height, z: 0.06 }, { x: st.x, y: st.y, z: st.z - 0.02 }, storageMeshMat, {
        inkEdges: 0.65,
      })
    );
    for (const bxOff of [-0.3, 0, 0.3]) {
      addStorage(
        makeBox(`${id}_bar_${Math.round(bxOff * 100)}`, { x: 0.045, y: st.height - 0.1, z: 0.08 }, { x: st.x + bxOff, y: st.y, z: st.z - 0.04 }, beamMat)
      );
    }
    addStorage(
      makeBox(`${id}_cross`, { x: st.width, y: 0.07, z: 0.085 }, { x: st.x, y: 1.12, z: st.z - 0.045 }, storageFrameMat, {
        inkEdges: 0.65,
      })
    );
    storagePadlock = addStorage(
      makeBox(`${id}_padlock`, { x: 0.09, y: 0.11, z: 0.06 }, { x: st.x - 0.34, y: 1.04, z: st.z - 0.08 }, brassMat, {
        inkEdges: 0.65,
      })
    );
    interactables.push({ id, label });
  }

  // --- Hotspot 4: bs_wall_speaker (Loa tường vách Đông, đã ngắt nguồn) ---
  {
    const id = 'bs_wall_speaker';
    const label = 'Loa tường';
    const promptText = 'Kiểm tra loa tường';
    const ws = BACKSTAGE_CONFIG.wallSpeaker;

    const spkBox = makeBox(id, { x: 0.24, y: 0.34, z: 0.28 }, { x: ws.x, y: ws.y, z: ws.z }, speakerBodyMat, {
      inkEdges: 0.72,
    });
    spkBox.rotation.z = 0.14;
    tagInteractable(spkBox, id, label, promptText);

    const grille = makeBox(`${id}_grille`, { x: 0.03, y: 0.26, z: 0.22 }, { x: ws.x - 0.125, y: ws.y - 0.015, z: ws.z }, speakerGrilleMat);
    grille.rotation.z = 0.14;
    tagInteractable(grille, id, label, promptText);

    tagInteractable(
      makeBox(`${id}_mount`, { x: 0.08, y: 0.18, z: 0.12 }, { x: ws.x + 0.12, y: ws.y + 0.06, z: ws.z }, beamMat),
      id,
      label,
      promptText
    );
    // Ống gen dọc và đầu dây nguồn rời (ngắt nguồn) trong tầm raycast 3.0 m
    const conduitPath = [
      new Vector3(ws.x + 0.08, ws.y - 0.16, ws.z + 0.06),
      new Vector3(ws.x + 0.11, 1.92, ws.z + 0.08),
      new Vector3(ws.x + 0.11, 1.54, ws.z + 0.08),
      new Vector3(ws.x + 0.06, 1.38, ws.z + 0.15),
    ];
    const conduit = CreateTube(`${id}_unplugged_wire`, { path: conduitPath, radius: 0.014, tessellation: 8 }, scene);
    conduit.material = wireMat;
    conduit.checkCollisions = false;
    tagInteractable(track(conduit), id, label, promptText);

    tagInteractable(
      makeBox(`${id}_plug`, { x: 0.045, y: 0.07, z: 0.045 }, { x: ws.x + 0.06, y: 1.35, z: ws.z + 0.15 }, brassMat),
      id,
      label,
      promptText
    );
    interactables.push({ id, label });
  }

  // --- Helper dựng 3 cửa chuyển cảnh theo js/3d/doors.js ---
  const doorMeshesById = {
    door_bs_to_booth: [],
    door_bs_to_dressing: [],
  };

  const buildDoor = (id, label, promptText, cfg, leafMat, axis) => {
    const isSouth = axis === 'south';
    const frameSize = isSouth
      ? { x: cfg.width + 0.18, y: cfg.height + 0.1, z: 0.08 }
      : { x: 0.08, y: cfg.height + 0.1, z: cfg.width + 0.18 };
    const leafSize = isSouth
      ? { x: cfg.width, y: cfg.height, z: 0.05 }
      : { x: 0.05, y: cfg.height, z: cfg.width };
    const inwardSign = axis === 'west' ? 1 : axis === 'east' ? -1 : 1;
    const leafPos = isSouth
      ? { x: cfg.x, y: cfg.y, z: cfg.z + 0.03 }
      : { x: cfg.x + inwardSign * 0.03, y: cfg.y, z: cfg.z };
    const handlePos = isSouth
      ? { x: cfg.x + 0.36, y: 1.0, z: cfg.z + 0.075 }
      : { x: cfg.x + inwardSign * 0.075, y: 1.0, z: cfg.z - 0.32 };

    const parts = [
      makeBox(`${id}_frame`, frameSize, { x: cfg.x, y: (cfg.height + 0.1) / 2, z: cfg.z }, trimMat, { inkEdges: 0.75 }),
      makeBox(id, leafSize, leafPos, leafMat, { inkEdges: 0.7 }),
      makeBox(`${id}_handle`, { x: 0.05, y: 0.05, z: 0.05 }, handlePos, brassMat),
    ];
    for (const part of parts) tagInteractable(part, id, label, promptText);
    if (doorMeshesById[id]) doorMeshesById[id].push(...parts);
    interactables.push({ id, label });
  };

  buildDoor('door_bs_to_aud', 'Cửa về Khán phòng', 'Quay lại Khán phòng', BACKSTAGE_CONFIG.doors.auditorium, doorAudMat, 'south');
  buildDoor('door_bs_to_booth', 'Cửa Phòng điều khiển', 'Cửa Phòng điều khiển (Đang khóa)', BACKSTAGE_CONFIG.doors.booth, doorBoothMat, 'west');
  buildDoor('door_bs_to_dressing', 'Cửa Phòng hóa trang', 'Cửa Phòng hóa trang (Đang khóa)', BACKSTAGE_CONFIG.doors.dressing, doorDressingMat, 'east');

  const syncState = ({ storageUnlocked = false, boothUnlocked = false, dressingUnlocked = false } = {}) => {
    const storagePrompt = storageUnlocked ? 'Kiểm tra Kho hậu trường' : 'Kho hậu trường (Đang khóa)';
    for (const mesh of storageMeshes) {
      if (mesh.metadata) mesh.metadata.promptText = storagePrompt;
    }
    if (storagePadlock) storagePadlock.setEnabled(!storageUnlocked);

    const boothPrompt = boothUnlocked ? 'Mở cửa Phòng điều khiển' : 'Cửa Phòng điều khiển (Đang khóa)';
    for (const mesh of doorMeshesById.door_bs_to_booth) {
      if (mesh.metadata) mesh.metadata.promptText = boothPrompt;
    }

    const dressingPrompt = dressingUnlocked ? 'Mở cửa Phòng hóa trang' : 'Cửa Phòng hóa trang (Đang khóa)';
    for (const mesh of doorMeshesById.door_bs_to_dressing) {
      if (mesh.metadata) mesh.metadata.promptText = dressingPrompt;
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
    for (const mat of materials) mat.dispose();
    for (const light of lights) light.dispose();
    root.dispose();
  };

  return {
    id: 'backstage',
    root,
    interactables,
    lights: {
      ambient,
      workLight,
      storageLight,
    },
    syncState,
    dispose,
  };
}
