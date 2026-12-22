// Trạng thái game thuần túy và các hàm kiểm tra câu đố cho Tập 2 — Ga Bạch Liễu (không phụ thuộc DOM).
import { NOTE_CERTAINTY_LABELS, addNote, addTestimony, upsertNote } from '../state.js';
import {
  EP2_DEDUCTION_GROUPS,
  EP2_EVIDENCE_BY_ID,
  EP2_FINAL_QUESTIONS,
  EP2_INITIAL_REQUIRED_FLAGS,
  EP2_RADIO_TARGET,
  EP2_TICKET_AUDIT_CHECKS,
  EP2_TIMELINE_SLOTS,
} from './data.js';

export { NOTE_CERTAINTY_LABELS, addNote, addTestimony, upsertNote };

export function createEp2InitialState() {
  const flags = Object.fromEntries(EP2_INITIAL_REQUIRED_FLAGS.map((key) => [key, false]));
  return {
    version: 1,
    episode: 'ep2',
    started: false,
    screen: 'title', // title | intro | game | ending
    scene: 'station_platform',
    lastAutoSaveChapter: 1,
    flags: {
      ...flags,
      talked_to_tung: false,
      talked_to_minh: false,
      opened_echo_car: false,
      found_dead_radio: false,
      solved_deduction_groups: false,
    },
    evidence: [],
    testimonies: [],
    notes: [],
    ticketAuditAnswers: {},
    signalSequence: [],
    radioBand: 'am_day',
    radioFreq: 88.5,
    timelineSlots: {},
    deductionGroups: {},
    finalAnswers: {},
    echoTimerSec: 45,
    echoActive: false,
    echoBeat: 1,
    openedHints: {},
  };
}

export function addEp2Evidence(state, id) {
  if (!EP2_EVIDENCE_BY_ID[id]) return false;
  if (state.evidence.includes(id)) return false;
  state.evidence.push(id);
  return true;
}

export function canUnlockEp2Interior(state) {
  return Boolean(state?.flags?.talked_to_linh && state?.flags?.inspected_timetable);
}

export function syncEp2InteriorUnlock(state) {
  if (!state?.flags || state.flags.unlocked_interior || !canUnlockEp2Interior(state)) {
    return false;
  }
  state.flags.unlocked_interior = true;
  addNote(
    state,
    'note2_unlock',
    'Đã nói chuyện với Linh và kiểm tra lịch chạy bất thường — lối vào Phòng trực ga và Trạm gác ghi đã mở.',
    'Tiến trình'
  );
  return true;
}

export function getEp2CurrentChapter(state) {
  const f = state.flags;
  const interiorOpen = Boolean(f.unlocked_interior || canUnlockEp2Interior(state));
  if (f.found_radio_slip || f.solved_radio_tuning || f.solved_timeline || f.submitted_final_deduction) {
    return 5;
  }
  if (f.confronted_minh || f.opened_echo_car || f.entered_echo_car) {
    return 4;
  }
  if (interiorOpen && f.solved_ticket_audit && f.confronted_tung) {
    return 3;
  }
  if (interiorOpen) {
    return 2;
  }
  return 1;
}

export function isEp2SceneUnlocked(state, sceneId) {
  const f = state.flags;
  switch (sceneId) {
    case 'station_platform':
    case 'waiting_room':
      return true;
    case 'station_office':
    case 'signal_box':
      return Boolean(f.unlocked_interior || canUnlockEp2Interior(state));
    case 'echo_car':
      return Boolean(f.opened_echo_car || f.entered_echo_car);
    default:
      return false;
  }
}

export function getEp2EchoCarMissingSteps(state) {
  const f = state.flags;
  const missing = [];
  if (!f.solved_ticket_audit) missing.push('đối chiếu vé ghế 13 với kìm BL-02');
  if (!f.confronted_linh) missing.push('đối chất Linh về cột tín hiệu S-2');
  if (!f.solved_signal_circuit) missing.push('khôi phục mạch tín hiệu ở Trạm gác ghi');
  if (!f.inspected_signal_log_2013) missing.push('đọc Nhật ký cảm biến ray 2013');
  if (!state.evidence.includes('ev2_passenger_ledger')) missing.push('kiểm tra Sổ hành khách 2013 ở Phòng trực ga');
  return missing;
}

export function canEnterEchoCar(state) {
  return getEp2EchoCarMissingSteps(state).length === 0;
}

export function getEp2SceneLockHint(state, sceneId) {
  if (isEp2SceneUnlocked(state, sceneId)) return '';
  if (sceneId === 'echo_car') {
    return `Cần: ${getEp2EchoCarMissingSteps(state).join('; ')}.`;
  }
  const missing = [];
  if (!state.flags.talked_to_linh) missing.push('nói chuyện với Linh');
  if (!state.flags.inspected_timetable) missing.push('kiểm tra bảng lịch chạy');
  return `Cần ${missing.join(' và ')} ở Sân ga trước khi vào khu trực.`;
}

export function canConfrontTung(state) {
  return (
    state.evidence.includes('ev2_phuc_ticket_ref') &&
    state.evidence.includes('ev2_punch_register') &&
    state.evidence.includes('ev2_shift_sheet')
  );
}

export function canConfrontLinh(state) {
  return (
    state.evidence.includes('ev2_driver_report') &&
    state.evidence.includes('ev2_signal_photo') &&
    state.evidence.includes('ev2_switch_key_log') &&
    state.evidence.includes('ev2_grease_gloves')
  );
}

export function canConfrontMinh(state) {
  return (
    state.evidence.includes('ev2_passenger_ledger') &&
    state.evidence.includes('ev2_minh_memo') &&
    state.evidence.includes('ev2_archive_stub') &&
    state.evidence.includes('ev2_punch_register')
  );
}

export function getEp2ActiveHintContext(state) {
  const f = state.flags;
  if (state.scene === 'echo_car' && (!f.found_dead_radio || !f.found_radio_slip)) {
    return 'echo_car';
  }
  if (!f.unlocked_interior && !canUnlockEp2Interior(state)) return 'chapter1';
  if (!f.solved_ticket_audit) return 'ticket_audit';
  if (!f.confronted_linh) return 'linh_trace';
  if (!f.solved_signal_circuit || !f.inspected_signal_log_2013) return 'signal_circuit';
  if (!f.found_radio_slip || !f.found_dead_radio) return 'echo_car';
  if (!f.solved_radio_tuning) return 'radio_tuning';
  if (!f.solved_timeline) return 'timeline';
  return 'deduction';
}

// Câu đố 1: Đối chiếu mép vé ghế 13 với kìm bấm BL-02
export function validateEp2TicketAudit(answers) {
  for (const check of EP2_TICKET_AUDIT_CHECKS) {
    if (answers?.[check.id] !== check.expected) {
      return { ok: false, failedId: check.id, message: check.wrongHint };
    }
  }
  return {
    ok: true,
    failedId: null,
    message: 'Xác nhận: vé ghế 13 của Phúc chưa từng qua kìm bấm BL-02. Bạn đã có căn cứ đối chiếu với ông Tùng.',
  };
}

// Câu đố 2: Khôi phục mạch tín hiệu & mở hộc thép 2013
export function validateEp2SignalCircuit(order) {
  const expected = ['power_cut', 'track2_sensor', 'relay_lock', 'release_drawer'];
  const ok =
    Array.isArray(order) &&
    order.length === expected.length &&
    expected.every((value, idx) => order[idx] === value);
  return {
    ok,
    message: ok
      ? 'Đèn mạch sáng đồng bộ! Hộc thép lưu phiếu năm 2013 đã mở chốt.'
      : 'Rơ-le nháy đỏ rồi ngắt. Trình tự đúng phải cắt cầu dao trước, bật cảm biến ray 2, chốt mốc 00:13 rồi mới mở hộc thép.',
  };
}

// Câu đố 3: Dò tần số Đài Khuya trên đài thu không pin
export function validateEp2RadioTuning(band, freq) {
  const numericFreq = Number(freq);
  if (band !== EP2_RADIO_TARGET.band) {
    return {
      ok: false,
      message: 'Chỉ toàn tiếng nhiễu rè. Phiếu hành khách ghi “Kênh Đêm” — hãy chuyển sang băng FM Đêm.',
    };
  }
  if (!Number.isFinite(numericFreq)) {
    return { ok: false, message: 'Tần số chưa hợp lệ. Hãy kéo thanh dò tới gần 91.3 MHz.' };
  }
  const diff = numericFreq - EP2_RADIO_TARGET.freq;
  if (Math.abs(diff) <= EP2_RADIO_TARGET.tolerance) {
    return {
      ok: true,
      message: 'Bắt đúng sóng FM 91.3 • Kênh Đêm (Đài Khuya)! Tiếng rè rõ dần thành một mẩu tín hiệu từ phòng máy mất điện.',
    };
  }
  return {
    ok: false,
    message: diff < 0
      ? `Tần số ${numericFreq.toFixed(1)} MHz đang thấp hơn tín hiệu Đài Khuya — tăng dần lên trên.`
      : `Tần số ${numericFreq.toFixed(1)} MHz đang cao hơn tín hiệu Đài Khuya — giảm dần xuống dưới.`,
  };
}

// Câu đố 4: Dòng thời gian 6 mốc tại ga (chặn bẫy erased_is_phuc)
export function validateEp2Timeline(slots) {
  const wrongSlots = [];
  let erasedAsPhucMistake = false;

  for (const slot of EP2_TIMELINE_SLOTS) {
    const picked = slots?.[slot.time];
    if (slot.time === 'Sau 00:52 (2013)' && picked === 'erased_is_phuc') {
      erasedAsPhucMistake = true;
    }
    if (picked !== slot.expected) {
      wrongSlots.push({ time: slot.time, picked });
    }
  }

  if (erasedAsPhucMistake) {
    return {
      ok: false,
      wrongSlots,
      message: 'Vé ghế 13 của Phúc chưa qua kìm BL-02 và tên trên phiếu lưu đã bị tẩy — chưa đủ chứng cứ kết luận dòng #13 bị xóa là Phúc.',
    };
  }

  if (wrongSlots.length > 0) {
    const first = wrongSlots[0].time;
    return {
      ok: false,
      wrongSlots,
      message: `Còn ${wrongSlots.length} mốc chưa khớp (kiểm tra mốc ${first}). Đối chiếu Nhật ký cảm biến ray, Bảng phân ca và Biên bản tổ lái.`,
    };
  }

  return {
    ok: true,
    wrongSlots: [],
    message: 'Dòng thời gian Ga Bạch Liễu đã khớp logic — tách rõ sự kiện 2013 và thao tác kéo cần S-2 năm 2026.',
  };
}

// Câu đố 5A: 4 nhóm chứng cứ
export function validateEp2DeductionGroups(selected) {
  const mismatches = [];
  for (const group of EP2_DEDUCTION_GROUPS) {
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
        ? 'Bốn nhóm chứng cứ tại ga đã khớp logic.'
        : `Chưa khớp ở mục ${mismatches[0].title}: ${mismatches[0].hint}`,
  };
}

// Khóa thật 5 điều kiện bắt buộc trước khi khép Tập 2
export function getEp2FinalSubmissionBlockers(state) {
  const blockers = [];
  if (!state.flags.solved_timeline) {
    blockers.push('hoàn thành Dòng thời gian tại ga');
  }
  if (!validateEp2DeductionGroups(state.deductionGroups).ok) {
    blockers.push('ghép đúng 4 nhóm chứng cứ (Phần A)');
  }
  if (!state.flags.confronted_linh) {
    blockers.push('đối chất Linh ở Sân ga');
  }
  if (!state.flags.confronted_minh) {
    blockers.push('đối chất ông Minh ở Phòng trực ga');
  }
  if (!state.flags.solved_radio_tuning) {
    blockers.push('giải mã tần số FM 91.3 trên đài thu sóng');
  }
  return blockers;
}

export function canSubmitEp2FinalDeduction(state) {
  return getEp2FinalSubmissionBlockers(state).length === 0;
}

export function getEp2DeductionBoardMissingSteps(state) {
  const f = state?.flags || {};
  const missing = [];
  if (!f.confronted_linh) missing.push('đối chất Linh ở Sân ga');
  if (!f.confronted_minh) missing.push('đối chất ông Minh ở Phòng trực ga');
  if (!f.solved_radio_tuning) missing.push('giải mã tần số FM 91.3 trên đài thu sóng');
  if (!f.solved_timeline) missing.push('hoàn thành Dòng thời gian tại ga');
  return missing;
}

export function canOpenEp2DeductionBoard(state) {
  return Boolean(state?.flags?.submitted_final_deduction || getEp2DeductionBoardMissingSteps(state).length === 0);
}

export function validateEp2FinalConclusions(answers) {
  const mismatches = [];
  for (const q of EP2_FINAL_QUESTIONS) {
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
        ? 'Hồ sơ Tập 2 đã niêm phong — mở đường sang Hồ Sơ 3: Đài Khuya.'
        : mismatches[0].hint,
  };
}

export function validateEp2FinalSubmission(state, answers) {
  const blockers = getEp2FinalSubmissionBlockers(state);
  if (blockers.length > 0) {
    return {
      ok: false,
      blocked: true,
      blockers,
      message: `Chưa thể ghi kết luận cuối. Còn thiếu điều kiện bắt buộc: ${blockers.join('; ')}.`,
    };
  }
  return validateEp2FinalConclusions(answers);
}

export function serializeEp2State(state) {
  return JSON.stringify(state);
}

export function deserializeEp2State(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1 || parsed.episode !== 'ep2') {
      return null;
    }
    const base = createEp2InitialState();
    const restored = {
      ...base,
      ...parsed,
      episode: 'ep2',
      flags: { ...base.flags, ...(parsed.flags || {}) },
      evidence: Array.isArray(parsed.evidence)
        ? parsed.evidence.filter((id) => Boolean(EP2_EVIDENCE_BY_ID[id]))
        : [],
      testimonies: Array.isArray(parsed.testimonies) ? parsed.testimonies : [],
      notes: Array.isArray(parsed.notes)
        ? parsed.notes.map((n) => ({
            ...n,
            certainty: Object.prototype.hasOwnProperty.call(NOTE_CERTAINTY_LABELS, n?.certainty)
              ? n.certainty
              : 'confirmed',
          }))
        : [],
      ticketAuditAnswers:
        parsed.ticketAuditAnswers && typeof parsed.ticketAuditAnswers === 'object'
          ? parsed.ticketAuditAnswers
          : {},
      signalSequence: Array.isArray(parsed.signalSequence) ? parsed.signalSequence : [],
      radioBand: typeof parsed.radioBand === 'string' ? parsed.radioBand : base.radioBand,
      radioFreq: Number.isFinite(Number(parsed.radioFreq)) ? Number(parsed.radioFreq) : base.radioFreq,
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
      echoActive: false,
      echoTimerSec: 45,
      echoBeat: 1,
    };
    syncEp2InteriorUnlock(restored);
    return restored;
  } catch {
    return null;
  }
}
