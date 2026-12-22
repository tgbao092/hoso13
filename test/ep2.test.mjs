import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  EP2_DIALOGUES,
  EP2_EVIDENCE,
  EP2_INITIAL_REQUIRED_FLAGS,
  EP2_SCENE_ORDER,
} from '../js/ep2/data.js';
import {
  EP2_SCENE_ASSET_FILES,
  EP2_SCENE_IMAGE_DIR,
  getEp2SceneImageSpec,
  renderEp2EvidenceSvg,
  renderEp2LegacySceneSvg,
  renderEp2MapSvg,
  renderEp2SceneSvg,
} from '../js/ep2/art.js';
import {
  addEp2Evidence,
  addNote,
  canConfrontLinh,
  canConfrontMinh,
  canConfrontTung,
  canEnterEchoCar,
  canOpenEp2DeductionBoard,
  canSubmitEp2FinalDeduction,
  createEp2InitialState,
  deserializeEp2State,
  getEp2ActiveHintContext,
  getEp2CurrentChapter,
  getEp2DeductionBoardMissingSteps,
  getEp2SceneLockHint,
  isEp2SceneUnlocked,
  serializeEp2State,
  validateEp2DeductionGroups,
  validateEp2FinalConclusions,
  validateEp2FinalSubmission,
  validateEp2RadioTuning,
  validateEp2SignalCircuit,
  validateEp2TicketAudit,
  validateEp2Timeline,
} from '../js/ep2/state.js';
import {
  createInitialState,
  deserializeState,
  serializeState,
} from '../js/state.js';
import {
  EPISODE_CATALOG_IDS,
  EPISODE_SAVE_KEYS,
  clearEpisodeState,
  getEpisode3Status,
  loadEpisodeState,
  saveEpisodeState,
} from '../js/storage.js';
import { getEp2DialogueAnchor } from '../js/ep2/ui-layout.js';
import { computeBubblePlacement } from '../js/ui-layout.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    size: () => map.size,
  };
}

test('ep2 data integrity: 5 scenes, 16 unique evidence items, gender-neutral investigator', () => {
  assert.equal(EP2_SCENE_ORDER.length, 5);
  assert.equal(EP2_EVIDENCE.length, 16);
  assert.equal(new Set(EP2_EVIDENCE.map((e) => e.id)).size, 16);
  assert.ok(EP2_INITIAL_REQUIRED_FLAGS.length >= 15);

  for (const [key, lines] of Object.entries(EP2_DIALOGUES)) {
    for (const line of lines) {
      const cleaned = line.text.replaceAll('cậu ấy', '').replaceAll('anh ấy', '');
      assert.doesNotMatch(
        cleaned,
        /(?<![\p{L}])(anh|chị)(?![\p{L}])/iu,
        `Gendered pronoun for investigator found in EP2_DIALOGUES.${key}: ${line.text}`
      );
    }
  }
});

test('per-episode storage isolation: ep1 and ep2 saves never overwrite each other', () => {
  const store = createMemoryStorage();
  assert.notEqual(EPISODE_SAVE_KEYS.ep1, EPISODE_SAVE_KEYS.ep2);
  assert.equal(EPISODE_SAVE_KEYS.ep1, 'hoso13_ep1_save_v1');
  assert.equal(EPISODE_SAVE_KEYS.ep2, 'hoso13_ep2_save_v1');

  const ep1 = createInitialState();
  ep1.started = true;
  ep1.scene = 'office';
  ep1.evidence = ['ev_clock', 'ev_old_plan'];

  const ep2 = createEp2InitialState();
  ep2.started = true;
  ep2.scene = 'signal_box';
  ep2.evidence = ['ev2_phuc_ticket_ref', 'ev2_driver_report'];
  ep2.echoActive = true;
  ep2.echoTimerSec = 9;

  assert.equal(saveEpisodeState('ep1', ep1, serializeState, store), true);
  assert.equal(saveEpisodeState('ep2', ep2, serializeEp2State, store), true);
  assert.equal(store.size(), 2);

  // Overwrite ep2 -> ep1 stays intact
  ep2.scene = 'waiting_room';
  saveEpisodeState('ep2', ep2, serializeEp2State, store);
  const loadedEp1 = loadEpisodeState('ep1', deserializeState, store);
  const loadedEp2 = loadEpisodeState('ep2', deserializeEp2State, store);

  assert.equal(loadedEp1.scene, 'office');
  assert.deepEqual(loadedEp1.evidence, ['ev_clock', 'ev_old_plan']);
  assert.equal(loadedEp2.scene, 'waiting_room');
  assert.deepEqual(loadedEp2.evidence, ['ev2_phuc_ticket_ref', 'ev2_driver_report']);
  // Echo timer must reset safely on reload
  assert.equal(loadedEp2.echoActive, false);
  assert.equal(loadedEp2.echoTimerSec, 45);

  // Cross-deserialize guard: ep1 blob must be rejected by ep2 deserializer
  assert.equal(deserializeEp2State(serializeState(ep1)), null);
  assert.equal(deserializeEp2State('{corrupt'), null);

  // Clear ep2 must not touch ep1
  clearEpisodeState('ep2', store);
  assert.equal(loadEpisodeState('ep2', deserializeEp2State, store), null);
  assert.equal(loadEpisodeState('ep1', deserializeState, store).scene, 'office');
});

test('ep2 puzzles: ticket audit, signal circuit, radio tuning, and timeline trap', () => {
  assert.equal(validateEp2TicketAudit({ edge: 'punched', punch: 'no_bl02', conclusion: 'not_punched_at_station' }).ok, false);
  assert.equal(validateEp2TicketAudit({ edge: 'intact', punch: 'no_bl02', conclusion: 'is_line_13' }).ok, false);
  assert.equal(validateEp2TicketAudit({ edge: 'intact', punch: 'no_bl02', conclusion: 'not_punched_at_station' }).ok, true);

  assert.equal(validateEp2SignalCircuit(['track2_sensor', 'power_cut', 'relay_lock', 'release_drawer']).ok, false);
  assert.equal(validateEp2SignalCircuit(['power_cut', 'track2_sensor', 'relay_lock', 'release_drawer']).ok, true);

  assert.equal(validateEp2RadioTuning('am_day', 91.3).ok, false);
  assert.match(validateEp2RadioTuning('am_day', 91.3).message, /FM Đêm/);
  assert.equal(validateEp2RadioTuning('fm_night', 90.0).ok, false);
  assert.match(validateEp2RadioTuning('fm_night', 90.0).message, /thấp hơn/);
  assert.equal(validateEp2RadioTuning('fm_night', 93.4).ok, false);
  assert.match(validateEp2RadioTuning('fm_night', 93.4).message, /cao hơn/);
  assert.equal(validateEp2RadioTuning('fm_night', 91.3).ok, true);

  // Timeline trap: cannot claim erased line #13 is Phúc
  const trap = validateEp2Timeline({
    '14/11/2013 • 23:58': 'show_end',
    '15/11/2013 • 00:13': 'track2_echo',
    '15/11/2013 • 00:26': 'power_back',
    '15/11/2013 • 00:52': 'real_train_12',
    'Sau 00:52 (2013)': 'erased_is_phuc',
    '12–14/11/2026 • 23:54': 'linh_signal_stop',
  });
  assert.equal(trap.ok, false);
  assert.match(trap.message, /chưa đủ chứng cứ/);

  const okTl = validateEp2Timeline({
    '14/11/2013 • 23:58': 'show_end',
    '15/11/2013 • 00:13': 'track2_echo',
    '15/11/2013 • 00:26': 'power_back',
    '15/11/2013 • 00:52': 'real_train_12',
    'Sau 00:52 (2013)': 'ledger_erased',
    '12–14/11/2026 • 23:54': 'linh_signal_stop',
  });
  assert.equal(okTl.ok, true);
});

test('ep2 ending gates enforce all 5 prerequisites and reject wrong final answers', () => {
  const validGroups = {
    linh: 'linh_lever',
    tung: 'ticket_unpunched',
    minh: 'minh_erased',
    mystery: 'echo_to_radio',
  };
  const validAnswers = {
    q1: 'linh',
    q2: 'unpunched',
    q3: 'minh',
    q4: 'unknown',
    q5: 'dai_khuya',
  };

  assert.equal(validateEp2DeductionGroups({ ...validGroups, minh: 'minh_phuc' }).ok, false);
  assert.equal(validateEp2DeductionGroups(validGroups).ok, true);
  assert.equal(validateEp2FinalConclusions({ ...validAnswers, q4: 'yes_phuc' }).ok, false);
  assert.equal(validateEp2FinalConclusions(validAnswers).ok, true);

  const s = createEp2InitialState();
  s.flags.solved_timeline = true;
  s.deductionGroups = { ...validGroups };
  s.flags.confronted_linh = true;
  s.flags.confronted_minh = true;
  s.flags.solved_radio_tuning = false;
  assert.equal(canSubmitEp2FinalDeduction(s), false);
  assert.equal(validateEp2FinalSubmission(s, validAnswers).blocked, true);

  s.flags.solved_radio_tuning = true;
  s.flags.confronted_minh = false;
  assert.equal(canSubmitEp2FinalDeduction(s), false);
  assert.match(validateEp2FinalSubmission(s, validAnswers).message, /Minh/);

  s.flags.confronted_minh = true;
  s.flags.confronted_linh = false;
  assert.equal(canSubmitEp2FinalDeduction(s), false);
  assert.match(validateEp2FinalSubmission(s, validAnswers).message, /Linh/);

  s.flags.confronted_linh = true;
  assert.equal(canSubmitEp2FinalDeduction(s), true);
  assert.equal(validateEp2FinalSubmission(s, validAnswers).ok, true);
});

test('ep2 full progression, no-softlock unlocks, and note certainty persistence', () => {
  const s = createEp2InitialState();
  assert.equal(getEp2CurrentChapter(s), 1);
  assert.equal(isEp2SceneUnlocked(s, 'station_platform'), true);
  assert.equal(isEp2SceneUnlocked(s, 'waiting_room'), true);
  assert.equal(isEp2SceneUnlocked(s, 'station_office'), false);
  assert.equal(isEp2SceneUnlocked(s, 'echo_car'), false);

  s.flags.unlocked_interior = true;
  assert.equal(getEp2CurrentChapter(s), 2);
  assert.equal(isEp2SceneUnlocked(s, 'station_office'), true);
  assert.equal(isEp2SceneUnlocked(s, 'signal_box'), true);

  addEp2Evidence(s, 'ev2_phuc_ticket_ref');
  addEp2Evidence(s, 'ev2_punch_register');
  addEp2Evidence(s, 'ev2_shift_sheet');
  assert.equal(canConfrontTung(s), true);

  s.flags.solved_ticket_audit = true;
  s.flags.confronted_tung = true;
  assert.equal(getEp2CurrentChapter(s), 3);

  addEp2Evidence(s, 'ev2_driver_report');
  addEp2Evidence(s, 'ev2_signal_photo');
  addEp2Evidence(s, 'ev2_switch_key_log');
  addEp2Evidence(s, 'ev2_grease_gloves');
  assert.equal(canConfrontLinh(s), true);
  s.flags.confronted_linh = true;

  addEp2Evidence(s, 'ev2_passenger_ledger');
  addEp2Evidence(s, 'ev2_minh_memo');
  addEp2Evidence(s, 'ev2_archive_stub');
  assert.equal(canConfrontMinh(s), true);

  s.flags.solved_signal_circuit = true;
  s.flags.inspected_signal_log_2013 = true;
  assert.equal(canEnterEchoCar(s), true);

  s.flags.opened_echo_car = true;
  assert.equal(isEp2SceneUnlocked(s, 'echo_car'), true);
  assert.equal(getEp2CurrentChapter(s), 4);

  s.flags.found_radio_slip = true;
  assert.equal(getEp2CurrentChapter(s), 5);

  addNote(s, 'n_ep2', 'Chưa rõ dòng #13.', 'Sổ 2013', 'unknown');
  const restored = deserializeEp2State(serializeEp2State(s));
  assert.equal(restored.notes[0].certainty, 'unknown');
});

test('ep2 artwork: 9 PNGs, 9 legacy SVGs, distinct echo car beats, and UI anchor clamping', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const imgDir = path.join(root, EP2_SCENE_IMAGE_DIR);
  const svgDir = path.join(root, 'assets/scenes/ep2_legacy_svg');

  assert.equal(EP2_SCENE_ASSET_FILES.length, 9);
  for (const file of EP2_SCENE_ASSET_FILES) {
    const stat = fs.statSync(path.join(imgDir, file));
    assert.ok(stat.size > 0, `Missing or empty EP2 PNG: ${file}`);
    const svgFile = file.replace('.png', '.svg');
    const svgStat = fs.statSync(path.join(svgDir, svgFile));
    assert.ok(svgStat.size > 0, `Missing or empty EP2 legacy SVG: ${svgFile}`);
  }

  const base = createEp2InitialState();
  const beatSrcs = [1, 2, 3].map((beat) => getEp2SceneImageSpec('echo_car', { ...base, echoBeat: beat }).src);
  assert.equal(new Set(beatSrcs).size, 3);

  for (const sceneId of EP2_SCENE_ORDER) {
    assert.match(renderEp2SceneSvg(sceneId, base), /<img class="scene-img"/);
    assert.match(renderEp2LegacySceneSvg(sceneId, base), /<svg /);
  }
  for (const ev of EP2_EVIDENCE) {
    assert.match(renderEp2EvidenceSvg(ev.id), /<svg /);
  }
  assert.match(renderEp2MapSvg({ station_platform: true }, 'station_platform', true), /Đài Khuya/);

  // Bubble clamping checks on desktop 1280x720 and mobile 390x844
  const linhAnchor = getEp2DialogueAnchor('station_platform', 'linh');
  const desktop = computeBubblePlacement({
    stageRect: { left: 0, top: 0, width: 1280, height: 720 },
    viewportWidth: 1280,
    viewportHeight: 720,
    bubbleWidth: 320,
    bubbleHeight: 110,
    hudBottom: 48,
    bottomReserved: 54,
    anchor: linhAnchor,
  });
  assert.ok(desktop.top >= 54 && desktop.left >= 10);

  const mobile = computeBubblePlacement({
    stageRect: { left: 0, top: 312, width: 390, height: 219 },
    viewportWidth: 390,
    viewportHeight: 844,
    bubbleWidth: 300,
    bubbleHeight: 100,
    hudBottom: 56,
    bottomReserved: 96,
    anchor: getEp2DialogueAnchor('waiting_room', 'tung'),
  });
  assert.ok(mobile.left >= 10 && mobile.left + 300 <= 380);
});

test('ep2 controller exposes introBtn and required host config keys', async () => {
  const { createEp2Controller } = await import('../js/ep2/controller.js');
  const ep2 = createEp2Controller({ getState: () => createEp2InitialState() });
  assert.ok(typeof ep2.introBtn === 'string' && ep2.introBtn.length > 0);
  assert.ok(typeof ep2.introTag === 'string' && ep2.introTag.length > 0);
  assert.ok(typeof ep2.introText === 'string' && ep2.introText.length > 0);
  assert.equal(ep2.totalEvidence, 16);
  assert.equal(ep2.sceneOrder.length, 5);
});

async function createEp2Harness() {
  const { createEp2Controller } = await import('../js/ep2/controller.js');
  const state = createEp2InitialState();
  const toasts = [];
  const lines = [];
  const saves = [];
  let renders = 0;

  const host = {
    getState: () => state,
    playDialogue: (_dialog, onDone) => onDone?.(),
    showLine: (speaker, text, actions = []) => lines.push({ speaker, text, actions }),
    showToast: (msg) => toasts.push(msg),
    showSubtitle: () => {},
    saveGame: () => saves.push({ chapter: getEp2CurrentChapter(state), evidence: state.evidence.length, notes: state.notes.length }),
    maybeAutoSaveChapter: () => {
      const ch = getEp2CurrentChapter(state);
      if (ch > state.lastAutoSaveChapter) {
        state.lastAutoSaveChapter = ch;
        host.saveGame(false);
        toasts.push(`Đã tự lưu — bước sang Chương ${ch}.`);
      }
    },
    updateHud: () => {},
    renderScene: () => { renders += 1; },
    navigate: (sceneId) => { state.scene = sceneId; },
    audio: { playClockChime: () => {}, playSwitchLever: () => {}, playTrainBrake: () => {}, playRadioStatic: () => {}, playRealEcho: () => {}, muteAmbientForEcho: () => {} },
    triggerFlash: () => {},
    triggerShake: () => {},
    openModal: () => {},
    closeModal: () => {},
    setScreen: () => {},
    startEchoTimer: () => {},
    stopEchoTimer: () => {},
  };

  const ep2 = createEp2Controller(host);
  const clickHotspot = (id) => {
    const hp = ep2.getHotspots(state.scene).find((item) => item.id === id);
    assert.ok(hp, `Hotspot not found: ${id}`);
    hp.onClick();
  };

  return { state, ep2, toasts, lines, saves, getRenders: () => renders, clickHotspot };
}

test('regression: ep2 room unlock works in both orders without duplicates and updates hints', async () => {
  // Order 1: Linh -> Timetable
  const h1 = await createEp2Harness();
  assert.equal(isEp2SceneUnlocked(h1.state, 'station_office'), false);
  assert.equal(isEp2SceneUnlocked(h1.state, 'signal_box'), false);
  assert.match(getEp2SceneLockHint(h1.state, 'station_office'), /nói chuyện với Linh/);
  assert.match(getEp2SceneLockHint(h1.state, 'station_office'), /kiểm tra bảng lịch chạy/);

  h1.clickHotspot('ep2_linh');
  assert.equal(h1.state.flags.talked_to_linh, true);
  assert.equal(isEp2SceneUnlocked(h1.state, 'station_office'), false);
  assert.equal(isEp2SceneUnlocked(h1.state, 'signal_box'), false);
  assert.doesNotMatch(getEp2SceneLockHint(h1.state, 'station_office'), /nói chuyện với Linh/);
  assert.match(getEp2SceneLockHint(h1.state, 'station_office'), /kiểm tra bảng lịch chạy/);

  const savesBeforeUnlock1 = h1.saves.length;
  h1.clickHotspot('ep2_timetable');
  assert.equal(h1.state.flags.inspected_timetable, true);
  assert.equal(h1.state.flags.unlocked_interior, true);
  assert.equal(isEp2SceneUnlocked(h1.state, 'station_office'), true);
  assert.equal(isEp2SceneUnlocked(h1.state, 'signal_box'), true);
  assert.equal(getEp2SceneLockHint(h1.state, 'station_office'), '');
  assert.equal(getEp2SceneLockHint(h1.state, 'signal_box'), '');
  assert.equal(getEp2CurrentChapter(h1.state), 2);
  assert.equal(h1.state.evidence.filter((id) => id === 'ev2_timetable').length, 1);
  assert.equal(h1.state.notes.filter((n) => n.id === 'note2_unlock').length, 1);
  assert.equal(h1.toasts.filter((t) => t === 'Đã mở Phòng trực ga & Trạm gác ghi.').length, 1);
  assert.equal(h1.saves.length - savesBeforeUnlock1, 1);

  // Order 2: Timetable -> repeat Timetable -> Linh -> repeat Timetable
  const h2 = await createEp2Harness();
  h2.clickHotspot('ep2_timetable');
  assert.equal(h2.state.flags.inspected_timetable, true);
  assert.equal(h2.state.evidence.filter((id) => id === 'ev2_timetable').length, 1);
  assert.equal(isEp2SceneUnlocked(h2.state, 'station_office'), false);
  assert.equal(isEp2SceneUnlocked(h2.state, 'signal_box'), false);
  assert.match(getEp2SceneLockHint(h2.state, 'station_office'), /nói chuyện với Linh/);
  assert.doesNotMatch(getEp2SceneLockHint(h2.state, 'station_office'), /kiểm tra bảng lịch chạy/);

  const savesBeforeRepeat1 = h2.saves.length;
  const toastsBeforeRepeat1 = h2.toasts.length;
  h2.clickHotspot('ep2_timetable');
  assert.equal(h2.state.evidence.filter((id) => id === 'ev2_timetable').length, 1);
  assert.equal(h2.state.notes.length, 0);
  assert.equal(h2.saves.length, savesBeforeRepeat1);
  assert.equal(h2.toasts.length, toastsBeforeRepeat1);

  const savesBeforeUnlock2 = h2.saves.length;
  h2.clickHotspot('ep2_linh');
  assert.equal(h2.state.flags.talked_to_linh, true);
  assert.equal(h2.state.flags.unlocked_interior, true);
  assert.equal(isEp2SceneUnlocked(h2.state, 'station_office'), true);
  assert.equal(isEp2SceneUnlocked(h2.state, 'signal_box'), true);
  assert.equal(getEp2SceneLockHint(h2.state, 'station_office'), '');
  assert.equal(getEp2SceneLockHint(h2.state, 'signal_box'), '');
  assert.equal(getEp2CurrentChapter(h2.state), 2);
  assert.equal(getEp2ActiveHintContext(h2.state), 'ticket_audit');
  assert.equal(h2.state.notes.filter((n) => n.id === 'note2_unlock').length, 1);
  assert.equal(h2.toasts.filter((t) => t === 'Đã mở Phòng trực ga & Trạm gác ghi.').length, 1);
  assert.equal(h2.saves.length - savesBeforeUnlock2, 1);

  // Repeat Timetable after unlock must not duplicate evidence, notes, toasts, or saves
  const savesAfterUnlock2 = h2.saves.length;
  h2.clickHotspot('ep2_timetable');
  assert.equal(h2.state.evidence.filter((id) => id === 'ev2_timetable').length, 1);
  assert.equal(h2.state.notes.filter((n) => n.id === 'note2_unlock').length, 1);
  assert.equal(h2.toasts.filter((t) => t === 'Đã mở Phòng trực ga & Trạm gác ghi.').length, 1);
  assert.equal(h2.saves.length, savesAfterUnlock2);
});

test('regression: ep2 chapter 3 guard and legacy save compatibility', () => {
  // Cannot show chapter 3 while interior rooms remain locked
  const locked = createEp2InitialState();
  locked.flags.solved_ticket_audit = true;
  locked.flags.confronted_tung = true;
  assert.equal(getEp2CurrentChapter(locked), 1);

  // Pre-fix save with both flags true heals unlocked_interior automatically
  const preFix = createEp2InitialState();
  preFix.flags.talked_to_linh = true;
  preFix.flags.inspected_timetable = true;
  preFix.flags.unlocked_interior = false;
  const healed = deserializeEp2State(serializeEp2State(preFix));
  assert.equal(healed.flags.unlocked_interior, true);
  assert.equal(isEp2SceneUnlocked(healed, 'station_office'), true);
  assert.equal(isEp2SceneUnlocked(healed, 'signal_box'), true);
  assert.equal(getEp2SceneLockHint(healed, 'station_office'), '');
  assert.equal(healed.notes.filter((n) => n.id === 'note2_unlock').length, 1);

  // Healing again must not duplicate note2_unlock
  const healedAgain = deserializeEp2State(serializeEp2State(healed));
  assert.equal(healedAgain.notes.filter((n) => n.id === 'note2_unlock').length, 1);

  // Save with only one condition stays locked
  const partial = createEp2InitialState();
  partial.flags.inspected_timetable = true;
  const restoredPartial = deserializeEp2State(serializeEp2State(partial));
  assert.equal(restoredPartial.flags.unlocked_interior, false);
  assert.equal(isEp2SceneUnlocked(restoredPartial, 'station_office'), false);
});

test('regression: ep2 overnight date phrasing standardized to đêm 14 rạng sáng 15/11/2013', () => {
  const combined = [
    ...EP2_EVIDENCE.map((ev) => `${ev.name} ${ev.text}`),
    ...Object.values(EP2_DIALOGUES).flat().map((line) => line.text),
  ].join('\n');
  assert.match(combined, /đêm 14 rạng sáng 15\/11\/2013/i);
  assert.doesNotMatch(combined, /đêm 15\/11\/2013/i);
  assert.doesNotMatch(combined, /đêm 14–15\/11\/2013/i);
});

test('ep2 deduction board gate unlocks only after investigation completes', () => {
  const s = createEp2InitialState();
  assert.equal(canOpenEp2DeductionBoard(s), false);
  assert.equal(getEp2DeductionBoardMissingSteps(s).length, 4);

  s.flags.confronted_linh = true;
  s.flags.confronted_minh = true;
  s.flags.solved_radio_tuning = true;
  assert.equal(canOpenEp2DeductionBoard(s), false);

  s.flags.solved_timeline = true;
  assert.equal(canOpenEp2DeductionBoard(s), true);
  assert.equal(getEp2DeductionBoardMissingSteps(s).length, 0);
});

test('episode 3 is visible in selector with clear unlock condition (distinct from chapter 3)', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const htmlSrc = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.deepEqual(EPISODE_CATALOG_IDS, ['ep1', 'ep2', 'ep3']);
  assert.match(htmlSrc, /id="ep-card-ep3"[^>]*data-episode="ep3"/);
  assert.match(htmlSrc, /Tập 3\s*—\s*Đài Khuya/);

  const locked = getEpisode3Status(null);
  assert.equal(locked.locked, true);
  assert.equal(locked.playable, false);
  assert.match(locked.cardSubtitle, /Tập 2/);
  assert.doesNotMatch(locked.detailSummary, /Chương 3/i);

  const doneEp2 = createEp2InitialState();
  doneEp2.flags.submitted_final_deduction = true;
  const unlocked = getEpisode3Status(doneEp2);
  assert.equal(unlocked.locked, false);
  assert.equal(unlocked.unlockedByProgress, true);
  assert.equal(unlocked.playable, false);
  assert.match(unlocked.detailSummary, /FM 91\.3/);
  assert.match(unlocked.detailSummary, /Đài Khuya/);
});
