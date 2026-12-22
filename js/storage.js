// Quản lý bản lưu tách biệt theo từng tập và cài đặt dùng chung (không phụ thuộc DOM).

export const EPISODE_IDS = ['ep1', 'ep2'];

export const EPISODE_CATALOG_IDS = ['ep1', 'ep2', 'ep3'];

export const EPISODE_SAVE_KEYS = {
  ep1: 'hoso13_ep1_save_v1',
  ep2: 'hoso13_ep2_save_v1',
};

export function getEpisode3Status(ep2Saved) {
  const unlockedByProgress = Boolean(ep2Saved?.flags?.submitted_final_deduction);
  if (unlockedByProgress) {
    return {
      playable: false,
      locked: false,
      unlockedByProgress: true,
      badgeText: 'Đã mở đầu mối',
      cardSubtitle: 'Đã đạt điều kiện Tập 2 • Đang triển khai',
      detailSummary: 'Đã hoàn tất điều kiện mở từ Tập 2 (đầu mối FM 91.3 • Kênh Đêm). Hồ sơ GDD & Kịch bản Tập 3 — Đài Khuya đã hoàn thiện; màn chơi tương tác đang được triển khai.',
      actionLabel: 'Đang triển khai Tập 3',
    };
  }
  return {
    playable: false,
    locked: true,
    unlockedByProgress: false,
    badgeText: 'Đang khóa',
    cardSubtitle: 'Khóa • Hoàn tất Tập 2 để mở',
    detailSummary: 'Tập 3 — Đài Khuya đang khóa. Điều kiện mở: hoàn tất kết luận cuối Tập 2 (Ga Bạch Liễu) để nhận đầu mối FM 91.3 • Kênh Đêm. (Hồ sơ thiết kế & kịch bản Tập 3 đã hoàn thiện; màn chơi đang được triển khai.)',
    actionLabel: 'Khóa — Hoàn tất Tập 2',
  };
}

export const SETTINGS_KEY = 'hoso13_ep1_settings_v1';
export const SAVE_KEY_3D = 'hoso13_ep1_3d_save_v1';
export const SETTINGS_KEY_3D = 'hoso13_ep1_3d_settings_v1';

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
