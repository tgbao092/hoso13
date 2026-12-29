// Quản lý cặp phòng seamless tổng quát (tối đa 2 phòng sống đồng thời, mặt phẳng hysteresis ±0.25 m, rig 3 đèn thuộc scene).
import { Scene } from '@babylonjs/core/scene';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';

export const DEFAULT_HYSTERESIS_M = 0.25;

export const DRESSING_ROOM13_OFFSET = { x: 13.0, y: 0.0, z: 0.0, rotY: 0 };

export const DRESSING_ROOM13_PORTAL = {
  id: 'door_dressing_to_room13',
  fromRoom: 'dressing',
  toRoom: 'room13',
  center: { x: 12.9, y: 0, z: 0 },
  normal: { x: 1, y: 0, z: 0 },
  tangent: { x: 0, y: 0, z: 1 },
  width: 1.04,
  hysteresis: DEFAULT_HYSTERESIS_M,
  antiTrapDepth: 0.95,
  antiTrapHalfWidth: 0.85,
};

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
const lerpColor3ToRef = (a, b, t, out) => {
  out.set(lerp(a.r, b.r, t), lerp(a.g, b.g, t), lerp(a.b, b.b, t));
};

function readTransform(offsetOrRoom) {
  if (!offsetOrRoom) return { ox: 0, oy: 0, oz: 0, rotY: 0 };
  if (offsetOrRoom.root?.position) {
    const abs = offsetOrRoom.root.getAbsolutePosition?.() || offsetOrRoom.root.position;
    return {
      ox: abs.x || 0,
      oy: abs.y || 0,
      oz: abs.z || 0,
      rotY: offsetOrRoom.root.rotation?.y || 0,
    };
  }
  return {
    ox: offsetOrRoom.x || 0,
    oy: offsetOrRoom.y || 0,
    oz: offsetOrRoom.z || 0,
    rotY: offsetOrRoom.rotY || 0,
  };
}

// Hệ tay trái Babylon.js: rotY = +90° biến +X -> -Z và +Z -> +X.
export function roomLocalToWorld(offsetOrRoom, localPos) {
  const { ox, oy, oz, rotY } = readTransform(offsetOrRoom);
  const lx = localPos?.x || 0;
  const ly = localPos?.y || 0;
  const lz = localPos?.z || 0;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  return {
    x: ox + lx * cos + lz * sin,
    y: oy + ly,
    z: oz - lx * sin + lz * cos,
  };
}

export function worldToRoomLocal(offsetOrRoom, worldPos) {
  const { ox, oy, oz, rotY } = readTransform(offsetOrRoom);
  const dx = (worldPos?.x || 0) - ox;
  const dy = (worldPos?.y || 0) - oy;
  const dz = (worldPos?.z || 0) - oz;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  return {
    x: dx * cos - dz * sin,
    y: dy,
    z: dx * sin + dz * cos,
  };
}

function getPortalCoords(portal, playerPos) {
  const dx = (playerPos?.x || 0) - portal.center.x;
  const dy = (playerPos?.y || 0) - portal.center.y;
  const dz = (playerPos?.z || 0) - portal.center.z;
  const n = portal.normal;
  const t = portal.tangent;
  return {
    signedDist: dx * n.x + dy * (n.y || 0) + dz * n.z,
    lateral: Math.abs(dx * t.x + dy * (t.y || 0) + dz * t.z),
  };
}

export function evaluatePortalCrossing(portal, playerPos, currentRoomId) {
  if (!portal || !playerPos) return null;
  const { signedDist, lateral } = getPortalCoords(portal, playerPos);
  if (lateral > portal.width / 2 + 0.45) return null;
  const hyst = portal.hysteresis ?? DEFAULT_HYSTERESIS_M;
  if (currentRoomId === portal.fromRoom && signedDist > hyst) return portal.toRoom;
  if (currentRoomId === portal.toRoom && signedDist < -hyst) return portal.fromRoom;
  return null;
}

export function isPlayerBlockingPortal(portal, playerPos) {
  if (!portal || !playerPos) return false;
  const { signedDist, lateral } = getPortalCoords(portal, playerPos);
  const depth = portal.antiTrapDepth ?? 0.95;
  const halfW = portal.antiTrapHalfWidth ?? portal.width / 2 + 0.25;
  return Math.abs(signedDist) < depth && lateral < halfW;
}

export function createWallPlug(makeBox, name, size, pos, material, { wrap = true, faceUV = undefined, parent = undefined } = {}) {
  const opts = { checkCollisions: false, isPickable: false, wrap, faceUV };
  if (parent) opts.parent = parent;
  const mesh = makeBox(name, size, pos, material, opts);
  return {
    mesh,
    isPlugged: () => mesh.isEnabled(),
    setPlugged(v) {
      mesh.setEnabled(Boolean(v));
    },
  };
}

const DR_FOG = Color3.FromHexString('#0D0A0A');
const R13_FOG = Color3.FromHexString('#08141F');
const DR_AMB_DIFF = Color3.FromHexString('#5c5048');
const DR_AMB_GROUND = Color3.FromHexString('#1a1513');
const R13_AMB_DIFF = Color3.FromHexString('#2c4e64');
const R13_AMB_GROUND = Color3.FromHexString('#08131d');
const DR_KEY_DIFF = Color3.FromHexString('#e8be7d');
const DR_KEY_SPEC = Color3.FromHexString('#241b11');
const DR_FILL_DIFF = Color3.FromHexString('#e5b874');
const DR_FILL_SPEC = Color3.FromHexString('#221910');
const R13_DESK_DIFF = Color3.FromHexString('#9bd4eb');
const R13_DESK_SPEC = Color3.FromHexString('#1a3342');
const R13_PORTAL_DIFF = Color3.FromHexString('#6eb8d8');
const R13_PORTAL_SPEC = Color3.FromHexString('#122634');

export function createDressingRoom13LightingUpdater(scene) {
  let zoneBlend = 0;
  let fillMode = 'dressing_east';
  let fillFade = 1;
  let deskIntensity = 1.5;
  let keyInBeat3 = false;

  const setFillDressingEast = (fillLight) => {
    fillLight.position.set(10.6, 2.86, 0);
    fillLight.range = 8.5;
    fillLight.diffuse.copyFrom(DR_FILL_DIFF);
    fillLight.specular.copyFrom(DR_FILL_SPEC);
    fillLight.intensity = 1.35 * fillFade;
  };

  return (rig, dt, { playerPos, activeRoomId, neighborRoom }) => {
    if (!rig?.ambient || !rig?.keyLight || !rig?.fillLight) return;
    scene.fogMode = Scene.FOGMODE_EXP2;

    if (!neighborRoom) {
      zoneBlend = 0;
      keyInBeat3 = false;
      fillMode = 'dressing_east';
      fillFade = 1;
      deskIntensity = 1.5;
      rig.ambient.direction.set(0.08, 1, -0.1);
      rig.ambient.intensity = 0.25;
      rig.ambient.diffuse.copyFrom(DR_AMB_DIFF);
      rig.ambient.groundColor.copyFrom(DR_AMB_GROUND);

      rig.keyLight.position.set(3.6, 2.86, 0);
      rig.keyLight.intensity = 1.25;
      rig.keyLight.range = 9.0;
      rig.keyLight.diffuse.copyFrom(DR_KEY_DIFF);
      rig.keyLight.specular.copyFrom(DR_KEY_SPEC);

      setFillDressingEast(rig.fillLight);

      scene.fogDensity = 0.024;
      scene.fogColor.copyFrom(DR_FOG);
      scene.clearColor.set(DR_FOG.r, DR_FOG.g, DR_FOG.b, 1);
      return;
    }

    const { beat = 1, reducedFlash = false } = neighborRoom.getBeatState?.() || {};
    const b = Math.min(3, Math.max(1, Number(beat) || 1));
    const inBeat3 = activeRoomId === 'room13' && b >= 3;
    const px = playerPos?.x ?? 0;

    const targetZoneBlend = inBeat3 ? 1 : clamp((px - 11.4) / (14.2 - 11.4), 0, 1);
    if (dt <= 0) {
      zoneBlend = targetZoneBlend;
    } else {
      zoneBlend = lerp(zoneBlend, targetZoneBlend, Math.min(1, dt * 4.5));
      if (Math.abs(zoneBlend - targetZoneBlend) < 0.002) zoneBlend = targetZoneBlend;
    }

    rig.ambient.intensity = lerp(0.25, 0.3, zoneBlend);
    lerpColor3ToRef(DR_AMB_DIFF, R13_AMB_DIFF, zoneBlend, rig.ambient.diffuse);
    lerpColor3ToRef(DR_AMB_GROUND, R13_AMB_GROUND, zoneBlend, rig.ambient.groundColor);

    const r13FogDensity = b >= 3 ? 0.056 : b === 2 ? 0.046 : 0.04;
    scene.fogDensity = lerp(0.024, r13FogDensity, zoneBlend);
    lerpColor3ToRef(DR_FOG, R13_FOG, zoneBlend, scene.fogColor);
    scene.clearColor.set(scene.fogColor.r, scene.fogColor.g, scene.fogColor.b, 1);

    // Đèn #2: nhường sang room13_portal_light ở Nhịp 3 (vách Tây đã bịt kín che dressing).
    if (inBeat3) {
      keyInBeat3 = true;
      rig.keyLight.position.set(13.35, 1.35, 0);
      rig.keyLight.intensity = 0.45;
      rig.keyLight.range = 5.2;
      rig.keyLight.diffuse.copyFrom(R13_PORTAL_DIFF);
      rig.keyLight.specular.copyFrom(R13_PORTAL_SPEC);
    } else {
      const targetKeyX = clamp(px - 1.4, 3.6, 10.2);
      const keyX =
        dt <= 0 || keyInBeat3
          ? targetKeyX
          : lerp(rig.keyLight.position.x, targetKeyX, Math.min(1, dt * 4.5));
      keyInBeat3 = false;
      rig.keyLight.position.set(keyX, 2.86, 0);
      rig.keyLight.range = lerp(9.0, 6.4, (keyX - 3.6) / 6.6);
      rig.keyLight.intensity = lerp(1.35, 0.95, zoneBlend);
      rig.keyLight.diffuse.copyFrom(DR_KEY_DIFF);
      rig.keyLight.specular.copyFrom(DR_KEY_SPEC);
    }

    // Đèn #3: pha tắt 0.12 s -> chuyển sang bàn Room 13 -> sáng dần 0.25 s.
    const targetFillMode = 'room13_desk';
    const targetDeskX = b === 2 ? 15.45 : 15.05;
    const targetDeskY = b === 2 ? 2.25 : 2.82;
    const targetDeskInt = b === 2 ? (reducedFlash ? 1.45 : 1.75) : b >= 3 ? 0.95 : 1.5;
    const targetDeskRange = b === 2 ? 5.8 : b >= 3 ? 6.5 : 5.6;

    if (dt <= 0) {
      fillMode = targetFillMode;
      fillFade = 1;
      rig.fillLight.position.set(targetDeskX, targetDeskY, 0);
      rig.fillLight.range = targetDeskRange;
      rig.fillLight.diffuse.copyFrom(R13_DESK_DIFF);
      rig.fillLight.specular.copyFrom(R13_DESK_SPEC);
      rig.fillLight.intensity = targetDeskInt;
      return;
    }

    if (fillMode !== targetFillMode) {
      fillFade = Math.max(0, fillFade - dt / 0.12);
      if (fillFade <= 0.001) {
        fillMode = targetFillMode;
        fillFade = 0;
        rig.fillLight.position.set(targetDeskX, targetDeskY, 0);
        rig.fillLight.range = targetDeskRange;
        rig.fillLight.diffuse.copyFrom(R13_DESK_DIFF);
        rig.fillLight.specular.copyFrom(R13_DESK_SPEC);
      } else {
        setFillDressingEast(rig.fillLight);
        return;
      }
    }

    fillFade = Math.min(1, fillFade + dt / 0.25);
    const alpha = Math.min(1, dt * 4.5);
    deskIntensity = lerp(deskIntensity, targetDeskInt, alpha);
    rig.fillLight.position.set(
      lerp(rig.fillLight.position.x, targetDeskX, alpha),
      lerp(rig.fillLight.position.y, targetDeskY, alpha),
      0
    );
    rig.fillLight.range = lerp(rig.fillLight.range, targetDeskRange, alpha);
    rig.fillLight.diffuse.copyFrom(R13_DESK_DIFF);
    rig.fillLight.specular.copyFrom(R13_DESK_SPEC);
    rig.fillLight.intensity = deskIntensity * fillFade;
  };
}

export function createSeamlessWorldManager(scene, { onActiveRoomChange } = {}) {
  let cfg = null;
  let primaryRoom = null;
  let neighborRoom = null;
  let neighborMount = null;
  let activeRoomId = null;
  let pendingUnloadOnClose = false;
  let rig = null;

  const ensureRigLights = () => {
    if (rig) return rig;
    const ambient = new HemisphericLight('world_ambient', new Vector3(0.08, 1, -0.1), scene);
    ambient.intensity = 0.25;
    ambient.diffuse = DR_AMB_DIFF.clone();
    ambient.groundColor = DR_AMB_GROUND.clone();

    const keyLight = new PointLight('world_key_light', new Vector3(3.6, 2.86, 0), scene);
    keyLight.intensity = 1.25;
    keyLight.range = 9.0;
    keyLight.diffuse = DR_KEY_DIFF.clone();
    keyLight.specular = DR_KEY_SPEC.clone();

    const fillLight = new PointLight('world_fill_light', new Vector3(10.6, 2.86, 0), scene);
    fillLight.intensity = 1.35;
    fillLight.range = 8.5;
    fillLight.diffuse = DR_FILL_DIFF.clone();
    fillLight.specular = DR_FILL_SPEC.clone();

    rig = { ambient, keyLight, fillLight };
    return rig;
  };

  const releaseRigLights = () => {
    if (!rig) return;
    rig.ambient?.dispose();
    rig.keyLight?.dispose();
    rig.fillLight?.dispose();
    rig = null;
  };

  const syncRoomBounds = (room) => {
    if (!room?.root) return;
    room.root.parent?.computeWorldMatrix?.(true);
    room.root.computeWorldMatrix(true);
    const meshes = room.root.getChildMeshes?.(false) || [];
    for (const mesh of meshes) {
      mesh.computeWorldMatrix(true);
      mesh.refreshBoundingInfo(true);
    }
  };

  const unmountNeighbor = () => {
    if (neighborRoom) {
      neighborRoom.dispose();
      neighborRoom = null;
    }
    if (neighborMount) {
      neighborMount.dispose();
      neighborMount = null;
    }
    cfg?.onNeighborUnmounted?.();
    if (primaryRoom && cfg?.setWallPlug) {
      cfg.setWallPlug(primaryRoom, true);
    }
  };

  const openNeighbor = ({ immediate = false } = {}) => {
    if (!cfg || !primaryRoom) return false;
    pendingUnloadOnClose = false;
    if (!neighborRoom) {
      neighborMount = new TransformNode(`seamless_mount_${cfg.neighborId}`, scene);
      neighborMount.parent = primaryRoom.root;
      const off = cfg.offset || { x: 0, y: 0, z: 0, rotY: 0 };
      neighborMount.position.set(off.x || 0, off.y || 0, off.z || 0);
      neighborMount.rotation.set(0, off.rotY || 0, 0);
      neighborRoom = cfg.createNeighbor();
      if (neighborRoom?.root) {
        neighborRoom.root.parent = neighborMount;
      }
      syncRoomBounds(neighborRoom);
    }
    cfg.setWallPlug?.(primaryRoom, false);
    const portalDoor = cfg.getPortalDoor?.(primaryRoom);
    portalDoor?.setOpen(true, { immediate });
    return true;
  };

  const closeNeighbor = ({ immediate = false, playerPos = null } = {}) => {
    if (!cfg || !primaryRoom) return { ok: false, reason: 'inactive' };
    if (activeRoomId === cfg.neighborId) return { ok: false, reason: 'inside_neighbor' };
    if (!immediate && playerPos && isPlayerBlockingPortal(cfg.portal, playerPos)) {
      return { ok: false, reason: 'blocked' };
    }
    const portalDoor = cfg.getPortalDoor?.(primaryRoom);
    portalDoor?.setOpen(false, { immediate });
    if (immediate) {
      pendingUnloadOnClose = false;
      unmountNeighbor();
      return { ok: true };
    }
    if (neighborRoom) pendingUnloadOnClose = true;
    else cfg.setWallPlug?.(primaryRoom, true);
    return { ok: true };
  };

  const unload = () => {
    pendingUnloadOnClose = false;
    unmountNeighbor();
    if (primaryRoom) {
      primaryRoom.dispose();
      primaryRoom = null;
    }
    cfg = null;
    activeRoomId = null;
    releaseRigLights();
  };

  const mountCluster = (clusterCfg) => {
    unload();
    cfg = clusterCfg;
    ensureRigLights();
    primaryRoom = cfg.primaryRoom;
    activeRoomId = cfg.initialRoomId || cfg.primaryId;
    syncRoomBounds(primaryRoom);
    if (cfg.openNeighborInitially) {
      openNeighbor({ immediate: true });
    } else {
      cfg.setWallPlug?.(primaryRoom, true);
    }
    if (cfg.updateLighting && rig) {
      cfg.updateLighting(rig, 0, {
        playerPos: cfg.initialPlayerPos || { x: 0, y: 1.65, z: 0 },
        activeRoomId,
        primaryRoom,
        neighborRoom,
      });
    }
  };

  const update = (dt, { playerPos, inGame = true, isTransitioning = false } = {}) => {
    if (!cfg || !primaryRoom) return;
    const portalDoor = cfg.getPortalDoor?.(primaryRoom);

    if (pendingUnloadOnClose && (portalDoor?.getProgress?.() ?? 0) <= 0.001) {
      pendingUnloadOnClose = false;
      unmountNeighbor();
    }

    if (inGame && !isTransitioning && neighborRoom && portalDoor?.isOpen?.() && playerPos) {
      const nextRoomId = evaluatePortalCrossing(cfg.portal, playerPos, activeRoomId);
      if (nextRoomId && nextRoomId !== activeRoomId) {
        const prevRoomId = activeRoomId;
        activeRoomId = nextRoomId;
        onActiveRoomChange?.(nextRoomId, { prevRoomId, primaryRoom, neighborRoom });
      }
    }

    if (cfg.updateLighting && rig) {
      cfg.updateLighting(rig, dt, { playerPos, activeRoomId, primaryRoom, neighborRoom });
    }
  };

  return {
    mountCluster,
    openNeighbor,
    closeNeighbor,
    update,
    unload,
    syncRoomBounds,
    setActiveRoomId(id) {
      activeRoomId = id;
    },
    getActiveRoomId: () => activeRoomId,
    getPrimaryRoom: () => primaryRoom,
    getNeighborRoom: () => neighborRoom,
    getRigLights: () => rig,
    isActive: () => Boolean(cfg && primaryRoom),
    dispose: unload,
  };
}
