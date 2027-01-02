// Quản lý cặp phòng seamless tổng quát (tối đa 2 phòng sống đồng thời, mặt phẳng hysteresis ±0.25 m, rig 3 đèn thuộc scene + rebase an toàn).
import { Scene } from '@babylonjs/core/scene';
import { Light } from '@babylonjs/core/Lights/light';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { SpotLight } from '@babylonjs/core/Lights/spotLight';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Matrix, Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { createBoothStair } from './booth-stair.js';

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

export const SEAMLESS_ROOMS = new Set(['foyer', 'auditorium', 'office', 'backstage', 'booth', 'dressing', 'room13']);

export const SEAMLESS_PORTALS = [
  {
    id: 'foyer_aud',
    ownerRoom: 'foyer',
    otherRoom: 'auditorium',
    ownerDoorId: 'door_foyer_to_aud',
    otherDoorId: 'door_aud_to_foyer',
    offsetFromOwner: { x: 0, y: 0, z: 7.2, rotY: 0 },
    offsetFromOther: { x: 0, y: 0, z: -7.2, rotY: 0 },
    localCenter: { x: 0, y: 0, z: 7.1 },
    localNormal: { x: 0, y: 0, z: 1 },
    localTangent: { x: 1, y: 0, z: 0 },
    width: 1.5,
    hysteresis: DEFAULT_HYSTERESIS_M,
    antiTrapDepth: 0.95,
    antiTrapHalfWidth: 1.0,
    allowOwnerDoorPickFromOther: true,
    getDoor: (r) => r?.auditoriumDoor,
    setOwnerPlug: (r, plugged) => r?.setAudWallPlug?.(plugged),
    setOtherPlug: (r, plugged) => r?.setFoyerDoorPlug?.(plugged),
  },
  {
    id: 'foyer_office',
    ownerRoom: 'foyer',
    otherRoom: 'office',
    ownerDoorId: 'door_foyer_to_office',
    otherDoorId: 'door_office_to_foyer',
    offsetFromOwner: { x: 3.85, y: 0, z: 7.2, rotY: 0 },
    offsetFromOther: { x: -3.85, y: 0, z: -7.2, rotY: 0 },
    localCenter: { x: 3.85, y: 0, z: 7.1 },
    localNormal: { x: 0, y: 0, z: 1 },
    localTangent: { x: 1, y: 0, z: 0 },
    width: 0.9,
    hysteresis: DEFAULT_HYSTERESIS_M,
    antiTrapDepth: 0.95,
    antiTrapHalfWidth: 0.75,
    allowOwnerDoorPickFromOther: true,
    getDoor: (r) => r?.officeDoor,
    setOwnerPlug: (r, plugged) => r?.setOfficeWallPlug?.(plugged),
    setOtherPlug: (r, plugged) => r?.setFoyerDoorPlug?.(plugged),
  },
  {
    id: 'office_dressing',
    ownerRoom: 'office',
    otherRoom: 'dressing',
    ownerDoorId: 'door_office_to_dressing',
    otherDoorId: 'door_dressing_to_office',
    offsetFromOwner: { x: 0.4, y: 0, z: 6.7, rotY: 0 },
    offsetFromOther: { x: -0.4, y: 0, z: -6.7, rotY: 0 },
    localCenter: { x: 1.65, y: 0, z: 4.9 },
    localNormal: { x: 0, y: 0, z: 1 },
    localTangent: { x: 1, y: 0, z: 0 },
    width: 0.9,
    hysteresis: DEFAULT_HYSTERESIS_M,
    antiTrapDepth: 0.95,
    antiTrapHalfWidth: 0.75,
    allowOwnerDoorPickFromOther: true,
    getDoor: (r) => r?.dressingDoor,
    setOwnerPlug: (r, plugged) => r?.setDressingWallPlug?.(plugged),
    setOtherPlug: (r, plugged) => r?.setOfficeDoorPlug?.(plugged),
  },
  {
    id: 'aud_bs',
    ownerRoom: 'auditorium',
    otherRoom: 'backstage',
    ownerDoorId: 'door_aud_to_bs',
    otherDoorId: 'door_bs_to_aud',
    offsetFromOwner: { x: 5.2, y: 0, z: 7.25, rotY: Math.PI / 2 },
    offsetFromOther: { x: 7.25, y: 0, z: -5.2, rotY: -Math.PI / 2 },
    localCenter: { x: 5.1, y: 0, z: 7.25 },
    localNormal: { x: 1, y: 0, z: 0 },
    localTangent: { x: 0, y: 0, z: 1 },
    width: 1.05,
    hysteresis: DEFAULT_HYSTERESIS_M,
    antiTrapDepth: 0.95,
    antiTrapHalfWidth: 0.85,
    allowOwnerDoorPickFromOther: true,
    getDoor: (r) => r?.backstageDoor,
    setOwnerPlug: (r, plugged) => r?.setBackstageWallPlug?.(plugged),
    setOtherPlug: (r, plugged) => r?.setAudDoorPlug?.(plugged),
  },
  {
    id: 'aud_booth',
    ownerRoom: 'auditorium',
    otherRoom: 'booth',
    ownerDoorId: 'door_aud_to_booth',
    otherDoorId: 'door_booth_to_aud',
    offsetFromOwner: { x: -14.0, y: 3.5, z: 0.9, rotY: -Math.PI / 2 },
    offsetFromOther: { x: -0.9, y: -3.5, z: -14.0, rotY: Math.PI / 2 },
    localCenter: { x: -9.5, y: 1.75, z: 1.35 },
    localNormal: { x: -1, y: 0, z: 0 },
    localTangent: { x: 0, y: 0, z: 1 },
    width: 1.4,
    hysteresis: DEFAULT_HYSTERESIS_M,
    antiTrapDepth: 5.05,
    antiTrapHalfWidth: 0.95,
    allowOwnerDoorPickFromOther: true,
    bridgeLocalPos: { x: -5.1, y: 0, z: 1.35 },
    otherDoorLabel: 'Lối xuống Khán phòng',
    otherDoorOpenPrompt: 'Đóng lối xuống Khán phòng',
    getDoor: (r) => r?.boothDoor,
    setOwnerPlug: (r, plugged) => r?.setBoothWallPlug?.(plugged),
    setOtherPlug: (r, plugged) => r?.setAudDoorPlug?.(plugged),
    createBridge: (scene, opts) => createBoothStair(scene, opts),
  },
  {
    id: 'bs_booth',
    ownerRoom: 'backstage',
    otherRoom: 'booth',
    ownerDoorId: 'door_bs_to_booth',
    otherDoorId: 'door_booth_to_bs',
    offsetFromOwner: { x: -15.2, y: 3.5, z: 0.95, rotY: 0 },
    offsetFromOther: { x: 15.2, y: -3.5, z: -0.95, rotY: 0 },
    localCenter: { x: -8.3, y: 1.75, z: 2.4 },
    localNormal: { x: -1, y: 0, z: 0 },
    localTangent: { x: 0, y: 0, z: 1 },
    width: 1.4,
    hysteresis: DEFAULT_HYSTERESIS_M,
    antiTrapDepth: 5.05,
    antiTrapHalfWidth: 0.95,
    allowOwnerDoorPickFromOther: true,
    bridgeLocalPos: { x: -3.9, y: 0, z: 2.4 },
    otherDoorLabel: 'Cửa về Hậu trường',
    otherDoorOpenPrompt: 'Đóng cửa về Hậu trường',
    getDoor: (r) => r?.boothDoor,
    setOwnerPlug: (r, plugged) => r?.setBoothWallPlug?.(plugged),
    setOtherPlug: (r, plugged) => r?.setBsDoorPlug?.(plugged),
    createBridge: (scene, opts) => createBoothStair(scene, opts),
  },
  {
    id: 'bs_dressing',
    ownerRoom: 'backstage',
    otherRoom: 'dressing',
    ownerDoorId: 'door_bs_to_dressing',
    otherDoorId: 'door_dressing_to_bs',
    offsetFromOwner: { x: 4.0, y: 0, z: 2.8, rotY: 0 },
    offsetFromOther: { x: -4.0, y: 0, z: -2.8, rotY: 0 },
    localCenter: { x: 3.9, y: 0, z: 2.8 },
    localNormal: { x: 1, y: 0, z: 0 },
    localTangent: { x: 0, y: 0, z: 1 },
    width: 0.95,
    hysteresis: DEFAULT_HYSTERESIS_M,
    antiTrapDepth: 0.95,
    antiTrapHalfWidth: 0.8,
    allowOwnerDoorPickFromOther: true,
    getDoor: (r) => r?.dressingDoor,
    setOwnerPlug: (r, plugged) => r?.setDressingWallPlug?.(plugged),
    setOtherPlug: (r, plugged) => r?.setBackstageDoorPlug?.(plugged),
  },
  {
    id: 'dressing_room13',
    ownerRoom: 'dressing',
    otherRoom: 'room13',
    ownerDoorId: 'door_dressing_to_room13',
    otherDoorId: 'door_room13_to_dressing',
    offsetFromOwner: { x: 13.0, y: 0, z: 0, rotY: 0 },
    offsetFromOther: { x: -13.0, y: 0, z: 0, rotY: 0 },
    localCenter: { x: 12.9, y: 0, z: 0 },
    localNormal: { x: 1, y: 0, z: 0 },
    localTangent: { x: 0, y: 0, z: 1 },
    width: 1.04,
    hysteresis: DEFAULT_HYSTERESIS_M,
    antiTrapDepth: 0.95,
    antiTrapHalfWidth: 0.85,
    allowOwnerDoorPickFromOther: false,
    getDoor: (r) => r?.mirrorDoor,
    setOwnerPlug: (r, plugged) => r?.setRoom13WallPlug?.(plugged),
    setOtherPlug: (r, plugged) => r?.setDressingMounted?.(!plugged),
  },
];

export const SEAMLESS_PORTALS_BY_ID = Object.fromEntries(SEAMLESS_PORTALS.map((p) => [p.id, p]));

export const PORTAL_BY_DOOR_ID = {};
for (const portal of SEAMLESS_PORTALS) {
  PORTAL_BY_DOOR_ID[portal.ownerDoorId] = portal;
  PORTAL_BY_DOOR_ID[portal.otherDoorId] = portal;
}
PORTAL_BY_DOOR_ID.dr_mirror = SEAMLESS_PORTALS_BY_ID.dressing_room13;

export function getPortalForDoor(doorId) {
  return PORTAL_BY_DOOR_ID[doorId] || null;
}

export function isDoorPickableInRoom(roomId, interactId) {
  if (!roomId || !interactId) return false;
  for (const portal of SEAMLESS_PORTALS) {
    if (roomId === portal.ownerRoom) {
      if (interactId === portal.ownerDoorId || interactId === portal.otherDoorId) return true;
    } else if (roomId === portal.otherRoom) {
      if (interactId === portal.otherDoorId) return true;
      if (portal.allowOwnerDoorPickFromOther !== false && interactId === portal.ownerDoorId) return true;
    }
  }
  return false;
}

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
const lerpColor3ToRef = (a, b, t, out) => {
  out.set(lerp(a.r, b.r, t), lerp(a.g, b.g, t), lerp(a.b, b.b, t));
};

const _tmpMat = new Matrix();
const _tmpInvMat = new Matrix();
const _tmpVec = new Vector3();
const _tmpQuat = new Quaternion();

function getRoomWorldMatrix(offsetOrRoom) {
  if (offsetOrRoom?.root?.computeWorldMatrix) {
    return offsetOrRoom.root.computeWorldMatrix(true);
  }
  const ox = offsetOrRoom?.x || 0;
  const oy = offsetOrRoom?.y || 0;
  const oz = offsetOrRoom?.z || 0;
  const rotY = offsetOrRoom?.rotY || 0;
  Matrix.RotationYToRef(rotY, _tmpMat);
  _tmpMat.setTranslationFromFloats(ox, oy, oz);
  return _tmpMat;
}

// Hệ tay trái Babylon.js: dùng ma trận 4x4 đầy đủ để khớp cả dịch chuyển lẫn xoay rotY.
export function roomLocalToWorld(offsetOrRoom, localPos) {
  const lx = localPos?.x || 0;
  const ly = localPos?.y || 0;
  const lz = localPos?.z || 0;
  if (!offsetOrRoom) return { x: lx, y: ly, z: lz };
  const mat = getRoomWorldMatrix(offsetOrRoom);
  Vector3.TransformCoordinatesFromFloatsToRef(lx, ly, lz, mat, _tmpVec);
  return { x: _tmpVec.x, y: _tmpVec.y, z: _tmpVec.z };
}

export function worldToRoomLocal(offsetOrRoom, worldPos) {
  const wx = worldPos?.x || 0;
  const wy = worldPos?.y || 0;
  const wz = worldPos?.z || 0;
  if (!offsetOrRoom) return { x: wx, y: wy, z: wz };
  const mat = getRoomWorldMatrix(offsetOrRoom);
  mat.invertToRef(_tmpInvMat);
  Vector3.TransformCoordinatesFromFloatsToRef(wx, wy, wz, _tmpInvMat, _tmpVec);
  return { x: _tmpVec.x, y: _tmpVec.y, z: _tmpVec.z };
}

export function roomLocalDirToWorld(offsetOrRoom, localDir) {
  const lx = localDir?.x || 0;
  const ly = localDir?.y || 0;
  const lz = localDir?.z || 0;
  if (!offsetOrRoom) return { x: lx, y: ly, z: lz };
  const mat = getRoomWorldMatrix(offsetOrRoom);
  Vector3.TransformNormalFromFloatsToRef(lx, ly, lz, mat, _tmpVec);
  return { x: _tmpVec.x, y: _tmpVec.y, z: _tmpVec.z };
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

// Bảng màu & hằng đèn PBR vật lý (nhiệt độ màu ấm 2700K đối lập bóng râm lạnh 7500K, Prompt 1, 5, 7, 8).
const FOYER_FOG = Color3.FromHexString('#090C11');
const FOYER_AMB_DIFF = Color3.FromHexString('#4a6078');
const FOYER_AMB_GROUND = Color3.FromHexString('#28221e');
const FOYER_KEY_DIFF = Color3.FromHexString('#ffbe6e');
const FOYER_KEY_SPEC = Color3.FromHexString('#ffd9a6');
const FOYER_BOUNCE_DIFF = Color3.FromHexString('#e0985e');

const AUD_WARM_FOG = Color3.FromHexString('#0a0b10');
const AUD_COLD_FOG = Color3.FromHexString('#07131d');
const AUD_WARM_AMB_DIFF = Color3.FromHexString('#444c5c');
const AUD_WARM_AMB_GROUND = Color3.FromHexString('#26181a');
const AUD_COLD_AMB_DIFF = Color3.FromHexString('#1c4a64');
const AUD_COLD_AMB_GROUND = Color3.FromHexString('#081520');
const AUD_WARM_SPOT_DIFF = Color3.FromHexString('#ffca7c');
const AUD_COLD_SPOT_DIFF = Color3.FromHexString('#88d2f0');
const AUD_SPOT_SPEC = Color3.FromHexString('#ffdfad');
const AUD_AISLE_DIFF = Color3.FromHexString('#efb46e');
const AUD_AISLE_SPEC = Color3.FromHexString('#f5cf9a');

const OFFICE_FOG = Color3.FromHexString('#0a0c10');
const OFFICE_AMB_DIFF = Color3.FromHexString('#475c72');
const OFFICE_AMB_GROUND = Color3.FromHexString('#29221d');
const OFFICE_DESK_DIFF = Color3.FromHexString('#ffbe62');
const OFFICE_DESK_SPEC = Color3.FromHexString('#ffdda4');
const OFFICE_CEIL_DIFF = Color3.FromHexString('#f0b66c');
const OFFICE_CEIL_SPEC = Color3.FromHexString('#f5cf9a');
const OFFICE_PAIR_DIFF = Color3.FromHexString('#f5bc6c');
const OFFICE_PAIR_SPEC = Color3.FromHexString('#fad29c');

const BS_FOG = Color3.FromHexString('#090b0f');
const BS_AMB_DIFF = Color3.FromHexString('#34485c');
const BS_AMB_GROUND = Color3.FromHexString('#141820');
const BS_WORK_DIFF = Color3.FromHexString('#ffbe6e');
const BS_WORK_SPEC = Color3.FromHexString('#ffd9a3');
const BS_STORAGE_DIFF = Color3.FromHexString('#d6ae7e');
const BS_STORAGE_SPEC = Color3.FromHexString('#e6c9a4');

const BOOTH_FOG = Color3.FromHexString('#080b10');
const BOOTH_AMB_DIFF = Color3.FromHexString('#32485f');
const BOOTH_AMB_GROUND = Color3.FromHexString('#121720');
const BOOTH_CONSOLE_DIFF = Color3.FromHexString('#f5ba6c');
const BOOTH_CONSOLE_SPEC = Color3.FromHexString('#fad4a0');
const BOOTH_PANEL_DIFF = Color3.FromHexString('#88b8db');
const BOOTH_PANEL_SPEC = Color3.FromHexString('#b8daf2');

const DR_FOG = Color3.FromHexString('#090b0f');
const DR_AMB_DIFF = Color3.FromHexString('#354a60');
const DR_AMB_GROUND = Color3.FromHexString('#15171e');
const DR_KEY_DIFF = Color3.FromHexString('#f7bc6c');
const DR_KEY_SPEC = Color3.FromHexString('#fbd7a4');
const DR_FILL_DIFF = Color3.FromHexString('#eda85a');
const DR_FILL_SPEC = Color3.FromHexString('#f5c990');

const R13_FOG = Color3.FromHexString('#06121c');
const R13_AMB_DIFF = Color3.FromHexString('#224b63');
const R13_AMB_GROUND = Color3.FromHexString('#081520');
const R13_DESK_DIFF = Color3.FromHexString('#94d8f2');
const R13_DESK_SPEC = Color3.FromHexString('#c4ecfc');
const R13_PORTAL_DIFF = Color3.FromHexString('#68bce0');
const R13_PORTAL_SPEC = Color3.FromHexString('#9fdaf2');

const SPOT_BASE_DIR = new Vector3(0, -0.96, 0.28).normalize();
const DOWN_DIR = new Vector3(0, -1, 0);

function setSpotDirLocal(light, room, localDir) {
  if (!light?.direction) return;
  const d = roomLocalDirToWorld(room, localDir);
  const len = Math.hypot(d.x, d.y, d.z) || 1;
  light.direction.set(d.x / len, d.y / len, d.z / len);
}

export function createDressingRoom13LightingUpdater(scene) {
  let zoneBlend = 0;
  let fillMode = 'dressing_east';
  let fillFade = 1;
  let deskIntensity = 1.5;
  let keyInBeat3 = false;

  const setFillDressingEast = (fillLight, drRoom) => {
    const wp = roomLocalToWorld(drRoom, { x: 10.6, y: 2.74, z: 0 });
    fillLight.position.set(wp.x, wp.y, wp.z);
    fillLight.range = 10.5;
    fillLight.diffuse.copyFrom(DR_FILL_DIFF);
    fillLight.specular.copyFrom(DR_FILL_SPEC);
    fillLight.intensity = 12.5 * fillFade;
  };

  return (rig, dt, { playerPos, activeRoomId, primaryRoom, neighborRoom }) => {
    if (!rig?.ambient || !rig?.keyLight || !rig?.fillLight) return;
    scene.fogMode = Scene.FOGMODE_EXP2;

    const drRoom = primaryRoom?.id === 'dressing' ? primaryRoom : neighborRoom?.id === 'dressing' ? neighborRoom : null;
    const r13Room = primaryRoom?.id === 'room13' ? primaryRoom : neighborRoom?.id === 'room13' ? neighborRoom : null;

    if (!r13Room) {
      zoneBlend = 0;
      keyInBeat3 = false;
      fillMode = 'dressing_east';
      fillFade = 1;
      deskIntensity = 22.0;
      rig.ambient.direction.set(0.08, 1, -0.1);
      rig.ambient.intensity = 0.24;
      rig.ambient.diffuse.copyFrom(DR_AMB_DIFF);
      rig.ambient.groundColor.copyFrom(DR_AMB_GROUND);

      const kw = roomLocalToWorld(drRoom, { x: 3.6, y: 2.74, z: 0 });
      rig.keyLight.position.set(kw.x, kw.y, kw.z);
      setSpotDirLocal(rig.keyLight, drRoom, { x: 0.14, y: -0.99, z: 0 });
      rig.keyLight.angle = Math.PI * 0.82;
      rig.keyLight.innerAngle = Math.PI * 0.36;
      rig.keyLight.intensity = 15.5;
      rig.keyLight.range = 11.0;
      rig.keyLight.diffuse.copyFrom(DR_KEY_DIFF);
      rig.keyLight.specular.copyFrom(DR_KEY_SPEC);

      setFillDressingEast(rig.fillLight, drRoom);

      scene.fogDensity = 0.022;
      scene.fogColor.copyFrom(DR_FOG);
      scene.clearColor.set(DR_FOG.r, DR_FOG.g, DR_FOG.b, 1);
      return;
    }

    const { beat = 1, reducedFlash = false } = r13Room.getBeatState?.() || {};
    const b = Math.min(3, Math.max(1, Number(beat) || 1));

    if (!drRoom) {
      rig.ambient.direction.set(0.05, 1, -0.08);
      rig.ambient.intensity = 0.16;
      rig.ambient.diffuse.copyFrom(R13_AMB_DIFF);
      rig.ambient.groundColor.copyFrom(R13_AMB_GROUND);

      // Room 13 solo: controlled cold overhead SpotLight onto desk & cracked mirror (never blows out Phuc!)
      const kw = roomLocalToWorld(r13Room, { x: 1.92, y: 2.84, z: 0 });
      rig.keyLight.position.set(kw.x, kw.y, kw.z);
      setSpotDirLocal(rig.keyLight, r13Room, { x: 0.20, y: -0.98, z: 0 });
      rig.keyLight.angle = Math.PI * 0.80;
      rig.keyLight.innerAngle = Math.PI * 0.34;
      rig.keyLight.intensity = b === 2 ? (reducedFlash ? 9.5 : 11.5) : b >= 3 ? 7.0 : 9.5;
      rig.keyLight.range = 8.0;
      rig.keyLight.diffuse.copyFrom(R13_DESK_DIFF);
      rig.keyLight.specular.copyFrom(R13_DESK_SPEC);

      // Subtle cool fill positioned well away from mirror surface so it never bleaches Phuc
      const portalLocal = b === 2 ? { x: 1.45, y: 1.95, z: 0 } : b >= 3 ? { x: 0.55, y: 1.35, z: 0 } : { x: 0.75, y: 1.95, z: 0 };
      const pw = roomLocalToWorld(r13Room, portalLocal);
      rig.fillLight.position.set(pw.x, pw.y, pw.z);
      rig.fillLight.intensity = b === 2 ? 1.5 : b >= 3 ? 1.2 : 1.4;
      rig.fillLight.range = 6.0;
      rig.fillLight.diffuse.copyFrom(R13_PORTAL_DIFF);
      rig.fillLight.specular.copyFrom(R13_PORTAL_SPEC);

      scene.fogDensity = b >= 3 ? 0.048 : b === 2 ? 0.036 : 0.032;
      scene.fogColor.copyFrom(R13_FOG);
      scene.clearColor.set(R13_FOG.r, R13_FOG.g, R13_FOG.b, 1);
      return;
    }

    const inBeat3 = activeRoomId === 'room13' && b >= 3;
    const localPlayer = worldToRoomLocal(drRoom, playerPos || { x: 0, y: 1.65, z: 0 });
    const px = localPlayer.x;

    const targetZoneBlend = inBeat3 ? 1 : clamp((px - 11.4) / (14.2 - 11.4), 0, 1);
    if (dt <= 0) {
      zoneBlend = targetZoneBlend;
    } else {
      zoneBlend = lerp(zoneBlend, targetZoneBlend, Math.min(1, dt * 4.5));
      if (Math.abs(zoneBlend - targetZoneBlend) < 0.002) zoneBlend = targetZoneBlend;
    }

    rig.ambient.direction.set(0.08, 1, -0.1);
    rig.ambient.intensity = lerp(0.24, 0.28, zoneBlend);
    lerpColor3ToRef(DR_AMB_DIFF, R13_AMB_DIFF, zoneBlend, rig.ambient.diffuse);
    lerpColor3ToRef(DR_AMB_GROUND, R13_AMB_GROUND, zoneBlend, rig.ambient.groundColor);

    const r13FogDensity = b >= 3 ? 0.048 : b === 2 ? 0.038 : 0.034;
    scene.fogDensity = lerp(0.022, r13FogDensity, zoneBlend);
    lerpColor3ToRef(DR_FOG, R13_FOG, zoneBlend, scene.fogColor);
    scene.clearColor.set(scene.fogColor.r, scene.fogColor.g, scene.fogColor.b, 1);

    if (inBeat3) {
      keyInBeat3 = true;
      const pw = roomLocalToWorld(r13Room, { x: 1.85, y: 2.82, z: 0 });
      rig.keyLight.position.set(pw.x, pw.y, pw.z);
      setSpotDirLocal(rig.keyLight, r13Room, { x: -0.25, y: -0.96, z: 0 });
      rig.keyLight.angle = Math.PI * 0.80;
      rig.keyLight.innerAngle = Math.PI * 0.34;
      rig.keyLight.intensity = 16.0;
      rig.keyLight.range = 7.5;
      rig.keyLight.diffuse.copyFrom(R13_PORTAL_DIFF);
      rig.keyLight.specular.copyFrom(R13_PORTAL_SPEC);
    } else {
      const targetKeyLocalX = clamp(px - 1.4, 3.6, 10.2);
      const curKeyLocal = worldToRoomLocal(drRoom, rig.keyLight.position);
      const keyLocalX =
        dt <= 0 || keyInBeat3
          ? targetKeyLocalX
          : lerp(curKeyLocal.x, targetKeyLocalX, Math.min(1, dt * 4.5));
      keyInBeat3 = false;
      const kw = roomLocalToWorld(drRoom, { x: keyLocalX, y: 2.88, z: 0 });
      rig.keyLight.position.set(kw.x, kw.y, kw.z);
      setSpotDirLocal(rig.keyLight, drRoom, { x: 0.10, y: -0.99, z: 0 });
      rig.keyLight.angle = Math.PI * 0.82;
      rig.keyLight.innerAngle = Math.PI * 0.36;
      rig.keyLight.range = lerp(11.0, 7.2, (keyLocalX - 3.6) / 6.6);
      rig.keyLight.intensity = lerp(24.0, 14.0, zoneBlend);
      rig.keyLight.diffuse.copyFrom(DR_KEY_DIFF);
      rig.keyLight.specular.copyFrom(DR_KEY_SPEC);
    }

    const targetFillMode = 'room13_desk';
    const targetDeskLocal = b === 2 ? { x: 1.92, y: 2.68, z: 0 } : { x: 1.92, y: 2.76, z: 0 };
    const targetDeskW = roomLocalToWorld(r13Room, targetDeskLocal);
    const targetDeskInt = b === 2 ? (reducedFlash ? 7.5 : 9.2) : b >= 3 ? 5.5 : 8.0;
    const targetDeskRange = b === 2 ? 6.5 : b >= 3 ? 6.5 : 6.5;

    if (dt <= 0) {
      fillMode = targetFillMode;
      fillFade = 1;
      rig.fillLight.position.set(targetDeskW.x, targetDeskW.y, targetDeskW.z);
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
        rig.fillLight.position.set(targetDeskW.x, targetDeskW.y, targetDeskW.z);
        rig.fillLight.range = targetDeskRange;
        rig.fillLight.diffuse.copyFrom(R13_DESK_DIFF);
        rig.fillLight.specular.copyFrom(R13_DESK_SPEC);
      } else {
        setFillDressingEast(rig.fillLight, drRoom);
        return;
      }
    }

    fillFade = Math.min(1, fillFade + dt / 0.25);
    const alpha = Math.min(1, dt * 4.5);
    deskIntensity = lerp(deskIntensity, targetDeskInt, alpha);
    rig.fillLight.position.set(
      lerp(rig.fillLight.position.x, targetDeskW.x, alpha),
      lerp(rig.fillLight.position.y, targetDeskW.y, alpha),
      lerp(rig.fillLight.position.z, targetDeskW.z, alpha)
    );
    rig.fillLight.range = lerp(rig.fillLight.range, targetDeskRange, alpha);
    rig.fillLight.diffuse.copyFrom(R13_DESK_DIFF);
    rig.fillLight.specular.copyFrom(R13_DESK_SPEC);
    rig.fillLight.intensity = deskIntensity * fillFade;
  };
}

export function createSeamlessWorldManager(scene, options = {}) {
  const {
    createRoom = null,
    getCamera = null,
    getReducedMotion = null,
    onRoomMounted = null,
    onRoomDisposed = null,
    onActiveRoomChange = null,
    onAdjustCameraYaw = null,
    onRebase = null,
    onShadowLightChange = null,
    onEnvironmentModeChange = null,
  } = options;

  let activeRoom = null;
  let neighborRoom = null;
  let activeRoomId = null;
  let neighborRoomId = null;
  let activePortal = null;
  let activeBridge = null;
  let pendingUnloadOnClose = false;
  let rig = null;
  let pairKey = null;
  let pairBlend = 0;
  let lastFillSwap = null;
  let maxObservedLightCount = 0;
  let rebaseCount = 0;
  const dr13Lighting = createDressingRoom13LightingUpdater(scene);

  const trackMaxLights = () => {
    const count = scene.lights.length;
    if (count > maxObservedLightCount) maxObservedLightCount = count;
  };

  const makePointFillLight = () => {
    const light = new PointLight('world_fill_light', new Vector3(0, 2.2, 0), scene);
    light.falloffType = Light.FALLOFF_PHYSICAL;
    light.intensity = 8.0;
    light.range = 10.0;
    light.diffuse = FOYER_BOUNCE_DIFF.clone();
    light.specular = FOYER_KEY_SPEC.clone();
    return light;
  };

  const makeSpotFillLight = () => {
    const light = new SpotLight(
      'world_fill_light',
      new Vector3(0, 5.55, 9.25),
      SPOT_BASE_DIR.clone(),
      Math.PI * 0.56,
      2.0,
      scene
    );
    light.falloffType = Light.FALLOFF_PHYSICAL;
    light.innerAngle = Math.PI * 0.24;
    light.intensity = 92.0;
    light.range = 18.0;
    light.diffuse = AUD_WARM_SPOT_DIFF.clone();
    light.specular = AUD_SPOT_SPEC.clone();
    return light;
  };

  const ensureRigLights = (wantFillType = 'point') => {
    if (!rig) {
      const ambient = new HemisphericLight('world_ambient', new Vector3(0.08, 1, -0.1), scene);
      ambient.intensity = 0.22;
      ambient.diffuse = FOYER_AMB_DIFF.clone();
      ambient.groundColor = FOYER_AMB_GROUND.clone();

      // Primary shadow-casting shaped SpotLight (Prompts 1, 4, 5)
      const keyLight = new SpotLight(
        'world_key_light',
        new Vector3(0, 3.16, 5.8),
        DOWN_DIR.clone(),
        Math.PI * 0.84,
        1.6,
        scene
      );
      keyLight.falloffType = Light.FALLOFF_PHYSICAL;
      keyLight.innerAngle = Math.PI * 0.36;
      keyLight.intensity = 34.0;
      keyLight.range = 13.0;
      keyLight.diffuse = FOYER_KEY_DIFF.clone();
      keyLight.specular = FOYER_KEY_SPEC.clone();

      const fillLight = wantFillType === 'spot' ? makeSpotFillLight() : makePointFillLight();
      rig = { ambient, keyLight, fillLight, fillType: wantFillType };
      trackMaxLights();
      onShadowLightChange?.(wantFillType === 'spot' ? fillLight : keyLight);
      return rig;
    }

    if (rig.fillType !== wantFillType) {
      const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const prevType = rig.fillType;
      if (prevType === 'spot') {
        onShadowLightChange?.(rig.keyLight);
      }
      // Ràng buộc bắt buộc: dispose() đèn cũ TRƯỚC khi tạo đèn mới để scene.lights.length không bao giờ lên 5.
      rig.fillLight?.dispose();
      rig.fillLight = null;
      const peakBeforeCreate = scene.lights.length;
      rig.fillLight = wantFillType === 'spot' ? makeSpotFillLight() : makePointFillLight();
      rig.fillType = wantFillType;
      const swapMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
      trackMaxLights();
      onShadowLightChange?.(wantFillType === 'spot' ? rig.fillLight : rig.keyLight);
      lastFillSwap = {
        from: prevType,
        to: wantFillType,
        swapMs: Number(swapMs.toFixed(2)),
        midDisposeCount: peakBeforeCreate,
        lightCountAfter: scene.lights.length,
      };
    }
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
    room.root.computeWorldMatrix(true);
    const nodes = room.root.getChildTransformNodes?.(false) || [];
    for (const tn of nodes) tn.computeWorldMatrix(true);
    const meshes = room.root.getChildMeshes?.(false) || [];
    for (const mesh of meshes) {
      mesh.computeWorldMatrix(true);
      mesh.refreshBoundingInfo(true);
    }
  };

  const transformCameraForRebase = (camera, invMatrix, rotY = 0) => {
    if (!camera || !invMatrix) return;
    // Giữ nguyên tham chiếu Vector3 của camera.position (được camera.movement._cameraPosition dùng chung).
    Vector3.TransformCoordinatesToRef(camera.position, invMatrix, camera.position);
    if (camera._oldPosition) {
      Vector3.TransformCoordinatesToRef(camera._oldPosition, invMatrix, camera._oldPosition);
    }
    camera._deferredPositionUpdate?.copyFrom?.(camera.position);
    if (camera.cameraDirection) {
      Vector3.TransformNormalToRef(camera.cameraDirection, invMatrix, camera.cameraDirection);
    }
    if (Math.abs(rotY) > 1e-6) {
      if (onAdjustCameraYaw) {
        onAdjustCameraYaw(-rotY);
      } else {
        camera.rotation.y -= rotY;
      }
      if (camera.rotationQuaternion) {
        Quaternion.RotationAxisToRef(Vector3.UpReadOnly, -rotY, _tmpQuat);
        _tmpQuat.multiplyToRef(camera.rotationQuaternion, camera.rotationQuaternion);
      }
    }
    camera.computeWorldMatrix?.(true);
    camera.getViewMatrix?.(true);
  };

  const rebaseActiveRoomToOrigin = () => {
    if (!activeRoom || neighborRoom || !activeRoom.root?.position) return false;
    const pos = activeRoom.root.position;
    const rotY = activeRoom.root.rotation?.y || 0;
    if (
      Math.abs(pos.x) <= 1e-6 &&
      Math.abs(pos.y) <= 1e-6 &&
      Math.abs(pos.z) <= 1e-6 &&
      Math.abs(rotY) <= 1e-6
    ) {
      return false;
    }
    const dx = -pos.x;
    const dy = -pos.y;
    const dz = -pos.z;
    const invMatrix = activeRoom.root.computeWorldMatrix(true).clone().invert();
    activeRoom.root.position.set(0, 0, 0);
    activeRoom.root.rotation.set(0, 0, 0);
    syncRoomBounds(activeRoom);
    const cam = getCamera?.() || scene.activeCamera;
    transformCameraForRebase(cam, invMatrix, rotY);
    applyLighting(0, cam?.position || { x: 0, y: 1.65, z: 0 });
    activeRoom.onRebase?.({ dx, dy, dz, rotY, invMatrix });
    onRebase?.({ roomId: activeRoomId, dx, dy, dz, rotY, invMatrix });
    rebaseCount += 1;
    return true;
  };

  const setAllPlugsClosed = (roomId, room) => {
    if (!room) return;
    for (const portal of SEAMLESS_PORTALS) {
      if (portal.ownerRoom === roomId) portal.setOwnerPlug?.(room, true);
      if (portal.otherRoom === roomId) portal.setOtherPlug?.(room, true);
    }
  };

  const getRoomById = (roomId) => {
    if (activeRoomId === roomId) return activeRoom;
    if (neighborRoomId === roomId) return neighborRoom;
    return null;
  };

  const getWorldPortal = (portal) => {
    if (!portal) return null;
    const owner = getRoomById(portal.ownerRoom);
    return {
      id: portal.ownerDoorId,
      fromRoom: portal.ownerRoom,
      toRoom: portal.otherRoom,
      center: roomLocalToWorld(owner, portal.localCenter),
      normal: roomLocalDirToWorld(owner, portal.localNormal),
      tangent: roomLocalDirToWorld(owner, portal.localTangent),
      width: portal.width,
      hysteresis: portal.hysteresis ?? DEFAULT_HYSTERESIS_M,
      antiTrapDepth: portal.antiTrapDepth ?? 0.95,
      antiTrapHalfWidth: portal.antiTrapHalfWidth ?? portal.width / 2 + 0.25,
    };
  };

  const applyLighting = (dt, playerPos) => {
    if (!activeRoom) return;
    const hasAud = activeRoomId === 'auditorium' || neighborRoomId === 'auditorium';
    const currentRig = ensureRigLights(hasAud ? 'spot' : 'point');
    scene.fogMode = Scene.FOGMODE_EXP2;

    const foyerRoom = getRoomById('foyer');
    const audRoom = getRoomById('auditorium');
    const officeRoom = getRoomById('office');
    const bsRoom = getRoomById('backstage');
    const boothRoom = getRoomById('booth');
    const drRoom = getRoomById('dressing');
    const r13Room = getRoomById('room13');

    const nextPairKey = [activeRoomId, neighborRoomId].filter(Boolean).sort().join('+');
    if (nextPairKey !== pairKey) {
      pairKey = nextPairKey;
      pairBlend = 0;
      if (nextPairKey === 'auditorium+foyer') pairBlend = activeRoomId === 'auditorium' ? 1 : 0;
      else if (nextPairKey === 'foyer+office') pairBlend = activeRoomId === 'office' ? 1 : 0;
      else if (nextPairKey === 'dressing+office') pairBlend = activeRoomId === 'dressing' ? 1 : 0;
      else if (nextPairKey === 'auditorium+backstage') pairBlend = activeRoomId === 'backstage' ? 1 : 0;
      else if (nextPairKey === 'auditorium+booth') pairBlend = activeRoomId === 'booth' ? 1 : 0;
      else if (nextPairKey === 'backstage+booth') pairBlend = activeRoomId === 'booth' ? 1 : 0;
      else if (nextPairKey === 'backstage+dressing') pairBlend = activeRoomId === 'dressing' ? 1 : 0;
      dt = 0;
    }

    const stepBlend = (target, speed = 3.5) => {
      if (dt <= 0) {
        pairBlend = target;
      } else {
        pairBlend = lerp(pairBlend, target, Math.min(1, dt * speed));
        if (Math.abs(pairBlend - target) < 0.002) pairBlend = target;
      }
      return pairBlend;
    };

    const isColdEnv =
      activeRoomId === 'room13' ||
      (activeRoomId === 'auditorium' && (audRoom?.getEchoState?.()?.factor || 0) > 0.35);
    onEnvironmentModeChange?.(isColdEnv ? 'cold' : 'warm');
    onShadowLightChange?.(activeRoomId === 'auditorium' && rig?.fillType === 'spot' ? currentRig.fillLight : currentRig.keyLight);

    if (drRoom || r13Room) {
      if (bsRoom && drRoom) {
        const blend = stepBlend(activeRoomId === 'dressing' ? 1 : 0);
        currentRig.ambient.direction.set(0.08, 1, -0.1);
        currentRig.ambient.intensity = 0.24;
        lerpColor3ToRef(BS_AMB_DIFF, DR_AMB_DIFF, blend, currentRig.ambient.diffuse);
        lerpColor3ToRef(BS_AMB_GROUND, DR_AMB_GROUND, blend, currentRig.ambient.groundColor);

        const kw = roomLocalToWorld(bsRoom, { x: 0.4, y: 3.45, z: 3.8 });
        currentRig.keyLight.position.set(kw.x, kw.y, kw.z);
        setSpotDirLocal(currentRig.keyLight, bsRoom, { x: 0, y: -1, z: 0.12 });
        currentRig.keyLight.angle = Math.PI * 0.84;
        currentRig.keyLight.innerAngle = Math.PI * 0.36;
        currentRig.keyLight.range = 12.0;
        currentRig.keyLight.intensity = lerp(32.0, 18.0, blend);
        currentRig.keyLight.diffuse.copyFrom(BS_WORK_DIFF);
        currentRig.keyLight.specular.copyFrom(BS_WORK_SPEC);

        const localPlayer = worldToRoomLocal(drRoom, playerPos || { x: 0, y: 1.65, z: 0 });
        const fillLocalX = clamp(localPlayer.x, 3.6, 10.6);
        const fw = roomLocalToWorld(drRoom, { x: fillLocalX, y: 2.86, z: 0 });
        currentRig.fillLight.position.set(fw.x, fw.y, fw.z);
        currentRig.fillLight.range = 11.0;
        currentRig.fillLight.intensity = lerp(16.0, 22.0, blend);
        currentRig.fillLight.diffuse.copyFrom(DR_KEY_DIFF);
        currentRig.fillLight.specular.copyFrom(DR_KEY_SPEC);

        scene.fogDensity = lerp(0.025, 0.022, blend);
        lerpColor3ToRef(BS_FOG, DR_FOG, blend, scene.fogColor);
        scene.clearColor.set(scene.fogColor.r, scene.fogColor.g, scene.fogColor.b, 1);
        return;
      }

      if (officeRoom && drRoom) {
        const blend = stepBlend(activeRoomId === 'dressing' ? 1 : 0);
        currentRig.ambient.direction.set(0.08, 1, -0.1);
        currentRig.ambient.intensity = lerp(0.24, 0.24, blend);
        lerpColor3ToRef(OFFICE_AMB_DIFF, DR_AMB_DIFF, blend, currentRig.ambient.diffuse);
        lerpColor3ToRef(OFFICE_AMB_GROUND, DR_AMB_GROUND, blend, currentRig.ambient.groundColor);

        const kw = roomLocalToWorld(officeRoom, { x: -0.55, y: 2.88, z: 2.65 });
        currentRig.keyLight.position.set(kw.x, kw.y, kw.z);
        setSpotDirLocal(currentRig.keyLight, officeRoom, { x: 0.16, y: -0.95, z: 0.25 });
        currentRig.keyLight.angle = Math.PI * 0.80;
        currentRig.keyLight.innerAngle = Math.PI * 0.36;
        currentRig.keyLight.range = 11.0;
        currentRig.keyLight.intensity = lerp(28.0, 16.0, blend);
        currentRig.keyLight.diffuse.copyFrom(OFFICE_PAIR_DIFF);
        currentRig.keyLight.specular.copyFrom(OFFICE_PAIR_SPEC);

        const localPlayer = worldToRoomLocal(drRoom, playerPos || { x: 0, y: 1.65, z: 0 });
        const fillLocalX = clamp(localPlayer.x, 3.6, 10.6);
        const fw = roomLocalToWorld(drRoom, { x: fillLocalX, y: 2.86, z: 0 });
        currentRig.fillLight.position.set(fw.x, fw.y, fw.z);
        currentRig.fillLight.range = 11.0;
        currentRig.fillLight.intensity = lerp(16.0, 22.0, blend);
        currentRig.fillLight.diffuse.copyFrom(DR_KEY_DIFF);
        currentRig.fillLight.specular.copyFrom(DR_KEY_SPEC);

        scene.fogDensity = lerp(0.025, 0.022, blend);
        lerpColor3ToRef(OFFICE_FOG, DR_FOG, blend, scene.fogColor);
        scene.clearColor.set(scene.fogColor.r, scene.fogColor.g, scene.fogColor.b, 1);
        return;
      }

      const primaryDr = drRoom || activeRoom;
      const neighborR13 = drRoom ? r13Room : null;
      dr13Lighting(currentRig, dt, {
        playerPos,
        activeRoomId,
        primaryRoom: primaryDr,
        neighborRoom: neighborR13,
      });
      return;
    }

    if (audRoom && boothRoom) {
      const blend = stepBlend(activeRoomId === 'booth' ? 1 : 0);
      const echo = audRoom.getEchoState?.() || { factor: 0, peakSpotBoost: 0 };
      const echoFactor = echo.factor || 0;
      const audEchoAmb = echoFactor * (1 - blend);
      const localAudP = worldToRoomLocal(audRoom, playerPos || { x: 0, y: 1.65, z: 0 });
      const stairT = clamp((-5.1 - localAudP.x) / 8.8, 0, 1);

      const footW = roomLocalToWorld(audRoom, { x: -4.6, y: 2.65, z: 2.15 });
      const boothW = roomLocalToWorld(boothRoom, { x: -0.35, y: 2.68, z: 2.65 });
      currentRig.keyLight.position.set(
        lerp(footW.x, boothW.x, stairT),
        lerp(footW.y, boothW.y, stairT),
        lerp(footW.z, boothW.z, stairT)
      );
      setSpotDirLocal(currentRig.keyLight, boothRoom, { x: 0, y: -0.96, z: 0.25 });
      currentRig.keyLight.angle = Math.PI * 0.82;
      currentRig.keyLight.innerAngle = Math.PI * 0.36;
      currentRig.keyLight.range = lerp(11.0, 9.5, stairT);
      currentRig.keyLight.intensity = lerp(22.0, 26.0, stairT);
      currentRig.keyLight.diffuse.copyFrom(BOOTH_CONSOLE_DIFF);
      currentRig.keyLight.specular.copyFrom(BOOTH_CONSOLE_SPEC);

      const sw = roomLocalToWorld(audRoom, { x: 0, y: 5.55, z: 9.25 });
      const sd = roomLocalDirToWorld(audRoom, SPOT_BASE_DIR);
      currentRig.fillLight.position.set(sw.x, sw.y, sw.z);
      currentRig.fillLight.direction?.set?.(sd.x, sd.y, sd.z);
      currentRig.fillLight.angle = Math.PI * 0.60;
      currentRig.fillLight.innerAngle = Math.PI * 0.24;
      currentRig.fillLight.exponent = 2.0;
      currentRig.fillLight.range = 18.0;
      currentRig.fillLight.intensity = lerp(94.0, 52.0, blend) + (echo.peakSpotBoost || 0) * 35.0 * echoFactor;
      lerpColor3ToRef(AUD_WARM_SPOT_DIFF, AUD_COLD_SPOT_DIFF, echoFactor, currentRig.fillLight.diffuse);
      currentRig.fillLight.specular.copyFrom(AUD_SPOT_SPEC);

      currentRig.ambient.direction.set(0.08, 1, -0.16);
      currentRig.ambient.intensity = 0.22;
      lerpColor3ToRef(AUD_WARM_AMB_DIFF, BOOTH_AMB_DIFF, blend, currentRig.ambient.diffuse);
      lerpColor3ToRef(AUD_WARM_AMB_GROUND, BOOTH_AMB_GROUND, blend, currentRig.ambient.groundColor);
      if (audEchoAmb > 0) {
        lerpColor3ToRef(currentRig.ambient.diffuse, AUD_COLD_AMB_DIFF, audEchoAmb, currentRig.ambient.diffuse);
        lerpColor3ToRef(currentRig.ambient.groundColor, AUD_COLD_AMB_GROUND, audEchoAmb, currentRig.ambient.groundColor);
      }

      scene.fogDensity = 0.022;
      lerpColor3ToRef(AUD_WARM_FOG, BOOTH_FOG, blend, scene.fogColor);
      if (audEchoAmb > 0) {
        lerpColor3ToRef(scene.fogColor, AUD_COLD_FOG, audEchoAmb, scene.fogColor);
      }
      scene.clearColor.set(scene.fogColor.r, scene.fogColor.g, scene.fogColor.b, 1);
      return;
    }

    if (bsRoom && boothRoom) {
      const blend = stepBlend(activeRoomId === 'booth' ? 1 : 0);
      const localBsP = worldToRoomLocal(bsRoom, playerPos || { x: 0, y: 1.65, z: 0 });
      const stairT = clamp((-3.9 - localBsP.x) / 8.8, 0, 1);

      const kw = roomLocalToWorld(bsRoom, { x: -1.5, y: 3.42, z: 3.1 });
      currentRig.keyLight.position.set(kw.x, kw.y, kw.z);
      setSpotDirLocal(currentRig.keyLight, bsRoom, { x: 0, y: -0.98, z: 0.16 });
      currentRig.keyLight.angle = Math.PI * 0.84;
      currentRig.keyLight.innerAngle = Math.PI * 0.36;
      currentRig.keyLight.range = 12.0;
      currentRig.keyLight.intensity = lerp(34.0, 18.0, blend);
      currentRig.keyLight.diffuse.copyFrom(BS_WORK_DIFF);
      currentRig.keyLight.specular.copyFrom(BS_WORK_SPEC);

      const stairMidW = roomLocalToWorld(bsRoom, { x: -5.6, y: 2.8, z: 2.4 });
      const boothW = roomLocalToWorld(boothRoom, { x: -0.35, y: 2.62, z: 2.75 });
      currentRig.fillLight.position.set(
        lerp(stairMidW.x, boothW.x, stairT),
        lerp(stairMidW.y, boothW.y, stairT),
        lerp(stairMidW.z, boothW.z, stairT)
      );
      currentRig.fillLight.range = 11.0;
      currentRig.fillLight.intensity = lerp(18.0, 22.0, stairT);
      currentRig.fillLight.diffuse.copyFrom(BOOTH_CONSOLE_DIFF);
      currentRig.fillLight.specular.copyFrom(BOOTH_CONSOLE_SPEC);

      currentRig.ambient.direction.set(0.08, 1, -0.15);
      currentRig.ambient.intensity = lerp(0.24, 0.22, blend);
      lerpColor3ToRef(BS_AMB_DIFF, BOOTH_AMB_DIFF, blend, currentRig.ambient.diffuse);
      lerpColor3ToRef(BS_AMB_GROUND, BOOTH_AMB_GROUND, blend, currentRig.ambient.groundColor);

      scene.fogDensity = lerp(0.025, 0.022, blend);
      lerpColor3ToRef(BS_FOG, BOOTH_FOG, blend, scene.fogColor);
      scene.clearColor.set(scene.fogColor.r, scene.fogColor.g, scene.fogColor.b, 1);
      return;
    }

    if (audRoom && bsRoom) {
      const blend = stepBlend(activeRoomId === 'backstage' ? 1 : 0);
      const echo = audRoom.getEchoState?.() || { factor: 0, peakSpotBoost: 0 };
      const echoFactor = echo.factor || 0;
      const audEchoAmb = echoFactor * (1 - blend);

      const kw = roomLocalToWorld(bsRoom, { x: 0.4, y: 3.45, z: 3.8 });
      currentRig.keyLight.position.set(kw.x, kw.y, kw.z);
      setSpotDirLocal(currentRig.keyLight, bsRoom, { x: 0, y: -0.96, z: 0.24 });
      currentRig.keyLight.angle = Math.PI * 0.84;
      currentRig.keyLight.innerAngle = Math.PI * 0.36;
      currentRig.keyLight.range = 11.5;
      currentRig.keyLight.intensity = lerp(24.0, 36.0, blend);
      currentRig.keyLight.diffuse.copyFrom(BS_WORK_DIFF);
      currentRig.keyLight.specular.copyFrom(BS_WORK_SPEC);

      const sw = roomLocalToWorld(audRoom, { x: 0, y: 5.55, z: 9.25 });
      const sd = roomLocalDirToWorld(audRoom, SPOT_BASE_DIR);
      currentRig.fillLight.position.set(sw.x, sw.y, sw.z);
      currentRig.fillLight.direction?.set?.(sd.x, sd.y, sd.z);
      currentRig.fillLight.angle = Math.PI * 0.56;
      currentRig.fillLight.innerAngle = Math.PI * 0.24;
      currentRig.fillLight.exponent = 2.0;
      currentRig.fillLight.range = 18.0;
      currentRig.fillLight.intensity = lerp(94.0, 52.0, blend) + (echo.peakSpotBoost || 0) * 35.0 * echoFactor;
      lerpColor3ToRef(AUD_WARM_SPOT_DIFF, AUD_COLD_SPOT_DIFF, echoFactor, currentRig.fillLight.diffuse);
      currentRig.fillLight.specular.copyFrom(AUD_SPOT_SPEC);

      currentRig.ambient.direction.set(0.09, 1, -0.16);
      currentRig.ambient.intensity = lerp(0.22, 0.24, blend);
      lerpColor3ToRef(AUD_WARM_AMB_DIFF, BS_AMB_DIFF, blend, currentRig.ambient.diffuse);
      lerpColor3ToRef(AUD_WARM_AMB_GROUND, BS_AMB_GROUND, blend, currentRig.ambient.groundColor);
      if (audEchoAmb > 0) {
        lerpColor3ToRef(currentRig.ambient.diffuse, AUD_COLD_AMB_DIFF, audEchoAmb, currentRig.ambient.diffuse);
        lerpColor3ToRef(currentRig.ambient.groundColor, AUD_COLD_AMB_GROUND, audEchoAmb, currentRig.ambient.groundColor);
      }

      scene.fogDensity = lerp(0.022, 0.025, blend);
      lerpColor3ToRef(AUD_WARM_FOG, BS_FOG, blend, scene.fogColor);
      if (audEchoAmb > 0) {
        lerpColor3ToRef(scene.fogColor, AUD_COLD_FOG, audEchoAmb, scene.fogColor);
      }
      scene.clearColor.set(scene.fogColor.r, scene.fogColor.g, scene.fogColor.b, 1);
      return;
    }

    if (foyerRoom && audRoom) {
      const blend = stepBlend(activeRoomId === 'auditorium' ? 1 : 0);
      const lampFactor = foyerRoom.getLampFactor?.() ?? 1;
      const echo = audRoom.getEchoState?.() || { factor: 0, peakSpotBoost: 0 };
      const echoFactor = echo.factor || 0;

      const kw = roomLocalToWorld(foyerRoom, { x: 0, y: 3.16, z: 5.75 });
      currentRig.keyLight.position.set(kw.x, kw.y, kw.z);
      setSpotDirLocal(currentRig.keyLight, foyerRoom, { x: 0, y: -0.94, z: 0.34 });
      currentRig.keyLight.angle = Math.PI * 0.86;
      currentRig.keyLight.innerAngle = Math.PI * 0.38;
      currentRig.keyLight.range = 13.0;
      currentRig.keyLight.intensity = lerp(38.0, 16.0, blend) * lampFactor;
      currentRig.keyLight.diffuse.copyFrom(FOYER_KEY_DIFF);
      currentRig.keyLight.specular.copyFrom(FOYER_KEY_SPEC);

      const sw = roomLocalToWorld(audRoom, { x: 0, y: 5.55, z: 9.25 });
      const sd = roomLocalDirToWorld(audRoom, SPOT_BASE_DIR);
      currentRig.fillLight.position.set(sw.x, sw.y, sw.z);
      currentRig.fillLight.direction?.set?.(sd.x, sd.y, sd.z);
      currentRig.fillLight.angle = Math.PI * 0.56;
      currentRig.fillLight.innerAngle = Math.PI * 0.24;
      currentRig.fillLight.exponent = 2.0;
      currentRig.fillLight.range = 18.0;
      currentRig.fillLight.intensity = lerp(52.0, 94.0, blend) + (echo.peakSpotBoost || 0) * 35.0 * echoFactor;
      lerpColor3ToRef(AUD_WARM_SPOT_DIFF, AUD_COLD_SPOT_DIFF, echoFactor, currentRig.fillLight.diffuse);
      currentRig.fillLight.specular.copyFrom(AUD_SPOT_SPEC);

      const foyerAmbInt = 0.13 + 0.11 * lampFactor;
      currentRig.ambient.direction.set(0.1, 1, -0.2);
      currentRig.ambient.intensity = lerp(foyerAmbInt, 0.22, blend);
      lerpColor3ToRef(FOYER_AMB_DIFF, AUD_WARM_AMB_DIFF, blend, currentRig.ambient.diffuse);
      if (echoFactor > 0) {
        lerpColor3ToRef(currentRig.ambient.diffuse, AUD_COLD_AMB_DIFF, echoFactor, currentRig.ambient.diffuse);
      }
      lerpColor3ToRef(FOYER_AMB_GROUND, AUD_WARM_AMB_GROUND, blend, currentRig.ambient.groundColor);
      if (echoFactor > 0) {
        lerpColor3ToRef(currentRig.ambient.groundColor, AUD_COLD_AMB_GROUND, echoFactor, currentRig.ambient.groundColor);
      }

      scene.fogDensity = lerp(0.024, 0.022, blend);
      lerpColor3ToRef(FOYER_FOG, AUD_WARM_FOG, blend, scene.fogColor);
      if (echoFactor > 0) {
        lerpColor3ToRef(scene.fogColor, AUD_COLD_FOG, echoFactor, scene.fogColor);
      }
      scene.clearColor.set(scene.fogColor.r, scene.fogColor.g, scene.fogColor.b, 1);
      return;
    }

    if (foyerRoom && officeRoom) {
      const blend = stepBlend(activeRoomId === 'office' ? 1 : 0);
      const lampFactor = foyerRoom.getLampFactor?.() ?? 1;

      const kw = roomLocalToWorld(foyerRoom, { x: 0, y: 3.16, z: 5.75 });
      currentRig.keyLight.position.set(kw.x, kw.y, kw.z);
      setSpotDirLocal(currentRig.keyLight, foyerRoom, { x: 0, y: -0.94, z: 0.34 });
      currentRig.keyLight.angle = Math.PI * 0.86;
      currentRig.keyLight.innerAngle = Math.PI * 0.38;
      currentRig.keyLight.range = 13.0;
      currentRig.keyLight.intensity = lerp(38.0, 20.0, blend) * lampFactor;
      currentRig.keyLight.diffuse.copyFrom(FOYER_KEY_DIFF);
      currentRig.keyLight.specular.copyFrom(FOYER_KEY_SPEC);

      const fw = roomLocalToWorld(officeRoom, { x: -0.55, y: 2.65, z: 2.65 });
      currentRig.fillLight.position.set(fw.x, fw.y, fw.z);
      currentRig.fillLight.range = 10.5;
      currentRig.fillLight.intensity = lerp(16.0, 24.0, blend);
      currentRig.fillLight.diffuse.copyFrom(OFFICE_PAIR_DIFF);
      currentRig.fillLight.specular.copyFrom(OFFICE_PAIR_SPEC);

      const foyerAmbInt = 0.13 + 0.11 * lampFactor;
      currentRig.ambient.direction.set(0.1, 1, -0.18);
      currentRig.ambient.intensity = lerp(foyerAmbInt, 0.24, blend);
      lerpColor3ToRef(FOYER_AMB_DIFF, OFFICE_AMB_DIFF, blend, currentRig.ambient.diffuse);
      lerpColor3ToRef(FOYER_AMB_GROUND, OFFICE_AMB_GROUND, blend, currentRig.ambient.groundColor);

      scene.fogDensity = lerp(0.024, 0.024, blend);
      lerpColor3ToRef(FOYER_FOG, OFFICE_FOG, blend, scene.fogColor);
      scene.clearColor.set(scene.fogColor.r, scene.fogColor.g, scene.fogColor.b, 1);
      return;
    }

    if (foyerRoom) {
      const lampFactor = foyerRoom.getLampFactor?.() ?? 1;
      currentRig.ambient.direction.set(0.1, 1, -0.2);
      // Prompt 8: Cool nocturnal shadow fill + warm ground bounce (drops dramatically when ceiling lamp trips out!)
      currentRig.ambient.intensity = 0.14 + 0.22 * lampFactor;
      currentRig.ambient.diffuse.copyFrom(FOYER_AMB_DIFF);
      currentRig.ambient.groundColor.copyFrom(FOYER_AMB_GROUND);

      // Prompt 1, 4, 5: Shaped warm tungsten pendant SpotLight casting soft shadows of Khoa, booth & doors
      const kw = roomLocalToWorld(foyerRoom, { x: 0, y: 3.16, z: 5.75 });
      currentRig.keyLight.position.set(kw.x, kw.y, kw.z);
      setSpotDirLocal(currentRig.keyLight, foyerRoom, { x: 0, y: -0.94, z: 0.34 });
      currentRig.keyLight.angle = Math.PI * 0.92;
      currentRig.keyLight.innerAngle = Math.PI * 0.42;
      currentRig.keyLight.range = 14.5;
      currentRig.keyLight.intensity = 46.0 * lampFactor;
      currentRig.keyLight.diffuse.copyFrom(FOYER_KEY_DIFF);
      currentRig.keyLight.specular.copyFrom(FOYER_KEY_SPEC);

      // Prompt 7: Soft warm bounce off wood floor & crimson runner illuminating ceiling beams, ticket booth & notice bay
      const fw = roomLocalToWorld(foyerRoom, { x: 0.0, y: 1.72, z: 4.15 });
      currentRig.fillLight.position.set(fw.x, fw.y, fw.z);
      currentRig.fillLight.range = 12.0;
      currentRig.fillLight.intensity = 16.5 * lampFactor;
      currentRig.fillLight.diffuse.copyFrom(FOYER_BOUNCE_DIFF);
      currentRig.fillLight.specular.copyFrom(FOYER_KEY_SPEC);

      scene.fogDensity = 0.020;
      scene.fogColor.copyFrom(FOYER_FOG);
      scene.clearColor.set(FOYER_FOG.r, FOYER_FOG.g, FOYER_FOG.b, 1);
      return;
    }

    if (audRoom) {
      const echo = audRoom.getEchoState?.() || { factor: 0, peakSpotBoost: 0 };
      const echoFactor = echo.factor || 0;
      currentRig.ambient.direction.set(0.08, 1, -0.18);
      currentRig.ambient.intensity = 0.42;
      lerpColor3ToRef(AUD_WARM_AMB_DIFF, AUD_COLD_AMB_DIFF, echoFactor, currentRig.ambient.diffuse);
      lerpColor3ToRef(AUD_WARM_AMB_GROUND, AUD_COLD_AMB_GROUND, echoFactor, currentRig.ambient.groundColor);

      // Warm aisle sconce wash catching crimson velvet seat sheen & proscenium curtains
      const kw = roomLocalToWorld(audRoom, { x: 0.0, y: 4.45, z: 4.6 });
      currentRig.keyLight.position.set(kw.x, kw.y, kw.z);
      setSpotDirLocal(currentRig.keyLight, audRoom, { x: 0.0, y: -0.90, z: 0.42 });
      currentRig.keyLight.angle = Math.PI * 0.92;
      currentRig.keyLight.innerAngle = Math.PI * 0.44;
      currentRig.keyLight.range = 15.0;
      currentRig.keyLight.intensity = 82.0;
      currentRig.keyLight.diffuse.copyFrom(AUD_AISLE_DIFF);
      currentRig.keyLight.specular.copyFrom(AUD_AISLE_SPEC);

      // Hero overhead stage SpotLight with soft physical penumbra & strong dramatic stage pool!
      const sw = roomLocalToWorld(audRoom, { x: 0, y: 5.55, z: 8.85 });
      const sd = roomLocalDirToWorld(audRoom, { x: 0, y: -0.88, z: 0.47 });
      const sdLen = Math.hypot(sd.x, sd.y, sd.z) || 1;
      currentRig.fillLight.position.set(sw.x, sw.y, sw.z);
      currentRig.fillLight.direction?.set?.(sd.x / sdLen, sd.y / sdLen, sd.z / sdLen);
      currentRig.fillLight.angle = Math.PI * 0.68;
      currentRig.fillLight.innerAngle = Math.PI * 0.28;
      currentRig.fillLight.exponent = 1.5;
      currentRig.fillLight.range = 20.0;
      currentRig.fillLight.intensity = 285.0 + (echo.peakSpotBoost || 0) * 80.0 * echoFactor;
      lerpColor3ToRef(AUD_WARM_SPOT_DIFF, AUD_COLD_SPOT_DIFF, echoFactor, currentRig.fillLight.diffuse);
      currentRig.fillLight.specular.copyFrom(AUD_SPOT_SPEC);

      scene.fogDensity = 0.018;
      lerpColor3ToRef(AUD_WARM_FOG, AUD_COLD_FOG, echoFactor, scene.fogColor);
      scene.clearColor.set(scene.fogColor.r, scene.fogColor.g, scene.fogColor.b, 1);
      return;
    }

    if (bsRoom) {
      currentRig.ambient.direction.set(0.1, 1, -0.15);
      currentRig.ambient.intensity = 0.34;
      currentRig.ambient.diffuse.copyFrom(BS_AMB_DIFF);
      currentRig.ambient.groundColor.copyFrom(BS_AMB_GROUND);

      const kw = roomLocalToWorld(bsRoom, { x: -1.35, y: 3.35, z: 4.15 });
      currentRig.keyLight.position.set(kw.x, kw.y, kw.z);
      setSpotDirLocal(currentRig.keyLight, bsRoom, { x: -0.22, y: -0.90, z: 0.36 });
      currentRig.keyLight.angle = Math.PI * 0.94;
      currentRig.keyLight.innerAngle = Math.PI * 0.46;
      currentRig.keyLight.range = 14.0;
      currentRig.keyLight.intensity = 44.0;
      currentRig.keyLight.diffuse.copyFrom(BS_WORK_DIFF);
      currentRig.keyLight.specular.copyFrom(BS_WORK_SPEC);

      // Angled worklamp fill sweeping across the galvanized steel storage cage, key cabinet & floor rigging
      const fw = roomLocalToWorld(bsRoom, { x: 1.75, y: 2.55, z: 4.45 });
      currentRig.fillLight.position.set(fw.x, fw.y, fw.z);
      currentRig.fillLight.range = 11.0;
      currentRig.fillLight.intensity = 22.0;
      currentRig.fillLight.diffuse.copyFrom(BS_STORAGE_DIFF);
      currentRig.fillLight.specular.copyFrom(BS_STORAGE_SPEC);

      scene.fogDensity = 0.022;
      scene.fogColor.copyFrom(BS_FOG);
      scene.clearColor.set(BS_FOG.r, BS_FOG.g, BS_FOG.b, 1);
      return;
    }

    if (officeRoom) {
      currentRig.ambient.direction.set(0.1, 1, -0.15);
      currentRig.ambient.intensity = 0.34;
      currentRig.ambient.diffuse.copyFrom(OFFICE_AMB_DIFF);
      currentRig.ambient.groundColor.copyFrom(OFFICE_AMB_GROUND);

      // Overhead pendant SpotLight angled over desk, Hoa, cabinet & Van (calibrated so blueprint & hair never clip!)
      const kw = roomLocalToWorld(officeRoom, { x: -0.35, y: 2.98, z: 2.35 });
      currentRig.keyLight.position.set(kw.x, kw.y, kw.z);
      setSpotDirLocal(currentRig.keyLight, officeRoom, { x: 0.14, y: -0.94, z: 0.30 });
      currentRig.keyLight.angle = Math.PI * 0.90;
      currentRig.keyLight.innerAngle = Math.PI * 0.42;
      currentRig.keyLight.range = 12.5;
      currentRig.keyLight.intensity = 23.0;
      currentRig.keyLight.diffuse.copyFrom(OFFICE_CEIL_DIFF);
      currentRig.keyLight.specular.copyFrom(OFFICE_CEIL_SPEC);

      // Controlled warm 2600K banker desk pool: illuminates blueprint clearly with zero white blowout
      const fw = roomLocalToWorld(officeRoom, { x: -0.46, y: 1.32, z: 2.76 });
      currentRig.fillLight.position.set(fw.x, fw.y, fw.z);
      currentRig.fillLight.range = 5.5;
      currentRig.fillLight.intensity = 1.55;
      currentRig.fillLight.diffuse.copyFrom(OFFICE_DESK_DIFF);
      currentRig.fillLight.specular.copyFrom(OFFICE_DESK_SPEC);

      scene.fogDensity = 0.020;
      scene.fogColor.copyFrom(OFFICE_FOG);
      scene.clearColor.set(OFFICE_FOG.r, OFFICE_FOG.g, OFFICE_FOG.b, 1);
      return;
    }

    if (boothRoom) {
      currentRig.ambient.direction.set(0.05, 1, -0.15);
      currentRig.ambient.intensity = 0.22;
      currentRig.ambient.diffuse.copyFrom(BOOTH_AMB_DIFF);
      currentRig.ambient.groundColor.copyFrom(BOOTH_AMB_GROUND);

      const kw = roomLocalToWorld(boothRoom, { x: -0.35, y: 2.66, z: 2.65 });
      currentRig.keyLight.position.set(kw.x, kw.y, kw.z);
      setSpotDirLocal(currentRig.keyLight, boothRoom, { x: 0, y: -0.96, z: 0.26 });
      currentRig.keyLight.angle = Math.PI * 0.80;
      currentRig.keyLight.innerAngle = Math.PI * 0.34;
      currentRig.keyLight.range = 9.5;
      currentRig.keyLight.intensity = 22.0;
      currentRig.keyLight.diffuse.copyFrom(BOOTH_CONSOLE_DIFF);
      currentRig.keyLight.specular.copyFrom(BOOTH_CONSOLE_SPEC);

      const fw = roomLocalToWorld(boothRoom, { x: -1.4, y: 2.25, z: 1.9 });
      currentRig.fillLight.position.set(fw.x, fw.y, fw.z);
      currentRig.fillLight.range = 8.0;
      currentRig.fillLight.intensity = 8.5;
      currentRig.fillLight.diffuse.copyFrom(BOOTH_PANEL_DIFF);
      currentRig.fillLight.specular.copyFrom(BOOTH_PANEL_SPEC);

      scene.fogDensity = 0.022;
      scene.fogColor.copyFrom(BOOTH_FOG);
      scene.clearColor.set(BOOTH_FOG.r, BOOTH_FOG.g, BOOTH_FOG.b, 1);
    }
  };

  const disposeActiveBridge = () => {
    const bridge = activeBridge;
    activeBridge = null;
    bridge?.dispose?.();
  };

  const unmountNeighborImmediate = () => {
    disposeActiveBridge();
    const oldPortal = activePortal;
    const oldId = neighborRoomId;
    const oldRoom = neighborRoom;

    pendingUnloadOnClose = false;
    activePortal = null;
    neighborRoom = null;
    neighborRoomId = null;

    if (oldPortal && activeRoom) {
      if (activeRoomId === oldPortal.ownerRoom) {
        oldPortal.getDoor?.(activeRoom)?.setOpen?.(false, { immediate: true });
        oldPortal.setOwnerPlug?.(activeRoom, true);
      } else if (activeRoomId === oldPortal.otherRoom) {
        oldPortal.setOtherPlug?.(activeRoom, true);
      }
    }

    if (oldRoom) {
      oldRoom.dispose?.();
      onRoomDisposed?.(oldId, oldRoom);
    }
    if (activeRoom) {
      syncRoomBounds(activeRoom);
    }
  };

  const unload = () => {
    pendingUnloadOnClose = false;
    disposeActiveBridge();
    if (neighborRoom) {
      const oldId = neighborRoomId;
      const oldRoom = neighborRoom;
      neighborRoom = null;
      neighborRoomId = null;
      activePortal = null;
      oldRoom.dispose?.();
      onRoomDisposed?.(oldId, oldRoom);
    }
    if (activeRoom) {
      const oldId = activeRoomId;
      const oldRoom = activeRoom;
      activeRoom = null;
      activeRoomId = null;
      activePortal = null;
      oldRoom.dispose?.();
      onRoomDisposed?.(oldId, oldRoom);
    }
    pairKey = null;
    pairBlend = 0;
    releaseRigLights();
  };

  const mountRoom = (roomId, { initialPlayerPos = null } = {}) => {
    if (!createRoom) throw new Error('[seamless-world] createRoom factory is required');
    unload();
    ensureRigLights(roomId === 'auditorium' ? 'spot' : 'point');
    const room = createRoom(roomId);
    room?.root?.position?.set?.(0, 0, 0);
    room?.root?.rotation?.set?.(0, 0, 0);
    activeRoom = room;
    activeRoomId = roomId;
    neighborRoom = null;
    neighborRoomId = null;
    activePortal = null;
    setAllPlugsClosed(roomId, room);
    syncRoomBounds(room);
    onRoomMounted?.(roomId, room);
    applyLighting(0, initialPlayerPos || { x: 0, y: 1.65, z: 0 });
    return room;
  };

  const openPortal = (portalId, { immediate = false, playerPos = null } = {}) => {
    const portal = SEAMLESS_PORTALS_BY_ID[portalId];
    if (!portal || !activeRoom || !createRoom) return false;
    if (activeRoomId !== portal.ownerRoom && activeRoomId !== portal.otherRoom) return false;

    pendingUnloadOnClose = false;
    if (activePortal?.id === portalId && neighborRoom) {
      const ownerRoom = getRoomById(portal.ownerRoom);
      const otherRoom = getRoomById(portal.otherRoom);
      portal.setOwnerPlug?.(ownerRoom, false);
      portal.setOtherPlug?.(otherRoom, false);
      portal.getDoor?.(ownerRoom)?.setOpen?.(true, { immediate });
      activeBridge?.upperDoor?.setOpen?.(true, { immediate });
      return true;
    }

    // Mutual exclusion: gỡ hàng xóm cũ trước khi mở cổng mới để tránh chồng lấn AABB.
    if (neighborRoom) {
      unmountNeighborImmediate();
    }

    rebaseActiveRoomToOrigin();

    const targetId = activeRoomId === portal.ownerRoom ? portal.otherRoom : portal.ownerRoom;
    const offset = activeRoomId === portal.ownerRoom ? portal.offsetFromOwner : portal.offsetFromOther;
    const nextRoom = createRoom(targetId);
    if (nextRoom?.root?.position) {
      nextRoom.root.position.set(offset.x || 0, offset.y || 0, offset.z || 0);
      nextRoom.root.rotation.set(0, offset.rotY || 0, 0);
    }

    neighborRoom = nextRoom;
    neighborRoomId = targetId;
    activePortal = portal;

    setAllPlugsClosed(targetId, nextRoom);
    const ownerRoom = getRoomById(portal.ownerRoom);
    const otherRoom = getRoomById(portal.otherRoom);
    portal.setOwnerPlug?.(ownerRoom, false);
    portal.setOtherPlug?.(otherRoom, false);

    if (portal.createBridge) {
      activeBridge = portal.createBridge(scene, {
        parent: ownerRoom.root,
        position: portal.bridgeLocalPos,
        reducedMotion: Boolean(getReducedMotion?.()),
        upperDoorId: portal.otherDoorId,
        upperDoorLabel: portal.otherDoorLabel,
        upperDoorPrompt: portal.otherDoorOpenPrompt,
        namePrefix: `stair_${portal.id}`,
      });
    }

    syncRoomBounds(activeRoom);
    syncRoomBounds(neighborRoom);
    if (activeBridge) syncRoomBounds(activeBridge);
    onRoomMounted?.(targetId, nextRoom);

    const door = portal.getDoor?.(ownerRoom);
    if (door) {
      if (ownerRoom === neighborRoom) {
        door.setOpen?.(false, { immediate: true });
      }
      door.setOpen?.(true, { immediate });
    }
    if (activeBridge?.upperDoor) {
      activeBridge.upperDoor.setOpen?.(false, { immediate: true });
      activeBridge.upperDoor.setOpen?.(true, { immediate });
    }

    applyLighting(immediate ? 0 : 0.001, playerPos || getCamera?.()?.position || { x: 0, y: 1.65, z: 0 });
    return true;
  };

  const closePortal = (portalId, { immediate = false, playerPos = null } = {}) => {
    if (!activePortal || activePortal.id !== portalId || !neighborRoom) {
      return { ok: false, reason: 'inactive' };
    }
    const worldPortal = getWorldPortal(activePortal);
    if (!immediate && playerPos && isPlayerBlockingPortal(worldPortal, playerPos)) {
      return { ok: false, reason: 'blocked' };
    }
    const ownerRoom = getRoomById(activePortal.ownerRoom);
    const door = activePortal.getDoor?.(ownerRoom);
    door?.setOpen?.(false, { immediate });
    activeBridge?.upperDoor?.setOpen?.(false, { immediate });
    if (immediate) {
      unmountNeighborImmediate();
      rebaseActiveRoomToOrigin();
      applyLighting(0, playerPos || getCamera?.()?.position || { x: 0, y: 1.65, z: 0 });
      return { ok: true };
    }
    pendingUnloadOnClose = true;
    return { ok: true };
  };

  const setActiveRoom = (roomId) => {
    if (roomId === activeRoomId) return true;
    if (roomId === neighborRoomId && neighborRoom) {
      const prevRoom = activeRoom;
      const prevId = activeRoomId;
      activeRoom = neighborRoom;
      activeRoomId = neighborRoomId;
      neighborRoom = prevRoom;
      neighborRoomId = prevId;
      return true;
    }
    return false;
  };

  const isPortalOpen = (portalId) => {
    if (!activePortal || activePortal.id !== portalId || !neighborRoom) return false;
    const ownerRoom = getRoomById(activePortal.ownerRoom);
    return Boolean(activePortal.getDoor?.(ownerRoom)?.isOpen?.());
  };

  const update = (dt, { playerPos, inGame = true, isTransitioning = false } = {}) => {
    if (!activeRoom) return;
    trackMaxLights();

    if (pendingUnloadOnClose && activePortal) {
      const ownerRoom = getRoomById(activePortal.ownerRoom);
      const door = activePortal.getDoor?.(ownerRoom);
      const upperDone = (activeBridge?.upperDoor?.getProgress?.() ?? 0) <= 0.001;
      if ((door?.getProgress?.() ?? 0) <= 0.001 && upperDone) {
        unmountNeighborImmediate();
        rebaseActiveRoomToOrigin();
        playerPos = getCamera?.()?.position || playerPos;
      }
    }

    if (inGame && !isTransitioning && activePortal && neighborRoom && playerPos) {
      const ownerRoom = getRoomById(activePortal.ownerRoom);
      const door = activePortal.getDoor?.(ownerRoom);
      if (door?.isOpen?.()) {
        const nextRoomId = evaluatePortalCrossing(getWorldPortal(activePortal), playerPos, activeRoomId);
        if (nextRoomId && nextRoomId === neighborRoomId) {
          const prevRoomId = activeRoomId;
          const portal = activePortal;
          setActiveRoom(nextRoomId);
          onActiveRoomChange?.(activeRoomId, {
            prevRoomId,
            activeRoom,
            neighborRoom,
            portal,
          });
        }
      }
    }

    applyLighting(dt, playerPos);
  };

  const getDebugInfo = () => ({
    activeRoomId,
    neighborRoomId,
    activePortalId: activePortal?.id || null,
    hasBridge: Boolean(activeBridge),
    pendingUnloadOnClose,
    fillType: rig?.fillType || null,
    lastFillSwap,
    maxObservedLightCount,
    rebaseCount,
    activeRoomPos: activeRoom?.root?.position
      ? {
          x: Number(activeRoom.root.position.x.toFixed(4)),
          y: Number(activeRoom.root.position.y.toFixed(4)),
          z: Number(activeRoom.root.position.z.toFixed(4)),
        }
      : null,
    activeRoomRotY: Number((activeRoom?.root?.rotation?.y || 0).toFixed(6)),
    neighborRoomPos: neighborRoom?.root?.position
      ? {
          x: Number(neighborRoom.root.position.x.toFixed(4)),
          y: Number(neighborRoom.root.position.y.toFixed(4)),
          z: Number(neighborRoom.root.position.z.toFixed(4)),
        }
      : null,
    neighborRoomRotY: neighborRoom ? Number((neighborRoom?.root?.rotation?.y || 0).toFixed(6)) : null,
  });

  return {
    mountRoom,
    openPortal,
    closePortal,
    isPortalOpen,
    setActiveRoom,
    update,
    unload,
    syncRoomBounds,
    rebaseActiveRoomToOrigin,
    getWorldPortal: (portalId = activePortal?.id) => getWorldPortal(SEAMLESS_PORTALS_BY_ID[portalId]),
    isDoorPickableInRoom,
    getRoom: getRoomById,
    getActiveRoomId: () => activeRoomId,
    getActiveRoom: () => activeRoom,
    getNeighborRoomId: () => neighborRoomId,
    getNeighborRoom: () => neighborRoom,
    getActivePortalId: () => activePortal?.id || null,
    getActiveBridge: () => activeBridge,
    getRigLights: () => rig,
    getDebugInfo,
    isActive: () => Boolean(activeRoom),
    dispose: unload,
  };
}
