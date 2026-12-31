import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIALOGUES, EVIDENCE, HINTS, INITIAL_REQUIRED_FLAGS, SCENE_ORDER } from '../js/data.js';
import {
  INVESTIGATOR_PORTRAIT_ASSET,
  INVESTIGATOR_PORTRAIT_SVG_ASSET,
  SCENE_ASSET_FILES,
  SCENE_IMAGE_DIR,
  TITLE_BACKDROP_ASSET,
  TITLE_BACKDROP_SVG_ASSET,
  getSceneImageSpec,
  renderLegacySceneSvg,
  renderPortraitSvg,
  renderSceneSvg,
  renderTitleBackdropSvg,
} from '../js/art.js';
import {
  addEvidence,
  addNote,
  canConfrontHoa,
  canConfrontKhoa,
  canOpenDeductionBoard,
  canOpenHiddenDoor,
  canSubmitFinalDeduction,
  createInitialState,
  deserializeState,
  getCurrentChapter,
  getDeductionBoardMissingSteps,
  isSceneUnlocked,
  sanitizeSettings,
  serializeState,
  validateBlueprint,
  validateDeductionGroups,
  validateFinalConclusions,
  validateFinalSubmission,
  validateLightSequence,
  validateTapeOrder,
  validateTimeline,
} from '../js/state.js';
import {
  computeBubblePlacement,
  getDialogueAnchor,
  getTooltipEdgeClasses,
} from '../js/ui-layout.js';

test('data integrity: 8 scenes, 18 evidence items, 15 required flags', () => {
  assert.equal(SCENE_ORDER.length, 8);
  assert.equal(EVIDENCE.length, 18);
  assert.equal(new Set(EVIDENCE.map((e) => e.id)).size, 18);
  assert.equal(INITIAL_REQUIRED_FLAGS.length, 15);
});

test('blueprint puzzle validates alignment and reveals 3.2m gap', () => {
  const bad = validateBlueprint(40, -25);
  assert.equal(bad.ok, false);
  assert.equal(bad.diffMeters, null);
  assert.ok(bad.message.length > 0);
  assert.doesNotMatch(bad.message, /3,2 m/);
  const ok = validateBlueprint(3, -4);
  assert.equal(ok.ok, true);
  assert.equal(ok.diffMeters, 3.2);
  assert.match(ok.message, /3,2 m/);
});

test('light sequence accepts only moon -> door -> train -> dark', () => {
  assert.equal(validateLightSequence(['door', 'moon', 'train', 'dark']).ok, false);
  assert.equal(validateLightSequence(['moon', 'door', 'train', 'dark']).ok, true);
});

test('tape order accepts only A -> B -> C', () => {
  const bad = validateTapeOrder(['B', 'A', 'C']);
  assert.equal(bad.ok, false);
  assert.ok(bad.message.length > 0);
  const ok = validateTapeOrder(['A', 'B', 'C']);
  assert.equal(ok.ok, true);
  assert.match(ok.message, /không có tên/);
});

test('timeline rejects boarded_train at final slot with exact reasoning', () => {
  const wrong = validateTimeline({
    '23:58': 'ev_end_show',
    '00:13': 'ev_blackout',
    '00:17': 'ev_van_hears',
    '00:20': 'ev_phuc_enters',
    '00:26': 'ev_power_back',
    'Sau 00:26': 'boarded_train',
  });
  assert.equal(wrong.ok, false);
  assert.match(wrong.message, /chứng minh được hành vi nào/);
  assert.doesNotMatch(wrong.message, /hãy chọn/);

  const ok = validateTimeline({
    '23:58': 'ev_end_show',
    '00:13': 'ev_blackout',
    '00:17': 'ev_van_hears',
    '00:20': 'ev_phuc_enters',
    '00:26': 'ev_power_back',
    'Sau 00:26': 'ev_unknown',
  });
  assert.equal(ok.ok, true);
});

test('deduction groups and final conclusions return specific hints when wrong', () => {
  const wrongGroups = validateDeductionGroups({
    khoa: 'khoa_echo',
    hoa: 'hoa_hid',
    van: 'van_stayed',
    phuc: 'phuc_intended',
  });
  assert.equal(wrongGroups.ok, false);
  assert.match(wrongGroups.message, /thiết bị hiện trường/);

  const okGroups = validateDeductionGroups({
    khoa: 'khoa_staged',
    hoa: 'hoa_hid',
    van: 'van_stayed',
    phuc: 'phuc_intended',
  });
  assert.equal(okGroups.ok, true);

  const wrongQ1 = validateFinalConclusions({ q1: 'hoa', q2: 'hoa', q3: 'yes', q4: 'insufficient', q5: 'bach_lieu' });
  assert.equal(wrongQ1.ok, false);
  assert.equal(wrongQ1.message, 'Hãy đối chiếu lại nhóm vật chứng thiết bị hiện trường và tab Lời khai trong Sổ tay.');

  const wrongQ2 = validateFinalConclusions({ q1: 'khoa', q2: 'khoa', q3: 'yes', q4: 'insufficient', q5: 'bach_lieu' });
  assert.equal(wrongQ2.message, 'Hãy kiểm tra lại các hồ sơ lưu trữ và giấy tờ niêm phong trong Văn phòng giám đốc.');

  const wrongQ3 = validateFinalConclusions({ q1: 'khoa', q2: 'hoa', q3: 'no', q4: 'insufficient', q5: 'bach_lieu' });
  assert.equal(wrongQ3.message, 'Hãy xem lại các vật chứng ở Phòng hóa trang cùng tab Lời khai trong Sổ tay.');

  const wrongQ4 = validateFinalConclusions({ q1: 'khoa', q2: 'hoa', q3: 'yes', q4: 'yes', q5: 'bach_lieu' });
  assert.equal(wrongQ4.message, 'Hãy kiểm tra lại vật chứng trong Phòng 13 và mốc cuối trên tab Dòng thời gian.');

  const okFinal = validateFinalConclusions({
    q1: 'khoa',
    q2: 'hoa',
    q3: 'yes',
    q4: 'insufficient',
    q5: 'bach_lieu',
  });
  assert.equal(okFinal.ok, true);
});

test('full chapter progression, no-softlock unlocks, and save/load roundtrip', () => {
  const s = createInitialState();
  assert.equal(getCurrentChapter(s), 1);
  assert.equal(isSceneUnlocked(s, 'foyer'), true);
  assert.equal(isSceneUnlocked(s, 'auditorium'), false);
  assert.equal(isSceneUnlocked(s, 'backstage'), false);
  assert.equal(isSceneUnlocked(s, 'room13'), false);

  // Ch1 -> Ch2
  s.flags.talked_to_khoa = true;
  assert.equal(isSceneUnlocked(s, 'auditorium'), true);
  s.flags.inspected_clock = true;
  s.flags.heard_first_echo = true;
  s.flags.unlocked_backstage = true;
  assert.equal(getCurrentChapter(s), 2);
  assert.equal(isSceneUnlocked(s, 'backstage'), true);
  assert.equal(isSceneUnlocked(s, 'office'), true);
  assert.equal(isSceneUnlocked(s, 'dressing'), true);
  assert.equal(isSceneUnlocked(s, 'booth'), true);

  // Ch2 -> Ch3
  s.flags.talked_to_hoa = true;
  s.flags.found_old_plan = true;
  s.flags.found_hhoa_letter = true;
  s.flags.interviewed_van_again = true;
  addEvidence(s, 'ev_old_plan');
  addEvidence(s, 'ev_rehearsal_schedule');
  assert.equal(getCurrentChapter(s), 3);

  // Confront Khoa gate
  assert.equal(canConfrontKhoa(s), false);
  addEvidence(s, 'ev_speaker_wire');
  addEvidence(s, 'ev_timer');
  addEvidence(s, 'ev_key_log');
  assert.equal(canConfrontKhoa(s), true);

  // Hidden door gate requires blueprint + light seq + khoa + van + old plan
  s.flags.solved_light_sequence = true;
  s.flags.confronted_khoa = true;
  assert.equal(canOpenHiddenDoor(s), false);
  s.flags.solved_blueprint_puzzle = true;
  assert.equal(canOpenHiddenDoor(s), true);
  assert.equal(getCurrentChapter(s), 4);

  // Room 13 stays unlocked once opened (no softlock)
  s.flags.opened_hidden_door = true;
  assert.equal(isSceneUnlocked(s, 'room13'), true);
  s.flags.entered_echo = true;
  s.flags.found_phuc_tape = true;
  s.flags.found_train_ticket = true;
  assert.equal(canConfrontHoa(s), true);
  assert.equal(getCurrentChapter(s), 5);

  // Serialization keeps progress and resets active echo timer safely
  s.echoActive = true;
  s.echoTimerSec = 5;
  const restored = deserializeState(serializeState(s));
  assert.ok(restored);
  assert.equal(restored.flags.found_train_ticket, true);
  assert.equal(restored.echoActive, false);
  assert.equal(restored.echoTimerSec, 45);
  assert.equal(deserializeState('{broken json'), null);

  // Settings guard keeps subtitles default ON when absent
  const settings = sanitizeSettings({ musicVolume: 2, subtitles: 'bad' });
  assert.equal(settings.musicVolume, 1);
  assert.equal(settings.subtitles, true);
});

test('scene artwork: 15 Nano Banana 3 PNGs, 15 legacy SVG backups, distinct Room 13 beats', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const newDir = path.join(root, SCENE_IMAGE_DIR);
  const legacyDir = path.join(root, 'assets/scenes/legacy_svg');

  assert.equal(SCENE_ASSET_FILES.length, 15);
  for (const file of SCENE_ASSET_FILES) {
    const stat = fs.statSync(path.join(newDir, file));
    assert.ok(stat.size > 0, `Missing or empty PNG: ${file}`);
  }

  const legacyFiles = [
    'exterior.svg',
    'exterior_ticket.svg',
    'foyer.svg',
    'auditorium.svg',
    'auditorium_echo.svg',
    'backstage.svg',
    'dressing.svg',
    'dressing_open.svg',
    'booth.svg',
    'booth_unlocked.svg',
    'office.svg',
    'office_van.svg',
    'room13_beat1.svg',
    'room13_beat2.svg',
    'room13_beat3.svg',
  ];
  for (const file of legacyFiles) {
    const stat = fs.statSync(path.join(legacyDir, file));
    assert.ok(stat.size > 0, `Missing or empty legacy SVG: ${file}`);
  }

  const base = createInitialState();
  assert.match(getSceneImageSpec('exterior', base).src, /exterior\.png$/);
  assert.match(getSceneImageSpec('exterior', { ...base, flags: { ...base.flags, found_train_ticket: true } }).src, /exterior_ticket\.png$/);
  assert.match(getSceneImageSpec('foyer', base).src, /foyer\.png$/);
  assert.match(getSceneImageSpec('auditorium', base).src, /auditorium\.png$/);
  assert.equal(getSceneImageSpec('auditorium', { ...base, echoActive: true }).echoMode, true);
  assert.match(getSceneImageSpec('auditorium', { ...base, flags: { ...base.flags, heard_first_echo: true }, echoPulse: true }).src, /auditorium_echo\.png$/);
  assert.match(getSceneImageSpec('backstage', base).src, /backstage\.png$/);
  assert.match(getSceneImageSpec('dressing', base).src, /dressing\.png$/);
  assert.match(getSceneImageSpec('dressing', { ...base, flags: { ...base.flags, opened_hidden_door: true } }).src, /dressing_open\.png$/);
  assert.match(getSceneImageSpec('booth', base).src, /booth\.png$/);
  assert.match(getSceneImageSpec('booth', { ...base, flags: { ...base.flags, solved_light_sequence: true } }).src, /booth_unlocked\.png$/);
  assert.match(getSceneImageSpec('office', base).src, /office\.png$/);
  assert.match(getSceneImageSpec('office', { ...base, flags: { ...base.flags, van_arrived: true } }).src, /office_van\.png$/);

  const beatSrcs = [];
  for (const beat of [1, 2, 3]) {
    const spec = getSceneImageSpec('room13', { ...base, echoBeat: beat });
    assert.match(spec.src, new RegExp(`room13_beat${beat}\\.png$`));
    assert.equal(spec.echoMode, true);
    assert.equal(spec.beat, beat);
    beatSrcs.push(spec.src);
  }
  assert.equal(new Set(beatSrcs).size, 3);

  for (const sceneId of SCENE_ORDER) {
    assert.match(renderSceneSvg(sceneId, base), /<img class="scene-img"/);
    assert.match(renderLegacySceneSvg(sceneId, base), /<svg /);
  }
});

test('ui layout: speaker anchors, bubble clamping/side fallback, and tooltip edge classes', () => {
  const khoaAnchor = getDialogueAnchor('foyer', 'khoa');
  assert.equal(khoaAnchor.tail, 'bottom');
  assert.ok(khoaAnchor.x >= 30 && khoaAnchor.x <= 36 && khoaAnchor.y <= 31);

  const hoaAnchor = getDialogueAnchor('office', 'hoa');
  assert.equal(hoaAnchor.tail, 'bottom');
  assert.equal(hoaAnchor.x, 55);

  const vanPhone = getDialogueAnchor('office', 'van', { flags: { van_arrived: false } });
  const vanStanding = getDialogueAnchor('office', 'van', { flags: { van_arrived: true } });
  assert.equal(vanPhone.x, 68);
  assert.equal(vanPhone.y, 49);
  assert.equal(vanStanding.x, 82);
  assert.equal(vanStanding.y, 25);

  // Vân phone bubble must stay right of Bà Hòa's head/face (<= 60% = 768px on 1280px stage)
  const vanPhonePlacement = computeBubblePlacement({
    stageRect: { left: 0, top: 0, width: 1280, height: 720 },
    viewportWidth: 1280,
    viewportHeight: 720,
    bubbleWidth: 370,
    bubbleHeight: 112,
    hudBottom: 48,
    bottomReserved: 54,
    anchor: vanPhone,
  });
  assert.equal(vanPhonePlacement.tail, 'bottom');
  assert.ok(vanPhonePlacement.left >= 780);

  // Khoa taller choice bubble falls back to tail-left and stays below clock frame (y >= 180px on 1280x720)
  const khoaChoice = computeBubblePlacement({
    stageRect: { left: 0, top: 0, width: 1280, height: 720 },
    viewportWidth: 1280,
    viewportHeight: 720,
    bubbleWidth: 370,
    bubbleHeight: 156,
    hudBottom: 48,
    bottomReserved: 54,
    anchor: khoaAnchor,
  });
  assert.equal(khoaChoice.tail, 'left');
  assert.ok(khoaChoice.top >= 180);

  assert.equal(getDialogueAnchor('auditorium', 'echo').tail, 'bottom');
  assert.equal(getDialogueAnchor('room13', 'echo').tail, 'bottom');
  assert.equal(getDialogueAnchor('room13', 'phuc').tail, 'bottom');

  for (const sceneId of SCENE_ORDER) {
    const inv = getDialogueAnchor(sceneId, 'investigator');
    assert.equal(inv.tail, 'none');
    assert.ok(inv.y <= 15);
  }

  // Standard desktop 1280x720: Khoa bubble stays cleanly above head and below HUD
  const desktop = computeBubblePlacement({
    stageRect: { left: 0, top: 0, width: 1280, height: 720 },
    viewportWidth: 1280,
    viewportHeight: 720,
    bubbleWidth: 300,
    bubbleHeight: 110,
    hudBottom: 48,
    bottomReserved: 54,
    anchor: khoaAnchor,
  });
  assert.equal(desktop.tail, 'bottom');
  assert.ok(desktop.top >= 54);
  assert.ok(desktop.top + 110 <= (720 * khoaAnchor.y) / 100);
  assert.ok(desktop.tailPos >= 18 && desktop.tailPos <= 282);

  // Short viewport: bubble falls back to side tail instead of covering face
  const shortVp = computeBubblePlacement({
    stageRect: { left: 0, top: 0, width: 1280, height: 720 },
    viewportWidth: 1280,
    viewportHeight: 720,
    bubbleWidth: 280,
    bubbleHeight: 180,
    hudBottom: 60,
    bottomReserved: 54,
    anchor: vanStanding,
  });
  assert.equal(shortVp.tail, 'right');
  assert.ok(shortVp.left + 280 <= (1280 * vanStanding.x) / 100 - 12);

  // Non-16:9 portrait mobile: investigator bubble clamps inside viewport
  const mobile = computeBubblePlacement({
    stageRect: { left: 0, top: 312, width: 390, height: 219 },
    viewportWidth: 390,
    viewportHeight: 844,
    bubbleWidth: 300,
    bubbleHeight: 100,
    hudBottom: 56,
    bottomReserved: 96,
    anchor: getDialogueAnchor('foyer', 'investigator'),
  });
  assert.ok(mobile.left >= 10 && mobile.left + 300 <= 380);
  assert.ok(mobile.top + 312 >= 62);

  assert.equal(getTooltipEdgeClasses(50, 16), 'tip-bottom');
  assert.equal(getTooltipEdgeClasses(13, 36), 'tip-left');
  assert.equal(getTooltipEdgeClasses(89, 50), 'tip-right');
  assert.equal(getTooltipEdgeClasses(86, 22), 'tip-bottom tip-right');
  assert.equal(getTooltipEdgeClasses(50, 50), '');
});

test('regression: cannot submit final deduction before timeline, 4 groups, and confronting Hoa', () => {
  const correctGroups = {
    khoa: 'khoa_staged',
    hoa: 'hoa_hid',
    van: 'van_stayed',
    phuc: 'phuc_intended',
  };
  const correctAnswers = {
    q1: 'khoa',
    q2: 'hoa',
    q3: 'yes',
    q4: 'insufficient',
    q5: 'bach_lieu',
  };

  // Timeline + 4 groups done, but Hoa NOT confronted yet -> MUST block
  const s = createInitialState();
  s.flags.solved_timeline = true;
  s.deductionGroups = { ...correctGroups };
  s.flags.confronted_hoa = false;
  assert.equal(canSubmitFinalDeduction(s), false);
  const blockedHoa = validateFinalSubmission(s, correctAnswers);
  assert.equal(blockedHoa.ok, false);
  assert.equal(blockedHoa.blocked, true);
  assert.match(blockedHoa.message, /đối chất bà Hòa/);

  // Hoa confronted, but timeline NOT solved -> MUST block
  s.flags.confronted_hoa = true;
  s.flags.solved_timeline = false;
  assert.equal(canSubmitFinalDeduction(s), false);
  assert.equal(validateFinalSubmission(s, correctAnswers).blocked, true);

  // Timeline + Hoa done, but 4 deduction groups wrong -> MUST block
  s.flags.solved_timeline = true;
  s.deductionGroups = { ...correctGroups, khoa: 'khoa_echo' };
  assert.equal(canSubmitFinalDeduction(s), false);
  assert.equal(validateFinalSubmission(s, correctAnswers).blocked, true);

  // All 3 prerequisites satisfied -> allowed and succeeds
  s.deductionGroups = { ...correctGroups };
  assert.equal(canSubmitFinalDeduction(s), true);
  assert.equal(validateFinalSubmission(s, correctAnswers).ok, true);
});

test('regression: blueprint has no auto-snap button, note certainty persists, investigator stays gender-neutral', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const puzzlesSrc = fs.readFileSync(path.join(root, 'js/puzzles.js'), 'utf8');
  assert.doesNotMatch(puzzlesSrc, /bp-snap/);
  assert.doesNotMatch(puzzlesSrc, /Khớp nhanh/);

  const s = createInitialState();
  addNote(s, 'n_unknown', 'Chưa rõ nguồn.', 'Phòng 13', 'unknown');
  s.notes.push({ id: 'n_legacy', text: 'Ghi chú cũ.', tag: 'Cũ' });
  const restored = deserializeState(serializeState(s));
  assert.equal(restored.notes.find((n) => n.id === 'n_unknown').certainty, 'unknown');
  assert.equal(restored.notes.find((n) => n.id === 'n_legacy').certainty, 'confirmed');

  // Ensure no dialogue addresses the investigator as "anh" (only "anh ấy" referring to Phúc is allowed)
  for (const [key, lines] of Object.entries(DIALOGUES)) {
    for (const line of lines) {
      const cleaned = line.text.replaceAll('anh ấy', '');
      assert.doesNotMatch(cleaned, /\banh\b/i, `Gendered pronoun found in DIALOGUES.${key}: ${line.text}`);
    }
  }
});

test('regression: ep1 sound motif uses "ba tiếng gõ" and keeps directional vs wide echo contrast', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const appSrc = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  const htmlSrc = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const dataBlob = [
    ...Object.values(DIALOGUES).flat().map((line) => line.text),
    ...EVIDENCE.map((ev) => ev.text),
    ...Object.values(HINTS).flatMap((h) => [h.title, ...h.levels]),
    appSrc,
    htmlSrc,
  ].join('\n');

  assert.doesNotMatch(dataBlob, /vỗ tay/i);
  const wire = EVIDENCE.find((ev) => ev.id === 'ev_speaker_wire');
  assert.match(wire.text, /ba tiếng gõ khô, đều/i);
  assert.match(wire.text, /lan rộng, không xác định được hướng/i);
});

test('deduction board stays hidden until end-of-episode investigation completes', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const htmlSrc = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(htmlSrc, /id="dock-deduction"[^>]*class="[^"]*\bhidden\b/);

  const s = createInitialState();
  assert.equal(canOpenDeductionBoard(s), false);
  assert.equal(getDeductionBoardMissingSteps(s).length, 3);

  // Confronting Hoa alone or mid-episode must keep board closed
  s.flags.confronted_hoa = true;
  assert.equal(canOpenDeductionBoard(s), false);
  s.flags.solved_tape = true;
  assert.equal(canOpenDeductionBoard(s), false);

  // Once tape + timeline + Hoa confrontation are complete -> board opens
  s.flags.solved_timeline = true;
  assert.equal(canOpenDeductionBoard(s), true);
  assert.equal(getDeductionBoardMissingSteps(s).length, 0);
});

test('neutral investigator portrait and 16:9 title backdrop assets with offline SVG fallbacks', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

  // Title backdrop PNG (16:9) + SVG fallback (no text)
  const backdropPng = fs.readFileSync(path.join(root, TITLE_BACKDROP_ASSET));
  assert.ok(backdropPng.length > 0);
  const w = backdropPng.readUInt32BE(16);
  const h = backdropPng.readUInt32BE(20);
  assert.ok(Math.abs(w / h - 16 / 9) < 0.05, `Expected 16:9 backdrop, got ${w}x${h}`);

  const backdropSvgFile = fs.readFileSync(path.join(root, TITLE_BACKDROP_SVG_ASSET), 'utf8');
  assert.match(backdropSvgFile, /<svg /);
  assert.doesNotMatch(backdropSvgFile, /<text\b/i);
  const backdropInlineSvg = renderTitleBackdropSvg();
  assert.match(backdropInlineSvg, /viewBox="0 0 1600 900"/);
  assert.doesNotMatch(backdropInlineSvg, /<text\b/i);

  // Neutral investigator portrait PNG (1:1) + SVG fallback (no fedora, no text)
  const invPng = fs.readFileSync(path.join(root, INVESTIGATOR_PORTRAIT_ASSET));
  assert.ok(invPng.length > 0);
  const iw = invPng.readUInt32BE(16);
  const ih = invPng.readUInt32BE(20);
  assert.equal(iw, ih, `Expected square investigator portrait, got ${iw}x${ih}`);

  const invSvgFile = fs.readFileSync(path.join(root, INVESTIGATOR_PORTRAIT_SVG_ASSET), 'utf8');
  assert.match(invSvgFile, /<svg /);
  assert.doesNotMatch(invSvgFile, /<text\b/i);

  const invInlineSvg = renderPortraitSvg('investigator');
  assert.match(invInlineSvg, /<svg /);
  assert.doesNotMatch(invInlineSvg, /<text\b/i);
  assert.doesNotMatch(invInlineSvg, /fedora|mũ|nón|nam|nữ|tuổi/i);
});
