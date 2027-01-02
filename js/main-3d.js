// Khởi tạo Chặng 1 – Session 2: Sảnh greybox, âm thanh 3D, tương tác canon, tiếp cận và 3 sự kiện.
import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Matrix, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Viewport } from '@babylonjs/core/Maths/math.viewport';
import { CHAPTERS, EVIDENCE, SCENES, SCENE_ORDER } from './data.js';
import {
  addNote,
  createInitialState,
  canConfrontKhoa,
  canOpenDeductionBoard,
  canOpenHiddenDoor,
  getCurrentChapter,
  getDeductionBoardMissingSteps,
  getHiddenDoorMissingSteps,
  isSceneUnlocked,
} from './state.js';
import { getSpawnPoint, isDoorUnlocked } from './3d/doors.js';
import {
  SETTINGS_KEY_3D,
  load3dSettings,
  load3dState,
  save3dSettings,
  save3dState,
} from './3d/storage-3d.js';
import { createFoyerRoom } from './3d/rooms/foyer.js';
import { createAuditoriumRoom } from './3d/rooms/auditorium.js';
import { createOfficeRoom } from './3d/rooms/office.js';
import { createBackstageRoom } from './3d/rooms/backstage.js';
import { createBoothRoom } from './3d/rooms/booth.js';
import { createDressingRoom } from './3d/rooms/dressing.js';
import { createRoom13 } from './3d/rooms/room13.js';
import { createExteriorWalk } from './3d/exterior-walk.js';
import { createDispatchCall } from './3d/dispatch-call.js';
import { createPlayerController } from './3d/player-controller.js';
import { createFlashlight } from './3d/flashlight.js';
import { createVisualPipeline } from './3d/visual-pipeline.js';
import { createInteractionSystem } from './3d/interaction.js';
import { createAudio3D } from './3d/audio-3d.js';
import { createFoyerEvents } from './3d/foyer-events.js';
import { createFoyerInteractions } from './3d/foyer-interactions.js';
import { BACKSTAGE_OPEN_NOTE_TEXT, createAuditoriumInteractions } from './3d/auditorium-interactions.js';
import { createOfficeInteractions } from './3d/office-interactions.js';
import { createBackstageInteractions } from './3d/backstage-interactions.js';
import { createBoothInteractions } from './3d/booth-interactions.js';
import { createDressingInteractions } from './3d/dressing-interactions.js';
import { createRoom13Interactions } from './3d/room13-interactions.js';
import { createModals3D, handleFocusTrapKeyDown, restoreFocusSafe } from './3d/modals-3d.js';
import {
  SEAMLESS_ROOMS,
  createSeamlessWorldManager,
  getPortalForDoor,
  roomLocalToWorld,
} from './3d/seamless-world.js';
import { CLOCK_SOUND_POS } from './3d/audio-3d.js';

const FOYER_INTERACT_IDS = new Set([
  'foyer_khoa',
  'foyer_clock',
  'foyer_notice',
  'foyer_ticket',
  'ev_current_plan',
  'door_foyer_to_office',
  'door_foyer_to_ext',
  'door_foyer_to_aud',
]);
const AUDITORIUM_INTERACT_IDS = new Set([
  'aud_stage',
  'aud_curtain',
  'aud_seat4',
  'door_aud_to_bs',
  'door_aud_to_booth',
  'door_aud_to_foyer',
  'door_foyer_to_aud',
]);
const OFFICE_INTERACT_IDS = new Set([
  'ev_old_plan',
  'ev_hoa_letter',
  'ev_seal_record',
  'of_phone',
  'of_hoa',
  'of_van',
  'door_office_to_foyer',
  'door_office_to_dressing',
]);
const BACKSTAGE_INTERACT_IDS = new Set([
  'bs_propbox',
  'bs_keycabinet',
  'bs_storage',
  'bs_wall_speaker',
  'door_bs_to_aud',
  'door_bs_to_booth',
  'door_bs_to_dressing',
]);
const BOOTH_INTERACT_IDS = new Set([
  'bt_console',
  'bt_timer',
  'bt_power',
  'bt_drawer',
  'door_booth_to_bs',
  'door_booth_to_aud',
]);
const DRESSING_INTERACT_IDS = new Set([
  'dr_photo',
  'dr_schedule',
  'dr_wall',
  'dr_mirror',
  'door_dressing_to_bs',
  'door_dressing_to_office',
  'door_dressing_to_room13',
]);
const ROOM13_INTERACT_IDS = new Set([
  'r13_mic',
  'r13_tape',
  'r13_ticket',
  'r13_chalk',
  'door_room13_to_dressing',
]);
const HINGED_SEAMLESS_DOOR_IDS = new Set([
  'door_foyer_to_aud',
  'door_aud_to_foyer',
  'door_foyer_to_office',
  'door_office_to_foyer',
  'door_office_to_dressing',
  'door_dressing_to_office',
  'door_aud_to_bs',
  'door_bs_to_aud',
  'door_aud_to_booth',
  'door_booth_to_aud',
  'door_bs_to_booth',
  'door_booth_to_bs',
  'door_bs_to_dressing',
  'door_dressing_to_bs',
]);

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

const MUTE_STORAGE_KEY_3D = 'hoso13_ep1_3d_muted_v1';

function loadInitialMuted() {
  try {
    return globalThis.localStorage?.getItem(MUTE_STORAGE_KEY_3D) === '1';
  } catch {
    return false;
  }
}

function saveMutedState(muted) {
  try {
    globalThis.localStorage?.setItem(MUTE_STORAGE_KEY_3D, muted ? '1' : '0');
  } catch {
    // Bỏ qua nếu localStorage bị chặn
  }
}

function loadInitialSettings() {
  const hasSaved = (() => {
    try {
      return Boolean(globalThis.localStorage?.getItem(SETTINGS_KEY_3D));
    } catch {
      return false;
    }
  })();
  const loaded = load3dSettings();
  loaded.muted = loadInitialMuted();
  if (!hasSaved && typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    loaded.headBobEnabled = false;
    loaded.reducedFlash = true;
    loaded.reducedShake = true;
  }
  return loaded;
}

export function initFoyerApp(canvas) {
  if (typeof document !== 'undefined') {
    const paperUrl = new URL(
      `${import.meta.env.BASE_URL}3d/auditorium/aud_program_paper.webp`,
      document.baseURI
    ).href;
    document.documentElement.style.setProperty('--paper-bg-url', `url("${paperUrl}")`);
  }
  const engine = new Engine(canvas, true, { preserveDrawingBuffer: false, stencil: false });
  const scene = new Scene(engine);
  scene.skipPointerMovePicking = true;
  scene.clearColor = new Color4(0.051, 0.043, 0.039, 1);

  const titleScreen = document.getElementById('title-screen');
  const gameScreen = document.getElementById('game-screen');
  const pauseOverlay = document.getElementById('pause-overlay');
  const crosshair = document.getElementById('hud-crosshair');
  const interactPrompt = document.getElementById('hud-interact-prompt');
  const interactText = document.getElementById('hud-interact-text');
  const flashlightBadge = document.getElementById('hud-flashlight-status');
  const flashlightText = document.getElementById('hud-flashlight-text');
  const unlockedHintEl = document.getElementById('hud-unlocked-hint');
  const unlockedHintTextEl = document.getElementById('hud-unlocked-hint-text');
  const touchControlsEl = document.getElementById('touch-controls');
  const touchDpadBtns = touchControlsEl ? [...touchControlsEl.querySelectorAll('[data-move-dir]')] : [];
  const touchInteractBtn = document.getElementById('touch-btn-interact');
  const touchFlashlightBtn = document.getElementById('touch-btn-flashlight');
  const audioIndicator = document.getElementById('hud-audio-indicator');
  const audioArrow = document.getElementById('hud-audio-arrow');
  const audioOmni = document.getElementById('hud-audio-omni');
  const audioLabel = document.getElementById('hud-audio-label');
  const audioBars = audioIndicator ? [...audioIndicator.querySelectorAll('.audio-wave-bar')] : [];
  const subtitleBar = document.getElementById('subtitle-bar');
  const subtitleSource = document.getElementById('subtitle-source');
  const subtitleText = document.getElementById('subtitle-text');
  const khoaBubbleEl = document.getElementById('khoa-speech-bubble');
  const khoaBubbleText = document.getElementById('khoa-bubble-text');
  const topHud = document.querySelector('#game-screen .top-hud');
  const bottomDock = document.querySelector('#game-screen .bottom-dock');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalShell = modalBackdrop?.querySelector('.modal-shell') || null;
  const modalHeader = modalBackdrop?.querySelector('.modal-header') || null;
  const modalTitle = document.getElementById('modal-title');
  const modalCloseBtn = document.getElementById('btn-modal-close');
  const modalBody = document.getElementById('modal-body');
  const puzzleModalBackdrop = document.getElementById('puzzle-modal-backdrop');
  const puzzleModalShell = puzzleModalBackdrop?.querySelector('.puzzle-modal-shell') || null;
  const puzzleModalTitle = document.getElementById('puzzle-modal-title');
  const puzzleModalBody = document.getElementById('puzzle-modal-body');
  const hudChapter = document.getElementById('hud-chapter');
  const hudSceneName = document.getElementById('hud-scene-name');
  const hudGoal = document.getElementById('hud-goal');
  const hudEchoTimer = document.getElementById('hud-echo-timer');
  const pauseTitle = document.getElementById('pause-title');
  const dockEvidenceCount = document.getElementById('dock-evidence-count');
  const dockNotesCount = document.getElementById('dock-notes-count');
  const dockScenesCount = document.getElementById('dock-scenes-count');
  const dockNotebook = document.getElementById('dock-notebook');
  const dockEvidence = document.getElementById('dock-evidence');
  const dockMap = document.getElementById('dock-map');
  const dockDeduction = document.getElementById('dock-deduction');
  const dockDeductionStatus = document.getElementById('dock-deduction-status');
  const epSaveEp1 = document.getElementById('ep-save-ep1');
  const btnContinue = document.getElementById('btn-continue');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const toastEl = document.getElementById('toast');
  const appEl = document.getElementById('app');
  const roomFadeCurtain = document.createElement('div');
  roomFadeCurtain.className = 'room-fade-curtain';
  roomFadeCurtain.setAttribute('aria-hidden', 'true');
  appEl?.appendChild(roomFadeCurtain);

  const controls = {
    musicVolume: document.getElementById('range-volume-music'),
    musicVolumeValue: document.getElementById('value-volume-music'),
    sfxVolume: document.getElementById('range-volume-sfx'),
    sfxVolumeValue: document.getElementById('value-volume-sfx'),
    voiceVolume: document.getElementById('range-volume-voice'),
    voiceVolumeValue: document.getElementById('value-volume-voice'),
    muteBtn: document.getElementById('btn-audio-mute'),
    muteLabel: document.getElementById('btn-audio-mute-label'),
    muteStatus: document.getElementById('audio-mute-status'),
    audioSlidersWrap: document.getElementById('pause-audio-sliders'),
    subtitles: document.getElementById('toggle-subtitles'),
    reducedFlash: document.getElementById('toggle-reduced-flash'),
    reducedShake: document.getElementById('toggle-reduced-shake'),
    headBob: document.getElementById('toggle-headbob'),
    sensitivity: document.getElementById('range-sensitivity'),
    sensitivityValue: document.getElementById('value-sensitivity'),
    fov: document.getElementById('range-fov'),
    fovValue: document.getElementById('value-fov'),
    qualityBtns: [...document.querySelectorAll('[data-quality-preset]')],
  };

  let settings = loadInitialSettings();
  let state = load3dState() || createInitialState();
  let inGame = false;
  let enteringFoyer = false;
  let suppressUnlockPause = false;
  let activeRoomId = null;
  let activeRoom = null;
  let foyerRoom = null;
  let auditoriumRoom = null;
  let officeRoom = null;
  let backstageRoom = null;
  let boothRoom = null;
  let dressingRoom = null;
  let room13Room = null;
  let foyerEvents = null;
  let foyerEventFired = { ceilingOutage: false, officeDoorCreak: false, propShift: false };
  let isRoomTransitioning = false;
  let debugBypassDoorLock = false;
  let toastTimer = null;
  let subtitleTimer = null;
  const scheduledTimers = new Set();
  const transitionTimers = new Set();
  const managedCleanups = [];
  const addManagedListener = (target, type, fn, opts) => {
    if (!target?.addEventListener) return;
    target.addEventListener(type, fn, opts);
    managedCleanups.push(() => target.removeEventListener(type, fn, opts));
  };

  const coarseMediaQuery =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(pointer: coarse)')
      : null;
  let seenTouchInput = false;
  const isTouchMode = () => {
    if (seenTouchInput) return true;
    if (coarseMediaQuery?.matches) return true;
    if (typeof window !== 'undefined' && window.matchMedia?.('(hover: none) and (any-pointer: coarse)').matches) {
      return true;
    }
    const hasTouchPoints =
      typeof navigator !== 'undefined' && ((navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window);
    return Boolean(hasTouchPoints && window.matchMedia?.('(max-width: 900px)').matches);
  };
  const markTouchMode = () => {
    if (!seenTouchInput) {
      seenTouchInput = true;
      syncControlHints();
    }
  };
  const dpadActivePointers = new Map();

  const cancelRoomTransition = () => {
    for (const id of transitionTimers) {
      window.clearTimeout(id);
      scheduledTimers.delete(id);
    }
    transitionTimers.clear();
    isRoomTransitioning = false;
    roomFadeCurtain.classList.remove('is-visible', 'is-reduced');
  };

  const scheduleTimeout = (fn, ms) => {
    const id = window.setTimeout(() => {
      scheduledTimers.delete(id);
      if (!disposed) fn();
    }, ms);
    scheduledTimers.add(id);
    return id;
  };

  const syncToastPlacement = () => {
    modals?.syncToastPlacement();
  };

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    syncToastPlacement();
    toastEl.classList.remove('hidden');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.add('hidden');
      toastTimer = null;
    }, 2800);
  };

  const getKhoaBubbleAnchor = () =>
    activeRoomId === 'foyer'
      ? (foyerRoom?.khoa?.getBubbleAnchor?.() ?? foyerRoom?.khoa?.bubbleAnchor ?? null)
      : null;
  const bubbleViewport = new Viewport(0, 0, 1, 1);
  const bubbleProjected = new Vector3();
  const bubbleViewProj = new Matrix();
  const khoaBubble = { active: false, text: '', fallbackShown: false, timer: null };

  const showSubtitle = ({ source, text, mode, durationMs }) => {
    if (!subtitleBar || !subtitleSource || !subtitleText) return;
    if (!settings.subtitlesEnabled) {
      subtitleBar.classList.add('hidden');
      return;
    }
    khoaBubble.fallbackShown = false;
    subtitleSource.textContent = source || '';
    subtitleText.textContent = text || '';
    subtitleBar.classList.toggle('is-echo', mode === 'echo');
    subtitleBar.classList.remove('hidden');
    if (subtitleTimer) window.clearTimeout(subtitleTimer);
    subtitleTimer = window.setTimeout(() => {
      subtitleBar.classList.add('hidden');
      subtitleTimer = null;
    }, Math.max(1200, durationMs || 2200));
  };

  const hideSubtitle = () => {
    if (subtitleTimer) {
      window.clearTimeout(subtitleTimer);
      subtitleTimer = null;
    }
    khoaBubble.fallbackShown = false;
    subtitleBar?.classList.add('hidden');
  };

  const hideKhoaBubble = () => {
    if (khoaBubble.timer) {
      window.clearTimeout(khoaBubble.timer);
      khoaBubble.timer = null;
    }
    khoaBubble.active = false;
    khoaBubbleEl?.classList.add('hidden');
    if (khoaBubble.fallbackShown) {
      khoaBubble.fallbackShown = false;
      subtitleBar?.classList.add('hidden');
    }
  };

  const updateKhoaBubblePosition = () => {
    if (!khoaBubble.active || !khoaBubbleEl) return;
    const anchor = getKhoaBubbleAnchor();
    if (!anchor || !inGame || isAnyModalOpen() || !settings.subtitlesEnabled) {
      khoaBubbleEl.classList.add('hidden');
      if ((!anchor || !settings.subtitlesEnabled) && khoaBubble.fallbackShown) {
        khoaBubble.fallbackShown = false;
        subtitleBar?.classList.add('hidden');
      }
      return;
    }
    const vw = canvas.clientWidth;
    const vh = canvas.clientHeight;
    if (vw <= 0 || vh <= 0) return;

    const cam = player.camera;
    const orient = player.getOrientation();
    const dx = anchor.x - orient.position.x;
    const dy = anchor.y - orient.position.y;
    const dz = anchor.z - orient.position.z;
    const dot = orient.forward.x * dx + orient.forward.y * dy + orient.forward.z * dz;

    cam.getViewMatrix().multiplyToRef(cam.getProjectionMatrix(), bubbleViewProj);
    bubbleViewport.width = vw;
    bubbleViewport.height = vh;
    Vector3.ProjectToRef(
      anchor,
      Matrix.IdentityReadOnly,
      bubbleViewProj,
      bubbleViewport,
      bubbleProjected
    );

    const tooLong = khoaBubble.text.length > 95;
    const inFront = dot > 0 && bubbleProjected.z >= 0 && bubbleProjected.z <= 1;
    const inFrame =
      bubbleProjected.x >= 0 && bubbleProjected.x <= vw && bubbleProjected.y >= 0 && bubbleProjected.y <= vh;

    if (tooLong || !inFront || !inFrame) {
      khoaBubbleEl.classList.add('hidden');
      if (subtitleBar && subtitleSource && subtitleText) {
        subtitleSource.textContent = 'Khoa:';
        subtitleText.textContent = khoaBubble.text;
        subtitleBar.classList.remove('is-echo', 'hidden');
        khoaBubble.fallbackShown = true;
      }
      return;
    }

    if (khoaBubble.fallbackShown) {
      khoaBubble.fallbackShown = false;
      subtitleBar?.classList.add('hidden');
    }

    khoaBubbleEl.classList.remove('hidden');
    const bw = khoaBubbleEl.offsetWidth || 260;
    const bh = khoaBubbleEl.offsetHeight || 64;
    const topSafe = Math.max(72, (topHud?.getBoundingClientRect().bottom || 64) + 12);
    const bottomSafe = Math.min(vh - 96, (bottomDock?.getBoundingClientRect().top || vh - 88) - 14);
    const minX = bw / 2 + 14;
    const maxX = Math.max(minX, vw - bw / 2 - 14);
    const clampedX = clamp(bubbleProjected.x, minX, maxX);
    const minY = topSafe + bh;
    const maxY = Math.max(minY, bottomSafe);
    const clampedY = clamp(bubbleProjected.y - 12, minY, maxY);
    const tailOffset = clamp(bubbleProjected.x - clampedX, -(bw / 2 - 22), bw / 2 - 22);

    khoaBubbleEl.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
    khoaBubbleEl.style.setProperty('--tail-offset', `${tailOffset.toFixed(1)}px`);
  };

  const showKhoaBubble = (text, durationMs = 5200) => {
    if (!text) return;
    hideKhoaBubble();
    if (!settings.subtitlesEnabled) return;
    if (!getKhoaBubbleAnchor()) return;
    khoaBubble.active = true;
    khoaBubble.text = text;
    if (khoaBubbleText) khoaBubbleText.textContent = text;
    khoaBubble.timer = window.setTimeout(() => {
      khoaBubble.timer = null;
      hideKhoaBubble();
    }, Math.max(1800, durationMs || 5200));
    updateKhoaBubblePosition();
  };

  const syncSaveSummary = () => {
    const saved = load3dState();
    const hasSave = Boolean(saved?.started);
    if (btnContinue) btnContinue.disabled = !hasSave;
    if (epSaveEp1) {
      epSaveEp1.textContent = hasSave
        ? `Bản lưu: ${saved.evidence.length}/${EVIDENCE.length} vật chứng • Chương ${getCurrentChapter(saved)}`
        : 'Chưa có bản lưu.';
    }
  };

  const syncHudState = () => {
    const chapterNum = getCurrentChapter(state);
    const chapterInfo = CHAPTERS.find((c) => c.id === chapterNum) || CHAPTERS[0];
    const sceneName = SCENES[activeRoomId || state.scene || 'foyer']?.name || 'Sảnh';
    if (hudChapter) hudChapter.textContent = `Chương ${chapterNum}`;
    if (hudSceneName) hudSceneName.textContent = sceneName;
    if (hudGoal) hudGoal.textContent = chapterInfo.goal;
    if (pauseTitle) pauseTitle.textContent = `Tạm dừng — ${sceneName}`;
    if (dockEvidenceCount) dockEvidenceCount.textContent = `${state.evidence.length}/${EVIDENCE.length}`;
    if (dockNotesCount) dockNotesCount.textContent = String(state.notes.length);
    if (dockScenesCount) {
      const revealRoom13 = Boolean(state.flags.opened_hidden_door || state.flags.entered_echo);
      const visibleScenes = SCENE_ORDER.filter((id) => id !== 'room13' || revealRoom13);
      const unlockedCount = visibleScenes.filter((id) => isSceneUnlocked(state, id)).length;
      dockScenesCount.textContent = `${unlockedCount}/${visibleScenes.length}`;
    }
    const deductionUnlocked = canOpenDeductionBoard(state);
    if (dockDeduction) {
      dockDeduction.classList.toggle('hidden', !deductionUnlocked);
      dockDeduction.classList.toggle('is-ready', deductionUnlocked && !state.flags.submitted_final_deduction);
    }
    if (dockDeductionStatus) {
      dockDeductionStatus.textContent = state.flags.submitted_final_deduction ? 'Hoàn tất' : 'Sẵn sàng';
    }
  };

  const updateEchoHud = ({ active = false, sec = 45, beat = 1 } = {}) => {
    if (!hudEchoTimer) return;
    if (!active) {
      hudEchoTimer.classList.add('hidden');
      hudEchoTimer.classList.remove('is-urgent');
      return;
    }
    hudEchoTimer.textContent = `00:13 • ${sec}s • Nhịp ${beat}/3`;
    hudEchoTimer.classList.remove('hidden');
    hudEchoTimer.classList.toggle('is-urgent', sec <= 15);
  };

  const updatePrompt = (target) => {
    crosshair?.classList.toggle('active', Boolean(target));
    touchInteractBtn?.classList.toggle('is-ready', Boolean(target));
    if (!interactPrompt || !interactText) return;
    if (!target) {
      interactText.textContent = '';
      interactPrompt.classList.add('hidden');
      return;
    }
    interactText.textContent = target.promptText || `Xem ${target.label}`;
    interactPrompt.classList.remove('hidden');
  };

  const updateFlashlightHud = (enabled) => {
    flashlightBadge?.classList.toggle('is-off', !enabled);
    if (flashlightText) {
      flashlightText.textContent = enabled ? 'Đèn pin: Bật [F]' : 'Đèn pin: Tắt [F]';
    }
    touchFlashlightBtn?.classList.toggle('is-off', !enabled);
    touchFlashlightBtn?.setAttribute('aria-pressed', String(Boolean(enabled)));
  };

  const updateAudioHud = (telemetry) => {
    if (!audioIndicator) return;
    if (!inGame || !settings.subtitlesEnabled || !telemetry?.active) {
      audioIndicator.classList.add('hidden');
      return;
    }
    const isEcho = telemetry.mode === 'echo';
    audioIndicator.classList.remove('hidden');
    audioIndicator.classList.toggle('is-echo', isEcho);
    audioArrow?.classList.toggle('hidden', isEcho);
    audioOmni?.classList.toggle('hidden', !isEcho);
    if (!isEcho && audioArrow) {
      const deg = (telemetry.relativeAngleRad * 180) / Math.PI;
      audioArrow.style.transform = `rotate(${deg.toFixed(1)}deg)`;
    }
    if (audioLabel) {
      audioLabel.textContent = `${telemetry.label} • ${telemetry.directionLabel}`;
    }
    for (let i = 0; i < audioBars.length; i++) {
      const scale = telemetry.bars[i] ?? 0.12;
      audioBars[i].style.transform = `scaleY(${scale.toFixed(2)})`;
    }
  };

  const audio = createAudio3D({
    getSettings: () =>
      settings.muted ? { ...settings, musicVolume: 0, sfxVolume: 0, voiceVolume: 0 } : settings,
    onSubtitle: showSubtitle,
  });

  const syncAudioOutputs = () => {
    audio.updateVolumes();
    const graph = audio.getAudioGraph?.();
    if (graph?.ctx && graph?.masterGain) {
      graph.masterGain.gain.setTargetAtTime(settings.muted ? 0 : 1, graph.ctx.currentTime, 0.03);
    }
  };

  const dispatchCall = createDispatchCall({
    overlayEl: document.getElementById('dispatch-overlay'),
    audio,
    getSettings: () => settings,
  });

  const exteriorWalk = createExteriorWalk({
    titleScreenEl: titleScreen,
    walkGroupEl: document.getElementById('title-walk-group'),
    curtainEl: titleScreen?.querySelector('.title-fade-curtain') || null,
    skipBtnEl: document.getElementById('btn-walk-skip'),
    audio,
  });

  let modals = null;
  const isAnyModalOpen = () => Boolean(modals?.isAnyModalOpen());
  let isPaused = false;
  let pauseReturnFocusEl = null;
  let wasPauseVisible = false;

  const isPlayingActive = () => inGame && !isPaused && !isAnyModalOpen() && !isRoomTransitioning;

  const player = createPlayerController(scene, canvas, {
    config: {
      mouseSensitivity: settings.mouseSensitivity,
      fov: settings.fov,
      headBobEnabled: settings.headBobEnabled,
      reducedShake: settings.reducedShake,
    },
    onLockChange: (locked, { wasLocked } = {}) => {
      if (locked) {
        isPaused = false;
        suppressUnlockPause = false;
      } else if (suppressUnlockPause) {
        suppressUnlockPause = false;
      } else if (wasLocked && inGame && !isAnyModalOpen() && !isRoomTransitioning) {
        isPaused = true;
      }
      syncPauseState();
    },
    onPointerLockUnavailable: () => {
      if (inGame && !isAnyModalOpen() && !isRoomTransitioning) isPaused = false;
      syncPauseState();
    },
    onCanvasPointerDown: (event) => {
      unlockAudio();
      if (event?.pointerType === 'touch') markTouchMode();
    },
    onCanvasTap: ({ clientX, clientY, pointerType }) => {
      unlockAudio();
      if (pointerType === 'touch') markTouchMode();
      if (!isPlayingActive()) return;
      const picked = interaction.pickAtClientPoint(clientX, clientY);
      if (picked) {
        interaction.triggerInteract(picked);
        return;
      }
      if (
        pointerType !== 'touch' &&
        !isTouchMode() &&
        !player.isPointerLockUnavailable() &&
        !isAnyModalOpen()
      ) {
        player.requestLock();
      }
    },
  });

  const syncVirtualDirections = () => {
    const activeDirs = new Set();
    for (const entry of dpadActivePointers.values()) {
      if (entry.dir) activeDirs.add(entry.dir);
    }
    for (const dir of ['forward', 'backward', 'left', 'right']) {
      player.setVirtualDirection(dir, activeDirs.has(dir));
    }
  };

  const clearAllTouchControls = () => {
    for (const [pointerId, entry] of dpadActivePointers.entries()) {
      try {
        if (entry.btn?.hasPointerCapture?.(pointerId)) {
          entry.btn.releasePointerCapture(pointerId);
        }
      } catch {
        // Bỏ qua nếu pointer capture đã mất
      }
    }
    dpadActivePointers.clear();
    for (const btn of touchDpadBtns) btn.classList.remove('is-pressed');
    player.clearVirtualDirections();
  };

  const syncControlHints = () => {
    const playing = isPlayingActive();
    const touch = isTouchMode();
    const locked = player.isLocked();
    const unavailable = player.isPointerLockUnavailable();
    gameScreen?.classList.toggle('is-touch-mode', touch);
    gameScreen?.classList.toggle('is-pointer-unlocked', playing && !locked && !touch);
    canvas.classList.toggle('is-unlocked-look', playing && !locked && !touch);
    if (unlockedHintEl && unlockedHintTextEl) {
      const showDesktopHint = playing && !locked && !touch;
      unlockedHintEl.classList.toggle('hidden', !showDesktopHint);
      if (showDesktopHint) {
        unlockedHintTextEl.textContent = unavailable
          ? 'Kéo chuột xoay • Click vật để xem • WASD di chuyển • F đèn pin • Esc tạm dừng'
          : 'Kéo chuột xoay • Click vật để xem • Click khoảng trống để khóa chuột • WASD di chuyển';
      }
    }
    if (touchControlsEl) {
      const showTouch = playing && touch;
      touchControlsEl.classList.toggle('hidden', !showTouch);
      if (!showTouch) clearAllTouchControls();
    }
  };

  const syncPauseState = () => {
    const anyModal = isAnyModalOpen();
    const paused = inGame && isPaused && !anyModal && !isRoomTransitioning;
    const playing = inGame && !paused && !anyModal && !isRoomTransitioning;
    if (paused && !wasPauseVisible) {
      pauseReturnFocusEl = modals.captureReturnFocus(pauseReturnFocusEl);
    }
    gameScreen?.classList.toggle('is-paused', paused || anyModal);
    pauseOverlay?.classList.toggle('hidden', !paused);
    player.setActive(playing);
    if (!playing) {
      interaction.clearTarget();
      clearAllTouchControls();
    }
    syncControlHints();
    if (paused && !wasPauseVisible) {
      wasPauseVisible = true;
      modals.focusFirstInContainer(pauseOverlay, document.getElementById('btn-resume'));
    } else if (!paused && wasPauseVisible) {
      wasPauseVisible = false;
      const target = pauseReturnFocusEl;
      pauseReturnFocusEl = null;
      if (!anyModal && !player.isLocked()) restoreFocusSafe(target);
    }
  };

  const flashlight = createFlashlight(scene, player.camera, {
    isActive: isPlayingActive,
    onToggle: updateFlashlightHud,
  });
  updateFlashlightHud(flashlight.isEnabled());

  let visualPipeline = null;
  const syncQualityButtons = () => {
    const active = visualPipeline?.getQualityPreset?.() || settings.qualityPreset || 'high';
    for (const btn of controls.qualityBtns || []) {
      const match = btn.dataset.qualityPreset === active;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-pressed', String(match));
    }
  };

  visualPipeline = createVisualPipeline(scene, player.camera, {
    initialQuality: settings.qualityPreset || 'high',
    manualQuality: false,
    onQualityChange: (nextPreset) => {
      if (settings.qualityPreset !== nextPreset) {
        settings.qualityPreset = nextPreset;
      }
      syncQualityButtons();
    },
  });

  const canUnlockAuditoriumDoor = () =>
    Boolean(isDoorUnlocked('door_foyer_to_aud', state) || debugBypassDoorLock);

  const syncAuditoriumDoorPrompt = () => {
    const door = foyerRoom?.auditoriumDoor;
    if (!door) return;
    if (door.isOpen()) {
      door.setPrompt('Đóng cửa Khán phòng');
    } else if (canUnlockAuditoriumDoor()) {
      door.setPrompt('Mở cửa vào Khán phòng');
    } else {
      door.setPrompt('Cửa vào Khán phòng');
    }
  };

  const syncOfficeDoorPrompt = () => {
    const door = foyerRoom?.officeDoor;
    if (!door) return;
    if (door.isOpen?.()) {
      door.setPrompt('Đóng cửa Văn phòng');
    } else if (isDoorUnlocked('door_foyer_to_office', state)) {
      door.setPrompt('Mở cửa Văn phòng giám đốc');
    } else {
      door.setPrompt('Cửa vào Văn phòng (Đang khóa)');
    }
  };

  const syncOfficeDressingDoorPrompt = () => {
    const door = officeRoom?.dressingDoor;
    if (!door) return;
    if (door.isOpen?.()) {
      door.setPrompt('Đóng cửa Phòng hóa trang');
    } else if (isDoorUnlocked('door_office_to_dressing', state)) {
      door.setPrompt('Mở cửa Phòng hóa trang');
    } else {
      door.setPrompt('Cửa Phòng hóa trang (Đang khóa)');
    }
  };

  const syncAudBackstageDoorPrompt = () => {
    const door = auditoriumRoom?.backstageDoor;
    if (!door) return;
    if (door.isOpen?.()) {
      door.setPrompt('Đóng lối cánh gà');
    } else if (isDoorUnlocked('door_aud_to_bs', state)) {
      door.setPrompt('Mở lối cánh gà');
    } else {
      door.setPrompt('Lối cánh gà (Đang khóa)');
    }
  };

  const syncAudBoothDoorPrompt = () => {
    const door = auditoriumRoom?.boothDoor;
    if (!door) return;
    if (door.isOpen?.()) {
      door.setPrompt('Đóng cửa Phòng điều khiển');
    } else if (isDoorUnlocked('door_aud_to_booth', state)) {
      door.setPrompt('Mở cửa Phòng điều khiển');
    } else {
      door.setPrompt('Cửa Phòng điều khiển (Đang khóa)');
    }
  };

  const syncBsBoothDoorPrompt = () => {
    const door = backstageRoom?.boothDoor;
    if (!door) return;
    if (door.isOpen?.()) {
      door.setPrompt('Đóng cửa Phòng điều khiển');
    } else if (isDoorUnlocked('door_bs_to_booth', state)) {
      door.setPrompt('Mở cửa Phòng điều khiển');
    } else {
      door.setPrompt('Cửa Phòng điều khiển (Đang khóa)');
    }
  };

  const syncBsDressingDoorPrompt = () => {
    const door = backstageRoom?.dressingDoor;
    if (!door) return;
    if (door.isOpen?.()) {
      door.setPrompt('Đóng cửa Phòng hóa trang');
    } else if (isDoorUnlocked('door_bs_to_dressing', state)) {
      door.setPrompt('Mở cửa Phòng hóa trang');
    } else {
      door.setPrompt('Cửa Phòng hóa trang (Đang khóa)');
    }
  };

  const syncSeamlessDoorPrompts = () => {
    syncAuditoriumDoorPrompt();
    syncOfficeDoorPrompt();
    syncOfficeDressingDoorPrompt();
    syncAudBackstageDoorPrompt();
    syncAudBoothDoorPrompt();
    syncBsBoothDoorPrompt();
    syncBsDressingDoorPrompt();
    const portalId = seamlessWorld?.getActivePortalId?.();
    const upperDoor = seamlessWorld?.getActiveBridge?.()?.upperDoor;
    if (upperDoor && (portalId === 'aud_booth' || portalId === 'bs_booth')) {
      upperDoor.setPrompt(
        portalId === 'aud_booth'
          ? upperDoor.isOpen?.() ? 'Đóng lối xuống Khán phòng' : 'Mở lối xuống Khán phòng'
          : upperDoor.isOpen?.() ? 'Đóng cửa về Hậu trường' : 'Mở cửa về Hậu trường'
      );
    }
  };

  const syncBackstageState = () => {
    backstageRoom?.syncState?.({
      storageUnlocked: Boolean(state.flags.confronted_khoa),
      boothUnlocked: isDoorUnlocked('door_bs_to_booth', state),
      dressingUnlocked: isDoorUnlocked('door_bs_to_dressing', state),
    });
  };

  const syncBoothState = () => {
    boothRoom?.syncState?.({
      lightSolved: Boolean(state.flags.solved_light_sequence),
    });
  };

  const syncDressingState = () => {
    dressingRoom?.syncState?.({
      foundOldPlan: Boolean(state.flags.found_old_plan),
      blueprintSolved: Boolean(state.flags.solved_blueprint_puzzle),
      canOpenHiddenDoor: isDoorUnlocked('door_dressing_to_room13', state),
      hiddenDoorOpened: Boolean(state.flags.opened_hidden_door || state.flags.entered_echo),
    });
  };

  const syncRoom13State = () => {
    room13Room?.syncState?.({
      beat: state.echoBeat || 1,
      tapeFound: Boolean(state.flags.found_phuc_tape),
      tapeSolved: Boolean(state.flags.solved_tape),
      reducedFlash: Boolean(settings.reducedFlash),
    });
  };

  const handleStateChange = () => {
    syncSeamlessDoorPrompts();
    syncBackstageState();
    syncBoothState();
    syncDressingState();
    syncRoom13State();
    syncHudState();
    if (inGame && activeRoom) save3dState(state);
    syncSaveSummary();
  };

  let auditoriumInteractions = null;
  let officeInteractions = null;
  let backstageInteractions = null;
  let boothInteractions = null;
  let dressingInteractions = null;
  let room13Interactions = null;

  modals = createModals3D({
    dom: {
      gameScreen,
      modalBackdrop,
      modalShell,
      modalHeader,
      modalTitle,
      modalCloseBtn,
      modalBody,
      puzzleModalBackdrop,
      puzzleModalShell,
      puzzleModalTitle,
      puzzleModalBody,
      pauseOverlay,
      dockNotebook,
      dockEvidence,
      dockMap,
      dockDeduction,
      toastEl,
    },
    getState: () => state,
    getSettings: () => settings,
    getActiveRoomId: () => activeRoomId,
    isInGame: () => inGame,
    isRoomTransitioning: () => isRoomTransitioning,
    isTouchMode,
    isEnteringBlockingTitle: () => enteringFoyer || dispatchCall.isActive() || exteriorWalk.isActive(),
    canUnlockAuditoriumDoor,
    player,
    audio,
    unlockAudio: () => unlockAudio(),
    applySettings: (patch) => applySettings(patch),
    syncMuteButtonVisual: (...args) => syncMuteButtonVisual(...args),
    setPaused: (val) => {
      isPaused = val;
    },
    setSuppressUnlockPause: (val) => {
      suppressUnlockPause = val;
    },
    syncPauseState,
    clearInteractionTarget: () => interaction?.clearTarget?.(),
    showToast,
    onStateChange: handleStateChange,
    saveStateAndSyncHud: () => {
      save3dState(state);
      syncHudState();
      syncSaveSummary();
    },
    saveStateAndSyncSummary: () => {
      save3dState(state);
      syncSaveSummary();
    },
    transitionToRoom: (roomId, spawnId) => transitionToRoom(roomId, spawnId),
    showScreen: (name) => showScreen(name),
    beginNewGamePrologue: () => beginNewGamePrologue(),
    onInspectDressingMirror: () =>
      dressingInteractions?.handleInteract?.({ id: 'dr_mirror', label: 'Chiếc gương nứt' }),
    onPlayFakeKnock: () => auditoriumInteractions?.playCurtainFakeKnock?.(),
    onPlayStageEcho: () => auditoriumInteractions?.playStageEcho?.(),
    onPlayCassetteClick: () => room13Interactions?.playCassetteClick?.(),
    onPlayRoom13EchoChime: () => room13Interactions?.playEchoChime?.(),
  });

  const {
    openModal,
    closeModal,
    closePuzzleModal,
    openBlueprintModal,
    openLightPuzzleModal,
    openSoundCompareModal,
    openCassetteModal,
    openTimelineModal,
    openDeductionModal,
    openEndingModal,
    openTitleSettingsModal,
    openHintModal,
    openMapModal,
    openEvidenceModal,
    openNotebookModal,
    openDeductionFromDock,
  } = modals;

  const foyerInteractions = createFoyerInteractions({
    getState: () => state,
    onStateChange: handleStateChange,
    audio,
    showToast,
    showKhoaBubble,
    openModal,
    closeModal: () => closeModal({ resumeLock: true }),
    navigateToRoom: (roomId, spawnId) => transitionToRoom(roomId, spawnId),
    getClockSoundPos: () => roomLocalToWorld(foyerRoom, CLOCK_SOUND_POS),
    scheduleTimeout,
  });

  const getReducedMotion = () =>
    Boolean(settings.reducedFlash || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const createSeamlessRoomInstance = (roomId) => {
    const reducedMotion = getReducedMotion();
    if (roomId === 'foyer') {
      return createFoyerRoom(scene, { externalLighting: true, reducedMotion });
    }
    if (roomId === 'auditorium') {
      return createAuditoriumRoom(scene, {
        externalLighting: true,
        seamlessFoyer: true,
        reducedMotion,
        programCollected: state.evidence.includes('ev_program'),
      });
    }
    if (roomId === 'office') {
      return createOfficeRoom(scene, {
        externalLighting: true,
        reducedMotion,
        vanArrived: Boolean(state.flags.van_arrived),
        playerPosition: player.getOrientation().position,
      });
    }
    if (roomId === 'backstage') {
      return createBackstageRoom(scene, {
        externalLighting: true,
        reducedMotion,
        storageUnlocked: Boolean(state.flags.confronted_khoa),
        boothUnlocked: isDoorUnlocked('door_bs_to_booth', state),
        dressingUnlocked: isDoorUnlocked('door_bs_to_dressing', state),
      });
    }
    if (roomId === 'booth') {
      return createBoothRoom(scene, {
        externalLighting: true,
        lightSolved: Boolean(state.flags.solved_light_sequence),
      });
    }
    if (roomId === 'dressing') {
      return createDressingRoom(scene, {
        externalLighting: true,
        seamlessRoom13: true,
        reducedMotion,
        foundOldPlan: Boolean(state.flags.found_old_plan),
        blueprintSolved: Boolean(state.flags.solved_blueprint_puzzle),
        canOpenHiddenDoor: isDoorUnlocked('door_dressing_to_room13', state),
        hiddenDoorOpened: Boolean(state.flags.opened_hidden_door || state.flags.entered_echo),
      });
    }
    if (roomId === 'room13') {
      return createRoom13(scene, {
        externalLighting: true,
        seamlessDressing: true,
        dressingMounted: Boolean(dressingRoom),
        beat: 1,
        tapeFound: Boolean(state.flags.found_phuc_tape),
        tapeSolved: Boolean(state.flags.solved_tape),
        reducedFlash: Boolean(settings.reducedFlash),
      });
    }
    throw new Error(`[main-3d] Unknown seamless room "${roomId}"`);
  };

  const handleRoomMounted = (roomId, room) => {
    if (roomId === 'foyer') {
      foyerRoom = room;
      foyerEvents = createFoyerEvents({
        foyer: foyerRoom,
        player,
        audio,
        getSettings: () => settings,
        initialFired: foyerEventFired,
      });
      foyerRoom?.khoa?.setPatrolPaused?.(activeRoomId !== 'foyer');
      foyerRoom?.khoa?.ready?.then?.(() => {
        if (!disposed) visualPipeline.syncSceneShadows(foyerRoom?.root);
      });
      syncAuditoriumDoorPrompt();
      syncOfficeDoorPrompt();
    } else if (roomId === 'auditorium') {
      auditoriumRoom = room;
      syncAudBackstageDoorPrompt();
      syncAudBoothDoorPrompt();
    } else if (roomId === 'office') {
      officeRoom = room;
      syncOfficeDressingDoorPrompt();
      scheduleTimeout(() => visualPipeline.syncSceneShadows(officeRoom?.root), 600);
      scheduleTimeout(() => visualPipeline.syncSceneShadows(officeRoom?.root), 1500);
    } else if (roomId === 'backstage') {
      backstageRoom = room;
      syncBackstageState();
      syncBsBoothDoorPrompt();
      syncBsDressingDoorPrompt();
    } else if (roomId === 'booth') {
      boothRoom = room;
      syncBoothState();
    } else if (roomId === 'dressing') {
      dressingRoom = room;
      syncDressingState();
    } else if (roomId === 'room13') {
      room13Room = room;
      syncRoom13State();
    }
    visualPipeline.syncSceneShadows(room?.root);
  };

  const handleRoomDisposed = (roomId) => {
    if (roomId === 'foyer') {
      if (foyerEvents) {
        foyerEventFired = { ...foyerEvents.getState().fired };
      }
      foyerEvents = null;
      foyerRoom = null;
      hideKhoaBubble();
    } else if (roomId === 'auditorium') {
      auditoriumInteractions?.dispose?.();
      auditoriumRoom = null;
    } else if (roomId === 'office') {
      officeInteractions?.dispose?.();
      officeRoom = null;
    } else if (roomId === 'backstage') {
      backstageInteractions?.dispose?.();
      backstageRoom = null;
    } else if (roomId === 'booth') {
      boothInteractions?.dispose?.();
      boothRoom = null;
    } else if (roomId === 'dressing') {
      dressingRoom = null;
    } else if (roomId === 'room13') {
      room13Interactions?.stopEchoSequence?.({ keepMuted: false });
      room13Room = null;
    }
  };

  const handleSeamlessRoomChange = (nextRoomId, { prevRoomId, activeRoom: nextRoom }) => {
    if (prevRoomId === 'room13' && nextRoomId !== 'room13') {
      room13Interactions?.stopEchoSequence?.({ keepMuted: false });
      room13Room?.setBeat?.(1);
    }
    if (prevRoomId === 'auditorium' && nextRoomId !== 'auditorium') {
      auditoriumInteractions?.cancelStageEchoCardTimer?.();
    }
    activeRoomId = nextRoomId;
    activeRoom = nextRoom;
    state.scene = nextRoomId;

    if (foyerRoom?.khoa) {
      foyerRoom.khoa.setPatrolPaused?.(nextRoomId !== 'foyer');
    }
    if (nextRoomId !== 'foyer') {
      hideKhoaBubble();
    }

    if (nextRoomId === 'room13') {
      room13Interactions?.startEchoSequence?.();
    } else if (nextRoomId === 'auditorium') {
      audio.setRoomAmbience?.('auditorium');
    } else {
      audio.setRoomAmbience?.('foyer');
    }

    interaction.clearTarget();
    syncSeamlessDoorPrompts();
    if (nextRoomId === 'backstage') syncBackstageState();
    if (nextRoomId === 'booth') syncBoothState();
    if (nextRoomId === 'dressing') syncDressingState();
    syncHudState();
    if (inGame) {
      save3dState(state);
      syncSaveSummary();
    }
  };

  const seamlessWorld = createSeamlessWorldManager(scene, {
    createRoom: createSeamlessRoomInstance,
    getCamera: () => player.camera,
    getReducedMotion,
    onRoomMounted: handleRoomMounted,
    onRoomDisposed: handleRoomDisposed,
    onActiveRoomChange: handleSeamlessRoomChange,
    onAdjustCameraYaw: (deltaRad) => player.adjustYaw(deltaRad),
    onShadowLightChange: (light) => visualPipeline.attachShadowLight(light),
    onEnvironmentModeChange: (mode, intensity) => visualPipeline.setEnvironmentMode(mode, intensity),
    onRebase: ({ invMatrix }) => {
      if (invMatrix) audio.transformActiveCue?.(invMatrix);
      audio.updateListener(player.getOrientation());
      interaction.clearTarget();
    },
  });

  const handleDressingMirrorToggle = ({ forceOpen = false, silentAudio = false } = {}) => {
    const door = dressingRoom?.mirrorDoor;
    if (!door || !seamlessWorld.isActive()) return false;
    const mirrorWorldPos = roomLocalToWorld(dressingRoom, { x: 12.77, y: 1.11, z: 0 });
    if (!seamlessWorld.isPortalOpen('dressing_room13')) {
      seamlessWorld.openPortal('dressing_room13', {
        immediate: false,
        playerPos: player.getOrientation().position,
      });
      if (!silentAudio) {
        audio.playDoorCreak?.(mirrorWorldPos, {
          label: 'Gương nứt',
          source: '[gương nứt]',
          text: 'Khung gương trượt sang một bên, mở thông lối vào Phòng 13.',
        });
      }
      syncDressingState();
      interaction.clearTarget();
      return true;
    }
    if (forceOpen) return true;
    const res = seamlessWorld.closePortal('dressing_room13', {
      immediate: false,
      playerPos: player.getOrientation().position,
    });
    if (!res.ok) {
      if (res.reason === 'blocked') {
        showToast('Hãy bước lùi ra khỏi ngưỡng gương trước khi đóng.');
      }
      return false;
    }
    if (!silentAudio) {
      audio.playDoorCreak?.(mirrorWorldPos, {
        label: 'Gương nứt',
        source: '[gương nứt]',
        text: 'Khung gương trượt khép lại.',
      });
    }
    syncDressingState();
    interaction.clearTarget();
    return true;
  };

  const handleSeamlessDoorToggle = (doorId) => {
    const portal = getPortalForDoor(doorId);
    if (!portal || !seamlessWorld.isActive()) return false;
    if (portal.id === 'dressing_room13') {
      return handleDressingMirrorToggle();
    }

    const playerPos = player.getOrientation().position;
    const currentlyOpen = seamlessWorld.isPortalOpen(portal.id);

    if (!currentlyOpen) {
      if (doorId === 'door_foyer_to_aud' && !canUnlockAuditoriumDoor()) {
        audio.playLockedDoor();
        showToast('Cửa Khán phòng đang khép khóa. Hãy nói chuyện với Khoa ở Sảnh trước.');
        return false;
      }
      if (doorId === 'door_foyer_to_office' && !isDoorUnlocked('door_foyer_to_office', state)) {
        audio.playLockedDoor();
        showToast('Cửa Văn phòng đang khóa chốt trong. Cần mở lối Hậu trường trước.');
        return false;
      }
      if (doorId === 'door_office_to_dressing' && !isDoorUnlocked('door_office_to_dressing', state)) {
        audio.playLockedDoor();
        showToast('Cửa Phòng hóa trang đang khóa. Cần mở lối Hậu trường trước.');
        return false;
      }
      if (doorId === 'door_aud_to_bs' && !isDoorUnlocked('door_aud_to_bs', state)) {
        audio.playLockedDoor();
        showToast('Cửa hậu trường còn khóa. Cần nói chuyện với Khoa ở Sảnh và kiểm tra Sân khấu trước.');
        return false;
      }
      if (doorId === 'door_aud_to_booth' && !isDoorUnlocked('door_aud_to_booth', state)) {
        audio.playLockedDoor();
        showToast('Cửa Phòng điều khiển còn khóa. Cần mở lối Hậu trường trước.');
        return false;
      }
      if (doorId === 'door_bs_to_booth' && !isDoorUnlocked('door_bs_to_booth', state)) {
        audio.playLockedDoor();
        showToast('Cửa Phòng điều khiển đang khóa. Cần mở lối Hậu trường trước.');
        return false;
      }
      if (doorId === 'door_bs_to_dressing' && !isDoorUnlocked('door_bs_to_dressing', state)) {
        audio.playLockedDoor();
        showToast('Cửa Phòng hóa trang đang khóa. Cần mở lối Hậu trường trước.');
        return false;
      }

      const opened = seamlessWorld.openPortal(portal.id, { immediate: false, playerPos });
      if (!opened) return false;
      if (portal.id === 'foyer_aud' || portal.id === 'aud_bs' || portal.id === 'aud_booth') {
        auditoriumInteractions?.cancelStageEchoCardTimer?.();
      }
      if (doorId === 'door_aud_to_bs' && !state.flags.unlocked_backstage) {
        state.flags.unlocked_backstage = true;
        addNote(state, 'note_backstage_open', BACKSTAGE_OPEN_NOTE_TEXT, 'Tiến trình', 'confirmed');
        handleStateChange();
        showToast('Đã mở khu Hậu trường, Văn phòng, Phòng hóa trang & Điều khiển.');
      }
      const wp = seamlessWorld.getWorldPortal(portal.id);
      const creakPos = wp?.center ? { x: wp.center.x, y: (wp.center.y || 0) + 1.1, z: wp.center.z } : playerPos;
      if (portal.id === 'foyer_aud') {
        audio.playDoorCreak(creakPos, {
          label: 'Cửa Khán phòng',
          source: '[cửa Khán phòng]',
          text:
            activeRoomId === 'auditorium'
              ? 'Hai cánh cửa nhung đỏ mở ra phía Sảnh.'
              : 'Hai cánh cửa nhung đỏ kẽo kẹt mở ra — Khán phòng hiện ra phía trước.',
        });
      } else if (portal.id === 'foyer_office') {
        audio.playDoorCreak(creakPos, {
          label: 'Cửa Văn phòng',
          source: '[cửa Văn phòng]',
          text:
            activeRoomId === 'office'
              ? 'Cánh cửa mở thông trở lại Sảnh.'
              : 'Cánh cửa Văn phòng giám đốc mở vào trong.',
        });
      } else if (portal.id === 'office_dressing') {
        audio.playDoorCreak(creakPos, {
          label: 'Cửa Phòng hóa trang',
          source: '[cửa Phòng hóa trang]',
          text:
            activeRoomId === 'dressing'
              ? 'Cánh cửa mở thông trở lại Văn phòng giám đốc.'
              : 'Cánh cửa mở ra hành lang dài của Phòng hóa trang.',
        });
      } else if (portal.id === 'aud_bs') {
        audio.playDoorCreak(creakPos, {
          label: 'Lối cánh gà',
          source: '[cửa Hậu trường]',
          text:
            activeRoomId === 'backstage'
              ? 'Cánh cửa cánh gà mở thông trở lại Khán phòng.'
              : 'Cánh cửa cánh gà kẽo kẹt mở dẫn vào Hậu trường.',
        });
      } else if (portal.id === 'aud_booth') {
        audio.playDoorCreak(creakPos, {
          label: 'Cửa Phòng điều khiển',
          source: '[cửa Phòng điều khiển]',
          text:
            activeRoomId === 'booth'
              ? 'Cánh cửa mở ra cầu thang kỹ thuật dẫn xuống Khán phòng.'
              : 'Cánh cửa mở ra cầu thang kỹ thuật dẫn lên Phòng điều khiển.',
        });
      } else if (portal.id === 'bs_booth') {
        audio.playDoorCreak(creakPos, {
          label: 'Cửa Phòng điều khiển',
          source: '[cửa Phòng điều khiển]',
          text:
            activeRoomId === 'booth'
              ? 'Cánh cửa mở ra cầu thang kỹ thuật dẫn xuống Hậu trường.'
              : 'Cánh cửa mở ra cầu thang kỹ thuật dẫn lên Phòng điều khiển.',
        });
      } else if (portal.id === 'bs_dressing') {
        audio.playDoorCreak(creakPos, {
          label: 'Cửa Phòng hóa trang',
          source: '[cửa Phòng hóa trang]',
          text:
            activeRoomId === 'dressing'
              ? 'Cánh cửa mở thông trở lại Hậu trường.'
              : 'Cánh cửa mở ra hành lang dài của Phòng hóa trang.',
        });
      }
      syncSeamlessDoorPrompts();
      interaction.clearTarget();
      return true;
    }

    const res = seamlessWorld.closePortal(portal.id, { immediate: false, playerPos });
    if (!res.ok) {
      if (res.reason === 'blocked') {
        audio.playLockedDoor();
        showToast(
          portal.id === 'aud_booth' || portal.id === 'bs_booth'
            ? 'Hãy rời khỏi cầu thang kỹ thuật trước khi đóng cửa.'
            : 'Hãy bước lùi ra khỏi ngưỡng cửa trước khi đóng.'
        );
      }
      return false;
    }
    const wp = seamlessWorld.getWorldPortal(portal.id);
    const creakPos = wp?.center ? { x: wp.center.x, y: (wp.center.y || 0) + 1.1, z: wp.center.z } : playerPos;
    if (portal.id === 'foyer_aud') {
      audio.playDoorCreak(creakPos, {
        label: 'Cửa Khán phòng',
        source: '[cửa Khán phòng]',
        text: 'Hai cánh cửa nhung đỏ khép lại.',
      });
    } else if (portal.id === 'foyer_office') {
      audio.playDoorCreak(creakPos, {
        label: 'Cửa Văn phòng',
        source: '[cửa Văn phòng]',
        text: 'Cánh cửa Văn phòng khép lại.',
      });
    } else if (portal.id === 'office_dressing') {
      audio.playDoorCreak(creakPos, {
        label: 'Cửa Phòng hóa trang',
        source: '[cửa Phòng hóa trang]',
        text: 'Cánh cửa Phòng hóa trang khép lại.',
      });
    } else if (portal.id === 'aud_bs') {
      audio.playDoorCreak(creakPos, {
        label: 'Lối cánh gà',
        source: '[cửa Hậu trường]',
        text: 'Cánh cửa cánh gà khép lại.',
      });
    } else if (portal.id === 'aud_booth' || portal.id === 'bs_booth') {
      audio.playDoorCreak(creakPos, {
        label: 'Cửa Phòng điều khiển',
        source: '[cửa Phòng điều khiển]',
        text: 'Cửa cầu thang kỹ thuật khép lại.',
      });
    } else if (portal.id === 'bs_dressing') {
      audio.playDoorCreak(creakPos, {
        label: 'Cửa Phòng hóa trang',
        source: '[cửa Phòng hóa trang]',
        text: 'Cánh cửa Phòng hóa trang khép lại.',
      });
    }
    syncSeamlessDoorPrompts();
    interaction.clearTarget();
    return true;
  };

  const unloadCurrentRoom = () => {
    interaction.clearTarget();
    hideKhoaBubble();
    auditoriumInteractions?.dispose?.();
    officeInteractions?.dispose?.();
    backstageInteractions?.dispose?.();
    boothInteractions?.dispose?.();
    dressingInteractions?.dispose?.();
    room13Interactions?.dispose?.();
    foyerEvents = null;
    if (seamlessWorld.isActive()) {
      seamlessWorld.unload();
      room13Room = null;
      dressingRoom = null;
    }
    if (room13Room) {
      room13Room.dispose();
      room13Room = null;
    }
    if (dressingRoom) {
      dressingRoom.dispose();
      dressingRoom = null;
    }
    if (boothRoom) {
      boothRoom.dispose();
      boothRoom = null;
    }
    if (backstageRoom) {
      backstageRoom.dispose();
      backstageRoom = null;
    }
    if (officeRoom) {
      officeRoom.dispose();
      officeRoom = null;
    }
    if (auditoriumRoom) {
      auditoriumRoom.dispose();
      auditoriumRoom = null;
    }
    if (foyerRoom) {
      foyerRoom.dispose();
      foyerRoom = null;
    }
    activeRoom = null;
    activeRoomId = null;
    scene.fogMode = Scene.FOGMODE_NONE;
    scene.clearColor = new Color4(0.051, 0.043, 0.039, 1);
  };

  const syncRoomCollisionBounds = (...rooms) => {
    for (const room of rooms) {
      room?.root?.computeWorldMatrix(true);
    }
    for (const mesh of scene.meshes) {
      if (!mesh || !mesh.checkCollisions) continue;
      mesh.computeWorldMatrix(true);
      mesh.refreshBoundingInfo(true);
    }
  };

  const loadRoom = (roomId, spawnId = null) => {
    if (SEAMLESS_ROOMS.has(roomId)) {
      unloadCurrentRoom();
      const defaultSpawnByRoom = {
        foyer: 'foyer_from_exterior',
        auditorium: 'aud_from_foyer',
        office: 'office_from_foyer',
        backstage: 'bs_from_auditorium',
        booth: 'booth_from_backstage',
        dressing: 'dressing_from_backstage',
        room13: 'room13_from_dressing',
      };
      const resolvedSpawnId = spawnId || defaultSpawnByRoom[roomId] || null;
      const rawSpawn = getSpawnPoint(roomId, resolvedSpawnId);
      const spawn =
        roomId === 'foyer' && resolvedSpawnId === 'foyer_from_office' && rawSpawn
          ? { ...rawSpawn, facingYaw: 215 }
          : rawSpawn;
      const initialPlayerPos = spawn
        ? { x: spawn.position.x, y: spawn.position.y + 1.65, z: spawn.position.z }
        : { x: 0, y: 1.65, z: 0 };

      activeRoomId = roomId;
      const mountedRoom = seamlessWorld.mountRoom(roomId, { initialPlayerPos });
      activeRoom = mountedRoom;
      state.scene = roomId;
      player.camera.applyGravity = true;
      player.spawnAt(spawn);
      if (roomId === 'foyer') {
        foyerRoom?.khoa?.setPatrolPaused?.(false);
        audio.setRoomAmbience?.('foyer');
      } else if (roomId === 'auditorium') {
        audio.setRoomAmbience?.('auditorium');
      } else if (roomId === 'room13') {
        room13Interactions?.startEchoSequence?.();
      } else {
        audio.setRoomAmbience?.('foyer');
      }
      interaction.clearTarget();
      syncSeamlessDoorPrompts();
      if (roomId === 'backstage') syncBackstageState();
      if (roomId === 'booth') syncBoothState();
      if (roomId === 'dressing') syncDressingState();
      seamlessWorld.update(0, {
        playerPos: player.getOrientation().position,
        inGame,
        isTransitioning: false,
      });
      syncHudState();
      if (inGame) {
        save3dState(state);
        syncSaveSummary();
      }
      return;
    }
  };

  function transitionToRoom(roomId, spawnId = null) {
    if (isRoomTransitioning || !inGame) return false;
    isRoomTransitioning = true;
    const prevRoomId = activeRoomId;
    if (modals.isModalOpen()) closeModal({ resumeLock: false });
    if (modals.isPuzzleModalOpen()) closePuzzleModal({ resumeLock: false });
    syncPauseState();
    interaction.clearTarget();
    hideKhoaBubble();
    if (roomId === 'room13') {
      save3dState(state);
      syncSaveSummary();
    }
    if (activeRoomId === 'room13') {
      room13Interactions?.stopEchoSequence?.();
    }
    let creakPos = { x: 0, y: 1.15, z: 0.04 };
    let creakSub = {
      label: 'Cửa Văn phòng',
      source: '[cửa Văn phòng]',
      text: 'Bạn khép cửa bước trở lại Sảnh.',
    };
    if (activeRoomId === 'booth' && roomId === 'backstage') {
      creakPos = { x: 2.36, y: 1.15, z: 1.45 };
      creakSub = {
        label: 'Cửa Hậu trường',
        source: '[cửa Hậu trường]',
        text: 'Bạn khép cửa Phòng điều khiển bước trở lại Hậu trường.',
      };
    } else if (activeRoomId === 'booth' && roomId === 'auditorium') {
      creakPos = { x: 0.45, y: 1.15, z: 0.04 };
      creakSub = {
        label: 'Lối xuống Khán phòng',
        source: '[cửa Phòng điều khiển]',
        text: 'Bạn theo cầu thang kỹ thuật bước trở lại Khán phòng.',
      };
    } else if (activeRoomId === 'dressing' && roomId === 'backstage') {
      creakPos = { x: 0.04, y: 1.15, z: 0 };
      creakSub = {
        label: 'Cửa Hậu trường',
        source: '[cửa Hậu trường]',
        text: 'Bạn khép cửa Phòng hóa trang bước trở lại Hậu trường.',
      };
    } else if (activeRoomId === 'dressing' && roomId === 'office') {
      creakPos = { x: 1.25, y: 1.15, z: -1.66 };
      creakSub = {
        label: 'Cửa Văn phòng',
        source: '[cửa Văn phòng]',
        text: 'Bạn khép cửa hành lang bước trở lại Văn phòng giám đốc.',
      };
    } else if (roomId === 'dressing') {
      creakPos = activeRoomId === 'office'
        ? { x: 1.65, y: 1.15, z: 4.76 }
        : { x: 3.76, y: 1.15, z: 2.8 };
      creakSub = {
        label: 'Cửa Phòng hóa trang',
        source: '[cửa Phòng hóa trang]',
        text: 'Cánh cửa mở ra hành lang dài của Phòng hóa trang.',
      };
    } else if (roomId === 'booth') {
      creakPos =
        activeRoomId === 'auditorium'
          ? roomLocalToWorld(activeRoom, { x: -4.96, y: 1.15, z: 1.35 })
          : roomLocalToWorld(activeRoom, { x: -3.76, y: 1.15, z: 2.4 });
      creakSub = {
        label: 'Cửa Phòng điều khiển',
        source: '[cửa Phòng điều khiển]',
        text: 'Bạn mở cửa lên cầu thang kỹ thuật vào Phòng điều khiển.',
      };
    } else if (roomId === 'office') {
      creakPos = roomLocalToWorld(activeRoom, { x: 3.85, y: 1.15, z: 6.96 });
      creakSub = {
        label: 'Cửa Văn phòng',
        source: '[cửa Văn phòng]',
        text: 'Cánh cửa Văn phòng giám đốc mở hé vào trong.',
      };
    } else if (roomId === 'backstage') {
      creakPos = roomLocalToWorld(activeRoom, { x: 4.96, y: 1.15, z: 7.25 });
      creakSub = {
        label: 'Lối cánh gà',
        source: '[cửa Hậu trường]',
        text: 'Cánh cửa cánh gà kẽo kẹt mở dẫn vào Hậu trường.',
      };
    } else if (activeRoomId === 'backstage' && roomId === 'auditorium') {
      creakSub = {
        label: 'Lối cánh gà',
        source: '[cửa Hậu trường]',
        text: 'Bạn khép cửa cánh gà bước trở lại Khán phòng.',
      };
    }
    if (roomId !== 'room13' && activeRoomId !== 'room13') {
      audio.playDoorCreak?.(creakPos, creakSub);
    }

    const reduced = Boolean(
      settings.reducedFlash || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
    const halfMs = reduced ? 90 : 210;
    roomFadeCurtain.classList.toggle('is-reduced', reduced);
    roomFadeCurtain.classList.add('is-visible');

    const scheduleTransition = (fn, ms) => {
      const id = scheduleTimeout(() => {
        transitionTimers.delete(id);
        fn();
      }, ms);
      transitionTimers.add(id);
    };

    scheduleTransition(() => {
      let loadSucceeded = false;
      try {
        loadRoom(roomId, spawnId);
        loadSucceeded = true;
      } catch (err) {
        console.error(
          `[main-3d] Failed to load room "${roomId}" (spawn "${spawnId || 'default'}"):`,
          err
        );
        unloadCurrentRoom();
        let recovered = false;
        if (prevRoomId && prevRoomId !== roomId) {
          try {
            const fallbackSpawn =
              prevRoomId === 'dressing' && roomId === 'room13' ? 'dressing_from_room13' : null;
            loadRoom(prevRoomId, fallbackSpawn);
            recovered = true;
          } catch (recoverErr) {
            console.error(`[main-3d] Failed to restore room "${prevRoomId}":`, recoverErr);
            unloadCurrentRoom();
          }
        }
        if (!recovered) {
          try {
            loadRoom('foyer');
          } catch (foyerErr) {
            console.error('[main-3d] Failed to load fallback foyer room:', foyerErr);
            player.camera.applyGravity = false;
          }
        }
        showToast('Không thể tải phòng đích — đã khôi phục vị trí an toàn.');
      } finally {
        if (loadSucceeded) {
          scheduleTransition(() => {
            roomFadeCurtain.classList.remove('is-visible');
            scheduleTransition(() => {
              isRoomTransitioning = false;
              syncPauseState();
            }, halfMs);
          }, 40);
        } else {
          roomFadeCurtain.classList.remove('is-visible');
          isRoomTransitioning = false;
          syncPauseState();
        }
      }
    }, halfMs);
    return true;
  }

  auditoriumInteractions = createAuditoriumInteractions({
    getState: () => state,
    getSettings: () => settings,
    getActiveRoom: () => auditoriumRoom,
    getActiveRoomId: () => activeRoomId,
    onStateChange: handleStateChange,
    audio,
    player,
    showToast,
    openModal,
    closeModal,
    openSoundCompareModal,
    navigateToRoom: (roomId, spawnId) => {
      if (roomId === 'foyer') {
        handleSeamlessDoorToggle('door_aud_to_foyer');
        return;
      }
      if (roomId === 'backstage') {
        handleSeamlessDoorToggle('door_aud_to_bs');
        return;
      }
      if (roomId === 'booth') {
        handleSeamlessDoorToggle('door_aud_to_booth');
        return;
      }
      transitionToRoom(roomId, spawnId);
    },
    scheduleTimeout,
  });

  officeInteractions = createOfficeInteractions({
    getState: () => state,
    getActiveRoom: () => officeRoom,
    getPlayerPosition: () => player.getOrientation().position,
    onStateChange: handleStateChange,
    audio,
    showToast,
    openModal,
    closeModal,
    openBlueprintModal,
    navigateToRoom: (roomId, spawnId) => transitionToRoom(roomId, spawnId),
    scheduleTimeout,
  });

  backstageInteractions = createBackstageInteractions({
    getState: () => state,
    onStateChange: handleStateChange,
    audio,
    showToast,
    openModal,
    closeModal,
    openSoundCompareModal,
    navigateToRoom: (roomId, spawnId) => {
      if (roomId === 'auditorium') {
        handleSeamlessDoorToggle('door_bs_to_aud');
        return;
      }
      if (roomId === 'booth') {
        handleSeamlessDoorToggle('door_bs_to_booth');
        return;
      }
      if (roomId === 'dressing') {
        handleSeamlessDoorToggle('door_bs_to_dressing');
        return;
      }
      transitionToRoom(roomId, spawnId);
    },
  });

  boothInteractions = createBoothInteractions({
    getState: () => state,
    onStateChange: handleStateChange,
    audio,
    showToast,
    openModal,
    closeModal,
    openLightPuzzleModal,
    openSoundCompareModal,
    navigateToRoom: (roomId, spawnId) => {
      if (roomId === 'backstage') {
        handleSeamlessDoorToggle('door_booth_to_bs');
        return;
      }
      if (roomId === 'auditorium') {
        handleSeamlessDoorToggle('door_booth_to_aud');
        return;
      }
      transitionToRoom(roomId, spawnId);
    },
  });

  dressingInteractions = createDressingInteractions({
    getState: () => state,
    getSettings: () => settings,
    onStateChange: handleStateChange,
    audio,
    showToast,
    openModal,
    closeModal,
    openBlueprintModal,
    toggleRoom13Mirror: handleDressingMirrorToggle,
    navigateToRoom: (roomId, spawnId) => {
      if (roomId === 'room13' && seamlessWorld.isActive()) {
        handleDressingMirrorToggle({ forceOpen: true });
        return true;
      }
      if (roomId === 'backstage' && seamlessWorld.isActive()) {
        return handleSeamlessDoorToggle('door_dressing_to_bs');
      }
      if (roomId === 'office' && seamlessWorld.isActive()) {
        return handleSeamlessDoorToggle('door_dressing_to_office');
      }
      return transitionToRoom(roomId, spawnId);
    },
  });

  room13Interactions = createRoom13Interactions({
    getState: () => state,
    getSettings: () => settings,
    getActiveRoom: () => room13Room,
    onStateChange: handleStateChange,
    audio,
    showToast,
    openModal,
    closeModal,
    closePuzzleModal,
    openCassetteModal,
    navigateToRoom: (roomId, spawnId) => {
      if (roomId === 'dressing' && seamlessWorld.isActive()) {
        if (dressingRoom) {
          const shouldCloseMirror = Boolean((state.echoBeat || 1) >= 3 || state.echoTimerSec <= 0);
          const rawSp = getSpawnPoint('dressing', spawnId || 'dressing_from_room13');
          if (rawSp) {
            player.spawnAt({
              ...rawSp,
              position: roomLocalToWorld(dressingRoom, rawSp.position),
            });
          }
          room13Room?.setBeat?.(1);
          seamlessWorld.setActiveRoom('dressing');
          activeRoomId = 'dressing';
          activeRoom = dressingRoom;
          state.scene = 'dressing';
          audio.setRoomAmbience?.('foyer');
          interaction.clearTarget();
          if (shouldCloseMirror) {
            seamlessWorld.closePortal('dressing_room13', { immediate: false });
          }
          syncDressingState();
          syncSeamlessDoorPrompts();
          syncHudState();
          if (inGame) {
            save3dState(state);
            syncSaveSummary();
          }
          return true;
        }
        loadRoom('dressing', spawnId || 'dressing_from_room13');
        return true;
      }
      return transitionToRoom(roomId, spawnId);
    },
    updateEchoHud,
    isEchoPaused: () => isAnyModalOpen() || Boolean(pauseOverlay && !pauseOverlay.classList.contains('hidden')),
    isRoomTransitioning: () => isRoomTransitioning,
  });

  const interaction = createInteractionSystem(scene, player.camera, {
    maxDistance: 3.0,
    isActive: isPlayingActive,
    canPickTarget: (id) => {
      if (seamlessWorld.isDoorPickableInRoom(activeRoomId, id)) return true;
      if (activeRoomId === 'room13') return ROOM13_INTERACT_IDS.has(id);
      if (activeRoomId === 'dressing') return DRESSING_INTERACT_IDS.has(id);
      if (activeRoomId === 'booth') return BOOTH_INTERACT_IDS.has(id);
      if (activeRoomId === 'backstage') return BACKSTAGE_INTERACT_IDS.has(id);
      if (activeRoomId === 'office') return OFFICE_INTERACT_IDS.has(id);
      if (activeRoomId === 'auditorium') return AUDITORIUM_INTERACT_IDS.has(id);
      return FOYER_INTERACT_IDS.has(id);
    },
    onTargetChange: updatePrompt,
    onInteract: (target) => {
      if (target?.id && HINGED_SEAMLESS_DOOR_IDS.has(target.id)) {
        handleSeamlessDoorToggle(target.id);
        return;
      }
      if (activeRoomId === 'room13') {
        room13Interactions.handleInteract(target);
      } else if (activeRoomId === 'dressing') {
        dressingInteractions.handleInteract(target);
      } else if (activeRoomId === 'booth') {
        boothInteractions.handleInteract(target);
      } else if (activeRoomId === 'backstage') {
        backstageInteractions.handleInteract(target);
      } else if (activeRoomId === 'office') {
        officeInteractions.handleInteract(target);
      } else if (activeRoomId === 'foyer') {
        foyerInteractions.handleInteract(target);
      } else if (activeRoomId === 'auditorium') {
        auditoriumInteractions.handleInteract(target);
      }
    },
  });

  const syncMuteButtonVisual = (btn, labelEl, statusEl, wrapEl) => {
    const muted = Boolean(settings.muted);
    if (btn) {
      btn.setAttribute('aria-pressed', String(muted));
      btn.setAttribute('aria-label', muted ? 'Bật lại âm thanh' : 'Tắt tiếng nhanh');
      btn.classList.toggle('is-muted', muted);
      btn.querySelector('.icon-volume-on')?.classList.toggle('hidden', muted);
      btn.querySelector('.icon-volume-off')?.classList.toggle('hidden', !muted);
    }
    if (labelEl) labelEl.textContent = muted ? 'Bật lại âm thanh' : 'Tắt tiếng nhanh';
    if (statusEl) statusEl.textContent = muted ? 'Đang tắt tiếng' : 'Âm thanh đang bật';
    wrapEl?.classList.toggle('is-muted', muted);
  };

  const syncSettingsUi = () => {
    const musicPct = Math.round((Number.isFinite(settings.musicVolume) ? settings.musicVolume : 0.45) * 100);
    const sfxPct = Math.round((Number.isFinite(settings.sfxVolume) ? settings.sfxVolume : 0.65) * 100);
    const voicePct = Math.round((Number.isFinite(settings.voiceVolume) ? settings.voiceVolume : 0.7) * 100);
    if (controls.musicVolume) controls.musicVolume.value = String(musicPct);
    if (controls.musicVolumeValue) controls.musicVolumeValue.textContent = `${musicPct}%`;
    if (controls.sfxVolume) controls.sfxVolume.value = String(sfxPct);
    if (controls.sfxVolumeValue) controls.sfxVolumeValue.textContent = `${sfxPct}%`;
    if (controls.voiceVolume) controls.voiceVolume.value = String(voicePct);
    if (controls.voiceVolumeValue) controls.voiceVolumeValue.textContent = `${voicePct}%`;
    syncMuteButtonVisual(controls.muteBtn, controls.muteLabel, controls.muteStatus, controls.audioSlidersWrap);
    if (controls.subtitles) controls.subtitles.checked = settings.subtitlesEnabled;
    if (controls.reducedFlash) controls.reducedFlash.checked = settings.reducedFlash;
    if (controls.reducedShake) controls.reducedShake.checked = settings.reducedShake;
    if (controls.headBob) controls.headBob.checked = settings.headBobEnabled;
    if (controls.sensitivity) controls.sensitivity.value = String(settings.mouseSensitivity);
    if (controls.sensitivityValue) controls.sensitivityValue.textContent = settings.mouseSensitivity.toFixed(4);
    if (controls.fov) controls.fov.value = String(Math.round(settings.fov));
    if (controls.fovValue) controls.fovValue.textContent = `${Math.round(settings.fov)}°`;
    syncQualityButtons();
  };

  const applySettings = (patch = {}) => {
    settings = {
      ...settings,
      ...patch,
    };
    if (patch.subtitlesEnabled !== undefined) settings.subtitles = patch.subtitlesEnabled;
    if (patch.reducedFlash !== undefined) settings.reduceFlash = patch.reducedFlash;
    if (patch.reducedShake !== undefined) settings.reduceShake = patch.reducedShake;
    if (patch.muted !== undefined) saveMutedState(Boolean(settings.muted));

    player.setConfig({
      mouseSensitivity: settings.mouseSensitivity,
      fov: settings.fov,
      headBobEnabled: settings.headBobEnabled,
      reducedShake: settings.reducedShake,
    });
    if (!settings.subtitlesEnabled) {
      hideSubtitle();
      hideKhoaBubble();
      audioIndicator?.classList.add('hidden');
    }
    syncAudioOutputs();
    save3dSettings(settings);
    syncSettingsUi();
  };

  const bindRangeAndToggle = () => {
    controls.musicVolume?.addEventListener('input', () => {
      applySettings({ musicVolume: clamp(Number(controls.musicVolume.value) / 100, 0, 1) });
    });
    controls.sfxVolume?.addEventListener('input', () => {
      applySettings({ sfxVolume: clamp(Number(controls.sfxVolume.value) / 100, 0, 1) });
    });
    controls.voiceVolume?.addEventListener('input', () => {
      applySettings({ voiceVolume: clamp(Number(controls.voiceVolume.value) / 100, 0, 1) });
    });
    controls.muteBtn?.addEventListener('click', () => {
      unlockAudio();
      const nextMuted = !settings.muted;
      applySettings({ muted: nextMuted });
      if (!nextMuted) audio.playUiClick();
    });
    controls.subtitles?.addEventListener('change', () => {
      applySettings({ subtitlesEnabled: controls.subtitles.checked });
    });
    controls.reducedFlash?.addEventListener('change', () => {
      applySettings({ reducedFlash: controls.reducedFlash.checked });
    });
    controls.reducedShake?.addEventListener('change', () => {
      applySettings({ reducedShake: controls.reducedShake.checked });
    });
    controls.headBob?.addEventListener('change', () => {
      applySettings({ headBobEnabled: controls.headBob.checked });
    });
    controls.sensitivity?.addEventListener('input', () => {
      applySettings({ mouseSensitivity: Number(controls.sensitivity.value) });
    });
    controls.fov?.addEventListener('input', () => {
      applySettings({ fov: Number(controls.fov.value) });
    });
    for (const btn of controls.qualityBtns || []) {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.qualityPreset;
        if (!preset) return;
        audio.playUiClick();
        visualPipeline.applyQualityPreset(preset, { lockManual: true });
        applySettings({ qualityPreset: preset });
      });
    }
  };
  syncSettingsUi();
  bindRangeAndToggle();

  const unlockAudio = () => {
    audio.unlock();
    syncAudioOutputs();
    if (inGame) audio.startAmbient();
  };

  const showScreen = (name) => {
    inGame = name === 'game';
    isPaused = false;
    modals.resetModalLockState();
    enteringFoyer = false;
    titleScreen?.classList.remove('is-entering', 'is-entering-reduced');
    titleScreen?.classList.toggle('active', !inGame);
    gameScreen?.classList.toggle('active', inGame);
    if (inGame) {
      closeModal();
      closePuzzleModal();
      syncHudState();
      syncPauseState();
    } else {
      cancelRoomTransition();
      dispatchCall.cancel();
      exteriorWalk.cancel();
      unloadCurrentRoom();
      closeModal();
      closePuzzleModal();
      interaction.clearTarget();
      clearAllTouchControls();
      hideSubtitle();
      hideKhoaBubble();
      audioIndicator?.classList.add('hidden');
      gameScreen?.classList.remove('is-paused', 'is-pointer-unlocked');
      canvas.classList.remove('is-unlocked-look', 'is-dragging-look');
      pauseOverlay?.classList.add('hidden');
      player.setActive(false);
      syncControlHints();
      syncSaveSummary();
    }
  };

  const enterFoyerFromTitle = (onTransitionDone) => {
    if (enteringFoyer || inGame || dispatchCall.isActive() || exteriorWalk.isActive()) return;
    enteringFoyer = true;
    audio.unlock();
    audio.playUiClick();

    const reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
    titleScreen?.classList.add('is-entering');
    if (reducedMotion) titleScreen?.classList.add('is-entering-reduced');

    const durationMs = reducedMotion ? 180 : 400;
    scheduleTimeout(() => {
      enteringFoyer = false;
      titleScreen?.classList.remove('is-entering', 'is-entering-reduced');
      onTransitionDone();
    }, durationMs);
  };

  const enterFoyerFresh = () => {
    foyerEventFired = { ceilingOutage: false, officeDoorCreak: false, propShift: false };
    state = createInitialState();
    state.started = true;
    state.screen = 'game';
    state.scene = 'foyer';
    save3dState(state);
    syncSaveSummary();
    audio.startAmbient();
    loadRoom('foyer');
    showScreen('game');
  };

  const beginNewGamePrologue = () => {
    if (enteringFoyer || inGame || dispatchCall.isActive() || exteriorWalk.isActive()) return;
    audio.unlock();
    audio.playUiClick();
    gameScreen?.classList.remove('active');
    titleScreen?.classList.add('active');
    dispatchCall.start({
      onComplete: () => {
        exteriorWalk.start({ onComplete: enterFoyerFresh });
      },
    });
  };

  const startNewGame = () => {
    if (enteringFoyer || inGame || dispatchCall.isActive() || exteriorWalk.isActive()) return;
    const saved = load3dState();
    if (saved?.started) {
      const body = document.createElement('div');
      body.className = 'foyer-evidence-card';
      const meta = document.createElement('p');
      meta.className = 'foyer-meta';
      meta.textContent = `Bản lưu hiện tại: ${saved.evidence.length}/${EVIDENCE.length} vật chứng • Chương ${getCurrentChapter(saved)}`;
      const msg = document.createElement('p');
      msg.className = 'foyer-body-text';
      msg.textContent = 'Bắt đầu hồ sơ mới sẽ ghi đè bản lưu 3D hiện tại khi bạn bước vào Sảnh. Tiếp tục?';
      const actions = document.createElement('div');
      actions.className = 'foyer-modal-actions';
      const cancelBtn = document.createElement('button');
      cancelBtn.className = 'btn btn-ghost';
      cancelBtn.type = 'button';
      cancelBtn.textContent = 'Hủy';
      cancelBtn.addEventListener('click', () => {
        audio.playUiClick();
        closeModal({ resumeLock: false });
      });
      const confirmBtn = document.createElement('button');
      confirmBtn.className = 'btn btn-accent';
      confirmBtn.type = 'button';
      confirmBtn.textContent = 'Ghi đè & Bắt đầu';
      confirmBtn.addEventListener('click', () => {
        audio.playUiClick();
        closeModal({ resumeLock: false });
        beginNewGamePrologue();
      });
      actions.append(cancelBtn, confirmBtn);
      body.append(meta, msg, actions);
      openModal('Ghi đè bản lưu hiện tại?', body);
      return;
    }
    beginNewGamePrologue();
  };

  const continueGame = () => {
    if (btnContinue?.disabled || enteringFoyer || inGame || dispatchCall.isActive() || exteriorWalk.isActive()) return;
    enterFoyerFromTitle(() => {
      state = load3dState() || createInitialState();
      state.started = true;
      state.screen = 'game';
      const room =
        state.scene === 'room13' && isSceneUnlocked(state, 'dressing')
          ? 'dressing'
          : state.scene === 'dressing' && isSceneUnlocked(state, 'dressing')
            ? 'dressing'
            : state.scene === 'booth' && isSceneUnlocked(state, 'booth')
              ? 'booth'
              : state.scene === 'backstage' && isSceneUnlocked(state, 'backstage')
                ? 'backstage'
                : state.scene === 'office' && isSceneUnlocked(state, 'office')
                  ? 'office'
                  : state.scene === 'auditorium' && isSceneUnlocked(state, 'auditorium')
                    ? 'auditorium'
                    : 'foyer';
      const spawnId =
        state.scene === 'room13' && room === 'dressing'
          ? 'dressing_from_room13'
          : room === 'dressing'
            ? 'dressing_from_backstage'
            : room === 'booth'
              ? 'booth_from_backstage'
              : room === 'backstage'
                ? 'bs_from_auditorium'
                : room === 'office'
                  ? 'office_from_foyer'
                  : null;
      audio.startAmbient();
      loadRoom(room, spawnId);
      showScreen('game');
    });
  };

  const isEditableFocused = (target) => {
    for (const node of [target, document.activeElement]) {
      if (!node) continue;
      const tag = node.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || node.isContentEditable) {
        return true;
      }
    }
    return false;
  };

  const onGlobalKeyDown = (event) => {
    if (event.key === 'Tab') {
      const container = modals.isPuzzleModalOpen()
        ? puzzleModalShell
        : modals.isModalOpen()
          ? modalShell
          : pauseOverlay && !pauseOverlay.classList.contains('hidden')
            ? pauseOverlay
            : null;
      if (container) {
        handleFocusTrapKeyDown(event, container);
        return;
      }
    }

    if (event.code === 'Escape') {
      if (modals.isPuzzleModalOpen()) {
        event.preventDefault();
        closePuzzleModal({ resumeLock: false });
        if (inGame) {
          isPaused = false;
          syncPauseState();
        }
        return;
      }
      if (modals.isModalOpen()) {
        event.preventDefault();
        closeModal({ resumeLock: false });
        if (inGame) {
          isPaused = false;
          syncPauseState();
        }
        return;
      }
      if (inGame && !isRoomTransitioning && !event.repeat && !dispatchCall.isActive() && !exteriorWalk.isActive()) {
        if (isPaused) {
          event.preventDefault();
          isPaused = false;
          syncPauseState();
          unlockAudio();
        } else if (!player.isLocked()) {
          event.preventDefault();
          isPaused = true;
          syncPauseState();
        }
      }
      return;
    }

    if (
      !event.repeat &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.metaKey &&
      (event.code === 'KeyJ' || event.code === 'KeyI' || event.code === 'KeyM' || event.code === 'KeyB')
    ) {
      if (isEditableFocused(event.target)) return;
      const dispatchOverlay = document.getElementById('dispatch-overlay');
      const dispatchVisible = Boolean(dispatchOverlay && !dispatchOverlay.classList.contains('hidden'));
      if (
        !inGame ||
        titleScreen?.classList.contains('active') ||
        enteringFoyer ||
        dispatchCall.isActive() ||
        dispatchVisible ||
        exteriorWalk.isActive() ||
        isRoomTransitioning ||
        modals.isDialogueModalOpen()
      ) {
        return;
      }
      if (event.code === 'KeyJ') {
        event.preventDefault();
        audio.playUiClick();
        if (modals.isModalOpen() && modals.getActiveDockModal() === 'notebook') closeModal({ resumeLock: true });
        else openNotebookModal();
        return;
      }
      if (event.code === 'KeyI') {
        event.preventDefault();
        audio.playUiClick();
        if (modals.isModalOpen() && modals.getActiveDockModal() === 'evidence') closeModal({ resumeLock: true });
        else openEvidenceModal();
        return;
      }
      if (event.code === 'KeyM') {
        event.preventDefault();
        audio.playUiClick();
        if (modals.isModalOpen() && modals.getActiveDockModal() === 'map') closeModal({ resumeLock: true });
        else openMapModal();
        return;
      }
      if (event.code === 'KeyB') {
        if (modals.isPuzzleModalOpen() && modals.getActiveDockModal() === 'deduction') {
          event.preventDefault();
          audio.playUiClick();
          closePuzzleModal({ resumeLock: true });
          return;
        }
        if (canOpenDeductionBoard(state)) {
          event.preventDefault();
          audio.playUiClick();
          openDeductionFromDock();
        }
        return;
      }
    }

    if (
      modals.isModalOpen() &&
      modals.isDialogueModalOpen() &&
      !event.repeat &&
      (event.code === 'Enter' || event.code === 'Space')
    ) {
      const activeTag = document.activeElement?.tagName;
      if (
        activeTag === 'BUTTON' ||
        activeTag === 'A' ||
        activeTag === 'INPUT' ||
        activeTag === 'SELECT' ||
        activeTag === 'TEXTAREA'
      ) {
        return;
      }
      const nextBtn = modalBody?.querySelector('.foyer-modal-actions .btn-primary');
      if (nextBtn) {
        event.preventDefault();
        nextBtn.click();
      }
    }
  };
  window.addEventListener('keydown', onGlobalKeyDown);

  const onFullscreenChange = () => {
    if (!btnFullscreen) return;
    const active = Boolean(document.fullscreenElement);
    btnFullscreen.setAttribute('aria-pressed', String(active));
    btnFullscreen.textContent = active ? 'Thoát toàn màn hình' : 'Toàn màn hình';
  };
  document.addEventListener('fullscreenchange', onFullscreenChange);

  document.getElementById('btn-new-game')?.addEventListener('click', startNewGame);
  document.getElementById('btn-continue')?.addEventListener('click', continueGame);
  document.getElementById('btn-title-settings')?.addEventListener('click', openTitleSettingsModal);
  document.getElementById('btn-resume')?.addEventListener('click', () => {
    unlockAudio();
    audio.playUiClick();
    isPaused = false;
    syncPauseState();
    if (!isTouchMode() && !player.isPointerLockUnavailable()) {
      player.requestLock();
    }
  });
  document.getElementById('btn-menu')?.addEventListener('click', () => showScreen('title'));
  document.getElementById('btn-pause-menu')?.addEventListener('click', () => showScreen('title'));
  document.getElementById('btn-settings')?.addEventListener('click', () => {
    if (isRoomTransitioning) return;
    closeModal();
    closePuzzleModal();
    isPaused = true;
    player.exitLock();
    syncPauseState();
  });
  document.getElementById('btn-save')?.addEventListener('click', () => {
    if (!inGame || !activeRoom) return;
    audio.playUiClick();
    const ok = save3dState(state);
    syncSaveSummary();
    showToast(ok ? 'Đã lưu tiến độ (3D).' : 'Không thể lưu cục bộ.');
  });
  document.getElementById('btn-hint')?.addEventListener('click', openHintModal);
  modalCloseBtn?.addEventListener('click', () => {
    audio.playUiClick();
    closeModal({ resumeLock: inGame });
  });
  document.getElementById('btn-puzzle-modal-close')?.addEventListener('click', () => {
    audio.playUiClick();
    closePuzzleModal({ resumeLock: inGame });
  });
  dockEvidence?.addEventListener('click', () => {
    if (isRoomTransitioning) return;
    audio.playUiClick();
    openEvidenceModal();
  });
  dockNotebook?.addEventListener('click', () => {
    if (isRoomTransitioning) return;
    audio.playUiClick();
    openNotebookModal();
  });
  dockDeduction?.addEventListener('click', () => {
    if (isRoomTransitioning) return;
    audio.playUiClick();
    openDeductionFromDock();
  });
  dockMap?.addEventListener('click', () => {
    if (isRoomTransitioning) return;
    audio.playUiClick();
    openMapModal();
  });
  btnFullscreen?.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  });

  const releaseDpadPointer = (pointerId) => {
    const entry = dpadActivePointers.get(pointerId);
    if (!entry) return;
    dpadActivePointers.delete(pointerId);
    try {
      if (entry.btn?.hasPointerCapture?.(pointerId)) {
        entry.btn.releasePointerCapture(pointerId);
      }
    } catch {
      // Bỏ qua nếu pointer capture đã mất
    }
    const stillHeld = [...dpadActivePointers.values()].some((item) => item.btn === entry.btn);
    if (!stillHeld) entry.btn?.classList.remove('is-pressed');
    syncVirtualDirections();
  };

  for (const btn of touchDpadBtns) {
    addManagedListener(btn, 'pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      unlockAudio();
      if (e.pointerType === 'touch') markTouchMode();
      if (!isPlayingActive()) return;
      try {
        btn.setPointerCapture?.(e.pointerId);
      } catch {
        // Bỏ qua nếu event tổng hợp không hỗ trợ pointer capture
      }
      dpadActivePointers.set(e.pointerId, { dir: btn.dataset.moveDir, btn });
      btn.classList.add('is-pressed');
      syncVirtualDirections();
    });
    const onDpadEnd = (e) => {
      e.stopPropagation();
      releaseDpadPointer(e.pointerId);
    };
    addManagedListener(btn, 'pointerup', onDpadEnd);
    addManagedListener(btn, 'pointercancel', onDpadEnd);
    addManagedListener(btn, 'lostpointercapture', onDpadEnd);
  }

  addManagedListener(window, 'pointerup', (e) => releaseDpadPointer(e.pointerId));
  addManagedListener(window, 'pointercancel', (e) => releaseDpadPointer(e.pointerId));
  addManagedListener(window, 'blur', clearAllTouchControls);

  if (coarseMediaQuery?.addEventListener) {
    const onCoarseChange = () => syncControlHints();
    coarseMediaQuery.addEventListener('change', onCoarseChange);
    managedCleanups.push(() => coarseMediaQuery.removeEventListener('change', onCoarseChange));
  }

  const bindTouchActionButton = (btn, action) => {
    if (!btn) return;
    let handledOnPointerDown = false;
    addManagedListener(btn, 'pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      unlockAudio();
      if (e.pointerType === 'touch') markTouchMode();
      handledOnPointerDown = true;
      if (isPlayingActive()) action();
    });
    addManagedListener(btn, 'click', (e) => {
      e.stopPropagation();
      if (handledOnPointerDown) {
        handledOnPointerDown = false;
        return;
      }
      unlockAudio();
      if (isPlayingActive()) action();
    });
  };
  bindTouchActionButton(touchInteractBtn, () => {
    interaction.triggerInteract();
  });
  bindTouchActionButton(touchFlashlightBtn, () => {
    flashlight.toggle();
  });

  const beforeRenderObserver = scene.onBeforeRenderObservable.add(() => {
    const dt = Math.min(engine.getDeltaTime() / 1000, 0.05);
    if (seamlessWorld.isActive()) {
      seamlessWorld.update(dt, {
        playerPos: player.getOrientation().position,
        inGame,
        isTransitioning: isRoomTransitioning,
      });
    }
    const orientation = player.getOrientation();
    audio.updateListener(orientation);

    if (activeRoomId === 'foyer' || Boolean(foyerEvents?.getState().activeEvent)) {
      foyerEvents?.update(dt, { isActive: isPlayingActive(), orientation });
    }
    visualPipeline.tickAutoQuality(isPlayingActive());
    updateAudioHud(audio.getTelemetry());
  });

  // Cập nhật bong bóng thoại Khoa sau player-controller (headBob/shake) để không trễ 1 frame
  const bubbleCameraObserver = scene.onBeforeCameraRenderObservable.add((cam) => {
    if (cam !== player.camera) return;
    updateKhoaBubblePosition();
  });

  syncHudState();
  syncSaveSummary();

  const onResize = () => engine.resize();
  window.addEventListener('resize', onResize);

  engine.runRenderLoop(() => {
    scene.render();
  });

  if (import.meta.env.DEV && typeof window !== 'undefined') {
    window.__hoso13Debug = {
      openAuditoriumDoor: (immediate = false) => {
        debugBypassDoorLock = true;
        seamlessWorld.openPortal('foyer_aud', { immediate, playerPos: player.getOrientation().position });
        syncSeamlessDoorPrompts();
      },
      closeAuditoriumDoor: (immediate = false) => {
        seamlessWorld.closePortal('foyer_aud', { immediate, playerPos: player.getOrientation().position });
        syncSeamlessDoorPrompts();
      },
      teleportTo: (x, y, z, facingYawDeg = 0) => {
        player.spawnAt({ position: { x, y, z }, facingYaw: facingYawDeg });
      },
      setPitchDeg: (deg) => player.setPitchDeg(deg),
      setKhoaPatrolPaused: (paused) => foyerRoom?.khoa?.setPatrolPaused?.(Boolean(paused)),
      setQualityPreset: (preset) => visualPipeline.applyQualityPreset(preset, { lockManual: true }),
      getPerfStats: () => visualPipeline.getPerfStats(),
      getVisualPipeline: () => visualPipeline,
      getScene: () => scene,
      setFlashlightEnabled: (en) => flashlight.setEnabled(Boolean(en)),
      unlockBackstage: () => {
        state.flags.talked_to_khoa = true;
        state.flags.heard_first_echo = true;
        state.flags.unlocked_backstage = true;
        handleStateChange();
      },
      unlockHiddenDoorPrereqs: () => {
        state.flags.solved_light_sequence = true;
        state.flags.confronted_khoa = true;
        state.flags.interviewed_van_again = true;
        state.flags.found_old_plan = true;
        state.flags.solved_blueprint_puzzle = true;
        handleStateChange();
      },
      goToRoom: (roomId, spawnId = null) => transitionToRoom(roomId, spawnId),
      setEchoTimerSec: (sec) => room13Interactions?.setEchoTimerSec?.(sec),
      openCassette: () => openCassetteModal(),
      openTimeline: () => openTimelineModal(),
      openDeduction: () => openDeductionModal(),
      openEnding: () => openEndingModal(),
      interact: (id) => {
        if (!id || isRoomTransitioning) return;
        if (HINGED_SEAMLESS_DOOR_IDS.has(id)) {
          handleSeamlessDoorToggle(id);
          return;
        }
        const target = { id, label: id };
        if (activeRoomId === 'room13') room13Interactions.handleInteract(target);
        else if (activeRoomId === 'dressing') dressingInteractions.handleInteract(target);
        else if (activeRoomId === 'booth') boothInteractions.handleInteract(target);
        else if (activeRoomId === 'backstage') backstageInteractions.handleInteract(target);
        else if (activeRoomId === 'office') officeInteractions.handleInteract(target);
        else if (activeRoomId === 'auditorium') auditoriumInteractions.handleInteract(target);
        else if (activeRoomId === 'foyer') foyerInteractions.handleInteract(target);
      },
      getInfo: () => ({
        activeRoomId,
        lightCount: scene.lights.length,
        lightNames: scene.lights.map((l) => l.name),
        doorOpen: Boolean(foyerRoom?.auditoriumDoor?.isOpen()),
        doorClearWidth: foyerRoom?.auditoriumDoor?.getClearWidth?.() ?? 0,
        officeDoorUnlocked: isDoorUnlocked('door_foyer_to_office', state),
        backstageDoorUnlocked: isDoorUnlocked('door_aud_to_bs', state),
        boothDoorUnlocked: isDoorUnlocked('door_bs_to_booth', state),
        dressingDoorFromBackstageUnlocked: isDoorUnlocked('door_bs_to_dressing', state),
        dressingDoorFromOfficeUnlocked: isDoorUnlocked('door_office_to_dressing', state),
        canOpenHiddenDoor: canOpenHiddenDoor(state),
        hiddenDoorOpened: Boolean(state.flags.opened_hidden_door),
        hiddenDoorMissing: getHiddenDoorMissingSteps(state),
        room13DoorUnlocked: isDoorUnlocked('door_dressing_to_room13', state),
        room13MirrorSlidOpen: activeRoomId === 'dressing' && Boolean(dressingRoom?.mirrorDoor?.isOpen?.()),
        echoActive: Boolean(state.echoActive),
        echoTimerSec: state.echoTimerSec,
        echoBeat: state.echoBeat,
        foundPhucTape: Boolean(state.flags.found_phuc_tape),
        foundTrainTicket: Boolean(state.flags.found_train_ticket),
        solvedTape: Boolean(state.flags.solved_tape),
        solvedTimeline: Boolean(state.flags.solved_timeline),
        confrontedHoa: Boolean(state.flags.confronted_hoa),
        canOpenDeductionBoard: canOpenDeductionBoard(state),
        deductionMissing: getDeductionBoardMissingSteps(state),
        submittedFinalDeduction: Boolean(state.flags.submitted_final_deduction),
        canConfrontKhoa: canConfrontKhoa(state),
        confrontedKhoa: Boolean(state.flags.confronted_khoa),
        solvedLightSequence: Boolean(state.flags.solved_light_sequence),
        storageUnlocked: Boolean(state.flags.confronted_khoa),
        khoaMeshCount: scene.meshes.filter((m) => m.name?.startsWith('foyer_khoa')).length,
        evidenceCount: state.evidence.length,
        evidence: [...state.evidence],
        khoaPatrolPaused: Boolean(foyerRoom?.khoa?.isPatrolPaused?.()),
        seamless: seamlessWorld.getDebugInfo(),
        playerPosition: player.getOrientation().position,
      }),
    };
  }

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (import.meta.env.DEV && typeof window !== 'undefined' && window.__hoso13Debug) {
      delete window.__hoso13Debug;
    }
    if (toastTimer) window.clearTimeout(toastTimer);
    if (subtitleTimer) window.clearTimeout(subtitleTimer);
    modals.dispose();
    cancelRoomTransition();
    for (const id of scheduledTimers) window.clearTimeout(id);
    scheduledTimers.clear();
    roomFadeCurtain.remove();
    hideKhoaBubble();
    scene.onBeforeRenderObservable.remove(beforeRenderObserver);
    scene.onBeforeCameraRenderObservable.remove(bubbleCameraObserver);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onGlobalKeyDown);
    document.removeEventListener('fullscreenchange', onFullscreenChange);
    for (const cleanup of managedCleanups) cleanup();
    managedCleanups.length = 0;
    clearAllTouchControls();
    interaction.dispose();
    flashlight.dispose();
    dispatchCall.dispose();
    exteriorWalk.dispose();
    closePuzzleModal({ resumeLock: false });
    unloadCurrentRoom();
    visualPipeline.dispose();
    player.dispose();
    audio.dispose();
    scene.dispose();
    engine.dispose();
  };

  return { engine, scene, getActiveRoom: () => activeRoom, player, flashlight, interaction, audio, dispatchCall, showKhoaBubble, dispose };
}

const canvas = document.getElementById('render-canvas');
if (canvas) {
  const { dispose } = initFoyerApp(canvas);
  window.addEventListener('beforeunload', dispose, { once: true });
}
