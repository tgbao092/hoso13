// Cầu thang kỹ thuật kín (8.80 m, Δy = +3.50 m, 0 đèn scene) nối auditorium/backstage với booth.
// Hệ tọa độ cục bộ: gốc (0, 0, 0) ở ngưỡng cửa dưới (x = 0), đi dọc -X lên ngưỡng cửa trên (x = -8.80, y = +3.50).
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import {
  createNoiseSurfaceTexture,
  loadTex,
  makeWorldBoxUVs,
} from './texture-utils.js';
import {
  createDoorPanelTexture,
  createRoomTracker,
} from './room-utils.js';

const RAMP_RUN = 6.5; // x = -1.15 -> -7.65
const RAMP_RISE = 3.5; // y = 0.00 -> +3.50
const RAMP_PURE_LEN = Math.hypot(RAMP_RUN, RAMP_RISE); // 7.38241 m
const RAMP_EXTEND = 0.08; // gài mỗi đầu +0.08 m chống hở mép tiếp tuyến
const RAMP_LEN = RAMP_PURE_LEN + 2 * RAMP_EXTEND; // 7.54241 m
const RAMP_THICKNESS = 0.2;
const RAMP_ANGLE = Math.atan2(RAMP_RISE, RAMP_RUN); // ~28.301°
const RAMP_NX = RAMP_RISE / RAMP_PURE_LEN; // +0.47410
const RAMP_NY = RAMP_RUN / RAMP_PURE_LEN; // +0.88047
const RAMP_CENTER_X = -4.4 - (RAMP_THICKNESS / 2) * RAMP_NX; // -4.44741
const RAMP_CENTER_Y = 1.75 - (RAMP_THICKNESS / 2) * RAMP_NY; // +1.66195

export const BOOTH_STAIR_CONFIG = {
  totalLength: 8.8,
  rise: RAMP_RISE,
  clearWidth: 1.4,
  headroom: 2.6,
  landingLen: 1.15,
  stepCount: 18,
  doorWidth: 0.95,
  doorHeight: 2.1,
  rampRun: RAMP_RUN,
  rampPureLen: RAMP_PURE_LEN,
  rampExtend: RAMP_EXTEND,
  rampLen: RAMP_LEN,
  rampThickness: RAMP_THICKNESS,
  rampAngleRad: RAMP_ANGLE,
  rampCenter: { x: RAMP_CENTER_X, y: RAMP_CENTER_Y, z: 0 },
};

export function createBoothStair(scene, options = {}) {
  const {
    parent = null,
    position = { x: 0, y: 0, z: 0 },
    reducedMotion = false,
    upperDoorId = 'door_booth_to_aud',
    upperDoorLabel = 'Lối xuống Khán phòng',
    upperDoorPrompt = 'Đóng lối xuống Khán phòng',
    namePrefix = 'booth_stair',
  } = options;

  const root = new TransformNode(`${namePrefix}_root`, scene);
  if (parent) root.parent = parent;
  root.position.set(position.x || 0, position.y || 0, position.z || 0);

  const {
    childNodes,
    textures,
    makeMaterial,
    tagInteractable,
    makeBox,
    disposeResources,
  } = createRoomTracker(scene, root, { inkEdgeColor: '#121014FF' });

  let disposed = false;
  let upperDoorAnimObserver = null;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (upperDoorAnimObserver) {
      scene.onBeforeRenderObservable.remove(upperDoorAnimObserver);
      upperDoorAnimObserver = null;
    }
    root.parent = null;
    disposeResources();
  };

  let upperDoor = null;

  try {
    const wallTex = loadTex(
      scene,
      './3d/auditorium/aud_plaster_upper.webp',
      { wrapU: Texture.WRAP_ADDRESSMODE, wrapV: Texture.WRAP_ADDRESSMODE, uScale: 1, vScale: 1 },
      textures
    );
    const treadTex = createNoiseSurfaceTexture(
      scene,
      `${namePrefix}_tread_tex`,
      {
        width: 256,
        height: 256,
        baseHex: '#333841',
        stainColors: ['rgba(12, 14, 18, 0.36)', 'rgba(84, 92, 104, 0.2)'],
        speckCount: 220,
        streakCount: 16,
        seed: 917,
        wrapU: Texture.WRAP_ADDRESSMODE,
        wrapV: Texture.WRAP_ADDRESSMODE,
      },
      textures
    );
    const upperDoorTex = createDoorPanelTexture(
      scene,
      `${namePrefix}_upper_door_tex`,
      {
        tint: 'rgba(20, 22, 28, 0.14)',
        isDisposed: () => disposed,
        fallbackStops: ['#3e291c', '#523422', '#342217'],
        panelOptions: {
          inkHex: '#121014',
          fillStyle: 'rgba(18, 12, 10, 0.25)',
          highlightStyle: 'rgba(205, 174, 134, 0.22)',
          innerShadowStyle: null,
        },
      },
      textures
    );

    // Emissive dịu giúp bậc thang đọc rõ mà không cần thêm đèn vào scene (giữ đúng 4 đèn).
    const wallMat = makeMaterial(`${namePrefix}_wall_mat`, '#686f7a', '#161414', [0, 0, 0]);
    wallMat.diffuseTexture = wallTex;

    const ceilingMat = makeMaterial(`${namePrefix}_ceil_mat`, '#484e58', '#0d0c0d', [0, 0, 0]);
    ceilingMat.diffuseTexture = wallTex;

    const floorMat = makeMaterial(`${namePrefix}_floor_mat`, '#6c727d', '#141518', [0.015, 0.015, 0.018]);
    floorMat.diffuseTexture = treadTex;

    const stepMat = makeMaterial(`${namePrefix}_step_mat`, '#7d838e', '#1a1b20', [0.02, 0.02, 0.024]);
    stepMat.diffuseTexture = treadTex;

    const nosingMat = makeMaterial(`${namePrefix}_nosing_mat`, '#a38750', '#1d160b', [0.06, 0.048, 0.024]);
    const trimMat = makeMaterial(`${namePrefix}_trim_mat`, '#171518', '#080709', [0, 0, 0]);
    const railMat = makeMaterial(`${namePrefix}_rail_mat`, '#7d8694', '#16181e', [0.08, 0.09, 0.1]);
    const railPostMat = makeMaterial(`${namePrefix}_rail_post_mat`, '#72706c', '#1a1918', [0.06, 0.06, 0.06]);
    const fixtureMat = makeMaterial(`${namePrefix}_fixture_mat`, '#23262c', '#0b0c0f', [0.02, 0.02, 0.02]);
    const bulbMat = makeMaterial(`${namePrefix}_bulb_mat`, '#f5d694', '#d8a654', [0, 0, 0], 1, {
      skipEmissiveBoost: true,
    });

    // Vật liệu tách riêng hoàn toàn cho cánh cửa đầu trên (matOverlaps === 0).
    const upperLeafMat = makeMaterial(`${namePrefix}_upper_leaf_mat`, '#907660', '#120e0b', [0.012, 0.01, 0.008]);
    upperLeafMat.diffuseTexture = upperDoorTex;
    const upperBrassMat = makeMaterial(`${namePrefix}_upper_brass_mat`, '#a88446', '#1e1608', [0.16, 0.13, 0.07]);

    const { totalLength: L, clearWidth: W, landingLen, headroom, doorWidth: dw, doorHeight: dh } =
      BOOTH_STAIR_CONFIG;
    const wallT = 0.15;
    const halfW = W / 2;

    // --- Sàn chiếu nghỉ dưới, sàn chiếu nghỉ trên & cầu sàn vô hình cửa trên ---
    makeBox(`${namePrefix}_landing_low`, { x: 1.3, y: 0.2, z: 1.6 }, { x: -0.575, y: -0.1, z: 0 }, floorMat, {
      checkCollisions: true,
      wrap: true,
      inkEdges: 0.65,
    });
    makeBox(`${namePrefix}_landing_high`, { x: 1.3, y: 0.2, z: 1.6 }, { x: -8.225, y: 3.4, z: 0 }, floorMat, {
      checkCollisions: true,
      wrap: true,
      inkEdges: 0.65,
    });
    const upperFloorBridge = makeBox(
      `${namePrefix}_upper_floor_bridge`,
      { x: 0.36, y: 0.2, z: 1.25 },
      { x: -L, y: 3.4, z: 0 },
      trimMat,
      { checkCollisions: true, isPickable: false }
    );
    upperFloorBridge.isVisible = false;
    upperFloorBridge.metadata = { isCollider: true };

    // --- Collider dốc nghiêng 28.3° nối tiếp tuyến mặt trên 2 chiếu nghỉ (x = -1.15 -> -7.65) ---
    const rampCollider = makeBox(
      'booth_stair_ramp_collider',
      { x: RAMP_LEN, y: RAMP_THICKNESS, z: 1.44 },
      { x: RAMP_CENTER_X, y: RAMP_CENTER_Y, z: 0 },
      trimMat,
      { checkCollisions: true, isPickable: false }
    );
    rampCollider.rotation.z = -RAMP_ANGLE;
    rampCollider.isVisible = false;
    rampCollider.metadata = { isCollider: true };

    // --- Trần kín (dưới, dốc nghiêng, trên) ---
    makeBox(
      `${namePrefix}_ceil_low`,
      { x: 1.2, y: 0.2, z: 1.6 },
      { x: -0.6, y: headroom + 0.1, z: 0 },
      ceilingMat,
      { checkCollisions: true, wrap: true }
    );
    const ceilSlope = makeBox(
      `${namePrefix}_ceil_slope`,
      { x: RAMP_PURE_LEN + 0.4, y: 0.2, z: 1.6 },
      { x: -4.4 + 0.1 * RAMP_NX, y: 4.35 + 0.1 * RAMP_NY, z: 0 },
      ceilingMat,
      { checkCollisions: true, wrap: true }
    );
    ceilSlope.rotation.z = -RAMP_ANGLE;
    makeBox(
      `${namePrefix}_ceil_high`,
      { x: 1.2, y: 0.2, z: 1.6 },
      { x: -8.2, y: RAMP_RISE + headroom + 0.1, z: 0 },
      ceilingMat,
      { checkCollisions: true, wrap: true }
    );

    // --- 2 vách bên Nam/Bắc ---
    const sideSize = { x: L, y: 6.5, z: wallT };
    const sideUV = makeWorldBoxUVs(sideSize, 2.4, 2.6, { vMin: 0, vMax: 2.5 });
    makeBox(`${namePrefix}_wall_s`, sideSize, { x: -L / 2, y: 3.05, z: -(halfW + wallT / 2) }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: sideUV,
    });
    makeBox(`${namePrefix}_wall_n`, sideSize, { x: -L / 2, y: 3.05, z: halfW + wallT / 2 }, wallMat, {
      checkCollisions: true,
      wrap: true,
      faceUV: sideUV,
    });

    // --- Vách má & dầm đầu dưới (x = -0.02, chừa lỗ z ∈ [-0.475, +0.475], y ∈ [0, 2.10]) ---
    const cheekW = halfW - dw / 2;
    const cheekOffset = dw / 2 + cheekW / 2;
    const lowLintelH = headroom - dh;
    makeBox(`${namePrefix}_low_cheek_s`, { x: 0.04, y: headroom, z: cheekW }, { x: -0.02, y: headroom / 2, z: -cheekOffset }, wallMat, {
      checkCollisions: true,
      wrap: true,
    });
    makeBox(`${namePrefix}_low_cheek_n`, { x: 0.04, y: headroom, z: cheekW }, { x: -0.02, y: headroom / 2, z: cheekOffset }, wallMat, {
      checkCollisions: true,
      wrap: true,
    });
    makeBox(`${namePrefix}_low_lintel`, { x: 0.04, y: lowLintelH, z: dw }, { x: -0.02, y: dh + lowLintelH / 2, z: 0 }, wallMat, {
      checkCollisions: true,
      wrap: true,
    });

    // --- Vách má, dầm & vách chắn dưới chiếu nghỉ đầu trên (x = -8.78) ---
    makeBox(`${namePrefix}_high_cheek_s`, { x: 0.04, y: headroom, z: cheekW }, { x: -(L - 0.02), y: RAMP_RISE + headroom / 2, z: -cheekOffset }, wallMat, {
      checkCollisions: true,
      wrap: true,
    });
    makeBox(`${namePrefix}_high_cheek_n`, { x: 0.04, y: headroom, z: cheekW }, { x: -(L - 0.02), y: RAMP_RISE + headroom / 2, z: cheekOffset }, wallMat, {
      checkCollisions: true,
      wrap: true,
    });
    makeBox(`${namePrefix}_high_lintel`, { x: 0.04, y: lowLintelH, z: dw }, { x: -(L - 0.02), y: RAMP_RISE + dh + lowLintelH / 2, z: 0 }, wallMat, {
      checkCollisions: true,
      wrap: true,
    });
    makeBox(`${namePrefix}_high_bulkhead`, { x: 0.1, y: RAMP_RISE, z: 1.6 }, { x: -(L - 0.05), y: RAMP_RISE / 2, z: 0 }, wallMat, {
      checkCollisions: true,
      wrap: true,
    });

    // --- Khuôn lót & bậu cửa đầu trên ---
    makeBox(`${namePrefix}_upper_jamb_s`, { x: 0.22, y: dh, z: 0.032 }, { x: -L, y: RAMP_RISE + dh / 2, z: -(dw / 2 + 0.014) }, trimMat, {
      isPickable: false,
      inkEdges: 0.7,
    });
    makeBox(`${namePrefix}_upper_jamb_n`, { x: 0.22, y: dh, z: 0.032 }, { x: -L, y: RAMP_RISE + dh / 2, z: dw / 2 + 0.014 }, trimMat, {
      isPickable: false,
      inkEdges: 0.7,
    });
    makeBox(`${namePrefix}_upper_jamb_t`, { x: 0.22, y: 0.036, z: dw + 0.064 }, { x: -L, y: RAMP_RISE + dh + 0.016, z: 0 }, trimMat, {
      isPickable: false,
      inkEdges: 0.7,
    });
    makeBox(`${namePrefix}_upper_sill`, { x: 0.2, y: 0.008, z: dw }, { x: -L, y: RAMP_RISE + 0.004, z: 0 }, trimMat, {
      isPickable: false,
    });

    // --- 18 bậc thang thị giác (checkCollisions: false) + nẹp mũi bậc + 2 đà biên nghiêng ---
    const stepCount = BOOTH_STAIR_CONFIG.stepCount;
    const stepDx = RAMP_RUN / stepCount;
    const stepDy = RAMP_RISE / stepCount;
    for (let i = 0; i < stepCount; i++) {
      const yTop = (i + 1) * stepDy;
      const sx = -landingLen - (i + 0.5) * stepDx;
      // Cổ bậc + mặt bậc dày dễ nhận diện khối từ cả 2 phía
      makeBox(
        `${namePrefix}_step_${i}`,
        { x: stepDx + 0.02, y: stepDy + 0.08, z: W - 0.02 },
        { x: sx, y: yTop - (stepDy + 0.08) / 2, z: 0 },
        stepMat,
        { checkCollisions: false, isPickable: false, wrap: true, inkEdges: 0.55 }
      );
      makeBox(
        `${namePrefix}_nosing_${i}`,
        { x: 0.024, y: 0.012, z: W - 0.06 },
        { x: -landingLen - i * stepDx - 0.009, y: yTop - 0.0025, z: 0 },
        nosingMat,
        { checkCollisions: false, isPickable: false }
      );
    }

    const underSlab = makeBox(
      `${namePrefix}_underside`,
      { x: RAMP_LEN + 0.08, y: 0.14, z: W + 0.04 },
      { x: -4.4 - 0.12 * RAMP_NX, y: 1.75 - 0.12 * RAMP_NY, z: 0 },
      trimMat,
      { checkCollisions: false, isPickable: false }
    );
    underSlab.rotation.z = -RAMP_ANGLE;

    for (const side of [-1, 1]) {
      const tag = side < 0 ? 's' : 'n';
      const stringer = makeBox(
        `${namePrefix}_stringer_${tag}`,
        { x: RAMP_LEN + 0.06, y: 0.24, z: 0.05 },
        { x: -4.4, y: 1.75 + 0.03, z: side * (halfW - 0.025) },
        trimMat,
        { checkCollisions: false, isPickable: false, inkEdges: 0.65 }
      );
      stringer.rotation.z = -RAMP_ANGLE;

      // Tay vịn thép dọc vách cao +0.92 m (ngang chiếu nghỉ + nghiêng + trụ gắn tường)
      const railZ = side * (halfW - 0.08);
      makeBox(`${namePrefix}_rail_low_${tag}`, { x: landingLen, y: 0.04, z: 0.04 }, { x: -landingLen / 2, y: 0.92, z: railZ }, railMat, {
        checkCollisions: false,
        isPickable: false,
      });
      const railSlope = makeBox(
        `${namePrefix}_rail_slope_${tag}`,
        { x: RAMP_PURE_LEN + 0.06, y: 0.04, z: 0.04 },
        { x: -4.4, y: 1.75 + 0.92, z: railZ },
        railMat,
        { checkCollisions: false, isPickable: false }
      );
      railSlope.rotation.z = -RAMP_ANGLE;
      makeBox(`${namePrefix}_rail_high_${tag}`, { x: landingLen, y: 0.04, z: 0.04 }, { x: -(L - landingLen / 2), y: RAMP_RISE + 0.92, z: railZ }, railMat, {
        checkCollisions: false,
        isPickable: false,
      });

      for (const [bx, by] of [
        [-0.35, 0.92],
        [-1.15, 0.92],
        [-3.32, 1.17 + 0.92],
        [-5.48, 2.33 + 0.92],
        [-7.65, RAMP_RISE + 0.92],
        [-8.45, RAMP_RISE + 0.92],
      ]) {
        makeBox(
          `${namePrefix}_rail_post_${tag}_${Math.round(Math.abs(bx) * 100)}`,
          { x: 0.04, y: 0.04, z: 0.09 },
          { x: bx, y: by, z: side * (halfW - 0.04) },
          railPostMat,
          { checkCollisions: false, isPickable: false }
        );
      }
    }

    // --- 3 đèn lồng vách công nghiệp (emissive thuần, 0 đèn scene) ---
    for (const [idx, lx, ly] of [
      [0, -0.6, 2.05],
      [1, -4.4, 3.75],
      [2, -8.2, 5.55],
    ]) {
      makeBox(`${namePrefix}_sconce_back_${idx}`, { x: 0.14, y: 0.22, z: 0.035 }, { x: lx, y: ly, z: halfW - 0.018 }, fixtureMat, {
        checkCollisions: false,
        isPickable: false,
      });
      makeBox(`${namePrefix}_sconce_cap_${idx}`, { x: 0.16, y: 0.035, z: 0.11 }, { x: lx, y: ly + 0.095, z: halfW - 0.055 }, fixtureMat, {
        checkCollisions: false,
        isPickable: false,
      });
      makeBox(`${namePrefix}_sconce_bulb_${idx}`, { x: 0.1, y: 0.12, z: 0.07 }, { x: lx, y: ly + 0.01, z: halfW - 0.05 }, bulbMat, {
        checkCollisions: false,
        isPickable: false,
      });
    }

    // --- Cánh cửa bản lề đầu trên (x = -8.80, yBase = 3.50, checkCollisions: false trên lá đang xoay) ---
    const leafW = 0.93;
    const leafH = 2.08;
    const leafD = 0.044;
    const hingePivot = new TransformNode(`${upperDoorId}_hinge`, scene);
    hingePivot.parent = root;
    hingePivot.position.set(-L, RAMP_RISE, 0.465);
    childNodes.push(hingePivot);

    const doorMeshes = [];
    const registerDoorMesh = (mesh) => {
      tagInteractable(mesh, upperDoorId, upperDoorLabel, upperDoorPrompt);
      doorMeshes.push(mesh);
      return mesh;
    };

    registerDoorMesh(
      makeBox(
        `${upperDoorId}_leaf`,
        { x: leafD, y: leafH, z: leafW },
        { x: -leafD / 2, y: leafH / 2, z: -leafW / 2 },
        upperLeafMat,
        { parent: hingePivot, wrap: true, checkCollisions: false, inkEdges: 0.65 }
      )
    );
    registerDoorMesh(
      makeBox(
        `${upperDoorId}_handle_front`,
        { x: 0.038, y: 0.05, z: 0.05 },
        { x: -0.063, y: 1.0, z: -0.785 },
        upperBrassMat,
        { parent: hingePivot, checkCollisions: false }
      )
    );
    registerDoorMesh(
      makeBox(
        `${upperDoorId}_handle_back`,
        { x: 0.038, y: 0.05, z: 0.05 },
        { x: 0.019, y: 1.0, z: -0.785 },
        upperBrassMat,
        { parent: hingePivot, checkCollisions: false }
      )
    );

    const doorCollider = makeBox(
      `${upperDoorId}_collider`,
      { x: 0.16, y: dh, z: 0.99 },
      { x: -L - 0.02, y: RAMP_RISE + dh / 2, z: 0 },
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

    upperDoorAnimObserver = scene.onBeforeRenderObservable.add(() => {
      const target = targetOpen ? 1 : 0;
      if (progress === target) return;
      const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
      const step = dt / duration;
      progress = target > progress ? Math.min(1, progress + step) : Math.max(0, progress - step);
      applyAngle(progress);
    });

    upperDoor = {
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
        const meta = {
          interactId: upperDoorId,
          label: upperDoorLabel,
          ...(promptText ? { promptText } : {}),
        };
        for (const mesh of doorMeshes) mesh.metadata = { ...meta };
      },
      hinge: hingePivot,
      collider: doorCollider,
    };
  } catch (err) {
    dispose();
    throw err;
  }

  return {
    id: namePrefix,
    root,
    upperDoor,
    dispose,
  };
}
