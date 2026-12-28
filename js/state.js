// Trạng thái game thuần túy và các hàm kiểm tra câu đố (không phụ thuộc DOM).
import {
  DEDUCTION_GROUPS,
  EVIDENCE_BY_ID,
  FINAL_QUESTIONS,
  INITIAL_REQUIRED_FLAGS,
  TIMELINE_SLOTS,
} from './data.js';

export const DEFAULT_SETTINGS = {
  musicVolume: 0.45,
  sfxVolume: 0.65,
  voiceVolume: 0.7,
  subtitles: true,
  reduceFlash: false,
  reduceShake: false,
};

export function createInitialState() {
  const flags = Object.fromEntries(INITIAL_REQUIRED_FLAGS.map((key) => [key, false]));
  return {
    version: 1,
    started: false,
    screen: 'title', // title | intro | game | ending
    scene: 'foyer',
    lastAutoSaveChapter: 1,
    flags: {
      ...flags,
      heard_first_echo: false,
      checked_curtain: false,
      unlocked_backstage: false,
      talked_to_hoa: false,
      talked_to_van_phone: false,
      van_arrived: false,
      solved_blueprint_puzzle: false,
      inspected_mirror_after_plan: false,
      inspected_stage_sound: false,
      inspected_wall_speaker: false,
      inspected_prop_box: false,
      inspected_unplugged_mic: false,
      solved_tape: false,
      confronted_hoa: false,
      solved_deduction_groups: false,
      checked_ticket_desk: false,
      checked_notice_board: false,
    },
    evidence: [],
    testimonies: [],
    notes: [],
    blueprintOffset: { x: 48, y: -32 },
    lightSequence: [],
    tapeOrder: [],
    timelineSlots: {},
    deductionGroups: {},
    finalAnswers: {},
    echoTimerSec: 45,
    echoActive: false,
    echoBeat: 1,
    openedHints: {},
  };
}

export function addEvidence(state, id) {
  if (!EVIDENCE_BY_ID[id]) return false;
  if (state.evidence.includes(id)) return false;
  state.evidence.push(id);
  return true;
}

export const NOTE_CERTAINTY_LABELS = {
  confirmed: 'Đã xác nhận',
  testimony: 'Lời khai',
  hypothesis: 'Giả thuyết',
  unknown: 'Chưa biết',
};

function normalizeCertainty(value) {
  return Object.prototype.hasOwnProperty.call(NOTE_CERTAINTY_LABELS, value)
    ? value
    : 'confirmed';
}

export function addNote(state, id, text, tag = 'Ghi chú', certainty = 'confirmed') {
  if (state.notes.some((note) => note.id === id)) return false;
  state.notes.push({ id, text, tag, certainty: normalizeCertainty(certainty) });
  return true;
}

export function upsertNote(state, id, text, tag = 'Ghi chú', certainty = 'confirmed') {
  const existing = state.notes.find((note) => note.id === id);
  const norm = normalizeCertainty(certainty);
  if (existing) {
    existing.text = text;
    existing.tag = tag;
    existing.certainty = norm;
    return false;
  }
  state.notes.push({ id, text, tag, certainty: norm });
  return true;
}

export function addTestimony(state, id, speaker, summary, isRevised = false) {
  const existing = state.testimonies.find((entry) => entry.id === id);
  if (existing) {
    existing.summary = summary;
    existing.isRevised = isRevised;
    return false;
  }
  state.testimonies.push({ id, speaker, summary, isRevised });
  return true;
}

export function getCurrentChapter(state) {
  const f = state.flags;
  if (f.solved_tape || f.found_train_ticket || f.solved_timeline || f.submitted_final_deduction) {
    return 5;
  }
  if (f.confronted_khoa && f.solved_light_sequence && f.found_old_plan) {
    return 4;
  }
  if (f.talked_to_hoa && (f.found_old_plan || state.evidence.includes('ev_rehearsal_schedule'))) {
    return 3;
  }
  if (f.unlocked_backstage) {
    return 2;
  }
  return 1;
}

export function isSceneUnlocked(state, sceneId) {
  const f = state.flags;
  switch (sceneId) {
    case 'exterior':
    case 'foyer':
      return true;
    case 'auditorium':
      return Boolean(f.talked_to_khoa || f.unlocked_backstage);
    case 'backstage':
    case 'office':
    case 'dressing':
    case 'booth':
      return Boolean(f.unlocked_backstage);
    case 'room13':
      return Boolean(f.opened_hidden_door || f.entered_echo);
    default:
      return false;
  }
}

export function getSceneLockHint(state, sceneId) {
  if (isSceneUnlocked(state, sceneId)) return '';
  if (sceneId === 'auditorium') {
    return 'Hãy nói chuyện với Khoa ở Sảnh để mở cửa Khán phòng.';
  }
  if (sceneId === 'room13') {
    const missing = getHiddenDoorMissingSteps(state);
    return `Cần: ${missing.join('; ')}.`;
  }
  return 'Nói chuyện với Khoa ở Sảnh và kiểm tra sân khấu trước khi mở lối hậu trường.';
}

export function getHiddenDoorMissingSteps(state) {
  const f = state.flags;
  const missing = [];
  if (!f.solved_light_sequence) missing.push('giải chuỗi ánh sáng ở Phòng điều khiển');
  if (!f.confronted_khoa) missing.push('đối chất Khoa');
  if (!f.interviewed_van_again) missing.push('đối chiếu lại lời khai của Vân');
  if (!f.found_old_plan) missing.push('tìm Bản vẽ cũ trong Văn phòng giám đốc');
  if (!f.solved_blueprint_puzzle) missing.push('căn chỉnh hai bản vẽ để tìm cửa ẩn');
  return missing;
}

export function canConfrontKhoa(state) {
  return (
    state.evidence.includes('ev_speaker_wire') &&
    state.evidence.includes('ev_timer') &&
    state.evidence.includes('ev_key_log')
  );
}

export function canConfrontHoa(state) {
  return (
    state.flags.found_hhoa_letter &&
    state.flags.found_old_plan &&
    state.flags.interviewed_van_again &&
    state.flags.found_train_ticket
  );
}

export function canOpenHiddenDoor(state) {
  return getHiddenDoorMissingSteps(state).length === 0;
}

export function getActiveHintContext(state) {
  const f = state.flags;
  if (state.scene === 'room13' && (!f.found_phuc_tape || !f.found_train_ticket)) {
    return 'echo_room13';
  }
  if (!f.unlocked_backstage) return 'chapter1';
  if (!f.found_old_plan || !f.interviewed_van_again) return 'chapter2';
  if (!f.solved_light_sequence) return 'light_sequence';
  if (!f.confronted_khoa) return 'speaker_trace';
  if (!f.solved_blueprint_puzzle || !f.opened_hidden_door) return 'blueprint';
  if (!f.found_phuc_tape || !f.found_train_ticket) return 'echo_room13';
  if (!f.solved_tape) return 'tape';
  if (!f.solved_timeline) return 'timeline';
  return 'deduction';
}

// Câu đố 1: Căn bản vẽ cũ (16 m) lên bản vẽ mới (12,8 m) -> lộ chênh lệch 3,2 m
export function validateBlueprint(offsetX, offsetY) {
  const tolerance = 8;
  const dist = Math.hypot(offsetX, offsetY);
  const aligned = Math.abs(offsetX) <= tolerance && Math.abs(offsetY) <= tolerance;
  return {
    ok: aligned,
    distance: Math.round(dist),
    diffMeters: aligned ? 3.2 : null,
    message: aligned
      ? 'Ba mốc (Lối vào chính, Góc sân khấu, Cầu thang) đã trùng khít. Chênh lệch hành lang 16 m − 12,8 m = 3,2 m — lộ ra Phòng 13 phía sau gương nứt!'
      : `Ba mốc chưa trùng khít (còn lệch ngang ${Math.round(offsetX)}px, dọc ${Math.round(offsetY)}px). Hãy điều chỉnh để 3 vòng vàng chồng khít lên 3 chấm xanh.`,
  };
}

// Câu đố 2: Chuỗi tín hiệu ánh sáng -> Trăng → Cửa → Tàu → Tắt đèn
export function validateLightSequence(order) {
  const expected = ['moon', 'door', 'train', 'dark'];
  const ok =
    Array.isArray(order) &&
    order.length === expected.length &&
    expected.every((value, idx) => order[idx] === value);
  return {
    ok,
    message: ok
      ? 'Ngăn bàn cue bật mở! Tìm thấy Nhật ký ánh sáng đêm 14 rạng sáng 15/11/2013.'
      : 'Đèn sân khấu nháy nhẹ rồi tắt. Thứ tự chưa khớp — hãy đối chiếu lại ghi chú bên lề tờ Chương trình diễn (Hàng ghế 4). Bạn có thể thử lại không giới hạn.',
  };
}

// Kiểm tra thứ tự đoạn băng cassette A → B → C
export function validateTapeOrder(order) {
  const expected = ['A', 'B', 'C'];
  const ok =
    Array.isArray(order) &&
    order.length === expected.length &&
    expected.every((value, idx) => order[idx] === value);
  return {
    ok,
    message: ok
      ? 'Bản ghi rõ dần: “Vân, mọi người ra hết chưa? … Có tiếng ở trong phòng cũ. … Bạch Liễu. Chuyến cuối. Có một ghế không có tên.”'
      : 'Tiếng băng hơi rè nhưng bạn không mất băng. Hãy đối chiếu lại mạch diễn biến giữa các đoạn ghi âm rồi thử lại.',
  };
}

// Câu đố 4: Dòng thời gian 6 mốc (không cho phép kết luận “Phúc lên tàu” ở vị trí cuối)
export function validateTimeline(slots) {
  const wrongSlots = [];
  let boardedTrainMistake = false;

  for (const slot of TIMELINE_SLOTS) {
    const picked = slots?.[slot.time];
    if (slot.time === 'Sau 00:26' && picked === 'boarded_train') {
      boardedTrainMistake = true;
    }
    if (picked !== slot.expected) {
      wrongSlots.push({ time: slot.time, picked });
    }
  }

  if (boardedTrainMistake) {
    return {
      ok: false,
      wrongSlots,
      message: 'Ở mốc “Sau 00:26”, hãy kiểm tra lại vật chứng liên quan: bản thân nó chứng minh được hành vi nào và còn thiếu bằng chứng gì?',
    };
  }

  if (wrongSlots.length > 0) {
    const first = wrongSlots[0].time;
    return {
      ok: false,
      wrongSlots,
      message: `Còn ${wrongSlots.length} mốc chưa khớp (kiểm tra mốc ${first}). Hãy đối chiếu Chương trình diễn, Nhật ký ánh sáng và lời khai của Vân.`,
    };
  }

  return {
    ok: true,
    wrongSlots: [],
    message: 'Dòng thời gian hoàn chỉnh: 23:58 → 00:13 → 00:17 → 00:20 → 00:26 → Chưa rõ.',
  };
}

// Câu đố 5A: 4 nhóm liên kết vật chứng (GDD §9)
export function validateDeductionGroups(selected) {
  const mismatches = [];
  for (const group of DEDUCTION_GROUPS) {
    if (selected?.[group.id] !== group.expected) {
      mismatches.push({
        id: group.id,
        title: group.title,
        hint: group.wrongHint,
      });
    }
  }
  return {
    ok: mismatches.length === 0,
    mismatches,
    message:
      mismatches.length === 0
        ? 'Bốn nhóm vật chứng đã khớp logic. Bạn sẵn sàng chốt Kết luận cuối.'
        : `Chưa khớp ở mục ${mismatches[0].title}: ${mismatches[0].hint}`,
  };
}

export function getFinalSubmissionBlockers(state) {
  const blockers = [];
  if (!state.flags.solved_timeline) {
    blockers.push('hoàn thành Dòng thời gian đêm 14 rạng sáng 15/11/2013');
  }
  if (!validateDeductionGroups(state.deductionGroups).ok) {
    blockers.push('ghép đúng 4 nhóm chứng cứ (Phần A)');
  }
  if (!state.flags.confronted_hoa) {
    blockers.push('đối chất bà Hòa tại Văn phòng giám đốc');
  }
  return blockers;
}

export function canSubmitFinalDeduction(state) {
  return getFinalSubmissionBlockers(state).length === 0;
}

export function getDeductionBoardMissingSteps(state) {
  const f = state?.flags || {};
  const missing = [];
  if (!f.solved_tape) missing.push('giải mã băng cassette của Phúc');
  if (!f.solved_timeline) missing.push('hoàn thành Dòng thời gian đêm 14 rạng sáng 15/11/2013');
  if (!f.confronted_hoa) missing.push('đối chất bà Hòa tại Văn phòng giám đốc');
  return missing;
}

export function canOpenDeductionBoard(state) {
  return Boolean(state?.flags?.submitted_final_deduction || getDeductionBoardMissingSteps(state).length === 0);
}

export function validateFinalSubmission(state, answers) {
  const blockers = getFinalSubmissionBlockers(state);
  if (blockers.length > 0) {
    return {
      ok: false,
      blocked: true,
      blockers,
      message: `Chưa thể ghi kết luận cuối. Còn thiếu điều kiện bắt buộc: ${blockers.join('; ')}.`,
    };
  }
  return validateFinalConclusions(answers);
}

// Câu đố 5B: 5 câu kết luận cuối (Script §4 Chương 5)
export function validateFinalConclusions(answers) {
  const mismatches = [];
  for (const q of FINAL_QUESTIONS) {
    if (answers?.[q.id] !== q.expected) {
      mismatches.push({
        id: q.id,
        prompt: q.prompt,
        hint: q.wrongHint,
      });
    }
  }
  return {
    ok: mismatches.length === 0,
    mismatches,
    message:
      mismatches.length === 0
        ? 'Hồ sơ Tập 1 đã được niêm phong kết luận — mở đường sang Hồ Sơ 2: Ga Bạch Liễu.'
        : mismatches[0].hint,
  };
}

export function serializeState(state) {
  return JSON.stringify(state);
}

export function deserializeState(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) return null;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      flags: { ...base.flags, ...(parsed.flags || {}) },
      evidence: Array.isArray(parsed.evidence)
        ? parsed.evidence.filter((id) => Boolean(EVIDENCE_BY_ID[id]))
        : [],
      testimonies: Array.isArray(parsed.testimonies) ? parsed.testimonies : [],
      notes: Array.isArray(parsed.notes)
        ? parsed.notes.map((n) => ({
            ...n,
            certainty: normalizeCertainty(n?.certainty),
          }))
        : [],
      blueprintOffset:
        parsed.blueprintOffset && typeof parsed.blueprintOffset.x === 'number'
          ? parsed.blueprintOffset
          : base.blueprintOffset,
      lightSequence: Array.isArray(parsed.lightSequence) ? parsed.lightSequence : [],
      tapeOrder: Array.isArray(parsed.tapeOrder) ? parsed.tapeOrder : [],
      timelineSlots:
        parsed.timelineSlots && typeof parsed.timelineSlots === 'object'
          ? parsed.timelineSlots
          : {},
      deductionGroups:
        parsed.deductionGroups && typeof parsed.deductionGroups === 'object'
          ? parsed.deductionGroups
          : {},
      finalAnswers:
        parsed.finalAnswers && typeof parsed.finalAnswers === 'object'
          ? parsed.finalAnswers
          : {},
      openedHints:
        parsed.openedHints && typeof parsed.openedHints === 'object'
          ? parsed.openedHints
          : {},
      // Đảm bảo khi tải lại trang giữa chừng, người chơi luôn quay về an toàn không kẹt đồng hồ
      echoActive: false,
      echoTimerSec: 45,
      echoBeat: 1,
    };
  } catch {
    return null;
  }
}

export function sanitizeSettings(raw) {
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SETTINGS };
    const clamp = (value, fallback) => {
      const n = Number(value);
      return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
    };
    return {
      musicVolume: clamp(parsed.musicVolume, DEFAULT_SETTINGS.musicVolume),
      sfxVolume: clamp(parsed.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
      voiceVolume: clamp(parsed.voiceVolume, DEFAULT_SETTINGS.voiceVolume),
      subtitles: typeof parsed.subtitles === 'boolean' ? parsed.subtitles : true,
      reduceFlash: Boolean(parsed.reduceFlash),
      reduceShake: Boolean(parsed.reduceShake),
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}
