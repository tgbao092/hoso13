import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENE_ORDER } from '../js/data.js';
import { createInitialState, deserializeState, serializeState } from '../js/state.js';
import { createEp2InitialState, deserializeEp2State, serializeEp2State } from '../js/ep2/state.js';
import {
  EPISODE_SAVE_KEYS,
  SAVE_KEY_3D,
  SETTINGS_KEY,
  SETTINGS_KEY_3D,
  clearEpisodeState,
  loadEpisodeState,
  saveEpisodeState,
} from '../js/storage.js';
import {
  clear3dSettings,
  clear3dState,
  load3dSettings,
  load3dState,
  save3dSettings,
  save3dState,
} from '../js/3d/storage-3d.js';
import {
  DOORS,
  DOORS_BY_ID,
  SPAWN_POINTS,
  getDoorsFromRoom,
  getSpawnPoint,
  isDoorUnlocked,
} from '../js/3d/doors.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    keys: () => [...map.keys()],
    size: () => map.size,
  };
}

test('3d doors: 18 unique symmetric doors, no foyer<->backstage, symmetric aud<->booth, all 8 rooms reachable', () => {
  assert.equal(DOORS.length, 18);
  assert.equal(new Set(DOORS.map((d) => d.doorId)).size, 18);

  const edgeSet = new Set(DOORS.map((d) => `${d.fromRoom}->${d.toRoom}`));
  assert.equal(edgeSet.size, 18);

  // 9 symmetric bidirectional pairs
  for (const door of DOORS) {
    assert.ok(
      edgeSet.has(`${door.toRoom}->${door.fromRoom}`),
      `Missing reverse door for ${door.doorId} (${door.fromRoom} -> ${door.toRoom})`
    );
  }

  // Floorplan decisions: no foyer <-> backstage, yes auditorium <-> booth
  assert.equal(edgeSet.has('foyer->backstage'), false);
  assert.equal(edgeSet.has('backstage->foyer'), false);
  assert.ok(DOORS_BY_ID.door_aud_to_booth);
  assert.ok(DOORS_BY_ID.door_booth_to_aud);

  // BFS reachability from foyer covers all 8 SCENE_ORDER rooms
  const visited = new Set(['foyer']);
  const queue = ['foyer'];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const door of getDoorsFromRoom(cur)) {
      if (!visited.has(door.toRoom)) {
        visited.add(door.toRoom);
        queue.push(door.toRoom);
      }
    }
  }
  assert.deepEqual([...visited].sort(), [...SCENE_ORDER].sort());
});

test('3d foyer spawnPoints match floorplan and door lock conditions fail closed', () => {
  assert.deepEqual(SPAWN_POINTS.foyer.foyer_from_exterior, {
    position: { x: 0, y: 0, z: 0.8 },
    facingYaw: 0,
  });
  assert.deepEqual(SPAWN_POINTS.foyer.foyer_from_auditorium, {
    position: { x: 0, y: 0, z: 6.2 },
    facingYaw: 180,
  });
  assert.deepEqual(SPAWN_POINTS.foyer.foyer_from_office, {
    position: { x: 3.85, y: 0, z: 6.2 },
    facingYaw: 180,
  });

  const doorsToFoyer = DOORS.filter((d) => d.toRoom === 'foyer');
  assert.equal(doorsToFoyer.length, 3);
  for (const door of doorsToFoyer) {
    const sp = getSpawnPoint('foyer', door.targetSpawnId);
    assert.ok(sp, `Missing spawnPoint ${door.targetSpawnId} for ${door.doorId}`);
    assert.equal(sp.position.y, 0);
    assert.equal(sp.facingYaw, door.facingYaw);
  }
  assert.equal(getSpawnPoint('foyer', 'nonexistent'), null);

  const s = createInitialState();
  assert.equal(isDoorUnlocked('door_ext_to_foyer', s), true);
  assert.equal(isDoorUnlocked('door_foyer_to_aud', s), false);
  assert.equal(isDoorUnlocked('door_foyer_to_office', s), false);
  assert.equal(isDoorUnlocked('door_aud_to_bs', s), false);
  assert.equal(isDoorUnlocked('door_aud_to_booth', s), false);
  assert.equal(isDoorUnlocked('door_dressing_to_room13', s), false);
  assert.equal(isDoorUnlocked('door_room13_to_dressing', s), true);
  assert.equal(isDoorUnlocked('unknown_door', s), false);
  assert.equal(isDoorUnlocked({ doorId: 'x', lockedCondition: 'bogus' }, s), false);

  // Auditorium -> backstage requires Khoa + first echo (or unlocked_backstage)
  s.flags.talked_to_khoa = true;
  assert.equal(isDoorUnlocked('door_foyer_to_aud', s), true);
  assert.equal(isDoorUnlocked('door_aud_to_bs', s), false);
  s.flags.heard_first_echo = true;
  assert.equal(isDoorUnlocked('door_aud_to_bs', s), true);

  s.flags.unlocked_backstage = true;
  assert.equal(isDoorUnlocked('door_foyer_to_office', s), true);
  assert.equal(isDoorUnlocked('door_aud_to_booth', s), true);
  assert.equal(isDoorUnlocked('door_bs_to_booth', s), true);
  assert.equal(isDoorUnlocked('door_bs_to_dressing', s), true);
  assert.equal(isDoorUnlocked('door_office_to_dressing', s), true);

  // Room 13 unlocks via canOpenHiddenDoor prerequisites or opened_hidden_door
  s.flags.solved_light_sequence = true;
  s.flags.confronted_khoa = true;
  s.flags.interviewed_van_again = true;
  s.flags.found_old_plan = true;
  s.flags.solved_blueprint_puzzle = true;
  assert.equal(isDoorUnlocked('door_dressing_to_room13', s), true);

  const reopened = createInitialState();
  reopened.flags.opened_hidden_door = true;
  assert.equal(isDoorUnlocked('door_dressing_to_room13', reopened), true);
});

test('3d storage keys are strictly separate from EPISODE_SAVE_KEYS and 2D settings', () => {
  assert.deepEqual(Object.keys(EPISODE_SAVE_KEYS), ['ep1', 'ep2']);
  assert.equal(SAVE_KEY_3D, 'hoso13_ep1_3d_save_v1');
  assert.equal(SETTINGS_KEY_3D, 'hoso13_ep1_3d_settings_v1');
  assert.notEqual(SAVE_KEY_3D, EPISODE_SAVE_KEYS.ep1);
  assert.notEqual(SAVE_KEY_3D, EPISODE_SAVE_KEYS.ep2);
  assert.notEqual(SETTINGS_KEY_3D, SETTINGS_KEY);

  const store = createMemoryStorage();
  const ep1 = createInitialState();
  ep1.started = true;
  ep1.scene = 'office';
  const ep2 = createEp2InitialState();
  ep2.started = true;
  ep2.scene = 'signal_box';
  const s3d = createInitialState();
  s3d.started = true;
  s3d.scene = 'room13';
  s3d.echoActive = true;
  s3d.echoTimerSec = 12;

  assert.equal(saveEpisodeState('ep1', ep1, serializeState, store), true);
  assert.equal(saveEpisodeState('ep2', ep2, serializeEp2State, store), true);
  assert.equal(save3dState(s3d, serializeState, store), true);
  assert.equal(store.size(), 3);

  // Overwriting 3D leaves 2D saves intact; echo timer resets safely on reload
  const loaded3d = load3dState(deserializeState, store);
  assert.equal(loaded3d.scene, 'room13');
  assert.equal(loaded3d.echoActive, false);
  assert.equal(loaded3d.echoTimerSec, 45);

  s3d.scene = 'foyer';
  assert.equal(save3dState(s3d, serializeState, store), true);
  assert.equal(loadEpisodeState('ep1', deserializeState, store).scene, 'office');
  assert.equal(loadEpisodeState('ep2', deserializeEp2State, store).scene, 'signal_box');

  // Clearing 3D leaves 2D saves intact; clearing 2D ep1 leaves 3D intact
  assert.equal(clear3dState(store), true);
  assert.equal(load3dState(deserializeState, store), null);
  assert.equal(loadEpisodeState('ep1', deserializeState, store).scene, 'office');

  assert.equal(save3dState(s3d, serializeState, store), true);
  assert.equal(clearEpisodeState('ep1', store), true);
  assert.equal(loadEpisodeState('ep1', deserializeState, store), null);
  assert.equal(load3dState(deserializeState, store).scene, 'foyer');

  // Corrupt JSON returns null
  store.setItem(SAVE_KEY_3D, '{bad json');
  assert.equal(load3dState(deserializeState, store), null);

  // 3D settings stay isolated from 2D SETTINGS_KEY
  store.setItem(SETTINGS_KEY, JSON.stringify({ musicVolume: 0.2 }));
  assert.equal(save3dSettings({ musicVolume: 2, subtitles: 'bad', reduceFlash: true }, store), true);
  const loadedSettings = load3dSettings(store);
  assert.equal(loadedSettings.musicVolume, 1);
  assert.equal(loadedSettings.subtitles, true);
  assert.equal(loadedSettings.reduceFlash, true);
  assert.equal(JSON.parse(store.getItem(SETTINGS_KEY)).musicVolume, 0.2);

  assert.equal(clear3dSettings(store), true);
  assert.equal(store.getItem(SETTINGS_KEY_3D), null);
  assert.equal(JSON.parse(store.getItem(SETTINGS_KEY)).musicVolume, 0.2);
});

test('p0 html/css smoke contract: 3D canvas, ep3 inside template, no ep2 card, no scene PNG refs', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'styles-3d.css'), 'utf8');

  assert.match(html, /<canvas\s+id="render-canvas"/);
  assert.match(html, /href="\.\/styles-3d\.css"/);
  assert.match(html, /src="\.\/js\/main-3d\.js"/);
  assert.match(html, /id="dock-deduction"[^>]*class="[^"]*\bhidden\b/);
  assert.doesNotMatch(html, /vỗ tay/i);
  assert.doesNotMatch(html, /data-episode="ep2"/);
  assert.doesNotMatch(html, /assets\/scenes\//);

  const templateMatch = html.match(/<template\b[^>]*>([\s\S]*?)<\/template>/);
  assert.ok(templateMatch, 'Expected ep3 compat anchor inside <template>');
  assert.match(templateMatch[1], /id="ep-card-ep3"[^>]*data-episode="ep3"/);
  assert.match(templateMatch[1], /Tập 3\s*—\s*Đài Khuya/);

  assert.ok(css.startsWith("@import './styles.css';"));
  assert.match(css, /overflow:\s*hidden/);
  assert.match(css, /\.modal-body[\s\S]*?overflow-y:\s*auto/);
});
