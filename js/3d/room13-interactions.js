// Tương tác canon & chuỗi 45 giây / 3 nhịp cho Phòng 13 3D (dùng lại createEvidenceCardNode).
import { CHARACTERS, EVIDENCE_BY_ID } from '../data.js';
import { addEvidence, addNote, canConfrontHoa } from '../state.js';
import { createEvidenceCardNode } from './foyer-interactions.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Thẻ cuống vé tàu cổ phóng to dùng chung khi nhặt r13_ticket và khi xem ev_train_ticket trong mục Vật chứng.
export function createTrainTicketCardNode({
  audio = null,
  closeLabel = 'Tiếp tục quan sát',
  onClose = null,
  backAction = null,
} = {}) {
  const ev = EVIDENCE_BY_ID.ev_train_ticket;
  if (!ev) return null;

  const body = el('div', 'foyer-evidence-card u1-ticket-modal');
  body.appendChild(el('p', 'foyer-meta', ev.location));

  const ticket = el('div', 'vintage-ticket');
  ticket.setAttribute('role', 'img');
  ticket.setAttribute(
    'aria-label',
    'Vé tàu cổ Vọng Lâm đến Bạch Liễu, ngày 14/11/2013, Chuyến cuối, Ghế 13, tên hành khách bị cào mất, góc vé khắc 13 nét gạch song song'
  );

  const main = el('div', 'vintage-ticket-main');
  const ribbon = el('div', 'vintage-ticket-ribbon');
  ribbon.append(
    el('span', null, 'ĐƯỜNG SẮT VỌNG LÂM'),
    el('span', 'vintage-ticket-ribbon-tag', 'CHUYẾN CUỐI')
  );
  main.appendChild(ribbon);

  const route = el('div', 'vintage-ticket-route');
  route.appendChild(el('span', null, 'Vọng Lâm'));
  const arrowWrap = el('span', 'vintage-ticket-arrow');
  arrowWrap.setAttribute('aria-hidden', 'true');
  arrowWrap.innerHTML =
    '<svg viewBox="0 0 36 16" width="32" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="2" y1="8" x2="31" y2="8"/><polyline points="24 2 32 8 24 14"/></svg>';
  route.appendChild(arrowWrap);
  route.appendChild(el('span', null, 'Bạch Liễu'));
  main.appendChild(route);

  const metaGrid = el('div', 'vintage-ticket-meta-grid');
  const makeField = (label, value, accent = false) => {
    const f = el('div', accent ? 'vintage-ticket-field is-accent' : 'vintage-ticket-field');
    f.append(el('small', null, label), el('strong', null, value));
    return f;
  };
  metaGrid.append(
    makeField('NGÀY ĐI', '14/11/2013'),
    makeField('CHUYẾN', 'Chuyến cuối'),
    makeField('GHẾ', 'Ghế 13', true)
  );
  main.appendChild(metaGrid);

  const passenger = el('div', 'vintage-ticket-passenger');
  const pHead = el('div', 'vintage-ticket-field-row');
  pHead.append(
    el('small', null, 'HÀNH KHÁCH'),
    el('em', 'vintage-ticket-scratched-note', '(tên hành khách bị cào mất)')
  );
  const scratchSvg = el('div', 'vintage-ticket-scratch-svg');
  scratchSvg.setAttribute('aria-hidden', 'true');
  scratchSvg.innerHTML = `<svg viewBox="0 0 280 32" width="100%" height="30" preserveAspectRatio="none">
    <rect x="0" y="3" width="280" height="26" rx="2" fill="rgba(26, 17, 12, 0.86)"/>
    <path d="M6 10L270 19M14 23L262 8M4 16L276 13M38 6L228 27M92 26L250 6" stroke="#f0e3c6" stroke-width="2.1" stroke-linecap="round" opacity="0.88"/>
    <path d="M18 8L244 25M24 24L272 15M80 7L196 26" stroke="#120b07" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>
  </svg>`;
  passenger.append(pHead, scratchSvg);
  main.appendChild(passenger);

  const tally = el('div', 'vintage-ticket-tally');
  tally.appendChild(el('small', null, 'GÓC VÉ KHẮC THỦ CÔNG (13 NÉT GẠCH SONG SONG)'));
  const tallyBars = Array.from({ length: 13 }, (_, i) => {
    const x = 14 + i * 16;
    return `<line x1="${x + 1.2}" y1="28" x2="${x + 3.2}" y2="6" stroke="rgba(248, 240, 220, 0.72)" stroke-width="2.2" stroke-linecap="round"/>` +
      `<line x1="${x}" y1="28" x2="${x + 2}" y2="6" stroke="#1c120b" stroke-width="2.8" stroke-linecap="round"/>`;
  }).join('');
  const tallyWrap = el('div', 'vintage-ticket-tally-svg');
  tallyWrap.setAttribute('aria-hidden', 'true');
  tallyWrap.innerHTML = `<svg viewBox="0 0 220 34" width="220" height="32">
    <rect x="1" y="1" width="218" height="32" rx="3" fill="rgba(30, 19, 12, 0.12)" stroke="rgba(43, 30, 20, 0.36)" stroke-width="1"/>
    ${tallyBars}
  </svg>`;
  tally.appendChild(tallyWrap);
  main.appendChild(tally);

  const stub = el('div', 'vintage-ticket-stub');
  stub.append(
    el('span', 'vintage-ticket-stub-kicker', 'CUỐNG VÉ'),
    el('span', 'vintage-ticket-stub-label', 'GHẾ'),
    el('strong', 'vintage-ticket-stub-seat', '13'),
    el('span', 'vintage-ticket-stub-route', 'VL → BL'),
    el('span', 'vintage-ticket-stub-date', '14/11/2013')
  );
  const stamp = el('div', 'vintage-ticket-stub-stamp');
  stamp.setAttribute('aria-hidden', 'true');
  stamp.innerHTML = `<svg viewBox="0 0 92 92" width="60" height="60">
    <circle cx="46" cy="46" r="41" fill="none" stroke="#7a1f28" stroke-width="2.4" stroke-dasharray="4 2"/>
    <circle cx="46" cy="46" r="34" fill="none" stroke="#7a1f28" stroke-width="1.2"/>
    <text x="46" y="37" text-anchor="middle" font-size="8.6" font-weight="700" fill="#7a1f28" font-family="sans-serif">VỌNG LÂM</text>
    <text x="46" y="51" text-anchor="middle" font-size="10.2" font-weight="700" fill="#7a1f28" font-family="monospace">14·11·13</text>
    <text x="46" y="63" text-anchor="middle" font-size="6.8" font-weight="700" fill="#7a1f28" font-family="sans-serif">CHUYẾN CUỐI</text>
  </svg>`;
  stub.appendChild(stamp);

  ticket.append(main, stub);
  body.appendChild(ticket);
  body.appendChild(el('p', 'foyer-body-text ticket-canon-text', ev.text));

  const actions = el('div', 'foyer-modal-actions');
  if (backAction) {
    const backBtn = el('button', `btn ${backAction.cls || 'btn-ghost'}`, backAction.label);
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => {
      audio?.playUiClick?.();
      backAction.onClick?.();
    });
    actions.appendChild(backBtn);
  }
  const closeBtn = el('button', 'btn btn-primary', closeLabel);
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => {
    audio?.playUiClick?.();
    onClose?.();
  });
  actions.appendChild(closeBtn);
  body.appendChild(actions);

  return { ev, body };
}

export function createRoom13Interactions({
  getState,
  getSettings,
  getActiveRoom,
  onStateChange,
  audio,
  showToast,
  openModal,
  closeModal,
  closePuzzleModal,
  openCassetteModal,
  navigateToRoom,
  updateEchoHud,
  isEchoPaused,
  isRoomTransitioning,
}) {
  let echoInterval = null;
  let leaving = false;
  const localTimers = new Set();
  const activeAudioNodes = new Set();

  const isPausedOrModalOpen = () => {
    if (typeof isEchoPaused === 'function') return Boolean(isEchoPaused());
    if (typeof document === 'undefined') return false;
    for (const id of ['pause-overlay', 'modal-backdrop', 'puzzle-modal-backdrop']) {
      const node = document.getElementById(id);
      if (node && !node.classList.contains('hidden')) return true;
    }
    return false;
  };

  const triggerFlash = () => {
    if (getSettings?.()?.reducedFlash) return;
    const ov = document.getElementById('flash-overlay');
    if (!ov) return;
    ov.classList.remove('flash-run');
    void ov.offsetWidth;
    ov.classList.add('flash-run');
  };

  const trackSource = (source, gainNodes = []) => {
    const entry = { source, gainNodes };
    activeAudioNodes.add(entry);
    source.onended = () => {
      activeAudioNodes.delete(entry);
      try {
        source.disconnect();
      } catch {
        // Bỏ qua nếu node đã ngắt
      }
      for (const g of gainNodes) {
        try {
          g.disconnect();
        } catch {
          // Bỏ qua nếu node đã ngắt
        }
      }
    };
  };

  const stopActiveAudio = () => {
    for (const entry of [...activeAudioNodes]) {
      activeAudioNodes.delete(entry);
      try {
        entry.source.onended = null;
        entry.source.stop();
      } catch {
        // Bỏ qua nếu oscillator/source chưa chạy hoặc đã dừng
      }
      try {
        entry.source.disconnect();
      } catch {
        // Bỏ qua
      }
      for (const g of entry.gainNodes) {
        try {
          g.disconnect();
        } catch {
          // Bỏ qua
        }
      }
    }
  };

  // Hợp âm tiếng vọng lạnh không định hướng (KHÔNG dùng PannerNode).
  const playEchoChime = ({ volumeScale = 1 } = {}) => {
    audio?.unlock?.();
    const graph = audio?.getAudioGraph?.();
    const ctx = graph?.ctx;
    const masterGain = graph?.masterGain;
    if (!ctx || !masterGain || ctx.state !== 'running') return;
    const vol = (graph.getVoiceGain?.() ?? 0.7) * 0.28 * volumeScale;
    if (vol <= 0.001) return;

    const start = ctx.currentTime + 0.05;
    const freqs = [220, 223.5, 329.6];
    for (const freq of freqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.linearRampToValueAtTime(freq * 0.94, start + 1.9);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(vol / freqs.length, start + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 2.0);
      osc.connect(gain).connect(masterGain);
      trackSource(osc, [gain]);
      osc.start(start);
      osc.stop(start + 2.05);
    }
  };

  const playCassetteClick = () => {
    audio?.unlock?.();
    const graph = audio?.getAudioGraph?.();
    const ctx = graph?.ctx;
    const masterGain = graph?.masterGain;
    if (!ctx || !masterGain || ctx.state !== 'running') return;
    const vol = (graph.getSfxGain?.() ?? 0.65) * 0.25;
    if (vol <= 0.001) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain).connect(masterGain);
    trackSource(osc, [gain]);
    osc.start(now);
    osc.stop(now + 0.11);
  };

  // Nhịp 3: bước chân trầm nghẹt phía ngoài vách Tây.
  const playCorridorFootsteps = () => {
    audio?.unlock?.();
    const graph = audio?.getAudioGraph?.();
    const ctx = graph?.ctx;
    const masterGain = graph?.masterGain;
    if (!ctx || !masterGain || ctx.state !== 'running') return;
    const vol = (graph.getSfxGain?.() ?? 0.65) * 0.32;
    if (vol <= 0.001) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(masterGain);

    const base = ctx.currentTime + 0.04;
    for (let i = 0; i < 4; i++) {
      const t = base + i * 0.48;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(98 - i * 4, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol * (0.72 + i * 0.08), t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain).connect(filter);
      trackSource(osc, i === 3 ? [gain, filter] : [gain]);
      osc.start(t);
      osc.stop(t + 0.18);
    }
  };

  const applyBeatEffects = (nextBeat, state) => {
    state.echoBeat = nextBeat;
    getActiveRoom?.()?.setBeat?.(nextBeat, {
      reducedFlash: Boolean(getSettings?.()?.reducedFlash),
    });
    triggerFlash();
    if (nextBeat === 2) {
      playEchoChime({ volumeScale: 0.7 });
      audio?.emitSubtitle?.(
        '[tiếng vọng không rõ nguồn]',
        'Bóng Phúc thoáng hiện trong gương nứt, không quay mặt lại.',
        'echo',
        3200
      );
    } else if (nextBeat === 3) {
      playCorridorFootsteps();
      audio?.emitSubtitle?.(
        '[tiếng vọng không rõ nguồn]',
        'Cánh cửa sau lưng biến mất — nghe tiếng bước chân ngoài hành lang.',
        'echo',
        3400
      );
    }
  };

  const stopEchoSequence = ({ keepMuted = false } = {}) => {
    if (echoInterval !== null) {
      window.clearInterval(echoInterval);
      echoInterval = null;
    }
    for (const id of [...localTimers]) {
      localTimers.delete(id);
      window.clearTimeout(id);
    }
    stopActiveAudio();
    const state = getState?.();
    if (state) {
      state.echoActive = false;
      state.echoTimerSec = 45;
      state.echoBeat = 1;
    }
    if (!keepMuted) {
      audio?.muteAmbientForEcho?.(false);
    }
    updateEchoHud?.({ active: false, sec: 45, beat: 1 });
  };

  const leaveRoom13 = (message, { closeModals = false } = {}) => {
    if (leaving || isRoomTransitioning?.()) return false;
    if (closeModals) {
      closeModal?.({ resumeLock: false });
      closePuzzleModal?.({ resumeLock: false });
    }
    const started = navigateToRoom?.('dressing', 'dressing_from_room13');
    if (started === false) return false;
    leaving = true;
    stopEchoSequence({ keepMuted: false });
    showToast?.(message);
    return true;
  };

  const startEchoSequence = () => {
    stopEchoSequence({ keepMuted: true });
    leaving = false;
    const state = getState?.();
    if (!state) return;

    state.flags.opened_hidden_door = true;
    state.flags.entered_echo = true;
    state.echoActive = true;
    state.echoTimerSec = 45;
    state.echoBeat = 1;

    audio?.muteAmbientForEcho?.(true);
    playEchoChime();
    triggerFlash();
    audio?.emitSubtitle?.(
      '[tiếng vọng không rõ nguồn]',
      'Nhạc nền tắt lịm. Đồng hồ chuyển sang 00:13 — bạn có 45 giây trước khi tiếng vọng khép lại.',
      'echo',
      3600
    );
    getActiveRoom?.()?.syncState?.({
      beat: 1,
      tapeFound: Boolean(state.flags.found_phuc_tape),
      tapeSolved: Boolean(state.flags.solved_tape),
      reducedFlash: Boolean(getSettings?.()?.reducedFlash),
    });
    updateEchoHud?.({ active: true, sec: 45, beat: 1 });

    echoInterval = window.setInterval(() => {
      const cur = getState?.();
      if (!cur || !cur.echoActive || cur.scene !== 'room13' || leaving) {
        stopEchoSequence();
        return;
      }
      // Giữ âm nền tắt xuyên suốt Phòng 13 dù timer playEcho0013 trước đó hết hạn.
      audio?.muteAmbientForEcho?.(true);
      if (isRoomTransitioning?.() || isPausedOrModalOpen()) {
        return;
      }
      cur.echoTimerSec = Math.max(0, cur.echoTimerSec - 1);
      const nextBeat = cur.echoTimerSec > 30 ? 1 : cur.echoTimerSec > 15 ? 2 : 3;
      if (nextBeat !== cur.echoBeat) {
        applyBeatEffects(nextBeat, cur);
      }
      updateEchoHud?.({ active: true, sec: cur.echoTimerSec, beat: cur.echoBeat });
      if (cur.echoTimerSec <= 0) {
        leaveRoom13(
          'Tiếng vọng 00:13 tạm tắt sau 45 giây. Bạn không bị khóa — hãy mở lại chiếc gương nứt để quay lại lấy đủ vật chứng.',
          { closeModals: true }
        );
      }
    }, 1000);
  };

  const setEchoTimerSec = (sec) => {
    const state = getState?.();
    if (!state || state.scene !== 'room13' || leaving) return;
    const clamped = Math.max(0, Math.min(45, Math.floor(Number(sec) || 0)));
    state.echoTimerSec = clamped;
    const nextBeat = clamped > 30 ? 1 : clamped > 15 ? 2 : 3;
    if (nextBeat !== state.echoBeat) {
      applyBeatEffects(nextBeat, state);
    }
    updateEchoHud?.({ active: true, sec: clamped, beat: state.echoBeat });
    if (clamped <= 0) {
      leaveRoom13(
        'Tiếng vọng 00:13 tạm tắt sau 45 giây. Bạn không bị khóa — hãy mở lại chiếc gương nứt để quay lại lấy đủ vật chứng.',
        { closeModals: true }
      );
    }
  };

  const openEvidenceCard = (evidenceId, opts = {}) => {
    const card = createEvidenceCardNode(evidenceId, {
      ...opts,
      audio,
      onClose: () => closeModal?.({ resumeLock: true }),
    });
    if (!card) return;
    openModal?.(card.ev.name, card.body);
  };

  const openInfoModal = (title, meta, paragraphs, caption = null) => {
    const body = el('div', 'foyer-evidence-card');
    if (meta) body.appendChild(el('p', 'foyer-meta', meta));
    for (const text of paragraphs) {
      body.appendChild(el('p', 'foyer-body-text', text));
    }
    if (caption) {
      const sub = el('p', 'foyer-caption');
      sub.appendChild(el('strong', null, `${caption.source} `));
      sub.appendChild(document.createTextNode(caption.text));
      body.appendChild(sub);
    }
    const actions = el('div', 'foyer-modal-actions');
    const closeBtn = el('button', 'btn btn-primary', 'Tiếp tục quan sát');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => {
      audio?.playUiClick?.();
      closeModal?.({ resumeLock: true });
    });
    actions.appendChild(closeBtn);
    body.appendChild(actions);
    openModal?.(title, body);
  };

  const handleInteract = (target) => {
    const id = target?.id;
    const state = getState?.();
    if (!id || !state) return;

    switch (id) {
      case 'r13_mic': {
        state.flags.inspected_unplugged_mic = true;
        addNote(
          state,
          'note_mic',
          'Micro trong Phòng 13 không cắm dây nguồn hay gắn pin, nhưng âm thanh vẫn đi qua đường liên lạc lúc 00:13.',
          'Phòng 13',
          'unknown'
        );
        audio?.emitSubtitle?.(
          '[tiếng vọng không rõ nguồn]',
          'Không có dây nguồn hay pin — tiếng nói vẫn đi qua đường liên lạc.',
          'echo',
          2800
        );
        onStateChange?.();
        openInfoModal(
          'Micro không cắm điện',
          CHARACTERS.investigator?.name || 'Điều tra viên',
          [
            'Chiếc micro đặt trên bàn không hề cắm điện. Vậy mà tiếng gọi lúc 00:13 vẫn vang lên.',
          ],
          {
            source: '[tiếng vọng không rõ nguồn]',
            text: 'Không có dây nguồn hay pin — tiếng nói vẫn đi qua đường liên lạc.',
          }
        );
        return;
      }

      case 'r13_tape': {
        state.flags.found_phuc_tape = true;
        playCassetteClick();
        const added = addEvidence(state, 'ev_phuc_tape');
        addNote(
          state,
          'note_tape_found',
          'Tìm thấy băng ghi âm của Phúc trên bàn phòng 13.',
          'Phòng 13',
          'confirmed'
        );
        audio?.emitSubtitle?.(
          '[băng cassette]',
          'Cuộn băng đề chữ “PHÚC • 2013”. Lắp vào máy phát để ghép lại các đoạn ghi âm.',
          'directional',
          2800
        );
        onStateChange?.();
        if (added) {
          showToast?.('Đã lưu vật chứng: Bản ghi âm của Phúc.');
        }
        openEvidenceCard('ev_phuc_tape', {
          extraActions: [
            {
              label: 'Lắp băng vào máy cassette',
              cls: 'btn-accent',
              onClick: () => {
                closeModal?.({ resumeLock: false });
                openCassetteModal?.();
              },
            },
          ],
        });
        return;
      }

      case 'r13_ticket': {
        audio?.playUiClick?.();
        state.flags.found_train_ticket = true;
        const added = addEvidence(state, 'ev_train_ticket');
        addNote(
          state,
          'note_ticket',
          'Vé tàu Vọng Lâm → Bạch Liễu (14/11/2013, chuyến cuối, ghế 13), tên hành khách bị cào mất, góc vé khắc thủ công 13 nét gạch song song.',
          'Phòng 13',
          'unknown'
        );
        onStateChange?.();
        if (added) {
          if (canConfrontHoa(state) && !state.flags.confronted_hoa) {
            showToast?.(
              'Đã lưu Vé tàu ghế 13 — đã đủ chứng cứ để quay lại Văn phòng đối chất bà Hòa.'
            );
          } else {
            showToast?.('Đã lưu vật chứng: Vé tàu.');
          }
        }
        const card = createTrainTicketCardNode({
          audio,
          closeLabel: 'Tiếp tục quan sát',
          onClose: () => closeModal?.({ resumeLock: true }),
        });
        if (card) openModal?.(card.ev.name, card.body);
        return;
      }

      case 'r13_chalk': {
        audio?.playUiClick?.();
        const added = addEvidence(state, 'ev_chalk_marks');
        const chalkEv = EVIDENCE_BY_ID.ev_chalk_marks;
        if (chalkEv) {
          addNote(state, 'note_chalk', chalkEv.text, 'Phòng 13', 'confirmed');
        }
        onStateChange?.();
        if (added) {
          showToast?.('Đã lưu vật chứng: Vệt phấn trong phòng 13.');
        }
        openEvidenceCard('ev_chalk_marks');
        return;
      }

      case 'door_room13_to_dressing':
        audio?.playUiClick?.();
        leaveRoom13(
          'Bạn đã rời khỏi tiếng vọng 00:13 an toàn. Có thể quay lại bất cứ lúc nào từ gương nứt.'
        );
        return;

      default:
        return;
    }
  };

  const dispose = () => {
    stopEchoSequence({ keepMuted: false });
    leaving = false;
  };

  return {
    startEchoSequence,
    stopEchoSequence,
    setEchoTimerSec,
    leaveRoom13,
    playEchoChime,
    playCassetteClick,
    handleInteract,
    dispose,
  };
}
