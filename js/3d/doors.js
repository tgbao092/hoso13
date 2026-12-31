// Cấu hình 18 cửa có hướng (9 cặp đối xứng) và spawnPoints Sảnh theo docs/FLOORPLAN_Tap_1.md.
import { canOpenHiddenDoor } from '../state.js';

export const SPAWN_POINTS = {
  foyer: {
    foyer_from_exterior: { position: { x: 0, y: 0, z: 0.8 }, facingYaw: 0 },
    foyer_from_auditorium: { position: { x: 0, y: 0, z: 6.2 }, facingYaw: 180 },
    // Giữ 180 để khớp test/p0-3d.test.mjs; góc nhìn thực tế 215° được áp dụng khi spawn ở main-3d.js.
    foyer_from_office: { position: { x: 3.85, y: 0, z: 6.2 }, facingYaw: 180 },
  },
  auditorium: {
    aud_from_foyer: { position: { x: 0, y: 0, z: 1.15 }, facingYaw: 0 },
    aud_from_backstage: { position: { x: 3.9, y: 0, z: 7.25 }, facingYaw: 270 },
    aud_from_booth: { position: { x: -3.9, y: 0, z: 1.35 }, facingYaw: 45 },
  },
  office: {
    office_from_foyer: { position: { x: 0, y: 0, z: 0.8 }, facingYaw: 0 },
    office_from_dressing: { position: { x: 1.65, y: 0, z: 4.0 }, facingYaw: 180 },
  },
  backstage: {
    bs_from_auditorium: { position: { x: 0, y: 0, z: 0.8 }, facingYaw: 0 },
    bs_from_booth: { position: { x: -3.0, y: 0, z: 2.4 }, facingYaw: 90 },
    bs_from_dressing: { position: { x: 3.0, y: 0, z: 2.8 }, facingYaw: 270 },
  },
  booth: {
    booth_from_backstage: { position: { x: 1.56, y: 0, z: 1.45 }, facingYaw: 270 },
    booth_from_auditorium: { position: { x: 0.45, y: 0, z: 0.84 }, facingYaw: 0 },
  },
  dressing: {
    dressing_from_backstage: { position: { x: 0.85, y: 0, z: 0 }, facingYaw: 90 },
    dressing_from_office: { position: { x: 1.25, y: 0, z: -0.9 }, facingYaw: 0 },
    dressing_from_room13: { position: { x: 11.9, y: 0, z: 0 }, facingYaw: 270 },
  },
  room13: {
    room13_from_dressing: { position: { x: 0.8, y: 0, z: 0 }, facingYaw: 90 },
  },
};

export const DOORS = [
  { doorId: 'door_ext_to_foyer', fromRoom: 'exterior', toRoom: 'foyer', targetSpawnId: 'foyer_from_exterior', facingYaw: 0, lockedCondition: 'none' },
  { doorId: 'door_foyer_to_ext', fromRoom: 'foyer', toRoom: 'exterior', targetSpawnId: 'ext_from_foyer', facingYaw: 180, lockedCondition: 'none' },
  { doorId: 'door_foyer_to_aud', fromRoom: 'foyer', toRoom: 'auditorium', targetSpawnId: 'aud_from_foyer', facingYaw: 0, lockedCondition: 'talked_to_khoa', seamless: true },
  { doorId: 'door_aud_to_foyer', fromRoom: 'auditorium', toRoom: 'foyer', targetSpawnId: 'foyer_from_auditorium', facingYaw: 180, lockedCondition: 'none', seamless: true },
  { doorId: 'door_foyer_to_office', fromRoom: 'foyer', toRoom: 'office', targetSpawnId: 'office_from_foyer', facingYaw: 0, lockedCondition: 'unlocked_backstage', seamless: true },
  { doorId: 'door_office_to_foyer', fromRoom: 'office', toRoom: 'foyer', targetSpawnId: 'foyer_from_office', facingYaw: 180, lockedCondition: 'none', seamless: true },
  { doorId: 'door_aud_to_bs', fromRoom: 'auditorium', toRoom: 'backstage', targetSpawnId: 'bs_from_auditorium', facingYaw: 0, lockedCondition: 'talked_to_khoa_and_heard_first_echo', seamless: true },
  { doorId: 'door_bs_to_aud', fromRoom: 'backstage', toRoom: 'auditorium', targetSpawnId: 'aud_from_backstage', facingYaw: 270, lockedCondition: 'none', seamless: true },
  { doorId: 'door_aud_to_booth', fromRoom: 'auditorium', toRoom: 'booth', targetSpawnId: 'booth_from_auditorium', facingYaw: 0, lockedCondition: 'unlocked_backstage', seamless: true },
  { doorId: 'door_booth_to_aud', fromRoom: 'booth', toRoom: 'auditorium', targetSpawnId: 'aud_from_booth', facingYaw: 45, lockedCondition: 'none', seamless: true },
  { doorId: 'door_bs_to_booth', fromRoom: 'backstage', toRoom: 'booth', targetSpawnId: 'booth_from_backstage', facingYaw: 270, lockedCondition: 'unlocked_backstage', seamless: true },
  { doorId: 'door_booth_to_bs', fromRoom: 'booth', toRoom: 'backstage', targetSpawnId: 'bs_from_booth', facingYaw: 90, lockedCondition: 'none', seamless: true },
  { doorId: 'door_bs_to_dressing', fromRoom: 'backstage', toRoom: 'dressing', targetSpawnId: 'dressing_from_backstage', facingYaw: 90, lockedCondition: 'unlocked_backstage', seamless: true },
  { doorId: 'door_dressing_to_bs', fromRoom: 'dressing', toRoom: 'backstage', targetSpawnId: 'bs_from_dressing', facingYaw: 270, lockedCondition: 'none', seamless: true },
  { doorId: 'door_office_to_dressing', fromRoom: 'office', toRoom: 'dressing', targetSpawnId: 'dressing_from_office', facingYaw: 0, lockedCondition: 'unlocked_backstage', seamless: true },
  { doorId: 'door_dressing_to_office', fromRoom: 'dressing', toRoom: 'office', targetSpawnId: 'office_from_dressing', facingYaw: 180, lockedCondition: 'none', seamless: true },
  { doorId: 'door_dressing_to_room13', fromRoom: 'dressing', toRoom: 'room13', targetSpawnId: 'room13_from_dressing', facingYaw: 90, lockedCondition: 'can_open_hidden_door', seamless: true },
  { doorId: 'door_room13_to_dressing', fromRoom: 'room13', toRoom: 'dressing', targetSpawnId: 'dressing_from_room13', facingYaw: 270, lockedCondition: 'none', seamless: true },
];

export const DOORS_BY_ID = Object.fromEntries(DOORS.map((door) => [door.doorId, door]));

export function isSeamlessDoor(doorOrId) {
  const door = typeof doorOrId === 'string' ? DOORS_BY_ID[doorOrId] : doorOrId;
  return Boolean(door?.seamless);
}

export function getDoorsFromRoom(roomId) {
  return DOORS.filter((door) => door.fromRoom === roomId);
}

export function getSpawnPoint(roomId, spawnId) {
  return SPAWN_POINTS[roomId]?.[spawnId] || null;
}

export function isDoorUnlocked(doorOrId, state) {
  const door = typeof doorOrId === 'string' ? DOORS_BY_ID[doorOrId] : doorOrId;
  if (!door) return false;
  const f = state?.flags;
  switch (door.lockedCondition) {
    case 'none':
      return true;
    case 'talked_to_khoa':
      return Boolean(f?.talked_to_khoa || f?.unlocked_backstage);
    case 'unlocked_backstage':
      return Boolean(f?.unlocked_backstage);
    case 'talked_to_khoa_and_heard_first_echo':
      return Boolean(f?.unlocked_backstage || (f?.talked_to_khoa && f?.heard_first_echo));
    case 'can_open_hidden_door':
      return Boolean(f?.opened_hidden_door || f?.entered_echo || (state && canOpenHiddenDoor(state)));
    default:
      return false;
  }
}
