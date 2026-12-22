// Helper đọc/ghi mỏng cho bản lưu & cài đặt Tập 1 bản 3D (tách khóa khỏi bản 2D).
import { SAVE_KEY_3D, SETTINGS_KEY_3D } from '../storage.js';
import { deserializeState, sanitizeSettings, serializeState } from '../state.js';

export { SAVE_KEY_3D, SETTINGS_KEY_3D };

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
    storage.setItem(SETTINGS_KEY_3D, JSON.stringify(sanitizeSettings(settings)));
    return true;
  } catch {
    return false;
  }
}

export function load3dSettings(storage = getDefaultStorage()) {
  if (!storage) return sanitizeSettings(null);
  try {
    return sanitizeSettings(storage.getItem(SETTINGS_KEY_3D));
  } catch {
    return sanitizeSettings(null);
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
