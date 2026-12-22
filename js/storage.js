// Quản lý bản lưu tách biệt theo từng tập và cài đặt dùng chung (không phụ thuộc DOM).

export const EPISODE_IDS = ['ep1', 'ep2'];

export const EPISODE_SAVE_KEYS = {
  ep1: 'hoso13_ep1_save_v1',
  ep2: 'hoso13_ep2_save_v1',
};

export const SETTINGS_KEY = 'hoso13_ep1_settings_v1';

function getDefaultStorage() {
  try {
    return typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null;
  } catch {
    return null;
  }
}

export function getEpisodeSaveKey(episodeId) {
  return EPISODE_SAVE_KEYS[episodeId] || EPISODE_SAVE_KEYS.ep1;
}

export function saveEpisodeState(episodeId, state, serializeFn = JSON.stringify, storage = getDefaultStorage()) {
  if (!storage || !EPISODE_SAVE_KEYS[episodeId]) return false;
  try {
    storage.setItem(getEpisodeSaveKey(episodeId), serializeFn(state));
    return true;
  } catch {
    return false;
  }
}

export function loadEpisodeState(episodeId, deserializeFn, storage = getDefaultStorage()) {
  if (!storage || !EPISODE_SAVE_KEYS[episodeId]) return null;
  try {
    return deserializeFn(storage.getItem(getEpisodeSaveKey(episodeId)));
  } catch {
    return null;
  }
}

export function clearEpisodeState(episodeId, storage = getDefaultStorage()) {
  if (!storage || !EPISODE_SAVE_KEYS[episodeId]) return false;
  try {
    storage.removeItem(getEpisodeSaveKey(episodeId));
    return true;
  } catch {
    return false;
  }
}

export function getEpisodeSaveSummary(saved, { getChapter, scenes, totalEvidence, defaultSceneName }) {
  if (!saved || !saved.started) {
    return { hasSave: false, text: 'Chưa có bản lưu.' };
  }
  const ch = getChapter(saved);
  const sceneName = scenes[saved.scene]?.name || defaultSceneName;
  const doneSuffix = saved.screen === 'ending' ? ' • Đã kết thúc' : '';
  return {
    hasSave: true,
    chapter: ch,
    sceneName,
    evidenceCount: saved.evidence.length,
    text: `Chương ${ch} • ${sceneName} • ${saved.evidence.length}/${totalEvidence} vật chứng${doneSuffix}`,
  };
}
