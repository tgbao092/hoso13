// Bộ âm thanh Web Audio API nội tuyến (không cần file mạng, tự tắt nền trước tiếng vọng thật).

export class TheaterAudio {
  constructor(getSettings) {
    this.getSettings = getSettings;
    this.ctx = null;
    this.ambientGain = null;
    this.ambientOscs = [];
    this.mutedForEcho = false;
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      this.ctx = new AudioCtx();
      return this.ctx;
    } catch {
      return null;
    }
  }

  startAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || this.ambientOscs.length > 0) return;

    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    this.ambientGain = gain;

    // Âm nền phòng trống + điện rè rất nhẹ
    const low = ctx.createOscillator();
    low.type = 'sine';
    low.frequency.value = 54;
    const lowGain = ctx.createGain();
    lowGain.gain.value = 0.08;
    low.connect(lowGain).connect(gain);

    const hum = ctx.createOscillator();
    hum.type = 'triangle';
    hum.frequency.value = 110;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.015;
    hum.connect(humGain).connect(gain);

    low.start();
    hum.start();
    this.ambientOscs = [low, hum];
    this.updateVolumes();
  }

  updateVolumes() {
    if (!this.ctx || !this.ambientGain) return;
    const s = this.getSettings();
    const target = this.mutedForEcho ? 0 : s.musicVolume * 0.25;
    this.ambientGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
  }

  muteAmbientForEcho(muted) {
    this.mutedForEcho = Boolean(muted);
    this.updateVolumes();
  }

  playClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = this.getSettings().sfxVolume * 0.18;
    if (vol <= 0.001) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  }

  playClockChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = this.getSettings().sfxVolume * 0.24;
    if (vol <= 0.001) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(605, ctx.currentTime + 1.1);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.3);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.35);
  }

  // Tiếng gõ giả của Khoa: 3 nhịp khô, đều, cố định một bên trái/phải
  playFakeKnock(panSide = -0.75) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = this.getSettings().sfxVolume * 0.34;
    if (vol <= 0.001) return;

    const panner = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = panSide;
      panner.connect(ctx.destination);
    }

    for (let i = 0; i < 3; i += 1) {
      const start = ctx.currentTime + i * 0.42;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(165, start);
      osc.frequency.exponentialRampToValueAtTime(70, start + 0.07);
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.08);
      osc.connect(gain);
      gain.connect(panner || ctx.destination);
      osc.start(start);
      osc.stop(start + 0.09);
    }
  }

  // Tiếng vọng thật 00:13: ngắt nhạc nền trước, âm rộng hai bên không hướng cố định
  playRealEcho() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = this.getSettings().voiceVolume * 0.28;
    if (vol <= 0.001) return;

    this.muteAmbientForEcho(true);
    const start = ctx.currentTime + 0.12;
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
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 2.05);
    }

    setTimeout(() => this.muteAmbientForEcho(false), 2400);
  }

  playCassetteClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = this.getSettings().sfxVolume * 0.25;
    if (vol <= 0.001) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 0.09);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.11);
  }

  playSwitchLever() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = this.getSettings().sfxVolume * 0.28;
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.14);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playTrainBrake() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = this.getSettings().sfxVolume * 0.18;
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(185, now + 1.15);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.3);
  }

  playRadioStatic() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = this.getSettings().voiceVolume * 0.16;
    if (vol <= 0.001) return;
    const length = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
  }
}
