// Phòng 13 3D greybox (màu phẳng mờ, phòng cụt 3.2 m sau gương nứt Phòng hóa trang).
// Hệ tọa độ tay trái Babylon.js (+X Đông, +Y lên, +Z Bắc).
import { Scene } from '@babylonjs/core/scene';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
// Bắt buộc để Babylon 9 gắn enableEdgesRendering lên AbstractMesh.
import '@babylonjs/core/Rendering/edgesRenderer';

// Chiều sâu 3.20 m (trục Tây -> Đông, +X) theo canon 16.0 m - 12.8 m = 3.2 m.
// Rộng 3.40 m, Cao 3.10 m, dày tường 0.20 m, bàn/gương/vị trí đèn là [GIẢ ĐỊNH].
export const ROOM13_CONFIG = {
  bounds: {
    xMin: 0.0,
    xMax: 3.2,
    yMin: 0.0,
    yMax: 3.1,
    zMin: -1.7,
    zMax: 1.7,
    wallThickness: 0.2,
  },
  wainscotHeight: 1.02,
  door: { x: 0.04, y: 1.06, z: 0.0, width: 1.04, height: 2.12 },
  desk: { x: 2.55, y: 0.0, z: 0.0, depthX: 0.76, widthZ: 1.56, height: 0.78 },
  mirror: { x: 3.16, y: 1.56, z: 0.0, width: 1.36, height: 1.18 },
  lights: {
    deskLight: { x: 2.05, y: 2.82, z: 0.0 },
    portalLight: { x: 0.55, y: 2.15, z: 0.0 },
  },
};

const ROOM13_FOG = Color3.FromHexString('#08141F');
const ROOM13_CLEAR = new Color4(0.031, 0.078, 0.122, 1);
const INK_EDGE_COLOR = Color4.FromHexString('#09131CFF');

function createEchoSeamTexture(scene, name) {
  const tex = new DynamicTexture(name, { width: 128, height: 256 }, scene, true);
  tex.hasAlpha = true;
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, 128, 256);

  const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0, 'rgba(122, 198, 228, 0)');
  hGrad.addColorStop(0.18, 'rgba(122, 198, 228, 0.08)');
  hGrad.addColorStop(0.38, 'rgba(146, 212, 238, 0.36)');
  hGrad.addColorStop(0.5, 'rgba(182, 230, 248, 0.68)');
  hGrad.addColorStop(0.62, 'rgba(146, 212, 238, 0.36)');
  hGrad.addColorStop(0.82, 'rgba(122, 198, 228, 0.08)');
  hGrad.addColorStop(1, 'rgba(122, 198, 228, 0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 128, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, 256);
  vGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  vGrad.addColorStop(0.1, 'rgba(255, 255, 255, 0.72)');
  vGrad.addColorStop(0.22, 'rgba(255, 255, 255, 1)');
  vGrad.addColorStop(0.82, 'rgba(255, 255, 255, 1)');
  vGrad.addColorStop(0.94, 'rgba(255, 255, 255, 0.55)');
  vGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 128, 256);
  ctx.globalCompositeOperation = 'source-over';
  tex.update(true);
  return tex;
}

function createEchoVeilTexture(scene, name) {
  const tex = new DynamicTexture(name, { width: 256, height: 256 }, scene, true);
  tex.hasAlpha = true;
  tex.wrapU = Texture.CLAMP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, 256, 256);

  const hGrad = ctx.createLinearGradient(0, 0, 256, 0);
  hGrad.addColorStop(0, 'rgba(110, 186, 218, 0)');
  hGrad.addColorStop(0.14, 'rgba(120, 194, 226, 0.16)');
  hGrad.addColorStop(0.3, 'rgba(126, 200, 230, 0.22)');
  hGrad.addColorStop(0.5, 'rgba(116, 190, 222, 0.17)');
  hGrad.addColorStop(0.7, 'rgba(126, 200, 230, 0.22)');
  hGrad.addColorStop(0.86, 'rgba(120, 194, 226, 0.16)');
  hGrad.addColorStop(1, 'rgba(110, 186, 218, 0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, 256);
  vGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  vGrad.addColorStop(0.12, 'rgba(255, 255, 255, 0.7)');
  vGrad.addColorStop(0.26, 'rgba(255, 255, 255, 1)');
  vGrad.addColorStop(0.84, 'rgba(255, 255, 255, 1)');
  vGrad.addColorStop(0.95, 'rgba(255, 255, 255, 0.45)');
  vGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 256, 256);
  ctx.globalCompositeOperation = 'source-over';
  tex.update(true);
  return tex;
}

export function createRoom13(scene, options = {}) {
  const root = new TransformNode('room_room13', scene);
  const childNodes = [];
  const meshes = [];
  const materials = [];
  const textures = [];
  const lights = [];
  const interactables = [];
  let disposed = false;

  const prevFogMode = scene.fogMode;
  const prevFogDensity = scene.fogDensity;
  const prevFogColor = scene.fogColor ? scene.fogColor.clone() : null;
  const prevClearColor = scene.clearColor ? scene.clearColor.clone() : null;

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
    for (const tex of textures) tex.dispose();
    for (const light of lights) light.dispose();
    root.dispose();
  };

  let normalExitRoot = null;
  let echoSeamRoot = null;
  let phucSilhouetteRoot = null;
  let deskLight = null;
  let portalLight = null;
  let ambient = null;
  const tapeMeshes = [];

  const setBeat = (beat = 1, { reducedFlash = false } = {}) => {
    const b = Math.min(3, Math.max(1, Number(beat) || 1));
    normalExitRoot?.setEnabled(b < 3);
    echoSeamRoot?.setEnabled(b >= 3);
    phucSilhouetteRoot?.setEnabled(b === 2);

    if (!deskLight || !portalLight) return;
    if (b === 1) {
      deskLight.intensity = 1.35;
      portalLight.intensity = 0.85;
      portalLight.position.set(0.55, 2.15, 0);
      scene.fogDensity = 0.04;
    } else if (b === 2) {
      deskLight.intensity = reducedFlash ? 1.4 : 1.65;
      portalLight.intensity = 0.95;
      portalLight.position.set(2.6, 1.85, 0);
      scene.fogDensity = 0.046;
    } else {
      deskLight.intensity = 0.95;
      portalLight.intensity = 0.45;
      portalLight.position.set(0.35, 1.35, 0);
      scene.fogDensity = 0.056;
    }
  };

  const syncState = ({ beat = 1, tapeFound = false, tapeSolved = false, reducedFlash = false } = {}) => {
    setBeat(beat, { reducedFlash });
    const tapePrompt = tapeSolved
      ? 'Nghe lại băng của Phúc'
      : tapeFound
        ? 'Lắp cuộn băng của Phúc vào máy phát'
        : 'Nhặt cuộn băng của Phúc';
    for (const mesh of tapeMeshes) {
      if (mesh.metadata) mesh.metadata.promptText = tapePrompt;
    }
  };

  try {
    scene.fogMode = Scene.FOGMODE_EXP2;
    scene.fogDensity = 0.04;
    scene.fogColor = ROOM13_FOG.clone();
    scene.clearColor = ROOM13_CLEAR.clone();

  const track = (mesh, parent = root) => {
    mesh.parent = parent;
    meshes.push(mesh);
    return mesh;
  };

  const makeMaterial = (
    name,
    hex,
    emissiveHex = null,
    specularRgb = [0.01, 0.01, 0.01],
    alpha = 1
  ) => {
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
  ambient = new HemisphericLight('room13_ambient', new Vector3(0.05, 1, -0.08), scene);
  ambient.intensity = 0.3;
  ambient.diffuse = Color3.FromHexString('#2c4e64');
  ambient.groundColor = Color3.FromHexString('#08131d');
  lights.push(ambient);

  deskLight = new PointLight(
    'room13_desk_light',
    new Vector3(
      ROOM13_CONFIG.lights.deskLight.x,
      ROOM13_CONFIG.lights.deskLight.y,
      ROOM13_CONFIG.lights.deskLight.z
    ),
    scene
  );
  deskLight.intensity = 1.35;
  deskLight.range = 6.5;
  deskLight.diffuse = Color3.FromHexString('#9bd4eb');
  deskLight.specular = Color3.FromHexString('#1a3342');
  deskLight.parent = root;
  lights.push(deskLight);

  portalLight = new PointLight(
    'room13_portal_light',
    new Vector3(
      ROOM13_CONFIG.lights.portalLight.x,
      ROOM13_CONFIG.lights.portalLight.y,
      ROOM13_CONFIG.lights.portalLight.z
    ),
    scene
  );
  portalLight.intensity = 0.85;
  portalLight.range = 5.2;
  portalLight.diffuse = Color3.FromHexString('#6eb8d8');
  portalLight.specular = Color3.FromHexString('#122634');
  portalLight.parent = root;
  lights.push(portalLight);

  // Vật liệu màu phẳng mờ tông xanh lạnh ẩm mốc của Phòng 13.
  const floorMat = makeMaterial('r13_floor_mat', '#10212e');
  const ceilingMat = makeMaterial('r13_ceiling_mat', '#08121b');
  const wallMat = makeMaterial('r13_wall_mat', '#14293a');
  const wainscotMat = makeMaterial('r13_wainscot_mat', '#0d1c28');
  const trimMat = makeMaterial('r13_trim_mat', '#0a141d');
  const deskMat = makeMaterial('r13_desk_mat', '#1c2f3e');
  const deskDarkMat = makeMaterial('r13_desk_dark_mat', '#13222e');
  const stoolMat = makeMaterial('r13_stool_mat', '#192936');
  const deckBodyMat = makeMaterial('r13_deck_body_mat', '#1b2630');
  const deckTrimMat = makeMaterial('r13_deck_trim_mat', '#4d6475', '#0f1c24', [0.05, 0.06, 0.08]);
  const lampStemMat = makeMaterial('r13_lamp_stem_mat', '#1a2733');
  const lampShadeMat = makeMaterial('r13_lamp_shade_mat', '#a3d3e8', '#4f91ad', [0, 0, 0]);
  const mirrorFrameMat = makeMaterial('r13_mirror_frame_mat', '#101d28');
  const mirrorGlassMat = makeMaterial('r13_mirror_glass_mat', '#1d3546', '#0b1c28', [0.16, 0.2, 0.24]);
  const mirrorCrackMat = makeMaterial('r13_mirror_crack_mat', '#cfe8f4', '#4d768a', [0, 0, 0]);
  const silhouetteMat = makeMaterial('r13_silhouette_mat', '#070f16', '#03080d', [0, 0, 0]);

  // Vật liệu tách riêng cho từng điểm tương tác để hover highlight không loang.
  const micMetalMat = makeMaterial('r13_mic_metal_mat', '#354957', '#0e1921', [0.18, 0.2, 0.22]);
  const micHeadMat = makeMaterial('r13_mic_head_mat', '#1a2733', '#0b151d', [0.08, 0.1, 0.12]);
  const micCordMat = makeMaterial('r13_mic_cord_mat', '#121820', '#070b0f', [0.02, 0.02, 0.02]);

  const tapeBodyMat = makeMaterial('r13_tape_body_mat', '#242f3b', '#0a121a', [0.08, 0.1, 0.12]);
  const tapeLabelMat = makeMaterial('r13_tape_label_mat', '#d6c5a3', '#2e2517', [0, 0, 0]);
  const tapeReelMat = makeMaterial('r13_tape_reel_mat', '#0d131a', '#060a0e', [0, 0, 0]);

  const ticketPaperMat = makeMaterial('r13_ticket_paper_mat', '#d9c39b', '#362a18', [0, 0, 0]);
  const ticketAccentMat = makeMaterial('r13_ticket_accent_mat', '#7a1f28', '#26080b', [0, 0, 0]);
  const ticketInkMat = makeMaterial('r13_ticket_ink_mat', '#2b1e14', '#0f0a06', [0, 0, 0]);

  const chalkMat = makeMaterial('r13_chalk_mat', '#d9f0fa', '#466778', [0, 0, 0]);

  const exitFrameMat = makeMaterial('r13_exit_frame_mat', '#0e1c26');
  const exitVoidMat = makeMaterial('r13_exit_void_mat', '#07121b', '#0d2638', [0, 0, 0]);
  const exitThresholdMat = makeMaterial('r13_exit_threshold_mat', '#8ecae6', '#3a7c99', [0, 0, 0]);
  const makeSoftGlowMaterial = (name, tex) => {
    textures.push(tex);
    const mat = new StandardMaterial(name, scene);
    mat.diffuseColor = Color3.Black();
    mat.emissiveColor = Color3.Black();
    mat.specularColor = Color3.Black();
    mat.disableLighting = true;
    mat.emissiveTexture = tex;
    mat.opacityTexture = tex;
    mat.backFaceCulling = false;
    mat.disableDepthWrite = true;
    mat.maxSimultaneousLights = 4;
    materials.push(mat);
    return mat;
  };
  const echoVeilMat = makeSoftGlowMaterial('r13_echo_veil_mat', createEchoVeilTexture(scene, 'r13_echo_veil_tex'));
  const echoSeamMat = makeSoftGlowMaterial('r13_echo_seam_mat', createEchoSeamTexture(scene, 'r13_echo_seam_tex'));

  // --- Khối bao phòng cụt 3.20 × 3.40 × 3.10 m (chỉ 1 cửa duy nhất ở vách Tây) ---
  const { xMin, xMax, yMin, yMax, zMin, zMax, wallThickness: t } = ROOM13_CONFIG.bounds;
  const width = xMax - xMin;
  const depth = zMax - zMin;
  const height = yMax - yMin;
  const cx = (xMin + xMax) / 2;
  const cy = (yMin + yMax) / 2;
  const cz = (zMin + zMax) / 2;
  const wh = ROOM13_CONFIG.wainscotHeight;

  makeBox('r13_floor', { x: width, y: t, z: depth }, { x: cx, y: yMin - t / 2, z: cz }, floorMat, {
    checkCollisions: true,
  });
  makeBox('r13_ceiling', { x: width, y: t, z: depth }, { x: cx, y: yMax + t / 2, z: cz }, ceilingMat, {
    checkCollisions: true,
  });
  makeBox('r13_wall_west', { x: t, y: height, z: depth }, { x: xMin - t / 2, y: cy, z: cz }, wallMat, {
    checkCollisions: true,
  });
  makeBox('r13_wall_east', { x: t, y: height, z: depth }, { x: xMax + t / 2, y: cy, z: cz }, wallMat, {
    checkCollisions: true,
  });
  makeBox('r13_wall_south', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMin - t / 2 }, wallMat, {
    checkCollisions: true,
  });
  makeBox('r13_wall_north', { x: width + t * 2, y: height, z: t }, { x: cx, y: cy, z: zMax + t / 2 }, wallMat, {
    checkCollisions: true,
  });

  // Lam chân tường (ngắt gọn tại lối ra vách Tây)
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
  const doorHalf = (ROOM13_CONFIG.door.width + 0.16) / 2;
  addWainscotSpan('r13_ws_west_s', xMin + 0.015, zMin, -doorHalf, 'z');
  addWainscotSpan('r13_ws_west_n', xMin + 0.015, doorHalf, zMax, 'z');
  addWainscotSpan('r13_ws_east', xMax - 0.015, zMin, zMax, 'z');
  addWainscotSpan('r13_ws_south', zMin + 0.015, xMin, xMax, 'x');
  addWainscotSpan('r13_ws_north', zMax - 0.015, xMin, xMax, 'x');

  // Phào trần & 1 đèn treo trần trang trí ứng với deskLight
  makeBox('r13_crown_n', { x: width, y: 0.12, z: 0.08 }, { x: cx, y: yMax - 0.06, z: zMax - 0.04 }, trimMat, { inkEdges: 0.6 });
  makeBox('r13_crown_s', { x: width, y: 0.12, z: 0.08 }, { x: cx, y: yMax - 0.06, z: zMin + 0.04 }, trimMat, { inkEdges: 0.6 });
  makeBox('r13_crown_w', { x: 0.08, y: 0.12, z: depth }, { x: xMin + 0.04, y: yMax - 0.06, z: cz }, trimMat, { inkEdges: 0.6 });
  makeBox('r13_crown_e', { x: 0.08, y: 0.12, z: depth }, { x: xMax - 0.04, y: yMax - 0.06, z: cz }, trimMat, { inkEdges: 0.6 });

  const lp = ROOM13_CONFIG.lights.deskLight;
  const stem = CreateCylinder('r13_pendant_stem', { diameter: 0.032, height: Math.max(0.12, yMax - lp.y), tessellation: 10 }, scene);
  stem.position.set(lp.x, (yMax + lp.y) / 2, lp.z);
  stem.material = lampStemMat;
  stem.checkCollisions = false;
  stem.isPickable = false;
  track(stem);

  const shade = CreateCylinder(
    'r13_pendant_shade',
    { diameterTop: 0.11, diameterBottom: 0.34, height: 0.1, tessellation: 12 },
    scene
  );
  shade.position.set(lp.x, lp.y + 0.02, lp.z);
  shade.material = lampShadeMat;
  shade.checkCollisions = false;
  shade.isPickable = false;
  track(shade);

  // --- Gương nứt trên vách cụt phía Đông + bóng Phúc (chỉ hiện Nhịp 2) ---
  const mc = ROOM13_CONFIG.mirror;
  makeBox('r13_mirror_frame', { x: 0.06, y: mc.height, z: mc.width }, { x: mc.x, y: mc.y, z: mc.z }, mirrorFrameMat, {
    inkEdges: 0.78,
  });
  makeBox('r13_mirror_glass', { x: 0.03, y: mc.height - 0.14, z: mc.width - 0.14 }, { x: mc.x - 0.025, y: mc.y, z: mc.z }, mirrorGlassMat);
  const mirrorCracks = [
    { dy: 0.08, dz: 0.0, len: 1.02, rotX: 0.68 },
    { dy: -0.18, dz: -0.16, len: 0.56, rotX: -0.52 },
    { dy: 0.24, dz: 0.2, len: 0.44, rotX: -1.12 },
  ];
  mirrorCracks.forEach((cr, idx) => {
    const crack = makeBox(
      `r13_mirror_crack_${idx}`,
      { x: 0.012, y: 0.016, z: cr.len },
      { x: mc.x - 0.044, y: mc.y + cr.dy, z: mc.z + cr.dz },
      mirrorCrackMat
    );
    crack.rotation.x = cr.rotX;
  });

  phucSilhouetteRoot = new TransformNode('r13_phuc_silhouette_root', scene);
  phucSilhouetteRoot.parent = root;
  childNodes.push(phucSilhouetteRoot);
  {
    const sx = mc.x - 0.035;
    makeBox('r13_phuc_torso', { x: 0.02, y: 0.54, z: 0.4 }, { x: sx, y: mc.y - 0.24, z: mc.z }, silhouetteMat, {
      parent: phucSilhouetteRoot,
    });
    makeBox('r13_phuc_shoulders', { x: 0.02, y: 0.14, z: 0.5 }, { x: sx, y: mc.y - 0.02, z: mc.z }, silhouetteMat, {
      parent: phucSilhouetteRoot,
    });
    makeBox('r13_phuc_neck', { x: 0.02, y: 0.11, z: 0.12 }, { x: sx, y: mc.y + 0.09, z: mc.z }, silhouetteMat, {
      parent: phucSilhouetteRoot,
    });
    const head = CreateCylinder('r13_phuc_head', { diameter: 0.22, height: 0.26, tessellation: 12 }, scene);
    track(head, phucSilhouetteRoot);
    head.rotation.z = Math.PI / 2;
    head.scaling.set(1.0, 0.1, 0.88);
    head.position.set(sx, mc.y + 0.24, mc.z);
    head.material = silhouetteMat;
    head.checkCollisions = false;
    head.isPickable = false;
  }
  phucSilhouetteRoot.setEnabled(false);

  // --- Bàn ghi âm (vách Đông, khoang gầm trống giữa z ∈ [-0.40, +0.40] để nhìn thấy vé tàu) ---
  const dk = ROOM13_CONFIG.desk;
  {
    const pedH = dk.height - 0.055;
    makeBox('r13_desk_top', { x: dk.depthX, y: 0.055, z: dk.widthZ }, { x: dk.x, y: dk.height - 0.0275, z: dk.z }, deskMat, {
      checkCollisions: true,
      inkEdges: 0.74,
    });
    makeBox('r13_desk_ped_s', { x: dk.depthX - 0.06, y: pedH, z: 0.36 }, { x: dk.x, y: pedH / 2, z: dk.z - 0.58 }, deskDarkMat, {
      checkCollisions: true,
      inkEdges: 0.65,
    });
    makeBox('r13_desk_ped_n', { x: dk.depthX - 0.06, y: pedH, z: 0.36 }, { x: dk.x, y: pedH / 2, z: dk.z + 0.58 }, deskDarkMat, {
      checkCollisions: true,
      inkEdges: 0.65,
    });
    // Đầu máy cassette trang trí góc Nam mặt bàn
    makeBox('r13_deck_body', { x: 0.28, y: 0.13, z: 0.36 }, { x: 2.6, y: dk.height + 0.065, z: -0.56 }, deckBodyMat, {
      inkEdges: 0.65,
    });
    makeBox('r13_deck_window', { x: 0.02, y: 0.06, z: 0.18 }, { x: 2.455, y: dk.height + 0.08, z: -0.56 }, deckTrimMat);
    // Ghế đẩu lệch sang góc Nam (không cản đường tới gầm bàn)
    const stoolSeat = CreateCylinder('r13_stool_seat', { diameter: 0.34, height: 0.05, tessellation: 12 }, scene);
    stoolSeat.position.set(2.05, 0.44, -1.12);
    stoolSeat.material = stoolMat;
    stoolSeat.checkCollisions = false;
    stoolSeat.isPickable = false;
    track(stoolSeat);
    const stoolLeg = CreateCylinder('r13_stool_leg', { diameter: 0.06, height: 0.42, tessellation: 10 }, scene);
    stoolLeg.position.set(2.05, 0.21, -1.12);
    stoolLeg.material = deskDarkMat;
    stoolLeg.checkCollisions = false;
    stoolLeg.isPickable = false;
    track(stoolLeg);
  }

  // --- Hotspot 1: r13_mic (Micro không cắm điện trên bàn) ---
  {
    const id = 'r13_mic';
    const label = 'Micro không cắm điện';
    const promptText = 'Kiểm tra micro không cắm điện';
    const mx = 2.42;
    const my = dk.height;
    const mz = 0.44;

    const base = CreateCylinder(`${id}_base`, { diameter: 0.15, height: 0.028, tessellation: 12 }, scene);
    base.position.set(mx, my + 0.014, mz);
    base.material = micMetalMat;
    tagInteractable(track(base), id, label, promptText);

    const stand = CreateCylinder(`${id}_stand`, { diameter: 0.022, height: 0.24, tessellation: 10 }, scene);
    stand.position.set(mx, my + 0.14, mz);
    stand.material = micMetalMat;
    tagInteractable(track(stand), id, label, promptText);

    const capsule = CreateCylinder(id, { diameter: 0.078, height: 0.13, tessellation: 12 }, scene);
    capsule.position.set(mx - 0.02, my + 0.28, mz);
    capsule.rotation.z = 0.52;
    capsule.material = micHeadMat;
    applyInkEdges(capsule, 0.55);
    tagInteractable(track(capsule), id, label, promptText);

    // Đoạn dây rời đứt ngắn nằm cạnh đế micro (không cắm vào ổ điện nào)
    const stubCord = makeBox(`${id}_cord_stub`, { x: 0.14, y: 0.016, z: 0.022 }, { x: mx + 0.1, y: my + 0.008, z: mz + 0.1 }, micCordMat);
    stubCord.rotation.y = 0.48;
    tagInteractable(stubCord, id, label, promptText);
    interactables.push({ id, label });
  }

  // --- Hotspot 2: r13_tape (Cuộn băng của Phúc — ev_phuc_tape) ---
  {
    const id = 'r13_tape';
    const label = 'Cuộn băng của Phúc';
    const tx = 2.38;
    const ty = dk.height + 0.016;
    const tz = -0.16;
    const addTape = (mesh) => {
      tagInteractable(mesh, id, label, 'Nhặt cuộn băng của Phúc');
      tapeMeshes.push(mesh);
      return mesh;
    };

    const body = makeBox(id, { x: 0.2, y: 0.032, z: 0.13 }, { x: tx, y: ty, z: tz }, tapeBodyMat, { inkEdges: 0.65 });
    body.rotation.y = 0.16;
    addTape(body);

    const labelStrip = makeBox(`${id}_label`, { x: 0.15, y: 0.01, z: 0.055 }, { x: tx - 0.005, y: ty + 0.018, z: tz + 0.01 }, tapeLabelMat);
    labelStrip.rotation.y = 0.16;
    addTape(labelStrip);

    for (const dz of [-0.028, 0.028]) {
      const reel = CreateCylinder(`${id}_reel_${dz < 0 ? 's' : 'n'}`, { diameter: 0.036, height: 0.016, tessellation: 10 }, scene);
      reel.position.set(tx + (dz < 0 ? -0.04 : 0.04), ty + 0.016, tz - 0.022 + dz * 0.2);
      reel.material = tapeReelMat;
      addTape(track(reel));
    }
    interactables.push({ id, label });
  }

  // --- Hotspot 3: r13_ticket (Vé tàu dưới gầm bàn — ev_train_ticket) ---
  {
    const id = 'r13_ticket';
    const label = 'Vé tàu dưới bàn';
    const promptText = 'Nhặt vé tàu dưới gầm bàn';
    const kx = 2.15;
    const ky = 0.015;
    const kz = 0.04;

    const card = makeBox(id, { x: 0.22, y: 0.02, z: 0.12 }, { x: kx, y: ky, z: kz }, ticketPaperMat, { inkEdges: 0.55 });
    card.rotation.y = 0.28;
    tagInteractable(card, id, label, promptText);

    const stripe = makeBox(`${id}_accent`, { x: 0.18, y: 0.008, z: 0.028 }, { x: kx, y: ky + 0.012, z: kz - 0.018 }, ticketAccentMat);
    stripe.rotation.y = 0.28;
    tagInteractable(stripe, id, label, promptText);

    const tally = makeBox(`${id}_tally`, { x: 0.08, y: 0.008, z: 0.018 }, { x: kx - 0.03, y: ky + 0.012, z: kz + 0.024 }, ticketInkMat);
    tally.rotation.y = 0.28;
    tagInteractable(tally, id, label, promptText);
    interactables.push({ id, label });
  }

  // --- Hotspot 4: r13_chalk (Vệt phấn trắng chạy từ chân bàn về lối mở sang Phòng hóa trang rồi đứt sát tường cụt) ---
  {
    const id = 'r13_chalk';
    const label = 'Vệt phấn trắng';
    const promptText = 'Kiểm tra vệt phấn trắng trên sàn';
    const dashes = [
      { x: 2.1, z: 0.24, len: 0.26, rotY: 0.24 },
      { x: 1.78, z: 0.16, len: 0.28, rotY: 0.22 },
      { x: 1.42, z: 0.08, len: 0.3, rotY: 0.28 },
      { x: 1.06, z: -0.02, len: 0.28, rotY: 0.36 },
      { x: 0.72, z: -0.16, len: 0.26, rotY: 0.72 },
      { x: 0.44, z: -0.4, len: 0.26, rotY: 0.84 },
      { x: 0.2, z: -0.66, len: 0.24, rotY: 0.9 },
    ];
    dashes.forEach((d, idx) => {
      const dash = makeBox(
        idx === 0 ? id : `${id}_${idx}`,
        { x: d.len, y: 0.012, z: 0.11 },
        { x: d.x, y: 0.008, z: d.z },
        chalkMat
      );
      dash.rotation.y = d.rotY;
      tagInteractable(dash, id, label, promptText);
    });
    interactables.push({ id, label });
  }

  // --- Hotspot 5: door_room13_to_dressing (Lối ra vách Tây; Nhịp 3 ẩn cửa, giữ khe tiếng vọng) ---
  normalExitRoot = new TransformNode('r13_normal_exit_root', scene);
  normalExitRoot.parent = root;
  childNodes.push(normalExitRoot);
  echoSeamRoot = new TransformNode('r13_echo_seam_root', scene);
  echoSeamRoot.parent = root;
  childNodes.push(echoSeamRoot);
  {
    const id = 'door_room13_to_dressing';
    const label = 'Lối ra Phòng hóa trang';
    const cfg = ROOM13_CONFIG.door;

    const frame = makeBox(
      `${id}_frame`,
      { x: 0.06, y: cfg.height + 0.08, z: cfg.width + 0.16 },
      { x: cfg.x, y: cfg.y, z: cfg.z },
      exitFrameMat,
      { parent: normalExitRoot, inkEdges: 0.75 }
    );
    tagInteractable(frame, id, label, 'Quay lại Phòng hóa trang');

    const voidDoor = makeBox(
      id,
      { x: 0.04, y: cfg.height, z: cfg.width },
      { x: cfg.x - 0.01, y: cfg.y, z: cfg.z },
      exitVoidMat,
      { parent: normalExitRoot }
    );
    tagInteractable(voidDoor, id, label, 'Quay lại Phòng hóa trang');

    const sill = makeBox(
      `${id}_sill`,
      { x: 0.09, y: 0.024, z: cfg.width },
      { x: cfg.x + 0.03, y: 0.012, z: cfg.z },
      exitThresholdMat,
      { parent: normalExitRoot }
    );
    tagInteractable(sill, id, label, 'Quay lại Phòng hóa trang');

    // Nhịp 3: cửa biến mất thành tường kín, giữ khe sáng mờ viền mềm và vùng trigger thoát an toàn.
    const veil = CreatePlane(`${id}_echo_veil`, { width: 1.06, height: 2.08 }, scene);
    veil.position.set(cfg.x + 0.006, 1.04, cfg.z);
    veil.rotation.y = -Math.PI / 2;
    veil.material = echoVeilMat;
    veil.checkCollisions = false;
    tagInteractable(track(veil, echoSeamRoot), id, 'Khe tiếng vọng', 'Thoát qua khe tiếng vọng');

    for (const dz of [-0.42, 0.42]) {
      const strip = CreatePlane(`${id}_echo_strip_${dz < 0 ? 's' : 'n'}`, { width: 0.28, height: 2.04 }, scene);
      strip.position.set(cfg.x + 0.014, 1.02, cfg.z + dz);
      strip.rotation.y = -Math.PI / 2;
      strip.material = echoSeamMat;
      strip.checkCollisions = false;
      tagInteractable(track(strip, echoSeamRoot), id, 'Khe tiếng vọng', 'Thoát qua khe tiếng vọng');
    }
    interactables.push({ id, label });
  }

    syncState(options);
  } catch (err) {
    dispose();
    throw err;
  }

  return {
    id: 'room13',
    root,
    interactables,
    lights: {
      ambient,
      deskLight,
      portalLight,
    },
    setBeat,
    syncState,
    dispose,
  };
}
