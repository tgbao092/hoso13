// Cuộc gọi từ Sở chỉ huy (prologue Hồ sơ mới): typewriter + SFX điện thoại Web Audio API.
export const DISPATCH_META = {
  caller: 'SỞ CHỈ HUY — ĐƯỜNG DÂY NỘI BỘ',
  dateline: 'Vọng Lâm • 15/11/2026 • 00:08',
};

export const DISPATCH_LINES = [
  'Điều tra viên, đường dây đã nối. Bạn vừa tới trước Nhà Hát Màn Đen ở thị trấn Vọng Lâm?',
  'Đúng 13 năm sau đêm mất điện 13 phút năm 2013, báo cáo mới ghi nhận đèn và tiếng vọng vẫn tự bật lúc 00:13 — nhưng hồ sơ chưa từng được khép lại.',
  'Tuần tới đội cải tạo sẽ vào đập vách. Khoa — người trông coi gửi báo cáo — đang mở cửa chờ bạn bên trong Sảnh.',
  'Hãy kiểm tra cả thiết bị lẫn lời khai, đừng chỉ nghe một phía. Tiến vào nhà hát đi — giữ liên lạc nhé.',
];

const CHAR_DELAY_MS = 26;
const RING_AUTO_PICKUP_MS = 1700;
const HANGUP_DELAY_MS = 180;

function formatElapsed(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function createDispatchCall({ overlayEl, audio, getSettings = () => ({}) } = {}) {
  const callerEl = overlayEl?.querySelector('#dispatch-caller') || null;
  const datelineEl = overlayEl?.querySelector('#dispatch-dateline') || null;
  const timerEl = overlayEl?.querySelector('#dispatch-timer') || null;
  const statusEl = overlayEl?.querySelector('#dispatch-status') || null;
  const transcriptEl = overlayEl?.querySelector('#dispatch-transcript') || null;
  const stepEl = overlayEl?.querySelector('#dispatch-step') || null;
  const lineTextEl = overlayEl?.querySelector('#dispatch-line-text') || null;
  const subOffNoteEl = overlayEl?.querySelector('#dispatch-sub-off-note') || null;
  const btnNext = overlayEl?.querySelector('#btn-dispatch-next') || null;
  const btnSkip = overlayEl?.querySelector('#btn-dispatch-skip') || null;

  let active = false;
  let phase = 'idle'; // 'idle' | 'ringing' | 'connected' | 'hanging'
  let lineIndex = 0;
  let charIndex = 0;
  let elapsedSec = 0;
  let reducedMotion = false;
  let subtitlesEnabled = true;
  let completeCb = null;

  let activeNodes = new Set();
  let lineBedNodes = [];
  let timers = new Set();
  let intervals = new Set();

  const clearTimers = () => {
    for (const id of timers) window.clearTimeout(id);
    timers.clear();
    for (const id of intervals) window.clearInterval(id);
    intervals.clear();
  };

  const addTimeout = (fn, ms) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };

  const addInterval = (fn, ms) => {
    const id = window.setInterval(fn, ms);
    intervals.add(id);
    return id;
  };

  const safeDisconnect = (node) => {
    if (!node) return;
    if (typeof node.stop === 'function') {
      try {
        node.stop();
      } catch {
        // Đã dừng trước đó
      }
    }
    if (typeof node.disconnect === 'function') {
      try {
        node.disconnect();
      } catch {
        // Đã ngắt trước đó
      }
    }
  };

  const trackNode = (node) => {
    activeNodes.add(node);
    return node;
  };

  const stopLineBed = () => {
    for (const node of lineBedNodes) {
      safeDisconnect(node);
      activeNodes.delete(node);
    }
    lineBedNodes = [];
  };

  const stopPhoneAudio = () => {
    stopLineBed();
    for (const node of activeNodes) safeDisconnect(node);
    activeNodes.clear();
  };

  const getPhoneCtx = () => {
    const graph = audio?.getAudioGraph?.();
    if (!graph?.ctx || !graph?.masterGain || graph.ctx.state !== 'running') return null;
    const vol = Math.max(graph.getVoiceGain?.() ?? 0, graph.getSfxGain?.() ?? 0);
    if (vol <= 0.001) return null;
    return { ctx: graph.ctx, masterGain: graph.masterGain, vol };
  };

  const makeNoiseBuffer = (ctx, durationSec) => {
    const len = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  };

  const playRings = () => {
    const phone = getPhoneCtx();
    if (!phone) return;
    const { ctx, masterGain, vol } = phone;
    const base = ctx.currentTime + 0.05;
    const ringOffsets = [0, 0.9];
    const ringDur = 0.53;

    for (const off of ringOffsets) {
      const start = base + off;
      const gain = trackNode(ctx.createGain());
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol * 0.085, start + 0.015);
      gain.gain.setValueAtTime(vol * 0.085, start + ringDur - 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + ringDur);
      gain.connect(masterGain);

      for (const freq of [440, 480]) {
        const osc = trackNode(ctx.createOscillator());
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(gain);
        osc.start(start);
        osc.stop(start + ringDur + 0.02);
      }
    }
  };

  const playClick = (gainScale = 0.14) => {
    const phone = getPhoneCtx();
    if (!phone) return;
    const { ctx, masterGain, vol } = phone;
    const start = ctx.currentTime + 0.01;
    const src = trackNode(ctx.createBufferSource());
    src.buffer = makeNoiseBuffer(ctx, 0.032);
    const bp = trackNode(ctx.createBiquadFilter());
    bp.type = 'bandpass';
    bp.frequency.value = 1400;
    bp.Q.value = 1.6;
    const gain = trackNode(ctx.createGain());
    gain.gain.setValueAtTime(vol * gainScale, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.03);
    src.connect(bp).connect(gain).connect(masterGain);
    src.start(start);
  };

  const startLineBed = () => {
    stopLineBed();
    const phone = getPhoneCtx();
    if (!phone) return;
    const { ctx, masterGain, vol } = phone;

    const src = trackNode(ctx.createBufferSource());
    src.buffer = makeNoiseBuffer(ctx, 2.0);
    src.loop = true;

    const hp = trackNode(ctx.createBiquadFilter());
    hp.type = 'highpass';
    hp.frequency.value = 300;

    const lp = trackNode(ctx.createBiquadFilter());
    lp.type = 'lowpass';
    lp.frequency.value = 3400;

    const gain = trackNode(ctx.createGain());
    gain.gain.value = vol * 0.024;

    src.connect(hp).connect(lp).connect(gain).connect(masterGain);
    src.start();
    lineBedNodes = [src, hp, lp, gain];
  };

  const playHangup = () => {
    stopLineBed();
    playClick(0.11);
    const phone = getPhoneCtx();
    if (!phone) return;
    const { ctx, masterGain, vol } = phone;
    const start = ctx.currentTime + 0.03;
    const osc = trackNode(ctx.createOscillator());
    osc.type = 'sine';
    osc.frequency.value = 480;
    const gain = trackNode(ctx.createGain());
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol * 0.08, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);
    osc.connect(gain).connect(masterGain);
    osc.start(start);
    osc.stop(start + 0.13);
  };

  let typeInterval = null;
  const stopTypewriter = () => {
    if (typeInterval !== null) {
      window.clearInterval(typeInterval);
      intervals.delete(typeInterval);
      typeInterval = null;
    }
  };

  const renderLine = (index) => {
    lineIndex = index;
    const fullText = DISPATCH_LINES[lineIndex] || '';
    if (stepEl) stepEl.textContent = `${lineIndex + 1}/${DISPATCH_LINES.length}`;
    if (btnNext) {
      btnNext.textContent = lineIndex >= DISPATCH_LINES.length - 1 ? 'Cúp máy & Tiếp cận' : 'Tiếp theo';
    }

    stopTypewriter();
    if (!subtitlesEnabled || reducedMotion) {
      charIndex = fullText.length;
      if (lineTextEl) lineTextEl.textContent = fullText;
      return;
    }

    charIndex = 0;
    if (lineTextEl) lineTextEl.textContent = '';
    typeInterval = addInterval(() => {
      charIndex += 1;
      if (lineTextEl) lineTextEl.textContent = fullText.slice(0, charIndex);
      if (charIndex >= fullText.length) stopTypewriter();
    }, CHAR_DELAY_MS);
  };

  const beginConnected = () => {
    if (!active || phase !== 'ringing') return;
    clearTimers();
    stopPhoneAudio();
    phase = 'connected';
    elapsedSec = 0;
    if (statusEl) statusEl.textContent = 'Đã kết nối';
    if (timerEl) timerEl.textContent = '00:00';
    overlayEl?.classList.add('is-connected');
    playClick(0.14);
    startLineBed();

    addInterval(() => {
      elapsedSec += 1;
      if (timerEl) timerEl.textContent = formatElapsed(elapsedSec);
    }, 1000);

    renderLine(0);
  };

  const detachListeners = () => {
    window.removeEventListener('keydown', onKeyDown);
    btnNext?.removeEventListener('click', onNextClick);
    btnSkip?.removeEventListener('click', onSkipClick);
    transcriptEl?.removeEventListener('click', onNextClick);
  };

  const finish = ({ skipped = false } = {}) => {
    if (!active) return;
    const cb = completeCb;
    completeCb = null;
    active = false;
    phase = 'idle';
    clearTimers();
    stopTypewriter();
    detachListeners();
    if (skipped) stopPhoneAudio();
    overlayEl?.classList.add('hidden');
    overlayEl?.classList.remove('is-connected');
    cb?.();
  };

  const hangupAndFinish = () => {
    if (!active || phase === 'hanging') return;
    phase = 'hanging';
    stopTypewriter();
    clearTimers();
    if (statusEl) statusEl.textContent = 'Đã ngắt kết nối';
    playHangup();
    addTimeout(() => {
      stopPhoneAudio();
      finish({ skipped: false });
    }, HANGUP_DELAY_MS);
  };

  const advance = () => {
    if (!active || phase === 'hanging') return;
    if (phase === 'ringing') {
      beginConnected();
      return;
    }
    const fullText = DISPATCH_LINES[lineIndex] || '';
    if (subtitlesEnabled && charIndex < fullText.length) {
      stopTypewriter();
      charIndex = fullText.length;
      if (lineTextEl) lineTextEl.textContent = fullText;
      return;
    }
    if (lineIndex < DISPATCH_LINES.length - 1) {
      audio?.playUiClick?.();
      renderLine(lineIndex + 1);
      return;
    }
    hangupAndFinish();
  };

  const onNextClick = () => advance();
  const onSkipClick = () => finish({ skipped: true });

  const onKeyDown = (event) => {
    if (!active) return;
    if (event.code === 'Escape') {
      event.preventDefault();
      finish({ skipped: true });
      return;
    }
    if (event.code === 'Space' || event.code === 'Enter') {
      // Để nút đang focus không tự kích hoạt kép cả keydown lẫn click
      if (event.target === btnSkip) return;
      event.preventDefault();
      advance();
    }
  };

  const start = ({ onComplete = null } = {}) => {
    if (active || !overlayEl) return;
    active = true;
    phase = 'ringing';
    lineIndex = 0;
    charIndex = 0;
    elapsedSec = 0;
    completeCb = onComplete;
    subtitlesEnabled = Boolean(getSettings()?.subtitlesEnabled);
    reducedMotion = Boolean(
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );

    if (callerEl) callerEl.textContent = DISPATCH_META.caller;
    if (datelineEl) datelineEl.textContent = DISPATCH_META.dateline;
    if (timerEl) timerEl.textContent = '00:00';
    if (statusEl) statusEl.textContent = 'Đang đổ chuông…';
    if (lineTextEl) lineTextEl.textContent = '';
    if (stepEl) stepEl.textContent = '';
    if (btnNext) btnNext.textContent = 'Nhấc máy';

    transcriptEl?.classList.toggle('hidden', !subtitlesEnabled);
    subOffNoteEl?.classList.toggle('hidden', subtitlesEnabled);
    overlayEl.classList.remove('hidden', 'is-connected');

    window.addEventListener('keydown', onKeyDown);
    btnNext?.addEventListener('click', onNextClick);
    btnSkip?.addEventListener('click', onSkipClick);
    transcriptEl?.addEventListener('click', onNextClick);

    playRings();
    addTimeout(beginConnected, RING_AUTO_PICKUP_MS);
  };

  const cancel = () => {
    if (!active) return;
    completeCb = null;
    active = false;
    phase = 'idle';
    clearTimers();
    stopTypewriter();
    detachListeners();
    stopPhoneAudio();
    overlayEl?.classList.add('hidden');
    overlayEl?.classList.remove('is-connected');
  };

  return {
    start,
    cancel,
    dispose: cancel,
    isActive: () => active,
  };
}
