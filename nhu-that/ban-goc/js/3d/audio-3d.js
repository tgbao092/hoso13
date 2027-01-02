// Bộ âm thanh 3D bằng Web Audio API thuần (không thư viện ngoài, không side effect ở mức module).

// Cân chỉnh từ mốc FLOORPLAN (-3.00, 1.80, 12.00) sau vách Bắc/Tây-Bắc để lệch trái rõ hơn trong Sảnh.
export const KNOCK_SOURCE_POS = { x: -4.2, y: 1.8, z: 10.2 };
export const OFFICE_DOOR_SOUND_POS = { x: 3.85, y: 1.15, z: 6.96 };
export const CEILING_LAMP_SOUND_POS = { x: 0, y: 3.25, z: 6.6 };
export const CLOCK_SOUND_POS = { x: 0, y: 2.74, z: 6.95 };

const BAR_COUNT = 5;

function toAudioCoords(pos) {
  // Babylon hệ tay trái (+Z Bắc) -> Web Audio hệ tay phải (-Z phía trước)
  return { x: pos.x, y: pos.y, z: -pos.z };
}

function getDirectionLabel(angleRad) {
  const deg = (angleRad * 180) / Math.PI;
  if (deg >= -22.5 && deg < 22.5) return 'Phía trước';
  if (deg >= 22.5 && deg < 67.5) return 'Trước — Phải';
  if (deg >= 67.5 && deg < 112.5) return 'Bên phải';
  if (deg >= 112.5 && deg < 157.5) return 'Sau — Phải';
  if (deg <= -22.5 && deg > -67.5) return 'Trước — Trái';
  if (deg <= -67.5 && deg > -112.5) return 'Bên trái';
  if (deg <= -112.5 && deg > -157.5) return 'Sau — Trái';
  return 'Phía sau';
}

function setParamOrLegacy(node, paramName, legacyFn, values, time) {
  if (node[paramName] && typeof node[paramName].setValueAtTime === 'function') {
    node[paramName].setValueAtTime(values[0], time);
    return true;
  }
  if (typeof node[legacyFn] === 'function') {
    node[legacyFn](...values);
    return true;
  }
  return false;
}

export function createAudio3D({ getSettings = () => ({}), onSubtitle = null } = {}) {
  let ctx = null;
  let masterGain = null;
  let analyser = null;
  let analyserBuf = null;
  let ambientGain = null;
  let ambientOscs = [];
  let ambientNodes = { low: null, hum: null };
  let roomAmbience = 'foyer';
  let mutedForEcho = false;
  let echoRestoreTimer = null;
  let disposed = false;

  let listenerState = {
    position: { x: 0, y: 1.65, z: 0.8 },
    yaw: 0,
  };

  let activeCue = null;
  const activePanners = new Set();

  const getNowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  const getAudioCtor = () => {
    if (typeof window === 'undefined') return null;
    return window.AudioContext || window.webkitAudioContext || null;
  };

  const getSfxGain = () => {
    const s = getSettings();
    return Number.isFinite(s?.sfxVolume) ? s.sfxVolume : 0.65;
  };

  const getVoiceGain = () => {
    const s = getSettings();
    return Number.isFinite(s?.voiceVolume) ? s.voiceVolume : 0.7;
  };

  const getMusicGain = () => {
    const s = getSettings();
    return Number.isFinite(s?.musicVolume) ? s.musicVolume : 0.45;
  };

  const emitSubtitle = (source, text, mode, durationMs) => {
    activeCue = {
      mode,
      label: source.replace(/^\[|\]$/g, ''),
      sourcePos: null,
      startMs: getNowMs(),
      endMs: getNowMs() + durationMs,
    };
    onSubtitle?.({ source, text, mode, durationMs });
  };

  const setCue = (mode, label, sourcePos, durationMs, subSource, subText) => {
    const now = getNowMs();
    const clonedPos = sourcePos
      ? { x: sourcePos.x || 0, y: sourcePos.y || 0, z: sourcePos.z || 0 }
      : null;
    activeCue = { mode, label, sourcePos: clonedPos, startMs: now, endMs: now + durationMs };
    if (subSource && subText) {
      onSubtitle?.({ source: subSource, text: subText, mode, durationMs });
    }
  };

  const ensureNodes = () => {
    if (!ctx || masterGain) return;
    masterGain = ctx.createGain();
    masterGain.gain.value = 1;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyserBuf = new Uint8Array(analyser.frequencyBinCount);
    masterGain.connect(analyser);
    analyser.connect(ctx.destination);
  };

  const unlock = () => {
    if (disposed) return null;
    if (!ctx) {
      const AudioCtx = getAudioCtor();
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
        ensureNodes();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const updateVolumes = () => {
    if (!ctx || !ambientGain) return;
    const mult = roomAmbience === 'auditorium' ? 0.21 : 0.16;
    const target = mutedForEcho ? 0 : getMusicGain() * mult;
    ambientGain.gain.setTargetAtTime(target, ctx.currentTime, 0.15);
  };

  const setRoomAmbience = (roomId) => {
    roomAmbience = roomId === 'auditorium' ? 'auditorium' : 'foyer';
    if (ctx && ambientNodes.low && ambientNodes.hum) {
      const now = ctx.currentTime;
      const isAud = roomAmbience === 'auditorium';
      ambientNodes.low.frequency.setTargetAtTime(isAud ? 42 : 54, now, 0.25);
      ambientNodes.hum.frequency.setTargetAtTime(isAud ? 84 : 110, now, 0.25);
    }
    updateVolumes();
  };

  const startAmbient = () => {
    if (!ctx || ambientOscs.length > 0 || disposed) return;
    ensureNodes();

    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(masterGain);
    ambientGain = gain;

    const low = ctx.createOscillator();
    low.type = 'sine';
    low.frequency.value = 54;
    const lowGain = ctx.createGain();
    lowGain.gain.value = 0.1;
    low.connect(lowGain).connect(gain);

    const hum = ctx.createOscillator();
    hum.type = 'triangle';
    hum.frequency.value = 110;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.018;
    hum.connect(humGain).connect(gain);

    low.start();
    hum.start();
    ambientOscs = [low, hum];
    ambientNodes = { low, hum };
    setRoomAmbience(roomAmbience);
  };

  const muteAmbientForEcho = (muted) => {
    mutedForEcho = Boolean(muted);
    updateVolumes();
  };

  const applyPannerPosition = (panner, pos) => {
    const mapped = toAudioCoords(pos);
    const now = ctx.currentTime;
    if (panner.positionX && typeof panner.positionX.setValueAtTime === 'function') {
      panner.positionX.setValueAtTime(mapped.x, now);
      panner.positionY.setValueAtTime(mapped.y, now);
      panner.positionZ.setValueAtTime(mapped.z, now);
    } else if (typeof panner.setPosition === 'function') {
      panner.setPosition(mapped.x, mapped.y, mapped.z);
    }
  };

  const pruneActivePanners = (nowMs = getNowMs()) => {
    for (const entry of activePanners) {
      if (nowMs >= entry.endMs) activePanners.delete(entry);
    }
  };

  const createSpatialPanner = (
    pos,
    { refDistance = 5.5, rolloffFactor = 0.65, maxDistance = 24, durationMs = 2500 } = {}
  ) => {
    const panner = ctx.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.refDistance = refDistance;
    panner.rolloffFactor = rolloffFactor;
    panner.maxDistance = maxDistance;
    const worldPos = { x: pos.x || 0, y: pos.y || 0, z: pos.z || 0 };
    applyPannerPosition(panner, worldPos);
    panner.connect(masterGain);
    const nowMs = getNowMs();
    pruneActivePanners(nowMs);
    activePanners.add({ panner, worldPos, endMs: nowMs + durationMs });
    return panner;
  };

  const transformActiveCue = (invMatrix) => {
    const m = invMatrix?.m || (typeof invMatrix?.asArray === 'function' ? invMatrix.asArray() : null);
    if (!m || m.length < 16) return;
    const transformPoint = (p) => {
      const x = p.x || 0;
      const y = p.y || 0;
      const z = p.z || 0;
      const w = x * m[3] + y * m[7] + z * m[11] + m[15];
      const invW = w && w !== 1 ? 1 / w : 1;
      return {
        x: (x * m[0] + y * m[4] + z * m[8] + m[12]) * invW,
        y: (x * m[1] + y * m[5] + z * m[9] + m[13]) * invW,
        z: (x * m[2] + y * m[6] + z * m[10] + m[14]) * invW,
      };
    };
    if (activeCue?.sourcePos != null) {
      activeCue.sourcePos = transformPoint(activeCue.sourcePos);
    }
    pruneActivePanners();
    if (!ctx) return;
    for (const entry of activePanners) {
      entry.worldPos = transformPoint(entry.worldPos);
      applyPannerPosition(entry.panner, entry.worldPos);
    }
  };

  const createNoiseBuffer = (durationSec) => {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  };

  const updateListener = (orientation) => {
    if (!orientation) return;
    listenerState = {
      position: { ...orientation.position },
      yaw: orientation.yaw || 0,
    };
    if (!ctx || !ctx.listener) return;
    const listener = ctx.listener;
    const pos = toAudioCoords(orientation.position);
    const fwd = toAudioCoords(orientation.forward || { x: 0, y: 0, z: 1 });
    const up = orientation.up || { x: 0, y: 1, z: 0 };
    const now = ctx.currentTime;

    if (listener.positionX && listener.forwardX) {
      setParamOrLegacy(listener, 'positionX', 'setPosition', [pos.x], now);
      setParamOrLegacy(listener, 'positionY', 'setPosition', [pos.y], now);
      setParamOrLegacy(listener, 'positionZ', 'setPosition', [pos.z], now);
      setParamOrLegacy(listener, 'forwardX', 'setOrientation', [fwd.x], now);
      setParamOrLegacy(listener, 'forwardY', 'setOrientation', [fwd.y], now);
      setParamOrLegacy(listener, 'forwardZ', 'setOrientation', [fwd.z], now);
      setParamOrLegacy(listener, 'upX', 'setOrientation', [up.x], now);
      setParamOrLegacy(listener, 'upY', 'setOrientation', [up.y], now);
      setParamOrLegacy(listener, 'upZ', 'setOrientation', [up.z], now);
    } else if (typeof listener.setPosition === 'function' && typeof listener.setOrientation === 'function') {
      listener.setPosition(pos.x, pos.y, pos.z);
      listener.setOrientation(fwd.x, fwd.y, fwd.z, up.x, up.y, up.z);
    }
  };

  const playThreeKnocks = (pos = KNOCK_SOURCE_POS) => {
    setCue(
      'directional',
      'Tiếng gõ sau vách',
      pos,
      1700,
      '[tiếng gõ sau vách]',
      'Ba tiếng gõ khô, đều đặn vang xuyên qua vách tường phía trước bên trái.'
    );
    if (!ctx || ctx.state !== 'running') return;
    const vol = getSfxGain() * 0.85;
    if (vol <= 0.001) return;

    const panner = createSpatialPanner(pos, { refDistance: 5.5, rolloffFactor: 0.65, maxDistance: 24, durationMs: 1700 });
    const wallFilter = ctx.createBiquadFilter();
    wallFilter.type = 'lowpass';
    wallFilter.frequency.value = 680;
    wallFilter.Q.value = 1.2;
    wallFilter.connect(panner);

    const noiseBuf = createNoiseBuffer(0.055);
    const baseTime = ctx.currentTime + 0.03;

    for (let i = 0; i < 3; i++) {
      const start = baseTime + i * 0.42;

      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(158, start);
      osc.frequency.exponentialRampToValueAtTime(66, start + 0.075);
      oscGain.gain.setValueAtTime(vol * 0.72, start);
      oscGain.gain.exponentialRampToValueAtTime(0.001, start + 0.095);
      osc.connect(oscGain).connect(wallFilter);
      osc.start(start);
      osc.stop(start + 0.11);

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(vol * 0.42, start);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, start + 0.05);
      noise.connect(noiseGain).connect(wallFilter);
      noise.start(start);
    }
  };

  // Tiếng vọng 00:13 không định hướng: đi thẳng vào master bus, KHÔNG qua PannerNode
  const playEcho0013 = (subtitle = null) => {
    const subText =
      typeof subtitle === 'string'
        ? subtitle
        : subtitle?.text || 'Âm vang lạnh lan đều khắp không gian, không xác định được hướng phát.';
    setCue(
      'echo',
      subtitle?.label || 'Tiếng vọng 00:13',
      null,
      subtitle?.durationMs || 2400,
      subtitle?.source || '[tiếng vọng 00:13 • lan tỏa]',
      subText
    );
    if (!ctx || ctx.state !== 'running') return;
    const vol = getVoiceGain() * 0.3;
    if (vol <= 0.001) return;

    muteAmbientForEcho(true);
    const start = ctx.currentTime + 0.08;
    const freqs = [220, 223.5, 329.6];

    for (const freq of freqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.linearRampToValueAtTime(freq * 0.94, start + 2.05);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(vol / freqs.length, start + 0.42);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 2.15);
      osc.connect(gain).connect(masterGain);
      osc.start(start);
      osc.stop(start + 2.2);
    }

    if (echoRestoreTimer) clearTimeout(echoRestoreTimer);
    echoRestoreTimer = setTimeout(() => {
      echoRestoreTimer = null;
      muteAmbientForEcho(false);
    }, 2600);
  };

  const playDoorCreak = (pos = OFFICE_DOOR_SOUND_POS, subtitle = null) => {
    setCue(
      'directional',
      subtitle?.label || 'Bản lề cửa',
      pos,
      1500,
      subtitle?.source || '[cửa Văn phòng]',
      subtitle?.text || 'Bản lề cửa Văn phòng kẽo kẹt khe khẽ ở góc phải.'
    );
    if (!ctx || ctx.state !== 'running') return;
    const vol = getSfxGain() * 0.28;
    if (vol <= 0.001) return;

    const now = ctx.currentTime;
    const panner = createSpatialPanner(pos, { refDistance: 4.0, rolloffFactor: 0.75, maxDistance: 20, durationMs: 1500 });
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(760, now);
    filter.frequency.linearRampToValueAtTime(1060, now + 0.55);
    filter.frequency.linearRampToValueAtTime(690, now + 1.15);
    filter.Q.value = 5.5;
    filter.connect(panner);

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.linearRampToValueAtTime(220, now + 0.45);
    osc.frequency.linearRampToValueAtTime(132, now + 1.15);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 18;
    lfoGain.gain.value = 22;
    lfo.connect(lfoGain).connect(osc.frequency);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.14);
    gain.gain.linearRampToValueAtTime(vol * 0.7, now + 0.75);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    osc.connect(gain).connect(filter);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 1.25);
    lfo.stop(now + 1.25);
  };

  const playLampRelay = (isOn, pos = CEILING_LAMP_SOUND_POS) => {
    setCue(
      'directional',
      'Rơ-le đèn trần',
      pos,
      1200,
      '[đèn trần]',
      isOn ? 'Rơ-le đóng lại — đèn trần sáng trở lại.' : 'Rơ-le đèn trần tách một tiếng — ánh đèn sảnh vụt tắt.'
    );
    if (!ctx || ctx.state !== 'running') return;
    const vol = getSfxGain() * 0.34;
    if (vol <= 0.001) return;

    const now = ctx.currentTime;
    const panner = createSpatialPanner(pos, { refDistance: 4.5, rolloffFactor: 0.65, maxDistance: 20, durationMs: 1200 });
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isOn ? 1450 : 980;
    bp.Q.value = 2.4;
    bp.connect(panner);

    const click = ctx.createBufferSource();
    click.buffer = createNoiseBuffer(0.045);
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(vol, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    click.connect(clickGain).connect(bp);
    click.start(now);

    const hum = ctx.createOscillator();
    const humGain = ctx.createGain();
    hum.type = 'square';
    hum.frequency.setValueAtTime(isOn ? 100 : 120, now);
    hum.frequency.exponentialRampToValueAtTime(isOn ? 120 : 60, now + 0.12);
    humGain.gain.setValueAtTime(vol * 0.18, now);
    humGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    hum.connect(humGain).connect(bp);
    hum.start(now);
    hum.stop(now + 0.16);
  };

  const playClockChime = (pos = CLOCK_SOUND_POS) => {
    setCue(
      'directional',
      'Đồng hồ 00:13',
      pos,
      1600,
      '[âm thanh đồng hồ]',
      'Đồng hồ kêu một tiếng khô khốc dù kim không hề nhúc nhích.'
    );
    if (!ctx || ctx.state !== 'running') return;
    const vol = getSfxGain() * 0.26;
    if (vol <= 0.001) return;

    const now = ctx.currentTime;
    const panner = createSpatialPanner(pos, { refDistance: 5.0, rolloffFactor: 0.65, maxDistance: 22, durationMs: 1600 });
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(605, now + 1.15);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    osc.connect(gain).connect(panner);
    osc.start(now);
    osc.stop(now + 1.3);
  };

  const playLockedDoor = () => {
    if (!ctx || ctx.state !== 'running') return;
    const vol = getSfxGain() * 0.24;
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.08);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  };

  const getAudioGraph = () => ({ ctx, masterGain, getSfxGain, getVoiceGain });

  const playUiClick = () => {
    if (!ctx || ctx.state !== 'running') return;
    const vol = getSfxGain() * 0.16;
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(170, now + 0.055);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain).connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  };

  const getTelemetry = () => {
    const now = getNowMs();
    if (!activeCue || now >= activeCue.endMs) {
      return {
        active: false,
        mode: 'idle',
        label: '',
        level: 0,
        bars: [0.12, 0.12, 0.12, 0.12, 0.12],
        relativeAngleRad: 0,
        directionLabel: '',
      };
    }

    const duration = Math.max(1, activeCue.endMs - activeCue.startMs);
    const progress = Math.min(1, Math.max(0, (now - activeCue.startMs) / duration));
    const envelope = Math.sin(progress * Math.PI);

    let level = envelope * 0.55;
    if (analyser && analyserBuf && ctx?.state === 'running') {
      analyser.getByteTimeDomainData(analyserBuf);
      let sumSq = 0;
      for (let i = 0; i < analyserBuf.length; i++) {
        const sample = (analyserBuf[i] - 128) / 128;
        sumSq += sample * sample;
      }
      const rms = Math.sqrt(sumSq / analyserBuf.length);
      level = Math.max(level * 0.35, Math.min(1, rms * 4.5));
    }

    const bars = [];
    for (let i = 0; i < BAR_COUNT; i++) {
      const wave = 0.55 + 0.45 * Math.sin(now * 0.018 + i * 1.15);
      bars.push(Math.max(0.12, Math.min(1, 0.14 + level * wave * 0.9)));
    }

    if (activeCue.mode === 'echo' || !activeCue.sourcePos) {
      return {
        active: true,
        mode: 'echo',
        label: activeCue.label,
        level,
        bars,
        relativeAngleRad: 0,
        directionLabel: 'Lan tỏa',
      };
    }

    const dx = activeCue.sourcePos.x - listenerState.position.x;
    const dz = activeCue.sourcePos.z - listenerState.position.z;
    const sinY = Math.sin(listenerState.yaw);
    const cosY = Math.cos(listenerState.yaw);
    const localFwd = dx * sinY + dz * cosY;
    const localRight = dx * cosY - dz * sinY;
    const relativeAngleRad = Math.atan2(localRight, localFwd);

    return {
      active: true,
      mode: 'directional',
      label: activeCue.label,
      level,
      bars,
      relativeAngleRad,
      directionLabel: getDirectionLabel(relativeAngleRad),
    };
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (echoRestoreTimer) {
      clearTimeout(echoRestoreTimer);
      echoRestoreTimer = null;
    }
    for (const osc of ambientOscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Bỏ qua nếu oscillator đã dừng
      }
    }
    ambientOscs = [];
    ambientNodes = { low: null, hum: null };
    activePanners.clear();
    if (ctx && typeof ctx.close === 'function') {
      ctx.close().catch(() => {});
    }
    ctx = null;
  };

  return {
    unlock,
    startAmbient,
    updateVolumes,
    setRoomAmbience,
    muteAmbientForEcho,
    updateListener,
    transformActiveCue,
    playThreeKnocks,
    playEcho0013,
    playDoorCreak,
    playLampRelay,
    playClockChime,
    playLockedDoor,
    playUiClick,
    getAudioGraph,
    emitSubtitle,
    getTelemetry,
    dispose,
  };
}
