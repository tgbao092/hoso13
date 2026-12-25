// Bộ điều khiển chính cho Hồ Sơ 13 — Tập 1: Nhà Hát Màn Đen.
import {
  CHAPTERS,
  CHARACTERS,
  DIALOGUES,
  EVIDENCE,
  EVIDENCE_BY_ID,
  HINTS,
  INTRO_TEXT,
  SCENES,
  SCENE_ORDER,
  TIMELINE_CARDS,
  TIMELINE_SLOTS,
} from './data.js';
import {
  SETTINGS_KEY,
  getEpisode3Status,
  getEpisodeSaveSummary,
  loadEpisodeState,
  saveEpisodeState,
} from './storage.js';
import { createEp2Controller } from './ep2/controller.js';
import {
  DEFAULT_SETTINGS,
  NOTE_CERTAINTY_LABELS,
  addEvidence,
  addNote,
  addTestimony,
  canConfrontHoa,
  canConfrontKhoa,
  canOpenDeductionBoard,
  canOpenHiddenDoor,
  canSubmitFinalDeduction,
  createInitialState,
  deserializeState,
  getActiveHintContext,
  getCurrentChapter,
  getDeductionBoardMissingSteps,
  getHiddenDoorMissingSteps,
  getSceneLockHint,
  isSceneUnlocked,
  sanitizeSettings,
  serializeState,
  upsertNote,
} from './state.js';
import {
  INVESTIGATOR_PORTRAIT_ASSET,
  getSceneImageSpec,
  renderEvidenceSvg,
  renderLegacySceneSvg,
  renderMapSvg,
  renderPortraitSvg,
  renderSceneSvg,
  renderTally13Svg,
  renderTitleBackdropSvg,
} from './art.js';
import {
  computeBubblePlacement,
  getDialogueAnchor,
  getTooltipEdgeClasses,
} from './ui-layout.js';
import { TheaterAudio } from './audio.js';
import {
  renderBlueprintPuzzle,
  renderCassettePuzzle,
  renderDeductionBoard,
  renderLightPuzzle,
  renderSoundComparePuzzle,
  renderTimelinePuzzle,
} from './puzzles.js';

const $ = (id) => document.getElementById(id);

const EP1_DEFAULT_ENDING = {
  kicker: 'KẾT THÚC TẬP 1 • HỒ SƠ MỞ',
  title: 'Nhà Hát Màn Đen — Hồ sơ đã khép một nửa',
  artifactTitle: 'Vé tàu: Vọng Lâm → Ga Bạch Liễu',
  artifactDesc: 'Ngày 14/11/2013 • Chuyến cuối • Ghế 13 • Tên hành khách bị cào mất.',
  artifactHook: '“Bạch Liễu… chuyến cuối… có một ghế không có tên.”',
  artifactNote: 'Góc vé có dấu <strong>13 nét gạch</strong> khắc thủ công — chưa giải thích được, không tự coi là dấu hiệu siêu nhiên. Chưa có bằng chứng xác nhận Phúc đã lên tàu. Hồ sơ tiếp theo mở tại <strong>Ga Bạch Liễu</strong>.',
  summaryItems: [
    '<strong>Khoa:</strong> Có lý do thật để tìm dấu vết Phúc trước đợt cải tạo, nhưng đã thao túng điều tra viên bằng tiếng gõ và dãy đèn giả — vẫn chịu trách nhiệm trong hồ sơ, không mặc định đáng tin.',
    '<strong>Hòa:</strong> Nỗi sợ năm 2013 giải thích vì sao bà bịt phòng 13 và sửa sơ đồ, nhưng không xóa trách nhiệm nói dối suốt 13 năm.',
    '<strong>Vân:</strong> Sửa lời khai sau khi đối chiếu lịch tập và ảnh đội diễn: nghe Phúc gọi (00:17), thấy vào phòng (00:20); không biết tên phòng hay chuyện xảy ra sau 00:26.',
    '<strong>Hiện tượng 00:13:</strong> Không do Khoa hay nguồn điện nhà hát tạo ra. Số phận Phúc tiếp tục để mở.',
  ],
  replayLabel: 'Chơi lại từ đầu',
  returnLabel: 'Quay lại nhà hát',
  nextEpisode: 'ep2',
  nextLabel: 'Sang Tập 2 — Ga Bạch Liễu',
};

const EPISODE_TITLE_META = {
  ep1: {
    kicker: 'HỒ SƠ 13 • TẬP 1',
    title: 'Nhà Hát Màn Đen',
    tagline: 'Mỗi đêm, đúng 00:13, nhà hát cũ bật đèn và phát lại một câu thoại từ buổi diễn cuối cách đây 13 năm.',
    label: 'Tập 1 — Nhà Hát Màn Đen',
  },
  ep2: {
    kicker: 'HỒ SƠ 13 • TẬP 2',
    title: 'Ga Bạch Liễu',
    tagline: 'Chuyến tàu cuối dừng ở sân ga dù không có trong lịch chạy. Vé ghế 13 của Phúc chưa từng được soát.',
    label: 'Tập 2 — Ga Bạch Liễu',
  },
  ep3: {
    kicker: 'HỒ SƠ 13 • TẬP 3',
    title: 'Đài Khuya',
    tagline: 'Đầu mối FM 91.3 • Kênh Đêm dẫn về phòng máy analog đã cắt điện lưới từ năm 2022.',
    label: 'Tập 3 — Đài Khuya',
  },
};

const EPISODE_META = {
  ep1: {
    kicker: 'HỒ SƠ 13 • TẬP 1',
    title: 'Nhà Hát Màn Đen',
    tagline: 'Mỗi đêm, đúng 00:13, nhà hát cũ bật đèn và phát lại một câu thoại từ buổi diễn cuối cách đây 13 năm.',
    introTag: '[rèm sân khấu kéo chậm • ba tiếng gõ vọng lại từ xa]',
    introText: INTRO_TEXT,
    introBtn: 'Bước vào sảnh nhà hát',
    defaultScene: 'foyer',
    echoScene: 'room13',
    echoFallbackScene: 'dressing',
    scenes: SCENES,
    sceneOrder: SCENE_ORDER,
    chapters: CHAPTERS,
    characters: CHARACTERS,
    totalEvidence: EVIDENCE.length,
    createInitialState,
    serializeState,
    deserializeState,
    getCurrentChapter,
    isSceneUnlocked,
    getSceneLockHint,
    canSubmitFinalDeduction,
    canOpenDeductionBoard,
    getDeductionBoardMissingSteps,
  },
};

const audio = new TheaterAudio(() => settings);
let activeEpisode = 'ep1';
let settings = loadSettings();
let state = createInitialState();
let echoInterval = null;
let toastTimer = null;
let dialogueQueue = [];
let dialogueDoneCallback = null;
let currentModalCloseCallback = null;
let activeDialogueSpeaker = null;
let armedHotspotId = null;

const ep2 = createEp2Controller({
  getState: () => state,
  showLine,
  playDialogue,
  showSubtitle,
  showToast,
  navigate,
  renderScene,
  saveGame,
  updateHud,
  openModal,
  closeModal,
  triggerFlash,
  triggerShake,
  audio,
  setScreen,
  maybeAutoSaveChapter,
  startEchoTimer,
  stopEchoTimer,
  mountInvestigatorCard,
});

function getEpConfig(epId = activeEpisode) {
  return epId === 'ep2' ? ep2 : EPISODE_META.ep1;
}

function isEp2() {
  return activeEpisode === 'ep2';
}

function initTitleBackdropFallback() {
  const wrap = $('title-backdrop');
  const img = $('title-backdrop-img');
  if (!wrap || !img) return;
  const swapToSvg = () => {
    wrap.innerHTML = renderTitleBackdropSvg();
  };
  img.addEventListener('error', swapToSvg, { once: true });
  if (img.complete && img.naturalWidth === 0) {
    swapToSvg();
  }
}

function mountPortrait(container, characterId, svgFn = renderPortraitSvg) {
  if (!container) return;
  if (characterId === 'investigator') {
    container.innerHTML = `<img class="portrait-img" src="${INVESTIGATOR_PORTRAIT_ASSET}" alt="" draggable="false">`;
    const img = container.querySelector('.portrait-img');
    img?.addEventListener(
      'error',
      () => {
        container.innerHTML = svgFn('investigator');
      },
      { once: true }
    );
    return;
  }
  container.innerHTML = svgFn(characterId);
}

function mountInvestigatorCard(container, subtitleText) {
  if (!container) return;
  const chars = getEpConfig().characters;
  const inv = chars.investigator || { name: 'Điều tra viên', role: 'Người được kho lưu trữ cử đến' };
  const card = document.createElement('div');
  card.className = 'notebook-investigator-card';
  card.innerHTML = `
    <div class="notebook-investigator-avatar" aria-hidden="true"></div>
    <div class="notebook-investigator-meta">
      <strong>${inv.name}</strong>
      <small>${inv.role}</small>
      <span>${subtitleText}</span>
    </div>`;
  mountPortrait(card.querySelector('.notebook-investigator-avatar'), 'investigator');
  container.prepend(card);
}

function selectEpisode(epId) {
  if (!EPISODE_TITLE_META[epId]) return;
  activeEpisode = epId;
  document.body.classList.toggle('episode-ep2', epId === 'ep2');
  document.body.classList.toggle('episode-ep3', epId === 'ep3');
  const meta = EPISODE_TITLE_META[epId];
  $('title-kicker').textContent = meta.kicker;
  $('title-heading').textContent = meta.title;
  $('title-tagline').textContent = meta.tagline;
  document.querySelectorAll('[data-episode]').forEach((btn) => {
    const active = btn.dataset.episode === epId;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  updateTitleSaveSummary();
}

function loadSettings() {
  try {
    return sanitizeSettings(localStorage.getItem(SETTINGS_KEY));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // bỏ qua khi localStorage bị hạn chế
  }
  applyVisualSettings();
  audio.updateVolumes();
}

function applyVisualSettings() {
  document.body.classList.toggle('reduce-flash', settings.reduceFlash);
  document.body.classList.toggle('reduce-shake', settings.reduceShake);
}

function saveGame(showMsg = false) {
  const cfg = getEpConfig();
  const ok = saveEpisodeState(activeEpisode, state, cfg.serializeState);
  if (showMsg) {
    showToast(ok ? 'Đã lưu hồ sơ cục bộ.' : 'Không thể ghi bản lưu trên trình duyệt này.');
  }
  updateTitleSaveSummary();
}

function loadSavedGame(epId = activeEpisode) {
  const cfg = getEpConfig(epId);
  return loadEpisodeState(epId, cfg.deserializeState);
}

function updateTitleSaveSummary() {
  const ep1Summary = getEpisodeSaveSummary(loadSavedGame('ep1'), {
    getChapter: getCurrentChapter,
    scenes: SCENES,
    totalEvidence: EVIDENCE.length,
    defaultSceneName: 'Sảnh',
  });
  const ep2Saved = loadSavedGame('ep2');
  const ep2Summary = getEpisodeSaveSummary(ep2Saved, {
    getChapter: ep2.getCurrentChapter,
    scenes: ep2.scenes,
    totalEvidence: ep2.totalEvidence,
    defaultSceneName: 'Sân ga Bạch Liễu',
  });
  const ep3Status = getEpisode3Status(ep2Saved);

  const ep1Label = $('ep-save-ep1');
  const ep2Label = $('ep-save-ep2');
  const ep3Label = $('ep-save-ep3');
  const ep3Badge = $('ep-badge-ep3');
  const ep3Card = $('ep-card-ep3');
  if (ep1Label) ep1Label.textContent = ep1Summary.text;
  if (ep2Label) ep2Label.textContent = ep2Summary.text;
  if (ep3Label) ep3Label.textContent = ep3Status.cardSubtitle;
  if (ep3Badge) ep3Badge.textContent = ep3Status.badgeText;
  if (ep3Card) ep3Card.classList.toggle('is-locked', ep3Status.locked);

  const btnContinue = $('btn-continue');
  const btnNewGame = $('btn-new-game');
  const summary = $('save-summary');

  if (activeEpisode === 'ep3') {
    btnContinue.disabled = true;
    btnNewGame.disabled = true;
    btnNewGame.textContent = ep3Status.actionLabel;
    summary.textContent = ep3Status.detailSummary;
    return;
  }

  btnNewGame.disabled = false;
  btnNewGame.textContent = 'Hồ sơ mới';
  const activeSummary = activeEpisode === 'ep2' ? ep2Summary : ep1Summary;
  btnContinue.disabled = !activeSummary.hasSave;
  summary.textContent = activeSummary.hasSave
    ? `Bản lưu gần nhất (${activeEpisode === 'ep2' ? 'Tập 2' : 'Tập 1'}): ${activeSummary.text}`
    : `Chưa có bản lưu cho ${EPISODE_TITLE_META[activeEpisode].label}.`;
}

function showToast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
}

function updateSubtitleOffset() {
  const bar = $('subtitle-bar');
  const bottom = document.querySelector('.bottom-overlay');
  if (!bar || bar.classList.contains('hidden')) return;
  const h = bottom ? Math.ceil(bottom.getBoundingClientRect().height) : 44;
  bar.style.bottom = `${h + 14}px`;
}

function showSubtitle(sourceTag, text) {
  const bar = $('subtitle-bar');
  if (!settings.subtitles) {
    bar.classList.add('hidden');
    return;
  }
  $('subtitle-source').textContent = sourceTag;
  $('subtitle-text').textContent = text;
  bar.classList.remove('hidden');
  updateSubtitleOffset();
}

function hideSubtitle() {
  $('subtitle-bar').classList.add('hidden');
}

function triggerFlash() {
  const ov = $('flash-overlay');
  ov.classList.remove('flash-run');
  void ov.offsetWidth;
  ov.classList.add('flash-run');
}

function triggerShake() {
  if (settings.reduceShake) return;
  const frame = document.querySelector('.stage-frame');
  if (!frame) return;
  frame.classList.remove('shake-run');
  void frame.offsetWidth;
  frame.classList.add('shake-run');
}

function setScreen(screenId) {
  state.screen = screenId;
  clearDialogueQueue();
  ['title-screen', 'intro-screen', 'game-screen', 'ending-screen'].forEach((id) => {
    $(id).classList.toggle('active', id === `${screenId}-screen`);
  });
  if (screenId !== 'game') {
    stopEchoTimer();
  }
  if (screenId === 'ending') {
    renderEnding();
  }
}

function clearDialogueQueue() {
  dialogueQueue = [];
  dialogueDoneCallback = null;
  hideDialogue();
}

function maybeAutoSaveChapter() {
  const ch = getEpConfig().getCurrentChapter(state);
  if (ch > state.lastAutoSaveChapter) {
    state.lastAutoSaveChapter = ch;
    saveGame(false);
    showToast(`Đã tự lưu — bước sang Chương ${ch}.`);
  }
}

function openModal(title, renderFn, onClose = null) {
  currentModalCloseCallback = onClose;
  $('modal-title').textContent = title;
  const body = $('modal-body');
  body.innerHTML = '';
  renderFn(body);
  $('modal-backdrop').classList.remove('hidden');
}

function closeModal() {
  $('modal-backdrop').classList.add('hidden');
  $('modal-body').innerHTML = '';
  if (currentModalCloseCallback) {
    const fn = currentModalCloseCallback;
    currentModalCloseCallback = null;
    fn();
  }
}

// --- Dialogue Engine (Floating Speech Bubbles) ---
function hideDialogue() {
  const bubble = $('dialogue-bubble');
  if (!bubble) return;
  bubble.classList.add('hidden');
  bubble.classList.remove('is-echo', 'tail-bottom', 'tail-left', 'tail-right', 'tail-none');
  $('dialogue-actions').innerHTML = '';
  activeDialogueSpeaker = null;
}

function positionDialogueBubble() {
  const bubble = $('dialogue-bubble');
  const stage = document.querySelector('.stage-frame');
  if (!bubble || !stage || !activeDialogueSpeaker || bubble.classList.contains('hidden')) return;

  const hud = document.querySelector('.top-hud');
  const bottom = document.querySelector('.bottom-overlay');
  const stageRect = stage.getBoundingClientRect();
  const hudRect = hud ? hud.getBoundingClientRect() : null;
  const bottomRect = bottom ? bottom.getBoundingClientRect() : null;
  const cfg = getEpConfig();
  const anchor = isEp2()
    ? ep2.getDialogueAnchor(state.scene, activeDialogueSpeaker, state)
    : getDialogueAnchor(state.scene, activeDialogueSpeaker, state);
  void cfg;

  const placement = computeBubblePlacement({
    stageRect,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    bubbleWidth: bubble.offsetWidth || 280,
    bubbleHeight: bubble.offsetHeight || 96,
    hudBottom: hudRect && hudRect.bottom > 0 ? hudRect.bottom : 52,
    bottomReserved: bottomRect && bottomRect.height > 0 ? bottomRect.height + 16 : 56,
    anchor,
  });

  bubble.style.left = `${Math.round(placement.left)}px`;
  bubble.style.top = `${Math.round(placement.top)}px`;
  bubble.style.setProperty('--tail-pos', `${Math.round(placement.tailPos)}px`);
  bubble.classList.remove('tail-bottom', 'tail-left', 'tail-right', 'tail-none');
  bubble.classList.add(`tail-${placement.tail}`);
}

function renderBubble(speakerId, text, actions = [], hintText = '') {
  const chars = getEpConfig().characters;
  const person = chars[speakerId] || chars.investigator;
  const bubble = $('dialogue-bubble');
  mountPortrait($('dialogue-portrait'), person.id, isEp2() ? ep2.renderPortraitSvg : renderPortraitSvg);
  $('dialogue-speaker').textContent = person.name;
  $('dialogue-role').textContent = person.role;
  $('dialogue-text').textContent = text;
  $('dialogue-hint').textContent = hintText;

  const actEl = $('dialogue-actions');
  actEl.innerHTML = '';
  actions.forEach(({ label, cls = 'btn-sm', onClick }) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `btn ${cls}`;
    b.textContent = label;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.playClick();
      onClick();
    });
    actEl.appendChild(b);
  });

  bubble.classList.toggle('is-echo', speakerId === 'echo' || speakerId === 'phuc');
  activeDialogueSpeaker = speakerId;
  bubble.classList.remove('hidden');
  positionDialogueBubble();
}

function showLine(speakerId, text, actions = []) {
  dialogueQueue = [];
  dialogueDoneCallback = null;
  renderBubble(
    speakerId,
    text,
    actions,
    actions.length ? 'Bấm bóng thoại để đóng' : 'Bấm hoặc chạm để đóng'
  );
}

function playDialogue(lines, onDone = null) {
  dialogueQueue = [...lines];
  dialogueDoneCallback = onDone;
  advanceDialogue();
}

function advanceDialogue() {
  if (dialogueQueue.length === 0) {
    const cb = dialogueDoneCallback;
    dialogueDoneCallback = null;
    hideDialogue();
    if (cb) cb();
    return;
  }
  const current = dialogueQueue.shift();
  const remaining = dialogueQueue.length;
  const hint = remaining > 0
    ? `Bấm để tiếp (${remaining} dòng nữa) ▸`
    : dialogueDoneCallback
      ? 'Bấm để tiếp ▸'
      : 'Bấm để đóng';
  renderBubble(current.speaker, current.text, [], hint);
}

function collectEvidence(id, toastText) {
  const added = addEvidence(state, id);
  const item = EVIDENCE_BY_ID[id];
  if (added) {
    showToast(toastText || `Đã lưu vật chứng: ${item.name}`);
    saveGame(false);
  }
  updateHud();
  return item;
}

// --- Hotspot definitions per scene ---
function getHotspots(sceneId) {
  const f = state.flags;
  const has = (id) => state.evidence.includes(id);

  switch (sceneId) {
    case 'exterior':
      return [
        {
          id: 'ext_sign',
          label: 'Bảng hiệu nhà hát',
          x: 50,
          y: 35,
          w: 36,
          h: 16,
          done: false,
          onClick: () => {
            showLine('investigator', 'Nhà hát Màn Đen đóng cửa sau đêm mất điện 13 phút đêm 14 rạng sáng 15/11/2013. Sắp được cải tạo vào tuần tới.');
          },
        },
        ...(f.found_train_ticket
          ? [
              {
                id: 'ext_bachlieu',
                label: 'Hướng Ga Bạch Liễu',
                x: 77,
                y: 58,
                w: 18,
                h: 18,
                echo: true,
                done: f.submitted_final_deduction,
                onClick: () => {
                  const unlocked = canOpenDeductionBoard(state);
                  showLine(
                    'investigator',
                    unlocked
                      ? 'Đường ray cũ dẫn về Ga Bạch Liễu — nơi vé tàu ghế 13 của Phúc hướng tới. Bảng suy luận cuối tập đã mở.'
                      : 'Đường ray cũ dẫn về Ga Bạch Liễu — nơi vé tàu ghế 13 của Phúc hướng tới. Hãy hoàn tất điều tra để mở Bảng suy luận cuối tập.',
                    unlocked ? [{ label: 'Mở Bảng suy luận', cls: 'btn-sm btn-accent', onClick: openDeductionModal }] : []
                  );
                },
              },
            ]
          : []),
      ];

    case 'foyer':
      return [
        {
          id: 'foyer_clock',
          label: 'Đồng hồ 00:13',
          x: 50,
          y: 16,
          w: 11,
          h: 18,
          done: f.inspected_clock,
          onClick: () => {
            audio.playClockChime();
            state.flags.inspected_clock = true;
            collectEvidence('ev_clock');
            addNote(state, 'note_clock', 'Đồng hồ sảnh dừng đúng 00:13. Không có dấu tháo kim hay chỉnh gần đây.', 'Thời gian');
            showSubtitle('[âm thanh đồng hồ]', 'Đồng hồ kêu một tiếng khô khốc dù kim không hề nhúc nhích.');
            showLine('investigator', 'Kim dừng đúng 00:13, trùng thời điểm mất điện năm 2013. Trước đó, đồng hồ vừa kêu một tiếng dù kim không chạy.');
            renderScene();
          },
        },
        {
          id: 'foyer_khoa',
          label: 'Khoa',
          x: 32,
          y: 55,
          w: 11,
          h: 42,
          done: f.talked_to_khoa && f.confronted_khoa,
          onClick: handleKhoaClick,
        },
        {
          id: 'foyer_ticket',
          label: 'Quầy vé & Sơ đồ',
          x: 76,
          y: 52,
          w: 18,
          h: 34,
          done: has('ev_current_plan'),
          onClick: () => {
            state.flags.checked_ticket_desk = true;
            collectEvidence('ev_current_plan');
            addNote(state, 'note_current_plan', 'Trên quầy vé có vết hình chữ nhật của tấm bảng bị lấy đi. Sơ đồ hiện tại chỉ có 12 phòng hóa trang (12,8 m).', 'Hồ sơ');
            showLine('investigator', 'Bụi trên quầy vé hằn một vết hình chữ nhật như tấm bảng cũ bị lấy đi. Sơ đồ hiện hành chỉ ghi 12 phòng hóa trang.');
            renderScene();
          },
        },
        {
          id: 'foyer_notice',
          label: 'Bảng thông báo',
          x: 13,
          y: 36,
          w: 16,
          h: 32,
          done: f.checked_notice_board,
          onClick: () => {
            state.flags.checked_notice_board = true;
            addNote(state, 'note_renovation', 'Tờ giấy cải tạo Nhà Hát Màn Đen đề ngày tuần tới.', 'Bối cảnh');
            showLine('investigator', 'Thông báo cải tạo đề ngày tuần tới. Nếu không kiểm tra ngay, dấu vết sau bức tường sẽ biến mất.');
            renderScene();
          },
        },
      ];

    case 'auditorium':
      return [
        {
          id: 'aud_stage',
          label: 'Sân khấu',
          x: 50,
          y: 38,
          w: 32,
          h: 32,
          echo: true,
          done: f.heard_first_echo,
          onClick: () => {
            state.flags.heard_first_echo = true;
            state.flags.inspected_stage_sound = true;
            audio.playRealEcho();
            triggerFlash();
            triggerShake();
            showSubtitle('[tiếng vọng không rõ nguồn]', 'Ba tiếng gõ vang rộng, không xác định được hướng — “Cảnh cuối… bắt đầu.”');
            addNote(state, 'note_first_echo', 'Ba tiếng gõ lan rộng, không xác định được hướng, khác hẳn loa sảnh. Đèn sân khấu tự sáng hai giây dù không thấy người điều khiển — chưa rõ nguồn.', 'Tiếng vọng', 'unknown');
            showLine('echo', '“Cảnh cuối… bắt đầu.” (Đèn sân khấu sáng hai giây rồi tắt. Không có bóng người nào trên sân khấu.)', [
              { label: 'So sánh âm thanh', cls: 'btn-sm btn-primary', onClick: openSoundCompareModal },
            ]);
            renderScene(true);
            saveGame(false);
          },
        },
        {
          id: 'aud_curtain',
          label: 'Rèm trái & Dây loa',
          x: 20,
          y: 52,
          w: 13,
          h: 34,
          done: f.found_speaker_wire,
          onClick: () => {
            state.flags.checked_curtain = true;
            state.flags.found_speaker_wire = true;
            audio.playFakeKnock(-0.8);
            showSubtitle('[loa sau rèm]', 'Ba tiếng gõ khô, đều nhau phát cố định từ phía rèm trái.');
            collectEvidence('ev_speaker_wire');
            addNote(state, 'note_speaker_wire', 'Dây điện mới sau rèm trái dẫn tới chiếc loa nhỏ trong hộp đạo cụ, phát ba tiếng gõ khô, đều, cố định một hướng.', 'Thiết bị hiện trường', 'confirmed');
            showLine('investigator', 'Bụi dưới rèm trái có vệt kéo mới. Lần theo sợi dây điện mới dọc rèm thấy dẫn thẳng ra hộp đạo cụ ở hậu trường.', [
              { label: 'So sánh loa giả & tiếng vọng', cls: 'btn-sm btn-primary', onClick: openSoundCompareModal },
            ]);
            renderScene();
          },
        },
        {
          id: 'aud_seat4',
          label: 'Hàng ghế 4',
          x: 39,
          y: 82,
          w: 12,
          h: 14,
          done: has('ev_program'),
          onClick: () => {
            const ev = collectEvidence('ev_program');
            addNote(state, 'note_program', 'Đêm diễn cuối: hạ màn 23:58. Ghi chú lề: “ánh trăng / cửa mở / còi tàu / cắt toàn bộ”.', 'Sân khấu');
            showLine('investigator', ev.text);
            renderScene();
          },
        },
        {
          id: 'aud_wing',
          label: 'Lối cánh gà → Hậu trường',
          x: 89,
          y: 50,
          w: 12,
          h: 26,
          done: f.unlocked_backstage,
          onClick: () => {
            if (!f.talked_to_khoa || !f.heard_first_echo) {
              showLine('investigator', 'Cửa hậu trường còn khóa. Cần nói chuyện với Khoa ở Sảnh và kiểm tra Sân khấu trước.');
              return;
            }
            if (!f.unlocked_backstage) {
              state.flags.unlocked_backstage = true;
              addNote(state, 'note_backstage_open', 'Dùng chìa khóa khu công cộng Khoa đã đưa trước đó để mở lối hậu trường, văn phòng, phòng hóa trang và phòng điều khiển.', 'Tiến trình');
              showToast('Đã mở khu Hậu trường, Văn phòng, Phòng hóa trang & Điều khiển.');
              maybeAutoSaveChapter();
            }
            navigate('backstage');
          },
        },
      ];

    case 'backstage':
      return [
        {
          id: 'bs_propbox',
          label: 'Hộp đạo cụ & Dấu bụi',
          x: 19,
          y: 59,
          w: 18,
          h: 24,
          done: has('ev_prop_dust'),
          onClick: () => {
            state.flags.inspected_prop_box = true;
            state.flags.found_speaker_wire = true;
            audio.playFakeKnock(0.75);
            showSubtitle('[loa sau rèm]', 'Ba tiếng gõ khô, đều phát từ chiếc loa giấu trong hộp đạo cụ.');
            collectEvidence('ev_prop_dust');
            collectEvidence('ev_speaker_wire');
            addNote(state, 'note_prop_box', 'Trong hộp đạo cụ có loa nhỏ nối dây ra rèm trái. Trên nóc tủ có một vệt vuông sạch bụi.', 'Thiết bị hiện trường');
            showLine('investigator', 'Trên tủ đạo cụ có dấu bụi mới. Bên trong hộp có loa nhỏ nối thẳng sang sợi dây sau rèm trái.', [
              { label: 'Mở bảng so sánh âm thanh', cls: 'btn-sm btn-primary', onClick: openSoundCompareModal },
            ]);
            renderScene();
          },
        },
        {
          id: 'bs_keycabinet',
          label: 'Tủ giao chìa khóa',
          x: 38,
          y: 39,
          w: 13,
          h: 36,
          done: has('ev_key_log'),
          onClick: () => {
            collectEvidence('ev_key_log');
            addNote(state, 'note_key_log', 'Sổ giao chìa ghi Khoa ký mượn chìa khu sân khấu và phòng điều khiển vào các tối 07/11, 10/11 và 13/11/2026.', 'Hồ sơ lưu trữ');
            showLine('investigator', 'Sổ giao chìa ghi Khoa ký mượn chìa khu sân khấu và phòng điều khiển vào nhiều tối trong tuần này.');
            renderScene();
          },
        },
        {
          id: 'bs_storage',
          label: 'Kho hậu trường',
          x: 59,
          y: 44,
          w: 15,
          h: 36,
          done: has('ev_khoa_note'),
          onClick: () => {
            if (!f.confronted_khoa) {
              showLine('investigator', 'Kho hậu trường đang khóa. Chỉ Khoa mới có chìa — cần thu đủ dây loa, bộ hẹn giờ và sổ chìa khóa để đối chất anh ta.');
              return;
            }
            const ev = collectEvidence('ev_khoa_note');
            addNote(state, 'note_khoa_note', 'Ghi chú của Khoa: làm tiếng gõ giả để có người mở căn phòng về Phúc.', 'Hồ sơ lưu trữ');
            showLine('investigator', `Ghi chú trong kho: “${ev.text}”`);
            renderScene();
          },
        },
        {
          id: 'bs_wall_speaker',
          label: 'Loa tường',
          x: 86,
          y: 22,
          w: 11,
          h: 14,
          done: f.inspected_wall_speaker,
          onClick: () => {
            state.flags.inspected_wall_speaker = true;
            showLine('investigator', 'Hệ thống loa tường cũ vẫn còn ngắt nguồn. Tiếng gõ hiện tại không phát từ đây.', [
              { label: 'Bảng phân biệt âm thanh', cls: 'btn-sm btn-primary', onClick: openSoundCompareModal },
              { label: 'Vào Phòng điều khiển', cls: 'btn-sm', onClick: () => navigate('booth') },
            ]);
            renderScene();
          },
        },
      ];

    case 'booth':
      return [
        {
          id: 'bt_console',
          label: f.solved_light_sequence ? 'Bàn đèn cue (Đã mở)' : 'Bàn đèn cue (Câu đố)',
          x: 40,
          y: 71,
          w: 32,
          h: 15,
          done: f.solved_light_sequence,
          onClick: openLightPuzzleModal,
        },
        {
          id: 'bt_timer',
          label: 'Bộ hẹn giờ sau bàn',
          x: 71,
          y: 70,
          w: 16,
          h: 16,
          done: has('ev_timer'),
          onClick: () => {
            collectEvidence('ev_timer');
            addNote(state, 'note_timer', 'Bộ hẹn giờ điện tử gắn sau bàn điều khiển, trên bề mặt còn dấu tay lau bụi mới.', 'Thiết bị hiện trường');
            showLine('investigator', 'Phía sau bàn điều khiển có bộ hẹn giờ mới được lau bụi.');
            renderScene();
          },
        },
        {
          id: 'bt_power',
          label: 'Phiếu kiểm tra điện',
          x: 28,
          y: 47,
          w: 14,
          h: 20,
          done: has('ev_power_check'),
          onClick: () => {
            collectEvidence('ev_power_check');
            addNote(state, 'note_power', 'Phiếu kiểm tra xác nhận nguồn khu sân khấu đã ngắt khi đèn lúc 00:13 vẫn bật hai giây.', 'Kỹ thuật');
            showLine('investigator', 'Phiếu kiểm tra ghi rõ cầu dao sân khấu đã bị ngắt hoàn toàn, nhưng ánh đèn lúc 00:13 vẫn sáng trong hai giây.');
            renderScene();
          },
        },
        {
          id: 'bt_drawer',
          label: 'Ngăn bàn cue',
          x: 42,
          y: 85,
          w: 18,
          h: 10,
          done: f.inspected_light_log,
          onClick: () => {
            if (!f.solved_light_sequence) {
              showLine('investigator', 'Ngăn cue đang khóa. Hãy giải chuỗi 4 tín hiệu ánh sáng trên bàn đèn cue.');
              return;
            }
            state.flags.inspected_light_log = true;
            const ev = collectEvidence('ev_light_log');
            showLine('investigator', `Nhật ký ánh sáng: ${ev.text}`);
            renderScene();
          },
        },
      ];

    case 'dressing':
      return [
        {
          id: 'dr_photo',
          label: 'Ảnh đội diễn',
          x: 39,
          y: 53,
          w: 10,
          h: 14,
          done: has('ev_cast_photo'),
          onClick: () => {
            collectEvidence('ev_cast_photo');
            addNote(state, 'note_cast_photo', 'Trong ảnh sau buổi diễn, Phúc đứng cạnh gương nứt chéo; Vân còn đứng sát cánh gà.', 'Nhân chứng');
            showLine('investigator', 'Phúc đứng cạnh đúng chiếc gương nứt hình chéo này. Phía sau, Vân vẫn mặc áo diễn cạnh cánh gà.');
            renderScene();
          },
        },
        {
          id: 'dr_schedule',
          label: 'Lịch tập có chữ Vân',
          x: 70,
          y: 55,
          w: 12,
          h: 14,
          done: has('ev_rehearsal_schedule'),
          onClick: () => {
            collectEvidence('ev_rehearsal_schedule');
            addNote(state, 'note_schedule', 'Tờ lịch tập đêm 14 rạng sáng 15/11/2013 có chữ ký nháy của Vân bên cạnh mốc 00:10.', 'Nhân chứng');
            showLine('investigator', 'Lịch tập ghi tên Vân lúc 00:10. Có thể gọi bà ấy qua điện thoại trong Văn phòng giám đốc.', [
              { label: 'Sang Văn phòng', cls: 'btn-sm btn-primary', onClick: () => navigate('office') },
            ]);
            maybeAutoSaveChapter();
            renderScene();
          },
        },
        {
          id: 'dr_mirror',
          label: f.opened_hidden_door ? 'Lối vào Phòng 13 (00:13)' : 'Chiếc gương nứt',
          x: 51,
          y: 36,
          w: 22,
          h: 34,
          echo: f.opened_hidden_door || f.solved_blueprint_puzzle,
          done: f.opened_hidden_door && f.found_phuc_tape && f.found_train_ticket,
          onClick: handleMirrorClick,
        },
        {
          id: 'dr_wall',
          label: 'Đối chiếu bản vẽ tường',
          x: 86,
          y: 36,
          w: 14,
          h: 28,
          done: f.solved_blueprint_puzzle,
          onClick: () => {
            if (!f.found_old_plan) {
              showLine('investigator', 'Bức tường này có vẻ dày hơn bản vẽ hiện tại. Cần tìm Bản vẽ cũ năm 2009 trong Văn phòng giám đốc.');
              return;
            }
            openBlueprintModal();
          },
        },
      ];

    case 'office':
      return [
        {
          id: 'of_hoa',
          label: 'Bà Hòa',
          x: 55,
          y: 51,
          w: 12,
          h: 28,
          done: f.confronted_hoa,
          onClick: handleHoaClick,
        },
        {
          id: 'of_plan',
          label: 'Bản vẽ cũ (2009)',
          x: 42,
          y: 63,
          w: 14,
          h: 14,
          done: f.found_old_plan,
          onClick: () => {
            state.flags.found_old_plan = true;
            const ev = collectEvidence('ev_old_plan');
            addNote(state, 'note_old_plan', 'Bản vẽ cũ có 13 phòng hóa trang, hành lang dài 16 m (bản mới 12,8 m).', 'Hồ sơ');
            showLine('investigator', ev.text, [
              { label: 'Mở câu đố căn bản vẽ', cls: 'btn-sm btn-primary', onClick: openBlueprintModal },
            ]);
            maybeAutoSaveChapter();
            renderScene();
          },
        },
        {
          id: 'of_cabinet',
          label: 'Tủ hồ sơ niêm phong',
          x: 22,
          y: 38,
          w: 18,
          h: 38,
          done: f.found_hhoa_letter && has('ev_seal_record'),
          onClick: () => {
            state.flags.found_hhoa_letter = true;
            const letter = collectEvidence('ev_hoa_letter');
            collectEvidence('ev_seal_record');
            addNote(state, 'note_hoa_letter', 'Hòa ký lệnh xây kín cửa phụ sau phòng hóa trang và xóa ký hiệu phòng 13 khỏi hồ sơ công khai.', 'Hồ sơ lưu trữ');
            showLine('investigator', `Thư của Hòa: “${letter.text}”`);
            renderScene();
          },
        },
        {
          id: 'of_phone',
          label: f.van_arrived ? 'Gọi lại bà Vân' : 'Điện thoại cũ (bà Vân)',
          x: 68,
          y: 56,
          w: 10,
          h: 14,
          done: f.interviewed_van_again,
          onClick: handleVanClick,
        },
        ...(f.van_arrived
          ? [
              {
                id: 'of_van',
                label: 'Bà Vân',
                x: 82,
                y: 52,
                w: 11,
                h: 46,
                done: f.interviewed_van_again,
                onClick: handleVanClick,
              },
            ]
          : []),
      ];

    case 'room13':
      return [
        {
          id: 'r13_mic',
          label: 'Micro không cắm điện',
          x: 39,
          y: 55,
          w: 10,
          h: 18,
          echo: true,
          done: f.inspected_unplugged_mic,
          onClick: () => {
            state.flags.inspected_unplugged_mic = true;
            showSubtitle('[tiếng vọng không rõ nguồn]', 'Không có dây nguồn hay pin — tiếng nói vẫn đi qua đường liên lạc.');
            addNote(state, 'note_mic', 'Micro trong Phòng 13 không cắm dây nguồn hay gắn pin, nhưng âm thanh vẫn đi qua đường liên lạc lúc 00:13.', 'Phòng 13', 'unknown');
            showLine('investigator', 'Chiếc micro đặt trên bàn không hề cắm điện. Vậy mà tiếng gọi lúc 00:13 vẫn vang lên.');
            renderScene();
          },
        },
        {
          id: 'r13_tape',
          label: 'Cuộn băng của Phúc',
          x: 57,
          y: 61,
          w: 11,
          h: 12,
          echo: true,
          done: f.found_phuc_tape,
          onClick: () => {
            state.flags.found_phuc_tape = true;
            audio.playCassetteClick();
            collectEvidence('ev_phuc_tape');
            showSubtitle('[băng cassette]', 'Cuộn băng đề chữ “PHÚC • 2013”. Lắp vào máy phát để ghép lại các đoạn ghi âm.');
            addNote(state, 'note_tape_found', 'Tìm thấy băng ghi âm của Phúc trên bàn phòng 13.', 'Phòng 13');
            showLine('investigator', 'Tìm thấy cuộn băng của Phúc.', [
              { label: 'Lắp băng vào máy cassette', cls: 'btn-sm btn-accent', onClick: openCassetteModal },
            ]);
            maybeAutoSaveChapter();
            renderScene();
          },
        },
        {
          id: 'r13_ticket',
          label: 'Vé tàu dưới bàn',
          x: 59,
          y: 79,
          w: 11,
          h: 12,
          echo: true,
          done: f.found_train_ticket,
          onClick: () => {
            state.flags.found_train_ticket = true;
            const ev = collectEvidence('ev_train_ticket');
            addNote(state, 'note_ticket', 'Vé tàu Vọng Lâm → Bạch Liễu (14/11/2013, chuyến cuối, ghế 13), tên hành khách bị cào mất, góc vé khắc thủ công 13 nét gạch song song.', 'Phòng 13', 'unknown');
            showLine('investigator', ev.text);
            maybeAutoSaveChapter();
            renderScene();
          },
        },
        {
          id: 'r13_chalk',
          label: 'Vệt phấn trắng',
          x: 77,
          y: 74,
          w: 18,
          h: 16,
          echo: true,
          done: has('ev_chalk_marks'),
          onClick: () => {
            const ev = collectEvidence('ev_chalk_marks');
            addNote(state, 'note_chalk', ev.text, 'Phòng 13');
            showLine('investigator', ev.text);
            renderScene();
          },
        },
        {
          id: 'r13_leave',
          label: state.echoBeat >= 3 ? 'Thoát qua khe tiếng vọng' : 'Quay lại Phòng hóa trang',
          x: 13,
          y: 45,
          w: 16,
          h: 46,
          done: false,
          onClick: () => leaveRoom13('Bạn đã rời khỏi tiếng vọng 00:13 an toàn. Có thể quay lại bất cứ lúc nào từ gương nứt.'),
        },
      ];

    default:
      return [];
  }
}

// --- Character interaction handlers ---
function handleKhoaClick() {
  if (!state.flags.talked_to_khoa) {
    playDialogue(DIALOGUES.khoa_intro, () => {
      state.flags.talked_to_khoa = true;
      addNote(state, 'note_khoa_intro', 'Khoa đưa chìa khóa khu công cộng, nói lo đợt cải tạo tuần tới sẽ xóa dấu vết của Phúc. (Lời khai ban đầu — cần kiểm chứng độc lập.)', 'Lời khai', 'testimony');
      addTestimony(state, 'test_khoa_1', 'Khoa', 'Nói nghe ba tiếng gõ và giọng nói lúc nửa đêm, không tìm ra nguồn.');
      showToast('Nhận chìa khóa khu công cộng từ Khoa.');
      showLine('khoa', 'Khán phòng đã mở. Trước khi bạn vào trong, chiếc đồng hồ ở sảnh vừa kêu một tiếng.', [
        { label: 'Vào Khán phòng', cls: 'btn-sm btn-primary', onClick: () => navigate('auditorium') },
      ]);
      saveGame(false);
      renderScene();
    });
    return;
  }

  if (canConfrontKhoa(state) && !state.flags.confronted_khoa) {
    playDialogue(DIALOGUES.khoa_confront, () => {
      state.flags.confronted_khoa = true;
      addTestimony(
        state,
        'test_khoa_1',
        'Khoa',
        'Thú nhận dàn dựng ba tiếng gõ và dãy đèn đầu để ép bên lưu trữ tới trước đợt cải tạo. Vẫn phải chịu trách nhiệm thao túng hiện trường; khẳng định không tạo tiếng vọng 00:13.',
        true
      );
      upsertNote(state, 'note_khoa_confess', 'Khoa thú nhận dựng tiếng gõ và dãy đèn đầu (hồ sơ ghi nhận trách nhiệm, không mặc định đáng tin). Phần tiếng vọng 00:13 vẫn chưa được giải thích bằng thiết bị của Khoa.', 'Lời khai', 'testimony');
      showToast('Khoa giao chìa khóa Kho hậu trường.');
      maybeAutoSaveChapter();
      renderScene();
    });
    return;
  }

  const actions = [];
  if (state.evidence.includes('ev_speaker_wire')) {
    actions.push({ label: 'So sánh loa giả & tiếng vọng', cls: 'btn-sm btn-primary', onClick: openSoundCompareModal });
  }
  if (!state.flags.confronted_khoa) {
    actions.push({
      label: 'Đối chất Khoa',
      cls: 'btn-sm btn-accent',
      onClick: () => {
        showLine('investigator', 'Cần thu đủ 3 vật chứng trước khi đối chất Khoa: Dây loa sau rèm, Bộ hẹn giờ (phòng điều khiển) và Sổ giao chìa khóa (hậu trường).');
      },
    });
  }
  showLine(
    'khoa',
    state.flags.confronted_khoa
      ? '“Tôi đã rút nguồn loa và nhận phần dàn dựng trong hồ sơ. Phần còn lại lúc 00:13 không phải do tôi tạo ra — bạn cứ tự đối chiếu bằng vật chứng.”'
      : '“Tôi đã giao chìa khóa khu công cộng rồi. Bạn cứ tự kiểm tra quanh nhà hát.”',
    actions
  );
}

function handleHoaClick() {
  if (!state.flags.talked_to_hoa) {
    playDialogue(DIALOGUES.hoa_first, () => {
      state.flags.talked_to_hoa = true;
      addTestimony(state, 'test_hoa_1', 'Hòa', 'Khai đêm 14 rạng sáng 15/11/2013 chỉ là sự cố điện và Phúc rời thị trấn trước khi mất điện.');
      maybeAutoSaveChapter();
      renderScene();
    });
    return;
  }

  const actions = [];
  if (state.flags.found_old_plan) {
    actions.push({
      label: 'Hỏi về bản vẽ cũ (phòng 13)',
      cls: 'btn-sm',
      onClick: () => playDialogue(DIALOGUES.hoa_old_plan),
    });
  }
  if (state.flags.found_hhoa_letter) {
    actions.push({
      label: 'Hỏi về thư niêm phong',
      cls: 'btn-sm',
      onClick: () => playDialogue(DIALOGUES.hoa_letter),
    });
  }
  if (canConfrontHoa(state) && !state.flags.confronted_hoa) {
    actions.push({
      label: 'Buộc Hòa đối chất',
      cls: 'btn-sm btn-accent',
      onClick: () => {
        playDialogue(DIALOGUES.hoa_confront, () => {
          state.flags.confronted_hoa = true;
          addTestimony(
            state,
            'test_hoa_1',
            'Hòa',
            'Thừa nhận nghe giọng nói qua đường liên lạc khi nguồn tắt, bịt phòng 13 và sửa hồ sơ vì sợ. Nỗi sợ không xóa trách nhiệm che giấu suốt 13 năm. Không biết về vé tàu.',
            true
          );
          upsertNote(state, 'note_hoa_confront', 'Hòa đối diện hậu quả việc sửa hồ sơ và giấu khu vực bịt kín trước đợt cải tạo. Nỗi sợ năm 2013 giải thích động cơ, không miễn trách nhiệm.', 'Lời khai', 'testimony');
          updateHud();
          if (canOpenDeductionBoard(state)) {
            showToast('Đã hoàn tất điều tra! Bảng suy luận cuối tập đã mở.');
          } else {
            const missing = getDeductionBoardMissingSteps(state);
            showToast(`Đã đối chất bà Hòa! Hoàn tất thêm để mở Bảng suy luận: ${missing.join('; ')}.`);
          }
          saveGame(false);
          renderScene();
        });
      },
    });
  } else if (state.flags.confronted_hoa) {
    if (canOpenDeductionBoard(state)) {
      actions.push({ label: 'Mở Bảng suy luận', cls: 'btn-sm btn-accent', onClick: openDeductionModal });
    } else if (!state.flags.solved_tape && state.flags.found_phuc_tape) {
      actions.push({ label: 'Lắp băng cassette', cls: 'btn-sm btn-primary', onClick: openCassetteModal });
    } else if (!state.flags.solved_timeline) {
      actions.push({ label: 'Mở Dòng thời gian', cls: 'btn-sm btn-primary', onClick: openTimelineModal });
    }
  }

  showLine(
    'hoa',
    state.flags.confronted_hoa
      ? '“Tôi đã chọn nói dối vì sợ cánh cửa ấy mở lại, và tôi chịu trách nhiệm về việc sửa hồ sơ. Tôi thực sự không biết Phúc có vé tàu đi Bạch Liễu.”'
      : '“Tôi không nói thêm khi bên lưu trữ chưa đưa đủ chứng cứ.”',
    actions
  );
}

function handleVanClick() {
  const hasSchedule = state.evidence.includes('ev_rehearsal_schedule');
  const hasPhoto = state.evidence.includes('ev_cast_photo');

  if (!state.flags.talked_to_van_phone) {
    const firstLines = hasSchedule ? DIALOGUES.van_first : DIALOGUES.van_first_no_schedule;
    playDialogue(firstLines, () => {
      state.flags.talked_to_van_phone = true;
      addTestimony(
        state,
        'test_van_1',
        'Vân',
        hasSchedule
          ? 'Lời khai đầu: nói rời trước nửa đêm; khi nghe nhắc lịch tập 00:10 thì nói chỉ ở lại lấy áo khoác.'
          : 'Lời khai đầu: nói đã rời nhà hát trước nửa đêm và chỉ nghe loáng thoáng tiếng gọi nghĩ từ loa.'
      );
      if (hasSchedule) {
        state.flags.van_arrived = true;
        showToast('Sau khi nghe nhắc lịch tập, bà Vân đồng ý đến nhà hát.');
      }
      saveGame(false);
      renderScene();
    });
    return;
  }

  if (hasSchedule && !state.flags.van_arrived) {
    state.flags.van_arrived = true;
    showToast('Bạn gọi lại bằng lịch tập lúc 00:10 — bà Vân đã tới văn phòng.');
    renderScene();
  }

  if (hasSchedule && hasPhoto && !state.flags.interviewed_van_again) {
    playDialogue(DIALOGUES.van_confront, () => {
      state.flags.interviewed_van_again = true;
      addTestimony(
        state,
        'test_van_1',
        'Vân',
        'Sửa lời khai từ lịch tập 00:10 và ảnh đội diễn: nghe Phúc gọi (~00:17), thấy Phúc bước qua cánh cửa lạ (~00:20). Không biết tên phòng, không thấy bên trong và không biết chuyện sau 00:26.',
        true
      );
      upsertNote(state, 'note_van_revised', 'Vân phân biệt rõ: nghe gọi khoảng 00:17, thấy Phúc qua cánh cửa khoảng 00:20. Giới hạn trí nhớ: không biết tên phòng hay số phận Phúc sau 00:26.', 'Lời khai', 'testimony');
      showToast('Đã có lời khai sửa đổi của Vân về Phúc và phòng 13!');
      saveGame(false);
      renderScene();
    });
    return;
  }

  if (state.flags.interviewed_van_again) {
    showLine('van', '“Tôi chỉ biết cánh cửa đóng lại lúc 00:20, rồi 00:26 điện sáng lên. Phúc không quay ra.”');
    return;
  }

  showLine('investigator', 'Cần cả Lịch tập có chữ Vân và Ảnh đội diễn (ở Phòng hóa trang) để thuyết phục bà Vân nói sự thật.');
}

function handleMirrorClick() {
  if (!state.flags.found_old_plan) {
    showLine('investigator', 'Một chiếc gương cũ có vết nứt hình chéo. Sau bức tường có vẻ còn khoảng trống — cần Bản vẽ cũ trong Văn phòng giám đốc.');
    return;
  }
  if (!state.flags.solved_blueprint_puzzle) {
    openBlueprintModal();
    return;
  }
  if (!canOpenHiddenDoor(state)) {
    const missing = getHiddenDoorMissingSteps(state);
    showLine('investigator', `Vết nứt nằm sau mặt kính, nhưng chưa thể mở lối 00:13. Còn thiếu: ${missing.join('; ')}.`);
    return;
  }

  if (!state.flags.opened_hidden_door) {
    state.flags.opened_hidden_door = true;
    state.flags.inspected_mirror_after_plan = true;
    audio.playRealEcho();
    triggerFlash();
    showLine('investigator', '“Vết nứt không chạy trên mặt kính. Nó nằm sau kính.” — Tủ gương kéo sang một bên, để lộ hành lang tối dẫn tới Phòng 13.', [
      { label: 'Bước vào tiếng vọng 00:13', cls: 'btn-sm btn-accent', onClick: enterRoom13 },
    ]);
    saveGame(false);
    renderScene();
    return;
  }

  enterRoom13();
}

function enterRoom13() {
  // Tự lưu ngay trước cảnh 00:13 theo GDD §11
  saveGame(false);
  state.flags.entered_echo = true;
  state.echoActive = true;
  state.echoTimerSec = 45;
  state.echoBeat = 1;
  audio.playRealEcho();
  triggerFlash();
  showSubtitle('[tiếng vọng không rõ nguồn]', 'Nhạc nền tắt lịm. Đồng hồ chuyển sang 00:13 — bạn có 45 giây trước khi tiếng vọng khép lại.');
  navigate('room13');
  startEchoTimer();
}

function startEchoTimer(options = null) {
  stopEchoTimer();
  const sceneId = options?.sceneId || 'room13';
  const onBeatChange = options?.onBeatChange || ((nextBeat) => {
    if (nextBeat === 2) {
      showSubtitle('[tiếng vọng không rõ nguồn]', 'Bóng Phúc thoáng hiện trong gương nứt, không quay mặt lại.');
    } else if (nextBeat === 3) {
      showSubtitle('[tiếng vọng không rõ nguồn]', 'Cánh cửa sau lưng biến mất — nghe tiếng bước chân ngoài hành lang.');
    }
  });
  const onExpire = options?.onExpire || (() => {
    leaveRoom13('Tiếng vọng 00:13 tạm tắt sau 45 giây. Bạn không bị khóa — hãy nhấp lại vào chiếc gương nứt để quay lại lấy đủ vật chứng.');
  });

  state.echoActive = true;
  updateHud();
  echoInterval = setInterval(() => {
    if (!state.echoActive || state.scene !== sceneId) {
      stopEchoTimer();
      return;
    }
    state.echoTimerSec = Math.max(0, state.echoTimerSec - 1);
    const nextBeat = state.echoTimerSec > 30 ? 1 : state.echoTimerSec > 15 ? 2 : 3;
    if (nextBeat !== state.echoBeat) {
      state.echoBeat = nextBeat;
      triggerFlash();
      onBeatChange(nextBeat);
      renderScene();
    }
    updateHud();
    if (state.echoTimerSec <= 0) {
      onExpire();
    }
  }, 1000);
}

function stopEchoTimer() {
  if (echoInterval) {
    clearInterval(echoInterval);
    echoInterval = null;
  }
  state.echoActive = false;
  $('hud-echo-timer').classList.add('hidden');
}

function leaveRoom13(message) {
  stopEchoTimer();
  audio.muteAmbientForEcho(false);
  navigate('dressing');
  showToast(message);
}

// --- Modal Openers ---
function openBlueprintModal() {
  openModal('Câu đố 1 — Căn chỉnh hai bản vẽ', (body) => {
    renderBlueprintPuzzle(body, {
      state,
      onSolve: () => {
        state.flags.solved_blueprint_puzzle = true;
        addNote(state, 'note_blueprint_solved', 'Chênh lệch 16 m − 12,8 m = 3,2 m xác nhận Phòng 13 nằm sau chiếc gương nứt ở Phòng hóa trang.', 'Hồ sơ');
        saveGame(false);
        renderScene();
      },
      onInspectMirror: () => {
        closeModal();
        navigate('dressing');
        handleMirrorClick();
      },
      onSave: () => saveGame(false),
    });
  });
}

function openLightPuzzleModal() {
  openModal('Câu đố 2 — Chuỗi tín hiệu ánh sáng', (body) => {
    renderLightPuzzle(body, {
      state,
      onSolve: () => {
        state.flags.solved_light_sequence = true;
        state.flags.inspected_light_log = true;
        collectEvidence('ev_light_log');
        addNote(state, 'note_light_log', 'Nhật ký đêm 14 rạng sáng 15/11/2013: 00:13 mất nguồn; 00:17 có tín hiệu cue 13 từ bàn số 2 không nguồn; 00:26 điện trở lại.', 'Kỹ thuật');
        audio.playClick();
        saveGame(false);
        renderScene();
      },
      onWrong: () => {
        triggerFlash();
        audio.playClick();
        saveGame(false);
      },
      onSave: () => saveGame(false),
    });
  });
}

function openSoundCompareModal() {
  openModal('Câu đố 3 — Phân biệt tiếng gõ giả & tiếng vọng thật', (body) => {
    renderSoundComparePuzzle(body, {
      state,
      onPlayFake: () => {
        audio.playFakeKnock(-0.8);
        showSubtitle('[loa sau rèm]', 'Ba tiếng gõ khô, đều nhau, phát cố định từ bên trái.');
      },
      onPlayEcho: () => {
        audio.playRealEcho();
        showSubtitle('[tiếng vọng không rõ nguồn]', 'Âm nền tắt trước khi ba tiếng gõ vọng lan rộng, không xác định được hướng xuất hiện.');
      },
      onSave: () => saveGame(false),
    });
  });
}

function openCassetteModal() {
  openModal('Băng cassette của Phúc', (body) => {
    renderCassettePuzzle(body, {
      state,
      onPlayClick: () => audio.playCassetteClick(),
      onSolve: () => {
        state.flags.solved_tape = true;
        audio.playRealEcho();
        showSubtitle('[băng cassette]', '“Vân, mọi người ra hết chưa? Có tiếng ở trong phòng cũ. Bạch Liễu. Chuyến cuối. Có một ghế không có tên.”');
        addNote(state, 'note_tape_solved', 'Băng của Phúc đã ghép hoàn chỉnh: nhắc Bạch Liễu, chuyến cuối, và “một ghế không có tên”.', 'Phòng 13');
        maybeAutoSaveChapter();
        updateHud();
        if (canOpenDeductionBoard(state) && !state.flags.submitted_final_deduction) {
          showToast('Đã hoàn tất điều tra! Bảng suy luận cuối tập đã mở.');
        }
        saveGame(false);
      },
      onSave: () => saveGame(false),
    });
  });
}

function openTimelineModal() {
  openModal('Câu đố 4 — Dựng dòng thời gian đêm 14 rạng sáng 15/11/2013', (body) => {
    renderTimelinePuzzle(body, {
      state,
      onSolve: () => {
        state.flags.solved_timeline = true;
        addNote(state, 'note_timeline_done', 'Dòng thời gian đã khớp: 23:58 → 00:13 → 00:17 → 00:20 → 00:26 → Chưa rõ.', 'Thời gian');
        updateHud();
        if (canOpenDeductionBoard(state) && !state.flags.submitted_final_deduction) {
          showToast('Đã hoàn tất điều tra! Bảng suy luận cuối tập đã mở.');
        }
        saveGame(false);
      },
      onSave: () => saveGame(false),
    });
  });
}

function openDeductionModal() {
  if (!canOpenDeductionBoard(state)) {
    const missing = getDeductionBoardMissingSteps(state);
    showToast(`Bảng suy luận chỉ mở sau khi hoàn tất điều tra. Còn thiếu: ${missing.join('; ')}.`);
    return;
  }
  openModal('Câu đố 5 — Bảng suy luận & Kết luận cuối', (body) => {
    renderDeductionBoard(body, {
      state,
      onGroupsSolved: () => {
        state.flags.solved_deduction_groups = true;
        saveGame(false);
      },
      onFinalSolved: () => {
        state.flags.submitted_final_deduction = true;
        saveGame(false);
        closeModal();
        setScreen('ending');
      },
      onOpenTimeline: openTimelineModal,
      onGoOffice: () => {
        closeModal();
        navigate('office');
      },
      onSave: () => saveGame(false),
    });
  });
}

function openNotebookModal() {
  openModal('Sổ tay điều tra', (body) => {
    let tab = 'notes';
    body.innerHTML = `<div class="tabs">
      <button type="button" class="tab-btn active" data-tab="notes">Ghi chú (${state.notes.length})</button>
      <button type="button" class="tab-btn" data-tab="testimony">Lời khai (${state.testimonies.length})</button>
      <button type="button" class="tab-btn" data-tab="timeline">Dòng thời gian</button>
      <button type="button" class="tab-btn" data-tab="symbol">Dấu 13 nét</button>
    </div><div id="nb-pane"></div>`;

    const pane = body.querySelector('#nb-pane');
    const draw = () => {
      body.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      if (tab === 'notes') {
        pane.innerHTML = state.notes.length
          ? `<div class="note-list">${state.notes.map((n) => {
              const cert = n.certainty || 'confirmed';
              const certLabel = NOTE_CERTAINTY_LABELS[cert] || 'Đã xác nhận';
              return `<div class="note-item certainty-${cert}"><div class="note-tag">${n.tag}<span class="certainty-badge">${certLabel}</span></div><div>${n.text}</div></div>`;
            }).join('')}</div>`
          : '<p>Chưa có ghi chú nào.</p>';
      } else if (tab === 'testimony') {
        pane.innerHTML = state.testimonies.length
          ? `<div class="note-list">${state.testimonies.map((t) => `<div class="note-item ${t.isRevised ? 'revised' : ''}"><div class="note-tag">${t.speaker} ${t.isRevised ? '• Đã sửa lời khai' : ''}</div><div>${t.summary}</div></div>`).join('')}</div>`
          : '<p>Chưa có lời khai nào được ghi nhận.</p>';
      } else if (tab === 'timeline') {
        pane.innerHTML = `
          <p>Trạng thái: <strong>${state.flags.solved_timeline ? 'Đã xác nhận (6/6 mốc)' : 'Chưa hoàn thành — đang đối chiếu'}</strong></p>
          <div class="note-list">
            ${TIMELINE_SLOTS.map((slot) => {
              const pickedId = state.flags.solved_timeline ? slot.expected : state.timelineSlots?.[slot.time];
              const pickedCard = TIMELINE_CARDS.find((c) => c.id === pickedId);
              const evNames = (slot.evidenceIds || [])
                .map((id) => {
                  const ev = EVIDENCE_BY_ID[id];
                  if (!ev) return '';
                  return state.evidence.includes(id) ? `✓ ${ev.name}` : `○ ${ev.name}`;
                })
                .filter(Boolean)
                .join(' • ');
              return `<div class="note-item ${state.flags.solved_timeline && slot.time === 'Sau 00:26' ? 'certainty-unknown' : ''}">
                <strong>${slot.time}</strong> — ${pickedCard ? pickedCard.label : '<em>Chưa ghép sự kiện</em>'}
                ${evNames ? `<div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.2rem;">Chứng cứ liên quan: ${evNames}</div>` : ''}
              </div>`;
            }).join('')}
          </div>
          <div class="row-actions">
            <button id="nb-open-tl" class="btn btn-primary btn-sm" type="button">${state.flags.solved_timeline ? 'Xem lại câu đố Dòng thời gian' : 'Mở câu đố Dòng thời gian'}</button>
            ${canOpenDeductionBoard(state) ? '<button id="nb-open-ded" class="btn btn-accent btn-sm" type="button">Mở Bảng suy luận</button>' : ''}
          </div>`;
        pane.querySelector('#nb-open-tl').addEventListener('click', openTimelineModal);
        pane.querySelector('#nb-open-ded')?.addEventListener('click', openDeductionModal);
      } else {
        pane.innerHTML = `
          <div class="puzzle-feedback">
            <div style="margin-bottom:0.5rem;">${renderTally13Svg(180)}</div>
            ${state.flags.found_train_ticket
              ? 'Dấu <strong>13 nét gạch</strong> khắc thủ công ở góc vé tàu Vọng Lâm → Ga Bạch Liễu của Phúc. Tập 1 ghi nhận đây là chi tiết <strong>chưa giải thích</strong> — chưa có cơ sở coi là hiện tượng siêu nhiên. Đầu mối chuyển sang Tập 2.'
              : 'Chưa phát hiện ký hiệu đặc biệt nào. Hãy tiếp tục điều tra Phòng 13.'}
          </div>`;
      }
    };

    body.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        tab = btn.dataset.tab;
        draw();
      });
    });
    mountInvestigatorCard(body, `Chương ${getCurrentChapter(state)}/${CHAPTERS.length} • ${state.evidence.length}/${EVIDENCE.length} vật chứng`);
    draw();
  });
}

function openEvidenceModal() {
  openModal(`Danh sách vật chứng (${state.evidence.length}/18)`, (body) => {
    const grid = document.createElement('div');
    grid.className = 'evidence-grid';

    EVIDENCE.forEach((item) => {
      const owned = state.evidence.includes(item.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `evidence-card ${owned ? '' : 'locked'}`;
      card.disabled = !owned;
      card.innerHTML = `${renderEvidenceSvg(item.id)}
        <strong>${item.num}. ${owned ? item.name : 'Chưa thu thập'}</strong>
        <small>${owned ? item.location : 'Tiếp tục khám phá để mở'}</small>`;
      if (owned) {
        card.addEventListener('click', () => openEvidenceDetail(item));
      }
      grid.appendChild(card);
    });

    body.appendChild(grid);
  });
}

function openEvidenceDetail(item) {
  openModal(item.name, (body) => {
    body.innerHTML = `
      <div style="max-width:300px;margin:0 auto 0.9rem;">${renderEvidenceSvg(item.id)}</div>
      <p><strong>Nơi tìm thấy:</strong> ${item.location}</p>
      <p><strong>Nội dung:</strong> ${item.text}</p>
      <div class="row-actions">
        ${item.id === 'ev_phuc_tape' ? '<button id="ev-play-tape" class="btn btn-accent btn-sm" type="button">Lắp vào máy cassette</button>' : ''}
        ${item.id === 'ev_old_plan' ? '<button id="ev-open-bp" class="btn btn-primary btn-sm" type="button">Căn bản vẽ tìm cửa ẩn</button>' : ''}
        <button id="ev-back" class="btn btn-sm" type="button">← Quay lại danh sách</button>
      </div>
    `;
    body.querySelector('#ev-back').addEventListener('click', openEvidenceModal);
    body.querySelector('#ev-play-tape')?.addEventListener('click', openCassetteModal);
    body.querySelector('#ev-open-bp')?.addEventListener('click', openBlueprintModal);
  });
}

function openMapModal() {
  openModal('Bản đồ Nhà Hát Màn Đen', (body) => {
    const unlockedMap = Object.fromEntries(SCENE_ORDER.map((id) => [id, isSceneUnlocked(state, id)]));
    body.innerHTML = `${renderMapSvg(unlockedMap, state.scene, state.flags.found_train_ticket)}
      <p id="map-hint" class="map-hint">Chọn một khu vực sáng đèn để di chuyển ngay. Không có cửa nào bị khóa vĩnh viễn.</p>`;
    const hintEl = body.querySelector('#map-hint');
    body.querySelectorAll('.map-node').forEach((node) => {
      node.addEventListener('click', () => {
        const sceneId = node.dataset.scene;
        if (!isSceneUnlocked(state, sceneId)) {
          hintEl.textContent = getSceneLockHint(state, sceneId);
          return;
        }
        closeModal();
        if (sceneId === 'room13') enterRoom13();
        else navigate(sceneId);
      });
    });
  });
}

function openHintModal() {
  const key = getActiveHintContext(state);
  const info = HINTS[key] || HINTS.chapter1;
  const total = info.levels.length;
  openModal(`Gợi ý — ${info.title}`, (body) => {
    const opened = Number(state.openedHints[key] || 0);
    body.innerHTML = `<p>Mỗi câu đố có ${total} mức gợi ý tăng dần. Mở gợi ý không trừ điểm hay khóa tiến trình.</p>
      <div id="hint-list"></div>
      <div class="row-actions"><button id="hint-next" class="btn btn-accent" type="button">Mở gợi ý tiếp theo</button></div>`;
    const list = body.querySelector('#hint-list');
    const nextBtn = body.querySelector('#hint-next');

    const draw = (count) => {
      list.innerHTML = info.levels
        .slice(0, count)
        .map((line, i) => `<div class="hint-level-box"><strong>Mức ${i + 1}:</strong> ${line}</div>`)
        .join('');
      nextBtn.disabled = count >= total;
      nextBtn.textContent = count >= total ? `Đã mở đủ ${total} mức gợi ý` : `Mở gợi ý mức ${count + 1}/${total}`;
    };

    if (opened === 0) {
      state.openedHints[key] = 1;
      saveGame(false);
    }
    draw(state.openedHints[key]);

    nextBtn.addEventListener('click', () => {
      state.openedHints[key] = Math.min(total, (state.openedHints[key] || 0) + 1);
      saveGame(false);
      draw(state.openedHints[key]);
    });
  });
}

function openSettingsModal() {
  openModal('Tùy chọn âm thanh & trợ năng', (body) => {
    body.innerHTML = `
      <div class="settings-row">
        <label for="opt-music">Nhạc nền phòng trống</label>
        <input id="opt-music" type="range" min="0" max="1" step="0.05" value="${settings.musicVolume}">
      </div>
      <div class="settings-row">
        <label for="opt-sfx">Âm thanh hiệu ứng</label>
        <input id="opt-sfx" type="range" min="0" max="1" step="0.05" value="${settings.sfxVolume}">
      </div>
      <div class="settings-row">
        <label for="opt-voice">Âm lượng tiếng vọng / thoại</label>
        <input id="opt-voice" type="range" min="0" max="1" step="0.05" value="${settings.voiceVolume}">
      </div>
      <div class="settings-row">
        <label for="opt-subs">Hiện phụ đề &amp; nhãn nguồn âm (mặc định bật)</label>
        <input id="opt-subs" type="checkbox" ${settings.subtitles ? 'checked' : ''}>
      </div>
      <div class="settings-row">
        <label for="opt-flash">Giảm chớp sáng</label>
        <input id="opt-flash" type="checkbox" ${settings.reduceFlash ? 'checked' : ''}>
      </div>
      <div class="settings-row">
        <label for="opt-shake">Giảm rung màn hình</label>
        <input id="opt-shake" type="checkbox" ${settings.reduceShake ? 'checked' : ''}>
      </div>
    `;
    const bindRange = (id, key) => {
      body.querySelector(id).addEventListener('input', (e) => {
        settings[key] = Number(e.target.value);
        saveSettings();
      });
    };
    bindRange('#opt-music', 'musicVolume');
    bindRange('#opt-sfx', 'sfxVolume');
    bindRange('#opt-voice', 'voiceVolume');
    body.querySelector('#opt-subs').addEventListener('change', (e) => {
      settings.subtitles = e.target.checked;
      if (!settings.subtitles) hideSubtitle();
      saveSettings();
    });
    body.querySelector('#opt-flash').addEventListener('change', (e) => {
      settings.reduceFlash = e.target.checked;
      saveSettings();
    });
    body.querySelector('#opt-shake').addEventListener('change', (e) => {
      settings.reduceShake = e.target.checked;
      saveSettings();
    });
  });
}

// --- Renderers ---
function isFullscreenActive() {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

function updateFullscreenButton() {
  const btn = $('btn-fullscreen');
  if (!btn) return;
  const active = isFullscreenActive();
  btn.textContent = active ? 'Thoát toàn màn hình' : 'Toàn màn hình';
  btn.setAttribute('aria-pressed', String(active));
  document.body.classList.toggle('is-fullscreen', active);
}

const FULLSCREEN_FALLBACK_MSG =
  'Không thể bật toàn màn hình trong khung này — hãy nhấn F11 hoặc mở trực tiếp trên trình duyệt.';

async function toggleFullscreen() {
  const entering = !isFullscreenActive();
  try {
    if (!entering) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (!exit) throw new Error('Fullscreen API unavailable');
      await exit.call(document);
    } else {
      if (document.fullscreenEnabled === false || document.webkitFullscreenEnabled === false) {
        throw new Error('Fullscreen disabled');
      }
      const root = document.documentElement;
      const enter = root.requestFullscreen || root.webkitRequestFullscreen;
      if (!enter) throw new Error('Fullscreen API unavailable');
      // Một số webview treo Promise khi bị chặn toàn màn hình thay vì reject.
      await Promise.race([
        Promise.resolve(enter.call(root)),
        new Promise((resolve) => setTimeout(resolve, 350)),
      ]);
    }
  } catch {
    showToast(FULLSCREEN_FALLBACK_MSG);
    updateFullscreenButton();
    positionDialogueBubble();
    return;
  }
  if (entering && !isFullscreenActive()) {
    showToast(FULLSCREEN_FALLBACK_MSG);
  }
  updateFullscreenButton();
  positionDialogueBubble();
}

function clearArmedHotspots() {
  armedHotspotId = null;
  document.querySelectorAll('.hotspot-pin.is-armed').forEach((el) => el.classList.remove('is-armed'));
}

function navigate(sceneId) {
  const cfg = getEpConfig();
  if (!cfg.scenes[sceneId]) return;
  if (!cfg.isSceneUnlocked(state, sceneId)) {
    showToast(cfg.getSceneLockHint(state, sceneId));
    return;
  }
  clearDialogueQueue();
  hideSubtitle();
  if (state.scene === cfg.echoScene && sceneId !== cfg.echoScene) {
    stopEchoTimer();
    audio.muteAmbientForEcho(false);
  }
  state.scene = sceneId;
  renderScene();
  saveGame(false);
}

function updateHud() {
  const cfg = getEpConfig();
  const ch = cfg.getCurrentChapter(state);
  const info = cfg.chapters[ch - 1];
  $('hud-chapter').textContent = `Chương ${ch}/${cfg.chapters.length}`;
  $('hud-scene-name').textContent = cfg.scenes[state.scene]?.name || cfg.scenes[cfg.defaultScene].name;
  const goalEl = $('hud-goal');
  goalEl.textContent = info.goal;
  goalEl.title = info.goal;
  $('dock-notes-count').textContent = String(state.notes.length);
  $('dock-evidence-count').textContent = `${state.evidence.length}/${cfg.totalEvidence}`;
  const unlockedCount = cfg.sceneOrder.filter((id) => cfg.isSceneUnlocked(state, id)).length;
  $('dock-scenes-count').textContent = `${unlockedCount}/${cfg.sceneOrder.length}`;
  const deductionUnlocked = cfg.canOpenDeductionBoard(state);
  const deductionBtn = $('dock-deduction');
  deductionBtn.classList.toggle('hidden', !deductionUnlocked);
  deductionBtn.classList.toggle('is-ready', deductionUnlocked && !state.flags.submitted_final_deduction);
  $('dock-deduction-status').textContent = state.flags.submitted_final_deduction ? 'Hoàn tất' : 'Sẵn sàng';

  const timerBadge = $('hud-echo-timer');
  if (state.echoActive && state.scene === cfg.echoScene) {
    timerBadge.classList.remove('hidden');
    timerBadge.textContent = `00:13 • ${state.echoTimerSec}s`;
  } else {
    timerBadge.classList.add('hidden');
  }
}

function renderScene(echoPulse = false) {
  const cfg = getEpConfig();
  const sceneId = state.scene;
  armedHotspotId = null;

  const spec = isEp2()
    ? ep2.getSceneImageSpec(sceneId, { ...state, echoPulse })
    : getSceneImageSpec(sceneId, { ...state, echoPulse });
  const blurEl = $('scene-bg-blur');
  if (blurEl) {
    blurEl.style.backgroundImage = spec ? `url("${spec.src}")` : '';
    blurEl.classList.toggle('is-echo', Boolean(spec?.echoMode));
  }

  const artEl = $('scene-art');
  artEl.innerHTML = isEp2()
    ? ep2.renderSceneSvg(sceneId, { ...state, echoPulse })
    : renderSceneSvg(sceneId, { ...state, echoPulse });
  const img = artEl.querySelector('.scene-img');
  if (img) {
    img.addEventListener(
      'error',
      () => {
        if (blurEl) blurEl.style.backgroundImage = '';
        artEl.innerHTML = isEp2()
          ? ep2.renderLegacySceneSvg(sceneId, { ...state, echoPulse })
          : renderLegacySceneSvg(sceneId, { ...state, echoPulse });
      },
      { once: true }
    );
  }

  const layer = $('hotspot-layer');
  layer.innerHTML = '';
  const hotspots = isEp2() ? ep2.getHotspots(sceneId) : getHotspots(sceneId);
  hotspots.forEach((hp) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `hotspot-pin ${hp.echo ? 'echo-pin' : ''} ${hp.done ? 'done-pin' : ''}`;
    btn.style.left = `${hp.x}%`;
    btn.style.top = `${hp.y}%`;
    if (hp.w) btn.style.width = `${hp.w}%`;
    if (hp.h) btn.style.height = `${hp.h}%`;
    btn.setAttribute('aria-label', hp.done ? `${hp.label} (Đã xem)` : hp.label);

    const tip = document.createElement('span');
    const edgeCls = getTooltipEdgeClasses(hp.x, hp.y);
    tip.className = edgeCls ? `hotspot-tooltip ${edgeCls}` : 'hotspot-tooltip';
    tip.textContent = hp.label;
    if (hp.done) {
      const doneTag = document.createElement('em');
      doneTag.className = 'hotspot-done-tag';
      doneTag.textContent = 'Đã xem';
      tip.appendChild(doneTag);
    }
    btn.appendChild(tip);

    btn.addEventListener('pointerdown', (e) => {
      btn.dataset.pointerType = e.pointerType || '';
    });
    btn.addEventListener('click', (e) => {
      const pt = btn.dataset.pointerType || '';
      btn.dataset.pointerType = '';
      const isTouch = pt === 'touch' || (pt === '' && e.detail > 0 && window.matchMedia('(hover: none)').matches);
      if (isTouch && armedHotspotId !== hp.id) {
        clearArmedHotspots();
        armedHotspotId = hp.id;
        btn.classList.add('is-armed');
        return;
      }
      clearArmedHotspots();
      audio.startAmbient();
      audio.playClick();
      hp.onClick();
    });
    layer.appendChild(btn);
  });

  const exitsEl = $('scene-exits');
  exitsEl.innerHTML = '';
  cfg.scenes[sceneId].exits.forEach((targetId) => {
    const open = cfg.isSceneUnlocked(state, targetId);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'exit-chip';
    chip.textContent = `${open ? '→' : '🔒'} ${cfg.scenes[targetId].shortName}`;
    chip.addEventListener('click', () => {
      audio.playClick();
      if (targetId === cfg.echoScene && open) {
        if (isEp2()) ep2.enterEchoScene();
        else enterRoom13();
      } else {
        navigate(targetId);
      }
    });
    exitsEl.appendChild(chip);
  });

  updateHud();
  updateSubtitleOffset();
  positionDialogueBubble();
}

function renderEnding() {
  const data = isEp2()
    ? ep2.renderEndingContent()
    : {
        ...EP1_DEFAULT_ENDING,
        dialogueHtml: DIALOGUES.ending_dialogue
          .map((line) => `<div class="note-item"><strong>${CHARACTERS[line.speaker].name}:</strong> ${line.text}</div>`)
          .join(''),
        artifactSvg: renderEvidenceSvg('ev_train_ticket'),
      };
  $('ending-kicker').textContent = data.kicker;
  $('ending-title').textContent = data.title;
  $('ending-dialogue').innerHTML = data.dialogueHtml;
  $('ending-ticket-art').innerHTML = data.artifactSvg;
  $('ending-artifact-title').textContent = data.artifactTitle;
  $('ending-artifact-desc').textContent = data.artifactDesc;
  $('ending-artifact-hook').textContent = data.artifactHook;
  $('ending-artifact-note').innerHTML = data.artifactNote;
  $('ending-summary').innerHTML = data.summaryItems.map((html) => `<div>${html}</div>`).join('');
  $('btn-ending-replay').textContent = data.replayLabel;
  $('btn-ending-return').textContent = data.returnLabel;
  const nextBtn = $('btn-ending-next');
  nextBtn.classList.toggle('hidden', !data.nextEpisode);
  if (data.nextLabel) nextBtn.textContent = data.nextLabel;
}

function startNewGame(epId = activeEpisode) {
  if (epId === 'ep3') {
    const status = getEpisode3Status(loadSavedGame('ep2'));
    showToast(status.detailSummary);
    return;
  }
  selectEpisode(epId);
  const cfg = getEpConfig(epId);
  audio.startAmbient();
  state = cfg.createInitialState();
  state.started = true;
  state.screen = 'intro';
  saveGame(false);
  $('intro-audio-tag').textContent = cfg.introTag;
  $('intro-text').textContent = cfg.introText;
  $('btn-enter-foyer').textContent = cfg.introBtn;
  mountPortrait($('intro-portrait'), 'investigator');
  setScreen('intro');
}

function bindEvents() {
  document.querySelectorAll('[data-episode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.playClick();
      selectEpisode(btn.dataset.episode);
    });
  });

  $('btn-new-game').addEventListener('click', () => {
    audio.playClick();
    startNewGame(activeEpisode);
  });
  $('btn-continue').addEventListener('click', () => {
    const saved = loadSavedGame(activeEpisode);
    if (!saved) return;
    const cfg = getEpConfig();
    audio.startAmbient();
    state = saved;
    setScreen(state.screen === 'ending' ? 'ending' : 'game');
    if (state.screen === 'game') {
      if (state.scene === cfg.echoScene) state.scene = cfg.echoFallbackScene;
      renderScene();
      showToast(`Tiếp tục điều tra tại ${cfg.scenes[state.scene].name}.`);
    }
  });
  $('btn-title-settings').addEventListener('click', openSettingsModal);
  $('btn-enter-foyer').addEventListener('click', () => {
    const cfg = getEpConfig();
    if (isEp2()) audio.playTrainBrake();
    else audio.playClockChime();
    setScreen('game');
    navigate(cfg.defaultScene);
    if (isEp2()) {
      showSubtitle('[đồng hồ sân ga]', 'Đồng hồ dừng ở 00:13. Linh đang đứng dưới mái che sân ga sương mù.');
    } else {
      showSubtitle('[đồng hồ sảnh]', 'Đồng hồ dừng ở 00:13. Khoa đang đứng chờ gần quầy vé.');
    }
  });

  $('btn-hint').addEventListener('click', () => (isEp2() ? ep2.openHintModal() : openHintModal()));
  $('btn-hud-investigator').addEventListener('click', () => {
    audio.playClick();
    if (isEp2()) ep2.openNotebookModal();
    else openNotebookModal();
  });
  $('btn-save').addEventListener('click', () => saveGame(true));
  $('btn-settings').addEventListener('click', openSettingsModal);
  $('btn-fullscreen').addEventListener('click', toggleFullscreen);
  $('btn-menu').addEventListener('click', () => {
    saveGame(false);
    setScreen('title');
  });

  const bubble = $('dialogue-bubble');
  const handleBubbleActivate = (e) => {
    if (e.target.closest('#dialogue-actions')) return;
    audio.playClick();
    if (dialogueQueue.length > 0 || dialogueDoneCallback) advanceDialogue();
    else hideDialogue();
  };
  bubble.addEventListener('click', handleBubbleActivate);
  bubble.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.target.closest('#dialogue-actions')) return;
      e.preventDefault();
      handleBubbleActivate(e);
    }
  });

  $('scene-art').addEventListener('click', clearArmedHotspots);
  $('subtitle-bar').addEventListener('click', hideSubtitle);

  document.addEventListener('fullscreenchange', () => {
    updateFullscreenButton();
    positionDialogueBubble();
  });
  document.addEventListener('webkitfullscreenchange', () => {
    updateFullscreenButton();
    positionDialogueBubble();
  });
  window.addEventListener('resize', () => {
    updateSubtitleOffset();
    positionDialogueBubble();
  });

  $('dock-notebook').addEventListener('click', () => (isEp2() ? ep2.openNotebookModal() : openNotebookModal()));
  $('dock-evidence').addEventListener('click', () => (isEp2() ? ep2.openEvidenceModal() : openEvidenceModal()));
  $('dock-map').addEventListener('click', () => (isEp2() ? ep2.openMapModal() : openMapModal()));
  $('dock-deduction').addEventListener('click', () => (isEp2() ? ep2.openDeductionModal() : openDeductionModal()));

  $('btn-modal-close').addEventListener('click', closeModal);
  $('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('modal-backdrop').classList.contains('hidden')) {
      closeModal();
    }
  });

  $('btn-ending-menu').addEventListener('click', () => {
    saveGame(false);
    setScreen('title');
  });
  $('btn-ending-replay').addEventListener('click', () => startNewGame(activeEpisode));
  $('btn-ending-return').addEventListener('click', () => {
    setScreen('game');
    renderScene();
  });
  $('btn-ending-next').addEventListener('click', () => {
    audio.playClick();
    if (isEp2()) {
      saveGame(false);
      setScreen('title');
      selectEpisode('ep3');
      return;
    }
    startNewGame('ep2');
  });
}

applyVisualSettings();
initTitleBackdropFallback();
mountPortrait($('hud-investigator-portrait'), 'investigator');
mountPortrait($('intro-portrait'), 'investigator');
bindEvents();
selectEpisode('ep1');
updateFullscreenButton();
