// Helper đọc/ghi mỏng cho bản lưu & cài đặt Tập 1 bản 3D (tách khóa khỏi bản 2D).
import { SAVE_KEY_3D, SETTINGS_KEY_3D } from '../storage.js';
import { DEFAULT_SETTINGS, deserializeState, sanitizeSettings, serializeState } from '../state.js';

export { SAVE_KEY_3D, SETTINGS_KEY_3D };

export const DEFAULT_3D_SETTINGS = {
  ...DEFAULT_SETTINGS,
  subtitlesEnabled: true,
  reducedFlash: false,
  reducedShake: false,
  mouseSensitivity: 0.0022,
  fov: 55,
  headBobEnabled: true,
  qualityPreset: 'high',
};

function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
}

export function sanitize3dSettings(raw) {
  const base = sanitizeSettings(raw);
  let parsed = null;
  try {
    const candidate = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (candidate && typeof candidate === 'object') parsed = candidate;
  } catch {
    parsed = null;
  }

  const subtitlesEnabled =
    typeof parsed?.subtitlesEnabled === 'boolean' ? parsed.subtitlesEnabled : base.subtitles;
  const reducedFlash =
    typeof parsed?.reducedFlash === 'boolean' ? parsed.reducedFlash : base.reduceFlash;
  const reducedShake =
    typeof parsed?.reducedShake === 'boolean' ? parsed.reducedShake : base.reduceShake;

  return {
    ...base,
    subtitles: subtitlesEnabled,
    reduceFlash: reducedFlash,
    reduceShake: reducedShake,
    subtitlesEnabled,
    reducedFlash,
    reducedShake,
    mouseSensitivity: clampNumber(
      parsed?.mouseSensitivity,
      0.0006,
      0.006,
      DEFAULT_3D_SETTINGS.mouseSensitivity
    ),
    fov: clampNumber(parsed?.fov, 45, 75, DEFAULT_3D_SETTINGS.fov),
    headBobEnabled:
      typeof parsed?.headBobEnabled === 'boolean'
        ? parsed.headBobEnabled
        : DEFAULT_3D_SETTINGS.headBobEnabled,
    qualityPreset:
      parsed?.qualityPreset === 'high' || parsed?.qualityPreset === 'medium' || parsed?.qualityPreset === 'low'
        ? parsed.qualityPreset
        : DEFAULT_3D_SETTINGS.qualityPreset,
  };
}

function getDefaultStorage() {
  try {
    return typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null;
  } catch {
    return null;
  }
}

export function save3dState(state, serializeFn = serializeState, storage = getDefaultStorage()) {
  if (!storage) return false;
  try {
    storage.setItem(SAVE_KEY_3D, serializeFn(state));
    return true;
  } catch {
    return false;
  }
}

export function load3dState(deserializeFn = deserializeState, storage = getDefaultStorage()) {
  if (!storage) return null;
  try {
    return deserializeFn(storage.getItem(SAVE_KEY_3D));
  } catch {
    return null;
  }
}

export function clear3dState(storage = getDefaultStorage()) {
  if (!storage) return false;
  try {
    storage.removeItem(SAVE_KEY_3D);
    return true;
  } catch {
    return false;
  }
}

export function save3dSettings(settings, storage = getDefaultStorage()) {
  if (!storage) return false;
  try {
    storage.setItem(SETTINGS_KEY_3D, JSON.stringify(sanitize3dSettings(settings)));
    return true;
  } catch {
    return false;
  }
}

export function load3dSettings(storage = getDefaultStorage()) {
  if (!storage) return sanitize3dSettings(null);
  try {
    return sanitize3dSettings(storage.getItem(SETTINGS_KEY_3D));
  } catch {
    return sanitize3dSettings(null);
  }
}

export function clear3dSettings(storage = getDefaultStorage()) {
  if (!storage) return false;
  try {
    storage.removeItem(SETTINGS_KEY_3D);
    return true;
  } catch {
    return false;
  }
}
