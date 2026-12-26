// Phòng điều khiển 3D greybox (màu phẳng mờ, chưa dùng texture .webp).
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
const INK_EDGE_COLOR = Color4.FromHexString('#121014FF');

export function createBoothRoom(scene, options = {}) {
  const root = new TransformNode('room_booth', scene);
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
  scene.fogDensity = 0.026;
  scene.fogColor = BOOTH_FOG.clone();
  scene.clearColor = BOOTH_CLEAR.clone();

  const track = (mesh, parent = root) => {
    mesh.parent = parent;
    meshes.push(mesh);
    return mesh;
  };

  const makeMaterial = (name, hex, emissiveHex = null, specularRgb = [0.01, 0.01, 0.01], alpha = 1) => {
    const mat = new StandardMaterial(name, scene);
    mat.diffuseColor = Color3.FromHexString(hex);
    if (emissiveHex) mat.emissiveColor = Color3.FromHexString(emissiveHex);
    mat.specularColor = new Color3(...specularRgb);
    mat.maxSimultaneousLights = 4;
    if (alpha < 1) {
      mat.alpha = alpha;
    }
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
  const ambient = new HemisphericLight('booth_ambient', new Vector3(0.05, 1, -0.15), scene);
  ambient.intensity = 0.24;
  ambient.diffuse = Color3.FromHexString('#4b5460');
  ambient.groundColor = Color3.FromHexString('#15161a');
  lights.push(ambient);

  const consoleLight = new PointLight(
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

  const panelLight = new PointLight(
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

  // Vật liệu màu phẳng mờ tông phòng kỹ thuật tối.
  const floorMat = makeMaterial('booth_floor_mat', '#232428');
  const ceilingMat = makeMaterial('booth_ceiling_mat', '#141519');
  const wallMat = makeMaterial('booth_wall_mat', '#292c32');
  const wainscotMat = makeMaterial('booth_wainscot_mat', '#1c1e23');
  const trimMat = makeMaterial('booth_trim_mat', '#14161a');
  const beamMat = makeMaterial('booth_beam_mat', '#1f2228');
  const glassMat = makeMaterial('booth_obs_glass_mat', '#1c2633', '#070b10', [0.04, 0.05, 0.06], 0.22);
  const consoleBodyMat = makeMaterial('booth_console_body_mat', '#2b2d33');
  const consoleDeckMat = makeMaterial('booth_console_deck_mat', '#1f2228');
  const consoleTrimMat = makeMaterial('booth_console_trim_mat', '#3e352d');
  const drawerWoodMat = makeMaterial('booth_drawer_mat', '#382a20');
  const brassMat = makeMaterial('booth_brass_mat', '#a88446', null, [0.16, 0.13, 0.07]);
  const steelMat = makeMaterial('booth_steel_mat', '#2c323b');
  const switchOffMat = makeMaterial('booth_switch_off_mat', '#7a2522', '#260908', [0, 0, 0]);
  const warningMat = makeMaterial('booth_warning_mat', '#a87d2f', '#241907', [0, 0, 0]);
  const paperMat = makeMaterial('booth_paper_mat', '#d9c79f', '#241d12', [0, 0, 0]);
  const logCoverMat = makeMaterial('booth_log_cover_mat', '#5a2d25');
  const rackMat = makeMaterial('booth_rack_mat', '#22262e');
  const rackStripMat = makeMaterial('booth_rack_strip_mat', '#3b424e');
  const stoolMat = makeMaterial('booth_stool_mat', '#352620');
  const doorBsMat = makeMaterial('booth_door_bs_mat', '#383029');
  const doorAudMat = makeMaterial('booth_door_aud_mat', '#3e2320');
  const wireMat = makeMaterial('booth_wire_mat', '#111317', '#16191f', [0.04, 0.04, 0.04]);
  const dustCleanMat = makeMaterial('booth_timer_clean_mat', '#393d45');
  const ledRedMat = makeMaterial('booth_led_red_mat', '#8a2a24', '#3a0e0c', [0, 0, 0]);
  const statusLockedMat = makeMaterial('booth_status_locked_mat', '#8e322a', '#3d100d', [0, 0, 0]);
  const statusSolvedMat = makeMaterial('booth_status_solved_mat', '#4d8c68', '#1b3d2b', [0, 0, 0]);
  const cueMoonMat = makeMaterial('booth_cue_moon_mat', '#5b83a1', '#1a2a38', [0, 0, 0]);
  const cueDoorMat = makeMaterial('booth_cue_door_mat', '#c29855', '#342710', [0, 0, 0]);
  const cueTrainMat = makeMaterial('booth_cue_train_mat', '#8f4739', '#2b120e', [0, 0, 0]);
  const cueDarkMat = makeMaterial('booth_cue_dark_mat', '#1c1e24', null, [0, 0, 0]);
  const lampShadeConsoleMat = makeMaterial('booth_lamp_console_mat', '#e8c47a', '#cf9f50', [0, 0, 0]);
  const lampShadePanelMat = makeMaterial('booth_lamp_panel_mat', '#b8d0e0', '#5f7b90', [0, 0, 0]);
  const lampStemMat = makeMaterial('booth_lamp_stem_mat', '#292d34');
  // Proxy Khán phòng mờ/tối phía ngoài ô kính Bắc (emissive dịu, không thêm đèn)
  const proxyShellMat = makeMaterial('booth_proxy_shell_mat', '#111015', '#0d0c11', [0, 0, 0]);
  const proxyFloorMat = makeMaterial('booth_proxy_floor_mat', '#201c1c', '#161314', [0, 0, 0]);
  const proxyAisleMat = makeMaterial('booth_proxy_aisle_mat', '#7a2831', '#5c1e26', [0, 0, 0]);
  const proxySeatMat = makeMaterial('booth_proxy_seat_mat', '#3b1a23', '#2a1219', [0, 0, 0]);
  const proxySeatCapMat = makeMaterial('booth_proxy_seat_cap_mat', '#6e4e35', '#4c3523', [0, 0, 0]);
  const proxyStageMat = makeMaterial('booth_proxy_stage_mat', '#342822', '#271e19', [0, 0, 0]);
  const proxyCurtainMat = makeMaterial('booth_proxy_curtain_mat', '#5a1b23', '#45141b', [0, 0, 0]);
  const proxyLipMat = makeMaterial('booth_proxy_lip_mat', '#70583c', '#52402b', [0, 0, 0]);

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

  makeBox('booth_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, {
    checkCollisions: true,
  });
  makeBox('booth_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, {
    checkCollisions: true,
  });
  makeBox('booth_wall_south', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMin - t / 2 }, wallMat, {
    checkCollisions: true,
  });
  makeBox('booth_wall_west', { x: t, y: height, z: depth }, { x: xMin - t / 2, y: cy, z: cz }, wallMat, {
    checkCollisions: true,
  });
  makeBox('booth_wall_east', { x: t, y: height, z: depth }, { x: xMax + t / 2, y: cy, z: cz }, wallMat, {
    checkCollisions: true,
  });

  // Vách Bắc chừa ô kính quan sát nhìn xuống Khán phòng (x ∈ [-1.9, +1.9], y ∈ [1.15, 2.40])
  const northZ = zMax + t / 2;
  makeBox('booth_north_sill', { x: width + t * 2, y: win.yMin, z: t }, { x: cx, y: win.yMin / 2, z: northZ }, wallMat, {
    checkCollisions: true,
  });
  makeBox(
    'booth_north_lintel',
    { x: width + t * 2, y: yMax - win.yMax, z: t },
    { x: cx, y: (win.yMax + yMax) / 2, z: northZ },
    wallMat,
    { checkCollisions: true }
  );
  const winMidY = (win.yMin + win.yMax) / 2;
  const winH = win.yMax - win.yMin;
  makeBox(
    'booth_north_pier_w',
    { x: win.xMin - (xMin - t), y: winH, z: t },
    { x: (xMin - t + win.xMin) / 2, y: winMidY, z: northZ },
    wallMat,
    { checkCollisions: true }
  );
  makeBox(
    'booth_north_pier_e',
    { x: xMax + t - win.xMax, y: winH, z: t },
    { x: (win.xMax + xMax + t) / 2, y: winMidY, z: northZ },
    wallMat,
    { checkCollisions: true }
  );

  // Khung ô kính & tấm kính tối mờ (chặn va chạm, không pickable)
  const winW = win.xMax - win.xMin;
  makeBox('booth_win_frame_b', { x: winW + 0.14, y: 0.08, z: 0.24 }, { x: cx, y: win.yMin, z: zMax + 0.06 }, trimMat, {
    inkEdges: 0.72,
  });
  makeBox('booth_win_frame_t', { x: winW + 0.14, y: 0.08, z: 0.24 }, { x: cx, y: win.yMax, z: zMax + 0.06 }, trimMat, {
    inkEdges: 0.72,
  });
  makeBox('booth_win_frame_w', { x: 0.08, y: winH, z: 0.24 }, { x: win.xMin, y: winMidY, z: zMax + 0.06 }, trimMat, {
    inkEdges: 0.72,
  });
  makeBox('booth_win_frame_e', { x: 0.08, y: winH, z: 0.24 }, { x: win.xMax, y: winMidY, z: zMax + 0.06 }, trimMat, {
    inkEdges: 0.72,
  });
  makeBox('booth_obs_glass', { x: winW - 0.04, y: winH - 0.04, z: 0.03 }, { x: cx, y: winMidY, z: zMax + 0.08 }, glassMat, {
    checkCollisions: true,
    isPickable: false,
  });

  // --- Proxy Khán phòng mờ/tối phía ngoài ô kính Bắc (nhìn rõ từ pitch = 0°, không thêm đèn) ---
  makeBox('booth_proxy_back', { x: 10.0, y: 6.2, z: 0.16 }, { x: 0, y: 1.8, z: 12.2 }, proxyShellMat);
  makeBox('booth_proxy_side_w', { x: 0.16, y: 6.2, z: 8.0 }, { x: -4.92, y: 1.8, z: 8.2 }, proxyShellMat);
  makeBox('booth_proxy_side_e', { x: 0.16, y: 6.2, z: 8.0 }, { x: 4.92, y: 1.8, z: 8.2 }, proxyShellMat);
  makeBox('booth_proxy_ceil', { x: 10.0, y: 0.16, z: 8.0 }, { x: 0, y: 4.82, z: 8.2 }, proxyShellMat);
  makeBox('booth_proxy_floor', { x: 9.2, y: 0.12, z: 5.6 }, { x: 0, y: 0.7, z: 7.2 }, proxyFloorMat);
  makeBox('booth_proxy_aisle', { x: 1.48, y: 0.02, z: 5.0 }, { x: 0, y: 0.77, z: 7.1 }, proxyAisleMat);

  for (const rz of [6.2, 7.2, 8.2]) {
    const tag = Math.round(rz * 10);
    makeBox(`booth_proxy_row_l_${tag}`, { x: 2.6, y: 0.44, z: 0.36 }, { x: -2.06, y: 0.98, z: rz }, proxySeatMat, { inkEdges: 0.6 });
    makeBox(`booth_proxy_row_r_${tag}`, { x: 2.6, y: 0.44, z: 0.36 }, { x: 2.06, y: 0.98, z: rz }, proxySeatMat, { inkEdges: 0.6 });
    makeBox(`booth_proxy_row_cap_l_${tag}`, { x: 2.6, y: 0.055, z: 0.1 }, { x: -2.06, y: 1.225, z: rz + 0.12 }, proxySeatCapMat);
    makeBox(`booth_proxy_row_cap_r_${tag}`, { x: 2.6, y: 0.055, z: 0.1 }, { x: 2.06, y: 1.225, z: rz + 0.12 }, proxySeatCapMat);
  }
  makeBox('booth_proxy_stage', { x: 8.8, y: 0.62, z: 2.6 }, { x: 0, y: 1.07, z: 10.85 }, proxyStageMat);
  makeBox('booth_proxy_stage_lip', { x: 8.8, y: 0.075, z: 0.1 }, { x: 0, y: 1.38, z: 9.55 }, proxyLipMat);
  makeBox('booth_proxy_curtain_l', { x: 1.65, y: 3.3, z: 0.14 }, { x: -2.95, y: 3.03, z: 9.9 }, proxyCurtainMat);
  makeBox('booth_proxy_curtain_r', { x: 1.65, y: 3.3, z: 0.14 }, { x: 2.95, y: 3.03, z: 9.9 }, proxyCurtainMat);
  makeBox('booth_proxy_prosc_beam', { x: 9.0, y: 0.8, z: 0.24 }, { x: 0, y: 3.95, z: 9.8 }, proxyShellMat);

  // Lam chân tường ngắt gọn tại 2 cửa
  const addWainscot = (name, x, z, len, axis) => {
    if (len <= 0.05) return;
    const isX = axis === 'x';
    makeBox(`${name}_panel`, { x: isX ? len : 0.03, y: wh, z: isX ? 0.03 : len }, { x, y: wh / 2, z }, wainscotMat);
    makeBox(`${name}_cap`, { x: isX ? len : 0.055, y: 0.045, z: isX ? 0.055 : len }, { x, y: wh, z }, trimMat, {
      inkEdges: 0.65,
    });
    makeBox(`${name}_base`, { x: isX ? len : 0.04, y: 0.11, z: isX ? 0.04 : len }, { x, y: 0.055, z }, trimMat);
  };
  // Tường Bắc (dưới bậu kính)
  addWainscot('booth_ws_north', cx, zMax - 0.015, width, 'x');
  // Tường Tây
  addWainscot('booth_ws_west', xMin + 0.015, cz, depth, 'z');
  // Tường Đông (cửa Hậu trường: z ∈ [0.88, 2.02])
  addWainscot('booth_ws_east_s', xMax - 0.015, 0.88 / 2, 0.88, 'z');
  addWainscot('booth_ws_east_n', xMax - 0.015, (2.02 + 4.2) / 2, 2.18, 'z');
  // Tường Nam (cửa Khán phòng: x ∈ [-0.12, +1.02])
  addWainscot('booth_ws_south_l', (-2.4 - 0.12) / 2, zMin + 0.015, 2.28, 'x');
  addWainscot('booth_ws_south_r', (1.02 + 2.4) / 2, zMin + 0.015, 1.38, 'x');

  // Phào trần & 2 dầm kỹ thuật treo trần
  makeBox('booth_crown_w', { x: 0.08, y: 0.12, z: depth }, { x: xMin + 0.04, y: yMax - 0.06, z: cz }, trimMat, { inkEdges: 0.65 });
  makeBox('booth_crown_e', { x: 0.08, y: 0.12, z: depth }, { x: xMax - 0.04, y: yMax - 0.06, z: cz }, trimMat, { inkEdges: 0.65 });
  makeBox('booth_crown_s', { x: width, y: 0.12, z: 0.08 }, { x: cx, y: yMax - 0.06, z: zMin + 0.04 }, trimMat, { inkEdges: 0.65 });
  makeBox('booth_crown_n', { x: width, y: 0.12, z: 0.08 }, { x: cx, y: yMax - 0.06, z: zMax - 0.04 }, trimMat, { inkEdges: 0.65 });
  makeBox('booth_beam_1', { x: width, y: 0.14, z: 0.16 }, { x: cx, y: 2.82, z: 1.4 }, beamMat, { inkEdges: 0.68 });
  makeBox('booth_beam_2', { x: width, y: 0.14, z: 0.16 }, { x: cx, y: 2.82, z: 2.8 }, beamMat, { inkEdges: 0.68 });

  // 2 chao đèn treo trần tương ứng 2 PointLight
  const addPendant = (name, pos, shadeMat) => {
    const stem = CreateCylinder(`${name}_stem`, { diameter: 0.035, height: Math.max(0.12, yMax - pos.y), tessellation: 10 }, scene);
    stem.position.set(pos.x, (yMax + pos.y) / 2, pos.z);
    stem.material = lampStemMat;
    stem.checkCollisions = false;
    stem.isPickable = false;
    track(stem);

    const shade = CreateCylinder(
      `${name}_shade`,
      { diameterTop: 0.12, diameterBottom: 0.3, height: 0.1, tessellation: 12 },
      scene
    );
    shade.position.set(pos.x, pos.y + 0.02, pos.z);
    shade.material = shadeMat;
    shade.checkCollisions = false;
    shade.isPickable = false;
    track(shade);
  };
  addPendant('booth_pendant_console', BOOTH_CONFIG.consoleLight, lampShadeConsoleMat);
  addPendant('booth_pendant_panel', BOOTH_CONFIG.panelLight, lampShadePanelMat);

  // --- Nội thất phụ: tủ rack âm thanh góc Tây-Nam & ghế đẩu kỹ thuật viên ---
  {
    const rk = BOOTH_CONFIG.rack;
    makeBox('booth_audio_rack', { x: rk.width, y: rk.height, z: rk.depth }, { x: rk.x, y: rk.y, z: rk.z }, rackMat, {
      checkCollisions: true,
      inkEdges: 0.72,
    });
    for (const ry of [0.35, 0.72, 1.08, 1.4]) {
      makeBox(
        `booth_rack_unit_${Math.round(ry * 100)}`,
        { x: 0.03, y: 0.24, z: rk.depth - 0.12 },
        { x: rk.x + rk.width / 2 + 0.015, y: ry, z: rk.z },
        rackStripMat,
        { inkEdges: 0.55 }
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

  // --- Hotspot 1: bt_console (Bàn điều khiển đèn cue) ---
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

    // Hai hộc chân hai bên chừa hốc giữa cho ngăn bàn cue (bt_drawer)
    makeBox('bt_console_ped_l', { x: 0.56, y: con.height, z: con.depth }, { x: con.x - 0.67, y: con.height / 2, z: con.z }, consoleBodyMat, {
      checkCollisions: true,
      inkEdges: 0.72,
    });
    makeBox('bt_console_ped_r', { x: 0.56, y: con.height, z: con.depth }, { x: con.x + 0.67, y: con.height / 2, z: con.z }, consoleBodyMat, {
      checkCollisions: true,
      inkEdges: 0.72,
    });
    // Khung hậu dưới bàn (đảm bảo raycast/va chạm liền khối ở mặt sau để gắn bt_timer)
    makeBox('bt_console_back_panel', { x: 0.78, y: con.height, z: 0.06 }, { x: con.x, y: con.height / 2, z: con.z + con.depth / 2 - 0.03 }, consoleBodyMat, {
      checkCollisions: true,
      inkEdges: 0.65,
    });
    // Nóc khoang ngăn kéo
    makeBox('bt_console_top_slab', { x: con.width, y: 0.08, z: con.depth }, { x: con.x, y: con.height - 0.04, z: con.z }, consoleTrimMat, {
      checkCollisions: true,
      inkEdges: 0.75,
    });
    // Tấm chắn đáy khoang ngăn kéo
    makeBox('bt_console_mid_shelf', { x: 0.78, y: 0.05, z: con.depth - 0.06 }, { x: con.x, y: 0.41, z: con.z }, consoleBodyMat, {
      checkCollisions: true,
    });

    // Mặt nghiêng điều khiển đèn cue quay về phía Nam (-Z)
    const deck = makeBox(id, { x: con.width - 0.06, y: 0.14, z: 0.64 }, { x: con.x, y: con.height + 0.09, z: con.z + 0.03 }, consoleDeckMat, {
      inkEdges: 0.75,
    });
    deck.rotation.x = -0.24;
    addCon(deck);

    // 4 phím tín hiệu cue (Trăng / Cửa / Tàu / Tắt đèn)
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
        { inkEdges: 0.65 }
      );
      pad.rotation.x = -0.24;
      addCon(pad);
    }

    // Cụm cần gạt dimmer (fader bank) bên phải
    for (let i = 0; i < 4; i++) {
      const fx = con.x + 0.28 + i * 0.13;
      const trackBar = makeBox(`${id}_slot_${i}`, { x: 0.025, y: 0.025, z: 0.26 }, { x: fx, y: con.height + 0.17, z: con.z + 0.02 }, trimMat);
      trackBar.rotation.x = -0.24;
      addCon(trackBar);

      const knob = makeBox(`${id}_knob_${i}`, { x: 0.06, y: 0.045, z: 0.05 }, { x: fx, y: con.height + 0.195, z: con.z - 0.03 + i * 0.04 }, brassMat);
      knob.rotation.x = -0.24;
      addCon(knob);
    }

    // Cần gạt kích hoạt chuỗi cue bên trái
    const leverBase = makeBox(`${id}_lever_base`, { x: 0.14, y: 0.04, z: 0.2 }, { x: con.x - 0.84, y: con.height + 0.16, z: con.z - 0.02 }, steelMat);
    leverBase.rotation.x = -0.24;
    addCon(leverBase);
    const leverStem = makeBox(`${id}_lever_stem`, { x: 0.03, y: 0.16, z: 0.03 }, { x: con.x - 0.84, y: con.height + 0.24, z: con.z - 0.06 }, brassMat);
    leverStem.rotation.x = 0.25;
    addCon(leverStem);

    // Đèn báo trạng thái khóa bàn cue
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

    // Thân ngăn kéo trượt về phía Nam (-Z) khi đã giải câu đố ánh sáng
    addDrawer(makeBox(`${id}_tray_base`, { x: 0.72, y: 0.035, z: 0.44 }, { x: dx, y: dy - 0.095, z: dz + 0.23 }, drawerWoodMat, { parent: drawerRoot }));
    addDrawer(makeBox(`${id}_tray_l`, { x: 0.035, y: 0.18, z: 0.44 }, { x: dx - 0.34, y: dy, z: dz + 0.23 }, drawerWoodMat, { parent: drawerRoot }));
    addDrawer(makeBox(`${id}_tray_r`, { x: 0.035, y: 0.18, z: 0.44 }, { x: dx + 0.34, y: dy, z: dz + 0.23 }, drawerWoodMat, { parent: drawerRoot }));
    addDrawer(makeBox(id, { x: 0.74, y: 0.22, z: 0.045 }, { x: dx, y: dy, z: dz - 0.02 }, drawerWoodMat, { parent: drawerRoot, inkEdges: 0.72 }));
    addDrawer(makeBox(`${id}_handle`, { x: 0.22, y: 0.035, z: 0.045 }, { x: dx, y: dy + 0.015, z: dz - 0.055 }, brassMat, { parent: drawerRoot }));
    drawerLockPlate = addDrawer(
      makeBox(`${id}_lock_plate`, { x: 0.06, y: 0.07, z: 0.02 }, { x: dx, y: dy - 0.05, z: dz - 0.048 }, statusLockedMat, { parent: drawerRoot })
    );

    // Sổ Nhật ký ánh sáng (ev_light_log) nằm gọn bên trong ngăn kéo
    addDrawer(
      makeBox('ev_light_log_cover', { x: 0.36, y: 0.028, z: 0.24 }, { x: dx, y: dy - 0.06, z: dz + 0.16 }, logCoverMat, {
        parent: drawerRoot,
        inkEdges: 0.6,
      })
    );
    addDrawer(
      makeBox('ev_light_log_pages', { x: 0.32, y: 0.016, z: 0.2 }, { x: dx, y: dy - 0.04, z: dz + 0.16 }, paperMat, {
        parent: drawerRoot,
      })
    );
    interactables.push({ id, label });
  }

  // --- Hotspot 3: bt_timer (Bộ hẹn giờ sau bàn điều khiển — ev_timer) ---
  {
    const id = 'bt_timer';
    const label = 'Bộ hẹn giờ sau bàn';
    const promptText = 'Kiểm tra bộ hẹn giờ sau bàn';
    const tm = BOOTH_CONFIG.timer;

    tagInteractable(
      makeBox(id, { x: 0.24, y: 0.14, z: 0.09 }, { x: tm.x, y: tm.y, z: tm.z }, steelMat, { inkEdges: 0.72 }),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox(`${id}_clean_patch`, { x: 0.19, y: 0.09, z: 0.012 }, { x: tm.x - 0.01, y: tm.y + 0.01, z: tm.z + 0.05 }, dustCleanMat),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox(`${id}_led`, { x: 0.1, y: 0.032, z: 0.014 }, { x: tm.x + 0.03, y: tm.y + 0.02, z: tm.z + 0.054 }, ledRedMat),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox(`${id}_bracket`, { x: 0.28, y: 0.04, z: 0.03 }, { x: tm.x, y: tm.y - 0.06, z: tm.z - 0.04 }, trimMat),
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
    timerWire.material = wireMat;
    timerWire.checkCollisions = false;
    tagInteractable(track(timerWire), id, label, promptText);
    interactables.push({ id, label });
  }

  // --- Hotspot 4: bt_power (Tủ cầu dao & Phiếu kiểm tra điện — ev_power_check) ---
  {
    const id = 'bt_power';
    const label = 'Phiếu kiểm tra điện';
    const promptText = 'Kiểm tra tủ điện & phiếu kiểm tra điện';
    const pp = BOOTH_CONFIG.powerPanel;

    tagInteractable(
      makeBox(id, { x: 0.18, y: 0.86, z: 0.72 }, { x: pp.x + 0.04, y: pp.y, z: pp.z }, steelMat, { inkEdges: 0.75 }),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox(`${id}_warning`, { x: 0.02, y: 0.07, z: 0.56 }, { x: pp.x + 0.135, y: pp.y + 0.3, z: pp.z }, warningMat),
      id,
      label,
      promptText
    );
    // Cầu dao chính gạt xuống (tắt nguồn sân khấu)
    const breakerLever = makeBox(`${id}_breaker`, { x: 0.09, y: 0.05, z: 0.12 }, { x: pp.x + 0.16, y: pp.y - 0.02, z: pp.z - 0.16 }, switchOffMat, {
      inkEdges: 0.65,
    });
    breakerLever.rotation.z = 0.55;
    tagInteractable(breakerLever, id, label, promptText);

    // Kẹp bìa & phiếu kiểm tra điện gắn phía trước tủ
    tagInteractable(
      makeBox(`${id}_clipboard`, { x: 0.025, y: 0.32, z: 0.24 }, { x: pp.x + 0.14, y: 1.38, z: pp.z + 0.16 }, drawerWoodMat, {
        inkEdges: 0.6,
      }),
      id,
      label,
      promptText
    );
    tagInteractable(
      makeBox('ev_power_check_sheet', { x: 0.015, y: 0.28, z: 0.2 }, { x: pp.x + 0.155, y: 1.37, z: pp.z + 0.16 }, paperMat),
      id,
      label,
      promptText
    );
    interactables.push({ id, label });
  }

  // --- Helper dựng 2 cửa chuyển cảnh theo js/3d/doors.js ---
  const buildDoor = (id, label, promptText, cfg, leafMat, axis) => {
    const isEast = axis === 'east';
    const frameSize = isEast
      ? { x: 0.08, y: cfg.height + 0.1, z: cfg.width + 0.18 }
      : { x: cfg.width + 0.18, y: cfg.height + 0.1, z: 0.08 };
    const leafSize = isEast
      ? { x: 0.05, y: cfg.height, z: cfg.width }
      : { x: cfg.width, y: cfg.height, z: 0.05 };
    const leafPos = isEast
      ? { x: cfg.x - 0.03, y: cfg.y, z: cfg.z }
      : { x: cfg.x, y: cfg.y, z: cfg.z + 0.03 };
    const handlePos = isEast
      ? { x: cfg.x - 0.075, y: 1.0, z: cfg.z - 0.32 }
      : { x: cfg.x - 0.32, y: 1.0, z: cfg.z + 0.075 };

    const parts = [
      makeBox(`${id}_frame`, frameSize, { x: cfg.x, y: (cfg.height + 0.1) / 2, z: cfg.z }, trimMat, { inkEdges: 0.75 }),
      makeBox(id, leafSize, leafPos, leafMat, { inkEdges: 0.7 }),
      makeBox(`${id}_handle`, { x: 0.05, y: 0.05, z: 0.05 }, handlePos, brassMat),
    ];
    for (const part of parts) tagInteractable(part, id, label, promptText);
    interactables.push({ id, label });
  };

  buildDoor('door_booth_to_bs', 'Cửa về Hậu trường', 'Quay lại Hậu trường', BOOTH_CONFIG.doors.backstage, doorBsMat, 'east');
  buildDoor('door_booth_to_aud', 'Lối xuống Khán phòng', 'Xuống Khán phòng', BOOTH_CONFIG.doors.auditorium, doorAudMat, 'south');

  const syncState = ({ lightSolved = false } = {}) => {
    const solved = Boolean(lightSolved);
    drawerRoot.position.z = solved ? -0.24 : 0;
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
    id: 'booth',
    root,
    interactables,
    lights: {
      ambient,
      consoleLight,
      panelLight,
    },
    syncState,
    dispose,
  };
}
