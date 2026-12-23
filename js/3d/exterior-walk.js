// Cắt cảnh 2.5D auto-walk (~5.1 s) bằng transform trong hệ tọa độ SVG viewBox + SFX Web Audio API.
const VIEW_W = 1344;
const VIEW_H = 756;
const CENTER_X = 672;
const CENTER_Y = 378;
const DOOR_X = 672;
const DOOR_Y = 512;

const TOTAL_MS = 5100;
const FADE_MS = 700;
const REDUCED_MS = 500;
const TARGET_SCALE = 2.78;
const WALK_START_MS = 320;
const WALK_END_MS = 4240;
const NUM_STEPS = 7;
const CREAK_MS = 4150;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export function createExteriorWalk({ titleScreenEl, walkGroupEl, curtainEl, skipBtnEl, audio } = {}) {
  let active = false;
  let rafId = 0;
  let startTime = 0;
  let reducedMotion = false;
  let lastStep = 0;
  let creakPlayed = false;
  let completeCb = null;

  const activeNodes = new Set();
  const timers = new Set();

  const clearTimers = () => {
    for (const id of timers) window.clearTimeout(id);
    timers.clear();
  };

  const addTimeout = (fn, ms) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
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

  const releaseNode = (node) => {
    safeDisconnect(node);
    activeNodes.delete(node);
  };

  const stopAudio = () => {
    for (const node of activeNodes) safeDisconnect(node);
    activeNodes.clear();
  };

  const getGraph = () => {
    const graph = audio?.getAudioGraph?.();
    if (!graph?.ctx || !graph?.masterGain || graph.ctx.state !== 'running') return null;
    const vol = graph.getSfxGain?.() ?? 0;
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

  const playStoneStep = (stepIdx) => {
    const g = getGraph();
    if (!g) return;
    const { ctx, masterGain, vol } = g;
    const now = ctx.currentTime + 0.005;

    const src = trackNode(ctx.createBufferSource());
    src.buffer = makeNoiseBuffer(ctx, 0.08);
    const bp = trackNode(ctx.createBiquadFilter());
    bp.type = 'bandpass';
    bp.frequency.value = 680 + (stepIdx % 2) * 110;
    bp.Q.value = 1.4;
    const nGain = trackNode(ctx.createGain());
    nGain.gain.setValueAtTime(vol * 0.22, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    src.connect(bp).connect(nGain).connect(masterGain);
    src.onended = () => {
      releaseNode(src);
      releaseNode(bp);
      releaseNode(nGain);
    };
    src.start(now);

    const thud = trackNode(ctx.createOscillator());
    thud.type = 'sine';
    thud.frequency.setValueAtTime(115, now);
    thud.frequency.exponentialRampToValueAtTime(54, now + 0.055);
    const tGain = trackNode(ctx.createGain());
    tGain.gain.setValueAtTime(vol * 0.14, now);
    tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    thud.connect(tGain).connect(masterGain);
    thud.onended = () => {
      releaseNode(thud);
      releaseNode(tGain);
    };
    thud.start(now);
    thud.stop(now + 0.06);
  };

  const playDoorCreak = () => {
    const g = getGraph();
    if (!g) return;
    const { ctx, masterGain, vol } = g;
    const now = ctx.currentTime + 0.005;

    // Tiếng lách cách chốt cửa gỗ nhẹ
    const click = trackNode(ctx.createBufferSource());
    click.buffer = makeNoiseBuffer(ctx, 0.032);
    const clickBp = trackNode(ctx.createBiquadFilter());
    clickBp.type = 'bandpass';
    clickBp.frequency.value = 1800;
    clickBp.Q.value = 2.0;
    const clickGain = trackNode(ctx.createGain());
    clickGain.gain.setValueAtTime(vol * 0.12, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    click.connect(clickBp).connect(clickGain).connect(masterGain);
    click.onended = () => {
      releaseNode(click);
      releaseNode(clickBp);
      releaseNode(clickGain);
    };
    click.start(now);

    // Tiếng bản lề gỗ kẹt khẽ ngay sau chốt
    addTimeout(() => {
      if (!active) return;
      const g2 = getGraph();
      if (!g2) return;
      const start = g2.ctx.currentTime + 0.005;
      const dur = 0.62;

      const osc = trackNode(g2.ctx.createOscillator());
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, start);
      osc.frequency.linearRampToValueAtTime(195, start + dur * 0.45);
      osc.frequency.linearRampToValueAtTime(125, start + dur);

      const lfo = trackNode(g2.ctx.createOscillator());
      lfo.frequency.value = 16;
      const lfoGain = trackNode(g2.ctx.createGain());
      lfoGain.gain.value = 16;
      lfo.connect(lfoGain).connect(osc.frequency);

      const bp = trackNode(g2.ctx.createBiquadFilter());
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(720, start);
      bp.frequency.linearRampToValueAtTime(980, start + dur * 0.45);
      bp.frequency.linearRampToValueAtTime(640, start + dur);
      bp.Q.value = 5.0;

      const gain = trackNode(g2.ctx.createGain());
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(g2.vol * 0.16, start + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(bp).connect(gain).connect(g2.masterGain);
      osc.onended = () => {
        releaseNode(osc);
        releaseNode(lfo);
        releaseNode(lfoGain);
        releaseNode(bp);
        releaseNode(gain);
      };
      osc.start(start);
      lfo.start(start);
      osc.stop(start + dur + 0.02);
      lfo.stop(start + dur + 0.02);
    }, 70);
  };

  const cleanup = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    clearTimers();
    stopAudio();
    window.removeEventListener('keydown', onKeyDown);
    skipBtnEl?.removeEventListener('click', onSkipClick);
    walkGroupEl?.removeAttribute('transform');
    if (curtainEl) curtainEl.style.opacity = '';
    skipBtnEl?.classList.add('hidden');
    titleScreenEl?.classList.remove('is-autowalk', 'is-autowalk-reduced');
  };

  const finish = ({ invokeCallback = true } = {}) => {
    if (!active) return;
    const cb = completeCb;
    completeCb = null;
    active = false;
    cleanup();
    if (invokeCallback) cb?.();
  };

  const onSkipClick = () => finish({ invokeCallback: true });

  const onKeyDown = (event) => {
    if (!active) return;
    if (event.code === 'Escape') {
      event.preventDefault();
      finish({ invokeCallback: true });
    }
  };

  const tick = (now) => {
    if (!active) return;
    const elapsed = Math.max(0, now - startTime);

    if (reducedMotion) {
      if (curtainEl) curtainEl.style.opacity = String(clamp(elapsed / REDUCED_MS, 0, 1));
      if (elapsed >= REDUCED_MS) {
        finish({ invokeCallback: true });
        return;
      }
      rafId = window.requestAnimationFrame(tick);
      return;
    }

    const p = 0.5 - 0.5 * Math.cos(Math.PI * clamp(elapsed / (TOTAL_MS - 150), 0, 1));
    const s = 1 + (TARGET_SCALE - 1) * p;
    const focusP = Math.min(1, p * 1.15);
    const cx = DOOR_X;
    const cy = CENTER_Y + (DOOR_Y - CENTER_Y) * focusP;

    let bobY = 0;
    if (elapsed >= WALK_START_MS && elapsed <= WALK_END_MS) {
      const walkFrac = clamp((elapsed - WALK_START_MS) / (WALK_END_MS - WALK_START_MS), 0, 1);
      const stepPos = walkFrac * NUM_STEPS;
      const env =
        Math.sin(Math.min(1, walkFrac * 6) * (Math.PI / 2)) *
        Math.sin(Math.min(1, (1 - walkFrac) * 6) * (Math.PI / 2));
      bobY = -Math.sin((stepPos % 1) * Math.PI) * 6.5 * env;

      const stepIdx = Math.min(NUM_STEPS, Math.floor(stepPos) + 1);
      if (stepIdx > lastStep && stepIdx <= NUM_STEPS) {
        lastStep = stepIdx;
        playStoneStep(stepIdx);
      }
    }

    if (!creakPlayed && elapsed >= CREAK_MS) {
      creakPlayed = true;
      playDoorCreak();
    }

    const tx = CENTER_X - cx * s;
    const rawTy = CENTER_Y + bobY - cy * s;
    const ty = Math.min(0, Math.max(VIEW_H - VIEW_H * s, rawTy));
    walkGroupEl?.setAttribute(
      'transform',
      `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})`
    );

    if (curtainEl) {
      curtainEl.style.opacity =
        elapsed >= TOTAL_MS - FADE_MS
          ? String(clamp((elapsed - (TOTAL_MS - FADE_MS)) / FADE_MS, 0, 1))
          : '0';
    }

    if (elapsed >= TOTAL_MS) {
      finish({ invokeCallback: true });
      return;
    }

    rafId = window.requestAnimationFrame(tick);
  };

  const start = ({ onComplete = null } = {}) => {
    if (active) return;
    if (!titleScreenEl || !walkGroupEl) {
      onComplete?.();
      return;
    }
    active = true;
    completeCb = onComplete;
    lastStep = 0;
    creakPlayed = false;
    reducedMotion = Boolean(
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );

    titleScreenEl.classList.remove('is-entering', 'is-entering-reduced');
    titleScreenEl.classList.add('active', 'is-autowalk');
    if (reducedMotion) titleScreenEl.classList.add('is-autowalk-reduced');
    if (curtainEl) curtainEl.style.opacity = '0';
    skipBtnEl?.classList.remove('hidden');

    window.addEventListener('keydown', onKeyDown);
    skipBtnEl?.addEventListener('click', onSkipClick);

    startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    rafId = window.requestAnimationFrame(tick);
  };

  const cancel = () => finish({ invokeCallback: false });

  return {
    start,
    cancel,
    dispose: cancel,
    isActive: () => active,
  };
}
