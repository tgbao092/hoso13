// Tương tác & âm thanh Web Audio canon cho Khán phòng (Chặng 2 — Tập 1).
import { EVIDENCE_BY_ID } from '../data.js';
import { addEvidence, addNote } from '../state.js';
import { isDoorUnlocked } from './doors.js';

const ECHO_SUBTITLE_TEXT = 'Ba tiếng gõ vang rộng, không xác định được hướng — “Cảnh cuối… bắt đầu.”';
const ECHO_NOTE_TEXT =
  'Ba tiếng gõ lan rộng, không xác định được hướng, khác hẳn loa sảnh. Đèn sân khấu tự sáng hai giây dù không thấy người điều khiển — chưa rõ nguồn.';
const SPEAKER_WIRE_NOTE_TEXT =
  'Dây điện mới sau rèm trái dẫn tới chiếc loa nhỏ trong hộp đạo cụ, phát ba tiếng gõ khô, đều, cố định một hướng.';
const PROGRAM_NOTE_TEXT =
  'Đêm diễn cuối: hạ màn 23:58. Ghi chú lề: “ánh trăng / cửa mở / còi tàu / cắt toàn bộ”.';
export const BACKSTAGE_OPEN_NOTE_TEXT =
  'Dùng chìa khóa khu công cộng Khoa đã đưa trước đó để mở lối hậu trường, văn phòng, phòng hóa trang và phòng điều khiển.';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createAuditoriumInteractions({
  getState,
  getSettings,
  getActiveRoom,
  getActiveRoomId = null,
  onStateChange,
  audio,
  player,
  showToast,
  openModal,
  closeModal,
  openSoundCompareModal,
  navigateToRoom,
  scheduleTimeout = (fn, ms) => window.setTimeout(fn, ms),
}) {
  let echoRestoreTimer = null;
  let stageEchoCardTimer = null;
  let disposed = false;

  const cancelStageEchoCardTimer = () => {
    if (stageEchoCardTimer) {
      window.clearTimeout(stageEchoCardTimer);
      stageEchoCardTimer = null;
    }
  };

  const createNoiseBuffer = (ctx, durationSec) => {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  };

  // 3 tiếng gõ vang rộng không định hướng + hợp âm nền lạnh (KHÔNG dùng StereoPanner/PannerNode)
  const playStageEcho = () => {
    disposed = false;
    audio?.unlock?.();
    audio?.muteAmbientForEcho?.(true);
    audio?.emitSubtitle?.('[tiếng vọng không rõ nguồn]', ECHO_SUBTITLE_TEXT, 'echo', 3200);

    const graph = audio?.getAudioGraph?.();
    const ctx = graph?.ctx;
    const masterGain = graph?.masterGain;
    if (ctx && masterGain && ctx.state === 'running') {
      const voiceVol = (graph.getVoiceGain?.() ?? 0.7) * 0.34;
      const sfxVol = (graph.getSfxGain?.() ?? 0.65) * 0.55;
      const now = ctx.currentTime + 0.05;

      // Dải ngân lạnh lan rộng
      if (voiceVol > 0.001) {
        const chord = [196, 200.5, 293.66];
        for (const freq of chord) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.linearRampToValueAtTime(freq * 0.94, now + 2.2);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(voiceVol / chord.length, now + 0.4);
          g.gain.exponentialRampToValueAtTime(0.001, now + 2.25);
          osc.connect(g).connect(masterGain);
          osc.start(now);
          osc.stop(now + 2.3);
        }
      }

      // 3 tiếng gõ vang nhiều nhịp phản xạ trực tiếp vào master bus (không định hướng trái/phải)
      if (sfxVol > 0.001) {
        const noiseBuf = createNoiseBuffer(ctx, 0.12);
        const taps = [
          { delay: 0.0, gain: 1.0, lp: 920 },
          { delay: 0.18, gain: 0.48, lp: 680 },
          { delay: 0.39, gain: 0.28, lp: 520 },
        ];
        for (let k = 0; k < 3; k++) {
          const hitTime = now + k * 0.58;
          for (const tap of taps) {
            const t = hitTime + tap.delay;
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = tap.lp;
            filter.connect(masterGain);

            const osc = ctx.createOscillator();
            const og = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(142, t);
            osc.frequency.exponentialRampToValueAtTime(58, t + 0.16);
            og.gain.setValueAtTime(sfxVol * 0.58 * tap.gain, t);
            og.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
            osc.connect(og).connect(filter);
            osc.start(t);
            osc.stop(t + 0.21);

            const noise = ctx.createBufferSource();
            noise.buffer = noiseBuf;
            const ng = ctx.createGain();
            ng.gain.setValueAtTime(sfxVol * 0.26 * tap.gain, t);
            ng.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
            noise.connect(ng).connect(filter);
            noise.start(t);
          }
        }
      }
    }

    if (echoRestoreTimer) window.clearTimeout(echoRestoreTimer);
    echoRestoreTimer = scheduleTimeout(() => {
      echoRestoreTimer = null;
      if (disposed) return;
      audio?.muteAmbientForEcho?.(false);
    }, 2500);
  };

  // 3 tiếng gõ khô đều pan cứng trái (StereoPannerNode, pan = -0.85)
  const playCurtainFakeKnock = () => {
    audio?.unlock?.();
    audio?.emitSubtitle?.(
      '[loa sau rèm]',
      'Ba tiếng gõ khô, đều nhau phát cố định từ phía rèm trái.',
      'directional',
      2200
    );

    const graph = audio?.getAudioGraph?.();
    const ctx = graph?.ctx;
    const masterGain = graph?.masterGain;
    if (!ctx || !masterGain || ctx.state !== 'running') return;

    const vol = (graph.getSfxGain?.() ?? 0.65) * 0.72;
    if (vol <= 0.001) return;

    let outNode = masterGain;
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(-0.85, ctx.currentTime);
      panner.connect(masterGain);
      outNode = panner;
    }

    const noiseBuf = createNoiseBuffer(ctx, 0.04);
    const baseTime = ctx.currentTime + 0.03;

    for (let i = 0; i < 3; i++) {
      const t = baseTime + i * 0.4;
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(84, t + 0.055);
      og.gain.setValueAtTime(vol * 0.78, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      osc.connect(og).connect(outNode);
      osc.start(t);
      osc.stop(t + 0.075);

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(vol * 0.4, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
      noise.connect(ng).connect(outNode);
      noise.start(t);
    }
  };

  const openStageEchoCard = (canCompare) => {
    const body = el('div', 'foyer-evidence-card');
    body.appendChild(el('p', 'foyer-meta', '[tiếng vọng không rõ nguồn] • Khán phòng'));
    body.appendChild(
      el(
        'p',
        'foyer-body-text',
        '“Cảnh cuối… bắt đầu.” (Đèn sân khấu tự bật ánh lạnh hai giây rồi trở về nền ấm. Không có bóng người nào trên sân khấu.)'
      )
    );
    body.appendChild(
      el(
        'p',
        'foyer-caption',
        'Ba tiếng gõ vang rộng, không xác định được hướng — khác hẳn loa đơn hướng.'
      )
    );

    const actions = el('div', 'foyer-modal-actions');
    if (canCompare) {
      const compareBtn = el('button', 'btn btn-accent', 'So sánh âm thanh');
      compareBtn.type = 'button';
      compareBtn.addEventListener('click', () => {
        audio?.playUiClick?.();
        closeModal?.({ resumeLock: false });
        openSoundCompareModal?.();
      });
      actions.appendChild(compareBtn);
    }
    const closeBtn = el('button', 'btn btn-primary', 'Tiếp tục quan sát');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => {
      audio?.playUiClick?.();
      closeModal?.({ resumeLock: true });
    });
    actions.appendChild(closeBtn);
    body.appendChild(actions);

    openModal?.('Tiếng vọng trên sân khấu', body);
  };

  const openCurtainCard = (canCompare) => {
    const ev = EVIDENCE_BY_ID.ev_speaker_wire;
    const body = el('div', 'foyer-evidence-card');
    body.appendChild(el('p', 'foyer-meta', `${ev.category} • ${ev.location}`));
    body.appendChild(
      el(
        'p',
        'foyer-body-text',
        'Bụi dưới rèm trái có vệt kéo mới. Lần theo sợi dây điện đen mới dọc rèm thấy chạy xuống mép cụm ghế trái, dẫn về hướng hộp đạo cụ hậu trường.'
      )
    );
    const caption = el('p', 'foyer-caption');
    caption.appendChild(el('strong', null, '[loa sau rèm] '));
    caption.appendChild(
      document.createTextNode('Ba tiếng gõ khô, đều nhau, cố định từ phía rèm trái.')
    );
    body.appendChild(caption);

    const actions = el('div', 'foyer-modal-actions');
    if (canCompare) {
      const compareBtn = el('button', 'btn btn-accent', 'So sánh loa giả & tiếng vọng');
      compareBtn.type = 'button';
      compareBtn.addEventListener('click', () => {
        audio?.playUiClick?.();
        closeModal?.({ resumeLock: false });
        openSoundCompareModal?.();
      });
      actions.appendChild(compareBtn);
    }
    const closeBtn = el('button', 'btn btn-primary', 'Tiếp tục quan sát');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => {
      audio?.playUiClick?.();
      closeModal?.({ resumeLock: true });
    });
    actions.appendChild(closeBtn);
    body.appendChild(actions);

    openModal?.(ev.name, body);
  };

  // Thẻ đọc cận tờ Chương trình diễn 2013 (tuyệt đối KHÔNG ghi năm 2026)
  const openProgramCard = () => {
    const ev = EVIDENCE_BY_ID.ev_program;
    const body = el('div', 'foyer-evidence-card');
    body.appendChild(el('p', 'foyer-meta', `${ev.category} • ${ev.location}`));

    const sheet = el('div', 'aud-program-sheet');
    sheet.appendChild(el('p', 'aud-program-title', 'Nhà Hát Màn Đen — Đêm diễn cuối.'));
    sheet.appendChild(
      el('p', 'aud-program-schedule', '23:10, Cảnh I. 23:32, Cảnh II. 23:58, hạ màn.')
    );
    const handwritten = el('p', 'aud-program-hand');
    handwritten.appendChild(el('span', null, 'Dòng viết tay: '));
    handwritten.appendChild(el('strong', null, '“Không phát cue số 13.”'));
    sheet.appendChild(handwritten);
    const margin = el('p', 'aud-program-margin');
    margin.appendChild(el('span', null, 'Ghi chú lề: '));
    margin.appendChild(el('em', null, '“ánh trăng / cửa mở / còi tàu / cắt toàn bộ”'));
    sheet.appendChild(margin);
    sheet.appendChild(el('p', 'aud-program-date', '14/11/2013'));
    body.appendChild(sheet);

    const actions = el('div', 'foyer-modal-actions');
    const closeBtn = el('button', 'btn btn-primary', 'Lưu vào vật chứng');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => {
      audio?.playUiClick?.();
      closeModal?.({ resumeLock: true });
    });
    actions.appendChild(closeBtn);
    body.appendChild(actions);

    openModal?.(ev.name, body);
  };

  const handleInteract = (target) => {
    disposed = false;
    const id = target?.id;
    const state = getState?.();
    if (!id || !state) return;

    switch (id) {
      case 'aud_stage': {
        const isFirst = !state.flags.heard_first_echo;
        state.flags.heard_first_echo = true;
        state.flags.inspected_stage_sound = true;
        addNote(state, 'note_first_echo', ECHO_NOTE_TEXT, 'Tiếng vọng', 'unknown');
        onStateChange?.();

        const settings = getSettings?.() || {};
        playStageEcho();
        getActiveRoom?.()?.triggerStageEcho?.({
          reducedFlash: Boolean(settings.reducedFlash),
          reducedShake: Boolean(settings.reducedShake),
          player,
        });
        showToast?.(`[tiếng vọng không rõ nguồn]: "${ECHO_SUBTITLE_TEXT}"`);

        const canCompare = Boolean(
          state.flags.inspected_stage_sound && state.flags.found_speaker_wire
        );
        if (isFirst) {
          if (canCompare) {
            if (stageEchoCardTimer) window.clearTimeout(stageEchoCardTimer);
            stageEchoCardTimer = scheduleTimeout(() => {
              stageEchoCardTimer = null;
              if (disposed || !getActiveRoom?.() || (getActiveRoomId && getActiveRoomId() !== 'auditorium')) return;
              openStageEchoCard(true);
            }, 2050);
          }
        } else {
          openStageEchoCard(canCompare);
        }
        return;
      }

      case 'aud_curtain': {
        state.flags.checked_curtain = true;
        state.flags.found_speaker_wire = true;
        addEvidence(state, 'ev_speaker_wire');
        addNote(
          state,
          'note_speaker_wire',
          SPEAKER_WIRE_NOTE_TEXT,
          'Thiết bị hiện trường',
          'confirmed'
        );
        onStateChange?.();
        playCurtainFakeKnock();
        const canCompare = Boolean(
          state.flags.inspected_stage_sound && state.flags.found_speaker_wire
        );
        openCurtainCard(canCompare);
        return;
      }

      case 'aud_seat4': {
        audio?.playUiClick?.();
        addEvidence(state, 'ev_program');
        addNote(state, 'note_program', PROGRAM_NOTE_TEXT, 'Sân khấu', 'confirmed');
        getActiveRoom?.()?.setProgramCollected?.(true);
        onStateChange?.();
        openProgramCard();
        return;
      }

      case 'door_aud_to_foyer': {
        cancelStageEchoCardTimer();
        audio?.playUiClick?.();
        navigateToRoom?.('foyer', 'foyer_from_auditorium');
        return;
      }

      case 'door_aud_to_bs': {
        if (!isDoorUnlocked('door_aud_to_bs', state)) {
          audio?.playLockedDoor?.();
          showToast?.(
            'Cửa hậu trường còn khóa. Cần nói chuyện với Khoa ở Sảnh và kiểm tra Sân khấu trước.'
          );
          return;
        }
        cancelStageEchoCardTimer();
        audio?.playUiClick?.();
        if (!state.flags.unlocked_backstage) {
          state.flags.unlocked_backstage = true;
          addNote(state, 'note_backstage_open', BACKSTAGE_OPEN_NOTE_TEXT, 'Tiến trình', 'confirmed');
          onStateChange?.();
          showToast?.('Đã mở khu Hậu trường, Văn phòng, Phòng hóa trang & Điều khiển.');
        }
        navigateToRoom?.('backstage', 'bs_from_auditorium');
        return;
      }

      case 'door_aud_to_booth': {
        if (!isDoorUnlocked('door_aud_to_booth', state)) {
          audio?.playLockedDoor?.();
          showToast?.('Cửa Phòng điều khiển còn khóa. Cần mở lối Hậu trường trước.');
          return;
        }
        cancelStageEchoCardTimer();
        audio?.playUiClick?.();
        navigateToRoom?.('booth', 'booth_from_auditorium');
        return;
      }

      default:
        return;
    }
  };

  const dispose = () => {
    disposed = true;
    if (echoRestoreTimer) {
      window.clearTimeout(echoRestoreTimer);
      echoRestoreTimer = null;
      audio?.muteAmbientForEcho?.(false);
    }
    cancelStageEchoCardTimer();
  };

  return {
    handleInteract,
    playStageEcho,
    playCurtainFakeKnock,
    cancelStageEchoCardTimer,
    dispose,
  };
}
