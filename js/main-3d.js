// Khởi tạo Chặng 1 – Session 2: Sảnh greybox, âm thanh 3D, tương tác canon, tiếp cận và 3 sự kiện.
import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Matrix, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Viewport } from '@babylonjs/core/Maths/math.viewport';
import { CHAPTERS, CHARACTERS, DIALOGUES, EVIDENCE, EVIDENCE_BY_ID, HINTS, SCENES, SCENE_ORDER } from './data.js';
import {
  createInitialState,
  NOTE_CERTAINTY_LABELS,
  addEvidence,
  addNote,
  canConfrontKhoa,
  canOpenDeductionBoard,
  canOpenHiddenDoor,
  getActiveHintContext,
  getCurrentChapter,
  getDeductionBoardMissingSteps,
  getHiddenDoorMissingSteps,
  isSceneUnlocked,
} from './state.js';
import { renderEvidenceSvg } from './art.js';
import {
  renderBlueprintPuzzle,
  renderCassettePuzzle,
  renderDeductionBoard,
  renderLightPuzzle,
  renderSoundComparePuzzle,
  renderTimelinePuzzle,
} from './puzzles.js';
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
import { createInteractionSystem } from './3d/interaction.js';
import { createAudio3D } from './3d/audio-3d.js';
import { createFoyerEvents } from './3d/foyer-events.js';
import { createFoyerInteractions } from './3d/foyer-interactions.js';
import { createAuditoriumInteractions } from './3d/auditorium-interactions.js';
import { createOfficeInteractions } from './3d/office-interactions.js';
import { createBackstageInteractions } from './3d/backstage-interactions.js';
import { createBoothInteractions } from './3d/booth-interactions.js';
import { createDressingInteractions } from './3d/dressing-interactions.js';
import { createRoom13Interactions, createTrainTicketCardNode } from './3d/room13-interactions.js';

const AUDITORIUM_OFFSET = { x: 0, y: 0, z: 7.2 };
const DOOR_THRESHOLD_Z = 7.1;
const DOOR_HYSTERESIS_M = 0.25;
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

const FOYER_FOG = Color3.FromHexString('#0D0B0A');
const AUD_WARM_FOG = Color3.FromHexString('#120d0e');
const AUD_COLD_FOG = Color3.FromHexString('#091520');
const FOYER_AMBIENT_DIFFUSE = new Color3(0.56, 0.5, 0.44);
const FOYER_AMBIENT_GROUND = new Color3(0.2, 0.16, 0.13);
const AUD_WARM_AMBIENT_DIFFUSE = Color3.FromHexString('#4a3a36');
const AUD_WARM_AMBIENT_GROUND = Color3.FromHexString('#1a1213');
const AUD_COLD_AMBIENT_DIFFUSE = Color3.FromHexString('#1f3b4d');
const AUD_COLD_AMBIENT_GROUND = Color3.FromHexString('#091520');
const AUD_WARM_SPOT_DIFFUSE = Color3.FromHexString('#e8c589');
const AUD_COLD_SPOT_DIFFUSE = Color3.FromHexString('#8ecae6');

const lerpNum = (a, b, t) => a + (b - a) * t;
const lerpColor3ToRef = (a, b, t, out) => {
  out.set(lerpNum(a.r, b.r, t), lerpNum(a.g, b.g, t), lerpNum(a.b, b.b, t));
};

const MUTE_STORAGE_KEY_3D = 'hoso13_ep1_3d_muted_v1';
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const SVG_NS = 'http://www.w3.org/2000/svg';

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

function createSvgIcon(paths, size = 16, extraClass = '') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', size === 16 ? '0 0 16 16' : '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', extraClass ? `ui-icon ${extraClass}` : 'ui-icon');
  for (const spec of paths) {
    const node = document.createElementNS(SVG_NS, spec.tag || 'path');
    for (const [k, v] of Object.entries(spec)) {
      if (k !== 'tag') node.setAttribute(k, String(v));
    }
    svg.appendChild(node);
  }
  return svg;
}

function createStatusSvg(glyph) {
  if (glyph === '✓') {
    return createSvgIcon([{ d: 'M3.5 8.5l3 3 6-6.5' }], 16, 'ui-icon-status');
  }
  if (glyph === '○') {
    return createSvgIcon([{ tag: 'circle', cx: 8, cy: 8, r: 4.5 }], 16, 'ui-icon-status');
  }
  return createSvgIcon([{ d: 'M4 4l8 8M12 4l-8 8' }], 16, 'ui-icon-status');
}

function upgradeStatusGlyphsToSvg(root) {
  if (!root) return;
  const targets = root.querySelectorAll('.ev-chip, .note-item, .prereq-item > span');
  for (const node of targets) {
    const first = node.firstChild;
    if (!first || first.nodeType !== 3) continue;
    const match = first.nodeValue?.match(/^\s*([✓○✗✕×])\s*/);
    if (!match) continue;
    first.nodeValue = first.nodeValue.slice(match[0].length);
    node.insertBefore(createStatusSvg(match[1]), first);
  }
}

function getFocusableElements(container) {
  if (!container) return [];
  return [...container.querySelectorAll(FOCUSABLE_SELECTOR)].filter(
    (el) =>
      el.isConnected &&
      !el.disabled &&
      !el.closest('.hidden') &&
      el.getAttribute('aria-hidden') !== 'true' &&
      el.offsetParent !== null &&
      getComputedStyle(el).visibility !== 'hidden'
  );
}

function restoreFocusSafe(el) {
  if (
    !el ||
    !el.isConnected ||
    typeof el.focus !== 'function' ||
    el.disabled ||
    el.closest('.hidden') ||
    el.offsetParent === null ||
    getComputedStyle(el).visibility === 'hidden'
  ) {
    return false;
  }
  el.focus({ preventScroll: true });
  return true;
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
  };

  let puzzleGlyphObserver = null;
  let isUpgradingGlyphs = false;
  if (puzzleModalBody && typeof MutationObserver !== 'undefined') {
    puzzleGlyphObserver = new MutationObserver(() => {
      if (isUpgradingGlyphs) return;
      isUpgradingGlyphs = true;
      try {
        upgradeStatusGlyphsToSvg(puzzleModalBody);
      } finally {
        isUpgradingGlyphs = false;
      }
    });
    puzzleGlyphObserver.observe(puzzleModalBody, { childList: true, subtree: true });
  }

  let settings = loadInitialSettings();
  let state = load3dState() || createInitialState();
  let inGame = false;
  let enteringFoyer = false;
  let modalOpen = false;
  let dialogueModalOpen = false;
  let puzzleModalOpen = false;
  let activeDockModal = null;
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
  let isRoomTransitioning = false;
  let roomBlend = 0;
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
    toastEl?.classList.toggle('toast-corner-modal', (modalOpen && !dialogueModalOpen) || puzzleModalOpen);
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
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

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
    if (!anchor || !inGame || modalOpen || puzzleModalOpen || !settings.subtitlesEnabled) {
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

  const isAnyModalOpen = () => modalOpen || puzzleModalOpen;
  let isPaused = false;
  let wasLockedBeforeModal = false;
  let modalReturnFocusEl = null;
  let pauseReturnFocusEl = null;
  let wasPauseVisible = false;

  const captureReturnFocus = (existingEl) => {
    if (existingEl && existingEl.isConnected) return existingEl;
    const active = document.activeElement;
    if (
      active &&
      active !== document.body &&
      active !== document.documentElement &&
      !modalBackdrop?.contains(active) &&
      !puzzleModalBackdrop?.contains(active) &&
      !pauseOverlay?.contains(active)
    ) {
      return active;
    }
    return null;
  };

  const focusFirstInContainer = (container, preferredEl = null) => {
    if (preferredEl && restoreFocusSafe(preferredEl)) return;
    const focusables = getFocusableElements(container);
    focusables[0]?.focus({ preventScroll: true });
  };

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

  const syncDockActiveState = () => {
    dockNotebook?.classList.toggle('is-active', modalOpen && activeDockModal === 'notebook');
    dockEvidence?.classList.toggle('is-active', modalOpen && activeDockModal === 'evidence');
    dockMap?.classList.toggle('is-active', modalOpen && activeDockModal === 'map');
    dockDeduction?.classList.toggle('is-active', puzzleModalOpen && activeDockModal === 'deduction');
  };

  const exitPointerLockForModal = () => {
    if (player.isLocked()) {
      wasLockedBeforeModal = true;
      suppressUnlockPause = true;
      player.exitLock();
    }
  };

  const syncPauseState = () => {
    const anyModal = isAnyModalOpen();
    const paused = inGame && isPaused && !anyModal && !isRoomTransitioning;
    const playing = inGame && !paused && !anyModal && !isRoomTransitioning;
    if (paused && !wasPauseVisible) {
      pauseReturnFocusEl = captureReturnFocus(pauseReturnFocusEl);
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
      focusFirstInContainer(pauseOverlay, document.getElementById('btn-resume'));
    } else if (!paused && wasPauseVisible) {
      wasPauseVisible = false;
      const target = pauseReturnFocusEl;
      pauseReturnFocusEl = null;
      if (!anyModal && !player.isLocked()) restoreFocusSafe(target);
    }
  };

  const clearDialogueHeaderMeta = () => {
    modalHeader?.querySelectorAll('.dialogue-speaker-inline, .dialogue-step-inline').forEach((node) => node.remove());
  };

  const clearModalVariantClasses = () => {
    modalShell?.classList.remove('u1-modal-map', 'u1-modal-ticket');
  };

  const openModal = (title, contentNode, { dockTab = null, modalClass = null } = {}) => {
    if (isRoomTransitioning) return;
    if (!modalOpen && !puzzleModalOpen) {
      modalReturnFocusEl = captureReturnFocus(modalReturnFocusEl);
    }
    const isDialogue = Boolean(contentNode?.classList?.contains('foyer-dialogue'));
    modalOpen = true;
    dialogueModalOpen = isDialogue;
    activeDockModal = dockTab;
    if (puzzleModalOpen) closePuzzleModal({ resumeLock: false, restoreFocus: false });
    clearDialogueHeaderMeta();
    clearModalVariantClasses();
    if (modalClass) modalShell?.classList.add(modalClass);
    if (modalTitle) modalTitle.textContent = title;
    if (isDialogue && modalHeader && modalCloseBtn) {
      const head = contentNode.querySelector('.foyer-dialogue-head');
      const speakerText = head?.querySelector('.foyer-speaker')?.textContent?.trim() || '';
      const stepText = head?.querySelector('.foyer-step')?.textContent?.trim() || '';
      const titleLead = String(title || '').split(/[—–-]/)[0].trim().toLowerCase();
      if (speakerText && speakerText.toLowerCase() !== titleLead) {
        const speakerBadge = document.createElement('span');
        speakerBadge.className = 'dialogue-speaker-inline';
        speakerBadge.textContent = speakerText;
        modalHeader.insertBefore(speakerBadge, modalCloseBtn);
      }
      if (stepText) {
        const stepBadge = document.createElement('span');
        stepBadge.className = 'dialogue-step-inline';
        stepBadge.textContent = stepText;
        modalHeader.insertBefore(stepBadge, modalCloseBtn);
      }
      head?.remove();
    }
    if (modalBody) {
      modalBody.textContent = '';
      if (contentNode) modalBody.appendChild(contentNode);
    }
    modalBackdrop?.classList.toggle('modal-dialogue', isDialogue);
    gameScreen?.classList.toggle('is-dialogue-open', isDialogue);
    modalBackdrop?.classList.remove('hidden');
    interaction.clearTarget();
    exitPointerLockForModal();
    syncDockActiveState();
    syncToastPlacement();
    syncPauseState();
    if (isDialogue) {
      focusFirstInContainer(modalShell, modalBody?.querySelector('.foyer-modal-actions .btn-primary'));
    } else {
      focusFirstInContainer(modalShell, modalBody?.querySelector(FOCUSABLE_SELECTOR) || modalCloseBtn);
    }
  };

  const beginPuzzleModal = (dockTab = null) => {
    if (!modalOpen && !puzzleModalOpen) {
      modalReturnFocusEl = captureReturnFocus(modalReturnFocusEl);
    }
    puzzleModalOpen = true;
    activeDockModal = dockTab;
    if (modalOpen) closeModal({ resumeLock: false, restoreFocus: false });
  };

  const openPuzzleBackdrop = () => {
    puzzleModalBackdrop?.classList.remove('hidden');
    upgradeStatusGlyphsToSvg(puzzleModalBody);
    interaction.clearTarget();
    exitPointerLockForModal();
    syncDockActiveState();
    syncToastPlacement();
    syncPauseState();
    focusFirstInContainer(puzzleModalShell);
  };

  const closeModal = ({ resumeLock = false, restoreFocus = true } = {}) => {
    if (!modalOpen) return;
    modalOpen = false;
    dialogueModalOpen = false;
    if (!puzzleModalOpen && activeDockModal !== 'deduction') activeDockModal = null;
    clearDialogueHeaderMeta();
    clearModalVariantClasses();
    modalBackdrop?.classList.remove('modal-dialogue');
    gameScreen?.classList.remove('is-dialogue-open');
    modalBackdrop?.classList.add('hidden');
    if (inGame && resumeLock && !puzzleModalOpen) {
      const shouldRelock =
        wasLockedBeforeModal && !isTouchMode() && !player.isPointerLockUnavailable();
      wasLockedBeforeModal = false;
      isPaused = false;
      if (shouldRelock) player.requestLock();
    } else if (!puzzleModalOpen && !modalOpen) {
      wasLockedBeforeModal = false;
    }
    syncDockActiveState();
    syncToastPlacement();
    syncPauseState();
    if (!modalOpen && !puzzleModalOpen) {
      const target = modalReturnFocusEl;
      modalReturnFocusEl = null;
      if (restoreFocus && !player.isLocked()) restoreFocusSafe(target);
    }
  };

  const closePuzzleModal = ({ resumeLock = false, restoreFocus = true } = {}) => {
    if (!puzzleModalOpen) return;
    puzzleModalOpen = false;
    if (!modalOpen && activeDockModal === 'deduction') activeDockModal = null;
    puzzleModalShell?.classList.remove('is-ending');
    puzzleModalBackdrop?.classList.add('hidden');
    if (inGame && resumeLock && !modalOpen) {
      const shouldRelock =
        wasLockedBeforeModal && !isTouchMode() && !player.isPointerLockUnavailable();
      wasLockedBeforeModal = false;
      isPaused = false;
      if (shouldRelock) player.requestLock();
    } else if (!modalOpen && !puzzleModalOpen) {
      wasLockedBeforeModal = false;
    }
    syncDockActiveState();
    syncToastPlacement();
    syncPauseState();
    if (!modalOpen && !puzzleModalOpen) {
      const target = modalReturnFocusEl;
      modalReturnFocusEl = null;
      if (restoreFocus && !player.isLocked()) restoreFocusSafe(target);
    }
  };

  const flashlight = createFlashlight(scene, player.camera, {
    isActive: isPlayingActive,
    onToggle: updateFlashlightHud,
  });
  updateFlashlightHud(flashlight.isEnabled());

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
    door.setPrompt(
      isDoorUnlocked('door_foyer_to_office', state)
        ? 'Vào Văn phòng giám đốc'
        : 'Cửa vào Văn phòng (Đang khóa)'
    );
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
    syncAuditoriumDoorPrompt();
    syncOfficeDoorPrompt();
    syncBackstageState();
    syncBoothState();
    syncDressingState();
    syncRoom13State();
    syncHudState();
    if (inGame && activeRoom) save3dState(state);
    syncSaveSummary();
  };

  const foyerInteractions = createFoyerInteractions({
    getState: () => state,
    onStateChange: handleStateChange,
    audio,
    showToast,
    showKhoaBubble,
    openModal,
    closeModal: () => closeModal({ resumeLock: true }),
    navigateToRoom: (roomId, spawnId) => transitionToRoom(roomId, spawnId),
    scheduleTimeout,
  });

  let auditoriumInteractions = null;
  let officeInteractions = null;
  let backstageInteractions = null;
  let boothInteractions = null;
  let dressingInteractions = null;
  let room13Interactions = null;

  function openBlueprintModal() {
    if (isRoomTransitioning) return;
    beginPuzzleModal(null);
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Câu đố 1 — Căn chỉnh hai bản vẽ';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';
      renderBlueprintPuzzle(puzzleModalBody, {
        state,
        onSolve: () => {
          state.flags.solved_blueprint_puzzle = true;
          addNote(
            state,
            'note_blueprint_solved',
            'Chênh lệch 16 m − 12,8 m = 3,2 m xác nhận Phòng 13 nằm sau chiếc gương nứt ở Phòng hóa trang.',
            'Hồ sơ',
            'confirmed'
          );
          handleStateChange();
          showToast('Đã khớp hai bản vẽ — lộ khoảng chênh 3,2 m sau gương nứt Phòng hóa trang.');
        },
        onInspectMirror: () => {
          if (activeRoomId === 'dressing') {
            closePuzzleModal({ resumeLock: false });
            dressingInteractions?.handleInteract?.({ id: 'dr_mirror', label: 'Chiếc gương nứt' });
            return;
          }
          closePuzzleModal({ resumeLock: true });
          showToast('Đã đánh dấu điểm gương nứt — hãy sang Phòng hóa trang kiểm tra chiếc gương cuối hành lang.');
        },
        onSave: () => {
          save3dState(state);
          syncHudState();
          syncSaveSummary();
        },
      });
    }
    openPuzzleBackdrop();
  }

  function openLightPuzzleModal() {
    if (isRoomTransitioning) return;
    beginPuzzleModal(null);
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Câu đố 2 — Chuỗi tín hiệu ánh sáng';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';
      renderLightPuzzle(puzzleModalBody, {
        state,
        onSolve: () => {
          state.flags.solved_light_sequence = true;
          state.flags.inspected_light_log = true;
          addEvidence(state, 'ev_light_log');
          addNote(
            state,
            'note_light_log',
            'Nhật ký đêm 14 rạng sáng 15/11/2013: 00:13 mất nguồn; 00:17 có tín hiệu cue 13 từ bàn số 2 không nguồn; 00:26 điện trở lại.',
            'Kỹ thuật',
            'confirmed'
          );
          audio.playUiClick();
          handleStateChange();
          showToast('Ngăn bàn cue bật mở! Đã lưu vật chứng: Nhật ký ánh sáng.');
        },
        onWrong: () => {
          audio.playUiClick();
          if (!settings.reducedFlash) {
            const ov = document.getElementById('flash-overlay');
            if (ov) {
              ov.classList.remove('flash-run');
              void ov.offsetWidth;
              ov.classList.add('flash-run');
            }
          }
          save3dState(state);
          syncHudState();
          syncSaveSummary();
        },
        onSave: () => {
          save3dState(state);
          syncHudState();
          syncSaveSummary();
        },
      });
    }
    openPuzzleBackdrop();
  }

  function openSoundCompareModal() {
    if (isRoomTransitioning) return;
    beginPuzzleModal(null);
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Câu đố 3 — Phân biệt tiếng gõ giả & tiếng vọng thật';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';
      renderSoundComparePuzzle(puzzleModalBody, {
        state,
        onPlayFake: () => auditoriumInteractions?.playCurtainFakeKnock?.(),
        onPlayEcho: () => auditoriumInteractions?.playStageEcho?.(),
        onSave: () => {
          save3dState(state);
          syncHudState();
          syncSaveSummary();
        },
      });
    }
    openPuzzleBackdrop();
  }

  function openCassetteModal() {
    if (isRoomTransitioning) return;
    puzzleModalShell?.classList.remove('is-ending');
    beginPuzzleModal(null);
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Băng cassette của Phúc';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';
      const nextActions = document.createElement('div');
      nextActions.className = 'foyer-modal-actions';
      const refreshNextActions = () => {
        nextActions.textContent = '';
        if (!state.flags.solved_tape) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-accent';
        if (!state.flags.solved_timeline) {
          btn.textContent = 'Mở Câu đố 4 — Dòng thời gian';
          btn.addEventListener('click', () => {
            audio.playUiClick();
            openTimelineModal();
          });
        } else if (canOpenDeductionBoard(state)) {
          btn.textContent = 'Mở Câu đố 5 — Bảng suy luận';
          btn.addEventListener('click', () => {
            audio.playUiClick();
            openDeductionModal();
          });
        } else {
          return;
        }
        nextActions.appendChild(btn);
      };

      renderCassettePuzzle(puzzleModalBody, {
        state,
        onPlayClick: () => room13Interactions?.playCassetteClick?.(),
        onSolve: () => {
          state.flags.solved_tape = true;
          if (activeRoomId === 'room13') {
            room13Interactions?.playEchoChime?.();
          } else {
            audio.playEcho0013();
          }
          audio.emitSubtitle?.(
            '[băng cassette]',
            '“Vân, mọi người ra hết chưa? Có tiếng ở trong phòng cũ. Bạch Liễu. Chuyến cuối. Có một ghế không có tên.”',
            'echo',
            3800
          );
          addNote(
            state,
            'note_tape_solved',
            'Băng của Phúc đã ghép hoàn chỉnh: nhắc Bạch Liễu, chuyến cuối, và “một ghế không có tên”.',
            'Phòng 13',
            'confirmed'
          );
          handleStateChange();
          refreshNextActions();
          showToast(
            canOpenDeductionBoard(state) && !state.flags.submitted_final_deduction
              ? 'Đã hoàn tất điều tra! Bảng suy luận cuối tập đã mở.'
              : 'Đã giải mã băng ghi âm của Phúc.'
          );
        },
        onSave: () => {
          save3dState(state);
          syncHudState();
          syncSaveSummary();
        },
      });
      refreshNextActions();
      puzzleModalBody.appendChild(nextActions);
    }
    openPuzzleBackdrop();
  }

  const canOpenTimelinePuzzle = () =>
    Boolean(state.flags.solved_tape || state.flags.found_train_ticket || state.flags.solved_timeline);

  function openTimelineModal() {
    if (isRoomTransitioning) return;
    if (!canOpenTimelinePuzzle()) {
      showToast('Chưa đủ đầu mối để dựng dòng thời gian. Hãy tiếp tục điều tra thêm.');
      return;
    }
    puzzleModalShell?.classList.remove('is-ending');
    beginPuzzleModal(null);
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Câu đố 4 — Dựng dòng thời gian đêm 14 rạng sáng 15/11/2013';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';
      const nextActions = document.createElement('div');
      nextActions.className = 'foyer-modal-actions';
      const refreshNextActions = () => {
        nextActions.textContent = '';
        if (!canOpenDeductionBoard(state)) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-accent';
        btn.textContent = 'Mở Câu đố 5 — Bảng suy luận';
        btn.addEventListener('click', () => {
          audio.playUiClick();
          openDeductionModal();
        });
        nextActions.appendChild(btn);
      };

      renderTimelinePuzzle(puzzleModalBody, {
        state,
        onSolve: () => {
          state.flags.solved_timeline = true;
          addNote(
            state,
            'note_timeline_done',
            'Dòng thời gian đã khớp: 23:58 → 00:13 → 00:17 → 00:20 → 00:26 → Chưa rõ.',
            'Thời gian',
            'confirmed'
          );
          handleStateChange();
          refreshNextActions();
          if (canOpenDeductionBoard(state) && !state.flags.submitted_final_deduction) {
            showToast('Đã hoàn tất điều tra! Bảng suy luận cuối tập đã mở.');
          } else {
            const missing = getDeductionBoardMissingSteps(state);
            showToast(
              missing.length
                ? `Đã khớp Dòng thời gian! Hoàn tất thêm để mở Bảng suy luận: ${missing.join('; ')}.`
                : 'Dòng thời gian đã khớp.'
            );
          }
        },
        onSave: () => {
          save3dState(state);
          syncHudState();
          syncSaveSummary();
        },
      });
      refreshNextActions();
      puzzleModalBody.appendChild(nextActions);
    }
    openPuzzleBackdrop();
  }

  function openDeductionModal() {
    if (isRoomTransitioning) return;
    if (!canOpenDeductionBoard(state)) {
      const missing = getDeductionBoardMissingSteps(state);
      showToast(
        `Bảng suy luận chỉ mở sau khi hoàn tất điều tra. Còn thiếu: ${missing.join('; ')}.`
      );
      return;
    }
    puzzleModalShell?.classList.remove('is-ending');
    beginPuzzleModal('deduction');
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Câu đố 5 — Bảng suy luận & Kết luận cuối';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';
      renderDeductionBoard(puzzleModalBody, {
        state,
        onGroupsSolved: () => {
          state.flags.solved_deduction_groups = true;
          handleStateChange();
          showToast('Bốn nhóm vật chứng đã khớp logic.');
        },
        onFinalSolved: () => {
          state.flags.submitted_final_deduction = true;
          state.screen = 'ending';
          handleStateChange();
          openEndingModal({ fromDock: true });
        },
        onOpenTimeline: openTimelineModal,
        onGoOffice: () => {
          closePuzzleModal({ resumeLock: false });
          if (activeRoomId !== 'office') {
            transitionToRoom('office', 'office_from_foyer');
          } else {
            isPaused = false;
            wasLockedBeforeModal = false;
            if (!isTouchMode() && !player.isPointerLockUnavailable()) {
              player.requestLock();
            }
            syncPauseState();
          }
        },
        onSave: () => {
          save3dState(state);
          syncHudState();
          syncSaveSummary();
        },
      });
      if (state.flags.submitted_final_deduction) {
        const actions = document.createElement('div');
        actions.className = 'foyer-modal-actions';
        const endBtn = document.createElement('button');
        endBtn.type = 'button';
        endBtn.className = 'btn btn-accent';
        endBtn.textContent = 'Xem màn kết Tập 1';
        endBtn.addEventListener('click', () => {
          audio.playUiClick();
          openEndingModal({ fromDock: true });
        });
        actions.appendChild(endBtn);
        puzzleModalBody.appendChild(actions);
      }
    }
    openPuzzleBackdrop();
  }

  function openEndingModal({ fromDock = false } = {}) {
    if (isRoomTransitioning) return;
    beginPuzzleModal(fromDock ? 'deduction' : null);
    puzzleModalShell?.classList.add('is-ending');
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Nhà Hát Màn Đen — Hồ sơ đã khép một nửa';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';

      const kicker = document.createElement('p');
      kicker.className = 'series-kicker ending-kicker-3d';
      kicker.textContent = 'KẾT THÚC TẬP 1 • HỒ SƠ MỞ';
      puzzleModalBody.appendChild(kicker);

      const dlgWrap = document.createElement('div');
      dlgWrap.className = 'ending-dialogue';
      for (const line of DIALOGUES.ending_dialogue) {
        const item = document.createElement('div');
        item.className = 'note-item';
        const strong = document.createElement('strong');
        strong.textContent = `${CHARACTERS[line.speaker]?.name || line.speaker}: `;
        item.append(strong, document.createTextNode(line.text));
        dlgWrap.appendChild(item);
      }
      puzzleModalBody.appendChild(dlgWrap);

      const ticketBox = document.createElement('div');
      ticketBox.className = 'ending-ticket-box';
      const artWrap = document.createElement('div');
      artWrap.innerHTML = renderEvidenceSvg('ev_train_ticket');
      const copyWrap = document.createElement('div');
      copyWrap.className = 'ending-ticket-copy';
      const h3 = document.createElement('h3');
      h3.textContent = 'Vé tàu: Vọng Lâm → Ga Bạch Liễu';
      const desc = document.createElement('p');
      desc.textContent = 'Ngày 14/11/2013 • Chuyến cuối • Ghế 13 • Tên hành khách bị cào mất.';
      const hook = document.createElement('p');
      hook.className = 'ending-hook';
      hook.textContent = '“Bạch Liễu… chuyến cuối… có một ghế không có tên.”';
      const note = document.createElement('p');
      note.className = 'ending-tally-note';
      note.append(
        document.createTextNode('Góc vé có dấu '),
        Object.assign(document.createElement('strong'), { textContent: '13 nét gạch' }),
        document.createTextNode(
          ' khắc thủ công — chưa giải thích được, không tự coi là dấu hiệu siêu nhiên. Chưa có bằng chứng xác nhận Phúc đã lên tàu. Hồ sơ tiếp theo mở tại '
        ),
        Object.assign(document.createElement('strong'), { textContent: 'Ga Bạch Liễu' }),
        document.createTextNode('.')
      );
      copyWrap.append(h3, desc, hook, note);
      ticketBox.append(artWrap, copyWrap);
      puzzleModalBody.appendChild(ticketBox);

      const summary = document.createElement('div');
      summary.className = 'ending-summary';
      const summaryRows = [
        [
          'Khoa:',
          'Có lý do thật để tìm dấu vết Phúc trước đợt cải tạo, nhưng đã thao túng điều tra viên bằng tiếng gõ và dãy đèn giả — vẫn chịu trách nhiệm trong hồ sơ, không mặc định đáng tin.',
        ],
        [
          'Hòa:',
          'Nỗi sợ năm 2013 giải thích vì sao bà bịt phòng 13 và sửa sơ đồ, nhưng không xóa trách nhiệm nói dối suốt 13 năm.',
        ],
        [
          'Vân:',
          'Sửa lời khai sau khi đối chiếu lịch tập và ảnh đội diễn: nghe Phúc gọi (00:17), thấy vào phòng (00:20); không biết tên phòng hay chuyện xảy ra sau 00:26.',
        ],
        [
          'Hiện tượng 00:13:',
          'Không do Khoa hay nguồn điện nhà hát tạo ra. Số phận Phúc tiếp tục để mở.',
        ],
      ];
      for (const [label, text] of summaryRows) {
        const card = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = `${label} `;
        card.append(strong, document.createTextNode(text));
        summary.appendChild(card);
      }
      puzzleModalBody.appendChild(summary);

      const actions = document.createElement('div');
      actions.className = 'ending-actions';
      const makeBtn = (label, cls, onClick) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `btn ${cls}`;
        b.textContent = label;
        b.addEventListener('click', () => {
          audio.playUiClick();
          onClick();
        });
        return b;
      };
      actions.append(
        makeBtn('Xem lại Bảng suy luận', 'btn-ghost', () => openDeductionModal()),
        makeBtn('Quay lại nhà hát', 'btn-primary', () => {
          state.screen = 'game';
          save3dState(state);
          syncSaveSummary();
          closePuzzleModal({ resumeLock: true });
        }),
        makeBtn('Chơi lại từ đầu', 'btn-accent', () => {
          closePuzzleModal({ resumeLock: false });
          showScreen('title');
          beginNewGamePrologue();
        }),
        makeBtn('Về màn hình chính', 'btn-ghost', () => {
          closePuzzleModal({ resumeLock: false });
          showScreen('title');
        })
      );
      puzzleModalBody.appendChild(actions);
    }
    openPuzzleBackdrop();
  }

  const updateSharedAtmosphere = (dt = 0) => {
    if (!foyerRoom || !auditoriumRoom) return;
    const targetBlend = activeRoomId === 'auditorium' ? 1 : 0;
    if (dt <= 0) {
      roomBlend = targetBlend;
    } else {
      const alpha = Math.min(1, dt * 3.5);
      roomBlend = lerpNum(roomBlend, targetBlend, alpha);
      if (Math.abs(roomBlend - targetBlend) < 0.002) roomBlend = targetBlend;
    }

    const lampFactor = foyerRoom.getLampFactor?.() ?? 1;
    const echo = auditoriumRoom.getEchoState?.() || { factor: 0, peakSpotBoost: 0 };
    const echoFactor = echo.factor || 0;

    if (foyerRoom.lights?.ceilingLight) {
      foyerRoom.lights.ceilingLight.intensity = lerpNum(1.65, 0.75, roomBlend) * lampFactor;
    }

    const stageSpot = auditoriumRoom.lights?.stageSpot;
    if (stageSpot) {
      stageSpot.intensity = lerpNum(1.55, 2.55, roomBlend) + (echo.peakSpotBoost || 0) * echoFactor;
      lerpColor3ToRef(AUD_WARM_SPOT_DIFFUSE, AUD_COLD_SPOT_DIFFUSE, echoFactor, stageSpot.diffuse);
    }

    const sharedAmbient = foyerRoom.lights?.ambient;
    if (sharedAmbient) {
      const foyerAmbInt = 0.16 + 0.22 * lampFactor;
      sharedAmbient.intensity = lerpNum(foyerAmbInt, 0.24, roomBlend);
      lerpColor3ToRef(FOYER_AMBIENT_DIFFUSE, AUD_WARM_AMBIENT_DIFFUSE, roomBlend, sharedAmbient.diffuse);
      if (echoFactor > 0) {
        lerpColor3ToRef(sharedAmbient.diffuse, AUD_COLD_AMBIENT_DIFFUSE, echoFactor, sharedAmbient.diffuse);
      }
      lerpColor3ToRef(FOYER_AMBIENT_GROUND, AUD_WARM_AMBIENT_GROUND, roomBlend, sharedAmbient.groundColor);
      if (echoFactor > 0) {
        lerpColor3ToRef(sharedAmbient.groundColor, AUD_COLD_AMBIENT_GROUND, echoFactor, sharedAmbient.groundColor);
      }
    }

    scene.fogDensity = lerpNum(0.032, 0.026, roomBlend);
    lerpColor3ToRef(FOYER_FOG, AUD_WARM_FOG, roomBlend, scene.fogColor);
    if (echoFactor > 0) {
      lerpColor3ToRef(scene.fogColor, AUD_COLD_FOG, echoFactor, scene.fogColor);
    }
    scene.clearColor.set(scene.fogColor.r, scene.fogColor.g, scene.fogColor.b, 1);
  };

  const setActiveZone = (nextRoomId, { save = true } = {}) => {
    const resolved = nextRoomId === 'auditorium' ? 'auditorium' : 'foyer';
    activeRoomId = resolved;
    activeRoom = resolved === 'auditorium' ? auditoriumRoom : foyerRoom;
    state.scene = resolved;
    foyerRoom?.khoa?.setPatrolPaused?.(resolved !== 'foyer');
    if (resolved !== 'foyer') {
      hideKhoaBubble();
    }
    audio.setRoomAmbience?.(resolved);
    interaction.clearTarget();
    syncHudState();
    if (save && inGame) {
      save3dState(state);
      syncSaveSummary();
    }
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
    if (roomId === 'room13') {
      unloadCurrentRoom();
      room13Room = createRoom13(scene, {
        beat: 1,
        tapeFound: Boolean(state.flags.found_phuc_tape),
        tapeSolved: Boolean(state.flags.solved_tape),
        reducedFlash: Boolean(settings.reducedFlash),
      });
      syncRoomCollisionBounds(room13Room);
      const spawn = getSpawnPoint('room13', spawnId || 'room13_from_dressing');
      player.camera.applyGravity = true;
      player.spawnAt(spawn);
      activeRoomId = 'room13';
      activeRoom = room13Room;
      state.scene = 'room13';
      interaction.clearTarget();
      room13Interactions?.startEchoSequence?.();
      syncHudState();
      if (inGame) {
        save3dState(state);
        syncSaveSummary();
      }
      return;
    }

    if (roomId === 'dressing') {
      unloadCurrentRoom();
      dressingRoom = createDressingRoom(scene, {
        foundOldPlan: Boolean(state.flags.found_old_plan),
        blueprintSolved: Boolean(state.flags.solved_blueprint_puzzle),
        canOpenHiddenDoor: isDoorUnlocked('door_dressing_to_room13', state),
        hiddenDoorOpened: Boolean(state.flags.opened_hidden_door || state.flags.entered_echo),
      });
      syncRoomCollisionBounds(dressingRoom);
      const spawn = getSpawnPoint('dressing', spawnId || 'dressing_from_backstage');
      player.camera.applyGravity = true;
      player.spawnAt(spawn);
      activeRoomId = 'dressing';
      activeRoom = dressingRoom;
      state.scene = 'dressing';
      audio.setRoomAmbience?.('foyer');
      interaction.clearTarget();
      syncHudState();
      if (inGame) {
        save3dState(state);
        syncSaveSummary();
      }
      return;
    }

    if (roomId === 'booth') {
      unloadCurrentRoom();
      boothRoom = createBoothRoom(scene, {
        lightSolved: Boolean(state.flags.solved_light_sequence),
      });
      syncRoomCollisionBounds(boothRoom);
      const spawn = getSpawnPoint('booth', spawnId || 'booth_from_backstage');
      player.camera.applyGravity = true;
      player.spawnAt(spawn);
      activeRoomId = 'booth';
      activeRoom = boothRoom;
      state.scene = 'booth';
      audio.setRoomAmbience?.('foyer');
      interaction.clearTarget();
      syncHudState();
      if (inGame) {
        save3dState(state);
        syncSaveSummary();
      }
      return;
    }

    if (roomId === 'backstage') {
      unloadCurrentRoom();
      backstageRoom = createBackstageRoom(scene, {
        storageUnlocked: Boolean(state.flags.confronted_khoa),
        boothUnlocked: isDoorUnlocked('door_bs_to_booth', state),
        dressingUnlocked: isDoorUnlocked('door_bs_to_dressing', state),
      });
      syncRoomCollisionBounds(backstageRoom);
      const spawn = getSpawnPoint('backstage', spawnId || 'bs_from_auditorium');
      player.camera.applyGravity = true;
      player.spawnAt(spawn);
      activeRoomId = 'backstage';
      activeRoom = backstageRoom;
      state.scene = 'backstage';
      audio.setRoomAmbience?.('foyer');
      interaction.clearTarget();
      syncHudState();
      if (inGame) {
        save3dState(state);
        syncSaveSummary();
      }
      return;
    }

    if (roomId === 'office') {
      unloadCurrentRoom();
      officeRoom = createOfficeRoom(scene, { vanArrived: Boolean(state.flags.van_arrived) });
      syncRoomCollisionBounds(officeRoom);
      const spawn = getSpawnPoint('office', spawnId || 'office_from_foyer');
      player.camera.applyGravity = true;
      player.spawnAt(spawn);
      activeRoomId = 'office';
      activeRoom = officeRoom;
      state.scene = 'office';
      audio.setRoomAmbience?.('foyer');
      interaction.clearTarget();
      syncHudState();
      if (inGame) {
        save3dState(state);
        syncSaveSummary();
      }
      return;
    }

    const resolvedRoom = roomId === 'auditorium' ? 'auditorium' : 'foyer';
    unloadCurrentRoom();

    foyerRoom = createFoyerRoom(scene, { sharedLighting: true });
    auditoriumRoom = createAuditoriumRoom(scene, {
      offset: AUDITORIUM_OFFSET,
      seamlessFoyer: true,
      sharedAmbient: foyerRoom.lights.ambient,
      programCollected: state.evidence.includes('ev_program'),
    });
    foyerEvents = createFoyerEvents({
      foyer: foyerRoom,
      player,
      audio,
      getSettings: () => settings,
    });
    foyerEvents.reset();

    const resolvedSpawnId =
      spawnId || (resolvedRoom === 'auditorium' ? 'aud_from_foyer' : 'foyer_from_exterior');
    if (resolvedRoom === 'auditorium' && resolvedSpawnId === 'aud_from_foyer') {
      foyerRoom.auditoriumDoor?.setOpen(true, { immediate: true });
    }
    syncRoomCollisionBounds(foyerRoom, auditoriumRoom);
    roomBlend = resolvedRoom === 'auditorium' ? 1 : 0;

    const rawSpawn = getSpawnPoint(resolvedRoom, resolvedSpawnId);
    const spawn =
      resolvedRoom === 'auditorium' && rawSpawn
        ? {
            ...rawSpawn,
            position: {
              x: rawSpawn.position.x + AUDITORIUM_OFFSET.x,
              y: rawSpawn.position.y + AUDITORIUM_OFFSET.y,
              z: rawSpawn.position.z + AUDITORIUM_OFFSET.z,
            },
          }
        : resolvedRoom === 'foyer' && resolvedSpawnId === 'foyer_from_office' && rawSpawn
          ? { ...rawSpawn, facingYaw: 215 }
          : rawSpawn;
    player.camera.applyGravity = true;
    player.spawnAt(spawn);

    setActiveZone(resolvedRoom, { save: false });
    syncAuditoriumDoorPrompt();
    syncOfficeDoorPrompt();
    updateSharedAtmosphere(0);

    if (inGame) {
      save3dState(state);
      syncSaveSummary();
    }
  };

  function transitionToRoom(roomId, spawnId = null) {
    if (isRoomTransitioning || !inGame) return false;
    isRoomTransitioning = true;
    const prevRoomId = activeRoomId;
    if (modalOpen) closeModal({ resumeLock: false });
    if (puzzleModalOpen) closePuzzleModal({ resumeLock: false });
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
          ? { x: -4.96 + AUDITORIUM_OFFSET.x, y: 1.15, z: 1.35 + AUDITORIUM_OFFSET.z }
          : { x: -3.76, y: 1.15, z: 2.4 };
      creakSub = {
        label: 'Cửa Phòng điều khiển',
        source: '[cửa Phòng điều khiển]',
        text: 'Bạn mở cửa lên cầu thang kỹ thuật vào Phòng điều khiển.',
      };
    } else if (roomId === 'office') {
      creakPos = { x: 3.85, y: 1.15, z: 6.96 };
      creakSub = {
        label: 'Cửa Văn phòng',
        source: '[cửa Văn phòng]',
        text: 'Cánh cửa Văn phòng giám đốc mở hé vào trong.',
      };
    } else if (roomId === 'backstage') {
      creakPos = { x: 4.96 + AUDITORIUM_OFFSET.x, y: 1.15, z: 7.25 + AUDITORIUM_OFFSET.z };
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
    onStateChange: handleStateChange,
    audio,
    player,
    showToast,
    openModal,
    closeModal,
    openSoundCompareModal,
    navigateToRoom: (roomId, spawnId) => {
      if (roomId === 'foyer') {
        foyerRoom?.auditoriumDoor?.setOpen(true);
        syncAuditoriumDoorPrompt();
        const sp = getSpawnPoint('foyer', spawnId || 'foyer_from_auditorium');
        if (sp) player.spawnAt(sp);
        setActiveZone('foyer');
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
    navigateToRoom: (roomId, spawnId) => transitionToRoom(roomId, spawnId),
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
    navigateToRoom: (roomId, spawnId) => transitionToRoom(roomId, spawnId),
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
    navigateToRoom: (roomId, spawnId) => transitionToRoom(roomId, spawnId),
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
    navigateToRoom: (roomId, spawnId) => transitionToRoom(roomId, spawnId),
    updateEchoHud,
    isEchoPaused: () => isAnyModalOpen() || Boolean(pauseOverlay && !pauseOverlay.classList.contains('hidden')),
    isRoomTransitioning: () => isRoomTransitioning,
  });

  const handleAuditoriumDoorToggle = () => {
    const door = foyerRoom?.auditoriumDoor;
    if (!door) return;
    if (!door.isOpen()) {
      if (!canUnlockAuditoriumDoor()) {
        audio.playLockedDoor();
        showToast('Cửa Khán phòng đang khép khóa. Hãy nói chuyện với Khoa ở Sảnh trước.');
        return;
      }
      door.setOpen(true);
      audio.playDoorCreak(
        { x: 0, y: 1.1, z: DOOR_THRESHOLD_Z },
        {
          label: 'Cửa Khán phòng',
          source: '[cửa Khán phòng]',
          text: 'Hai cánh cửa nhung đỏ kẽo kẹt mở ra — Khán phòng hiện ra phía trước.',
        }
      );
      syncAuditoriumDoorPrompt();
      interaction.clearTarget();
      return;
    }

    const pos = player.getOrientation().position;
    if (Math.abs(pos.z - DOOR_THRESHOLD_Z) < 0.95 && Math.abs(pos.x) < 1.0) {
      showToast('Hãy bước lùi ra khỏi ngưỡng cửa trước khi đóng.');
      return;
    }
    door.setOpen(false);
    audio.playDoorCreak(
      { x: 0, y: 1.1, z: DOOR_THRESHOLD_Z },
      {
        label: 'Cửa Khán phòng',
        source: '[cửa Khán phòng]',
        text: 'Hai cánh cửa nhung đỏ khép lại.',
      }
    );
    syncAuditoriumDoorPrompt();
    interaction.clearTarget();
  };

  const interaction = createInteractionSystem(scene, player.camera, {
    maxDistance: 3.0,
    isActive: isPlayingActive,
    canPickTarget: (id) => {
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
      if (target?.id === 'door_foyer_to_aud') {
        handleAuditoriumDoorToggle();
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
  };
  syncSettingsUi();
  bindRangeAndToggle();

  const openTitleSettingsModal = () => {
    if (enteringFoyer || dispatchCall.isActive() || exteriorWalk.isActive()) return;
    const form = document.createElement('div');
    form.className = 'settings-modal-form';

    const makeCheck = (labelText, checked, onChange) => {
      const label = document.createElement('label');
      label.className = 'pause-toggle';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = checked;
      input.addEventListener('change', () => onChange(input.checked));
      const span = document.createElement('span');
      span.textContent = labelText;
      label.append(input, span);
      return label;
    };

    const makeRange = (labelText, min, max, step, value, format, onChange, ariaLabel = '') => {
      const label = document.createElement('label');
      label.className = 'pause-range';
      const head = document.createElement('span');
      head.className = 'pause-range-head';
      const title = document.createElement('span');
      title.textContent = labelText;
      const out = document.createElement('output');
      out.textContent = format(value);
      head.append(title, out);
      const input = document.createElement('input');
      input.type = 'range';
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.value = String(value);
      if (ariaLabel) input.setAttribute('aria-label', ariaLabel);
      input.addEventListener('input', () => {
        const num = Number(input.value);
        out.textContent = format(num);
        onChange(num);
      });
      label.append(head, input);
      return label;
    };

    const audioFieldset = document.createElement('fieldset');
    audioFieldset.className = 'pause-settings pause-audio-settings';
    const audioLegend = document.createElement('legend');
    audioLegend.textContent = 'Âm thanh';
    const audioHead = document.createElement('div');
    audioHead.className = 'pause-audio-head';
    const modalMuteStatus = document.createElement('span');
    modalMuteStatus.className = 'pause-audio-status';
    const modalMuteBtn = document.createElement('button');
    modalMuteBtn.type = 'button';
    modalMuteBtn.className = 'btn btn-sm pause-mute-btn';
    const volOnIcon = createSvgIcon(
      [
        { d: 'M11 5L6 9H2v6h4l5 4V5z' },
        { d: 'M15.54 8.46a5 5 0 0 1 0 7.07' },
        { d: 'M19.07 4.93a10 10 0 0 1 0 14.14' },
      ],
      16,
      'icon-volume-on'
    );
    volOnIcon.setAttribute('viewBox', '0 0 24 24');
    const volOffIcon = createSvgIcon(
      [{ d: 'M11 5L6 9H2v6h4l5 4V5z' }, { d: 'M23 9l-6 6M17 9l6 6' }],
      16,
      'icon-volume-off'
    );
    volOffIcon.setAttribute('viewBox', '0 0 24 24');
    const modalMuteLabel = document.createElement('span');
    modalMuteBtn.append(volOnIcon, volOffIcon, modalMuteLabel);
    audioHead.append(modalMuteStatus, modalMuteBtn);

    const modalSliders = document.createElement('div');
    modalSliders.className = 'pause-audio-sliders';
    modalSliders.append(
      makeRange('Nhạc nền', 0, 100, 1, Math.round(settings.musicVolume * 100), (v) => `${Math.round(v)}%`, (v) => applySettings({ musicVolume: clamp(v / 100, 0, 1) }), 'Âm lượng nhạc nền'),
      makeRange('Hiệu ứng', 0, 100, 1, Math.round(settings.sfxVolume * 100), (v) => `${Math.round(v)}%`, (v) => applySettings({ sfxVolume: clamp(v / 100, 0, 1) }), 'Âm lượng hiệu ứng'),
      makeRange('Thoại/Băng', 0, 100, 1, Math.round(settings.voiceVolume * 100), (v) => `${Math.round(v)}%`, (v) => applySettings({ voiceVolume: clamp(v / 100, 0, 1) }), 'Âm lượng thoại và băng')
    );

    syncMuteButtonVisual(modalMuteBtn, modalMuteLabel, modalMuteStatus, modalSliders);
    modalMuteBtn.addEventListener('click', () => {
      unlockAudio();
      const nextMuted = !settings.muted;
      applySettings({ muted: nextMuted });
      syncMuteButtonVisual(modalMuteBtn, modalMuteLabel, modalMuteStatus, modalSliders);
      if (!nextMuted) audio.playUiClick();
    });
    audioFieldset.append(audioLegend, audioHead, modalSliders);

    const accessFieldset = document.createElement('fieldset');
    accessFieldset.className = 'pause-settings';
    const accessLegend = document.createElement('legend');
    accessLegend.textContent = 'Tiếp cận & điều khiển';
    accessFieldset.append(
      accessLegend,
      makeCheck('Phụ đề & chỉ báo sóng âm', settings.subtitlesEnabled, (v) => applySettings({ subtitlesEnabled: v })),
      makeCheck('Giảm chớp sáng', settings.reducedFlash, (v) => applySettings({ reducedFlash: v })),
      makeCheck('Giảm rung máy ảnh', settings.reducedShake, (v) => applySettings({ reducedShake: v })),
      makeCheck('Lắc đầu nhẹ khi bước', settings.headBobEnabled, (v) => applySettings({ headBobEnabled: v })),
      makeRange('Độ nhạy chuột', 0.0008, 0.005, 0.0002, settings.mouseSensitivity, (v) => v.toFixed(4), (v) => applySettings({ mouseSensitivity: v })),
      makeRange('Góc nhìn (FOV dọc)', 45, 75, 1, Math.round(settings.fov), (v) => `${Math.round(v)}°`, (v) => applySettings({ fov: v }))
    );

    form.append(audioFieldset, accessFieldset);
    openModal('Tùy chọn tiếp cận & điều khiển', form);
  };

  const openHintModal = () => {
    if (isRoomTransitioning) return;
    const key = getActiveHintContext(state);
    const hint = HINTS[key] || HINTS.chapter1;
    const total = hint.levels.length;
    if (!state.openedHints || typeof state.openedHints !== 'object') {
      state.openedHints = {};
    }
    if (Number(state.openedHints[key] || 0) === 0) {
      state.openedHints[key] = 1;
      save3dState(state);
      syncSaveSummary();
    }

    const body = document.createElement('div');
    body.className = 'foyer-list-modal';
    const meta = document.createElement('p');
    meta.className = 'foyer-meta';
    meta.textContent = hint.title;
    body.appendChild(meta);

    const list = document.createElement('ul');
    list.className = 'foyer-list';
    body.appendChild(list);

    const actions = document.createElement('div');
    actions.className = 'foyer-modal-actions';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn btn-accent';
    actions.appendChild(nextBtn);
    body.appendChild(actions);

    const renderLevels = () => {
      const count = Math.min(total, Number(state.openedHints[key] || 0));
      list.textContent = '';
      for (let i = 0; i < count; i++) {
        const li = document.createElement('li');
        li.className = 'foyer-list-item';
        const strong = document.createElement('strong');
        strong.textContent = `Gợi ý ${i + 1}`;
        const p = document.createElement('p');
        p.textContent = hint.levels[i];
        li.append(strong, p);
        list.appendChild(li);
      }
      nextBtn.disabled = count >= total;
      nextBtn.textContent = count >= total ? `Đã mở đủ ${total} mức gợi ý` : `Mở gợi ý mức ${count + 1}/${total}`;
    };

    nextBtn.addEventListener('click', () => {
      audio.playUiClick();
      state.openedHints[key] = Math.min(total, Number(state.openedHints[key] || 0) + 1);
      save3dState(state);
      syncSaveSummary();
      renderLevels();
    });

    renderLevels();
    openModal('Gợi ý', body);
  };

  const unlockAudio = () => {
    audio.unlock();
    syncAudioOutputs();
    if (inGame) audio.startAmbient();
  };

  const showScreen = (name) => {
    inGame = name === 'game';
    isPaused = false;
    wasLockedBeforeModal = false;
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

  const renderTheaterFloorplanSvg = (curState, currentRoomId) => {
    const revealRoom13 = Boolean(curState.flags.opened_hidden_door || curState.flags.entered_echo);
    const fontSans = "'Segoe UI', system-ui, -apple-system, sans-serif";
    const lockGlyph = (cx, cy, { size = 1, badge = false, color = '#e07a7a' } = {}) => {
      const s = size;
      return `<g transform="translate(${cx},${cy}) scale(${s})">
        ${badge ? '<circle cx="0" cy="0" r="8.5" fill="#241215" stroke="#b9565a" stroke-width="1.4"/>' : ''}
        <path d="M-3 -1v-2.2a3 3 0 0 1 6 0V-1" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>
        <rect x="-4.4" y="-1" width="8.8" height="6.4" rx="1.2" fill="${color}"/>
      </g>`;
    };

    const drawRoomBox = ({ id, x, y, w, h, title, sub = '', dashed = false, currentFill = '#5b1a23', openFill = '#1d2633', lockFill = 'url(#u1-locked-hatch)', showCornerLock = true }) => {
      const unlocked = isSceneUnlocked(curState, id);
      const isCurrent = id === currentRoomId;
      const fill = isCurrent ? currentFill : unlocked ? openFill : lockFill;
      const stroke = isCurrent ? '#f0cf88' : dashed ? '#8ecae6' : unlocked ? '#7693ab' : '#404856';
      const sw = isCurrent ? 2.8 : dashed ? 2 : 1.6;
      const dashAttr = dashed ? ' stroke-dasharray="6 4"' : '';
      const textFill = unlocked || isCurrent ? '#f5efe4' : '#B8B3A8';
      const subFill = isCurrent ? '#f2d8a2' : unlocked ? '#a9c1d4' : '#B8B3A8';
      const cx = x + w / 2;

      let titleY = y + h / 2 + (sub ? -3 : 4);
      let subY = titleY + 16;
      let pillSvg = '';
      if (isCurrent) {
        if (h <= 72) {
          titleY = y + (sub ? 22 : 26);
          subY = y + 36;
          const pillW = Math.min(w - 14, 78);
          pillSvg = `<rect x="${cx - pillW / 2}" y="${y + h - 22}" width="${pillW}" height="15" rx="7.5" fill="#f0cf88"/>
            <text x="${cx}" y="${y + h - 11.2}" text-anchor="middle" font-size="8.2" font-weight="700" fill="#1a110b" letter-spacing="0.4" font-family="${fontSans}">ĐANG ĐỨNG</text>`;
        } else {
          titleY = y + h / 2 - (sub ? 11 : 4);
          subY = titleY + 16;
          const pillY = sub ? subY + 9 : titleY + 10;
          pillSvg = `<rect x="${cx - 41}" y="${pillY}" width="82" height="17" rx="8.5" fill="#f0cf88"/>
            <text x="${cx}" y="${pillY + 11.6}" text-anchor="middle" font-size="8.6" font-weight="700" fill="#1a110b" letter-spacing="0.4" font-family="${fontSans}">ĐANG ĐỨNG</text>`;
        }
      }

      const cornerLock = !unlocked && showCornerLock
        ? lockGlyph(x + w - 13, y + 13, { size: 0.85, color: '#B8B3A8' })
        : '';

      const subSvg = sub
        ? `<text x="${cx}" y="${subY}" text-anchor="middle" font-size="${h <= 72 ? 9.5 : 10.5}" fill="${subFill}" font-family="${fontSans}">${sub}</text>`
        : '';

      return `<g data-room-id="${id}">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dashAttr}/>
        ${isCurrent ? `<circle cx="${x + 12}" cy="${y + 12}" r="3.5" fill="#f0cf88"/>` : ''}
        <text x="${cx}" y="${titleY}" text-anchor="middle" font-size="${h <= 72 ? 12.2 : 13.2}" font-weight="700" fill="${textFill}" font-family="${fontSans}">${title}</text>
        ${subSvg}
        ${pillSvg}
        ${cornerLock}
      </g>`;
    };

    const drawDoorLink = (x1, y1, x2, y2, unlocked, { label = '', labelX = 0, labelY = 0, align = 'middle' } = {}) => {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const stroke = unlocked ? '#77b892' : '#8a4a4e';
      const dash = unlocked ? '' : ' stroke-dasharray="3 3"';
      const line = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${unlocked ? 3.5 : 2.2}"${dash}/>`;
      const marker = unlocked
        ? `<circle cx="${mx}" cy="${my}" r="4.2" fill="#182b22" stroke="#77b892" stroke-width="1.8"/>`
        : lockGlyph(mx, my, { size: 0.78, badge: true, color: '#e69090' });
      const labelSvg = label
        ? `<text x="${labelX}" y="${labelY}" text-anchor="${align}" font-size="9.5" fill="${unlocked ? '#a9d5bc' : '#c69898'}" font-family="${fontSans}">${label}</text>`
        : '';
      return line + marker + labelSvg;
    };

    const audDoorOpen = canUnlockAuditoriumDoor();
    const officeOpen = isDoorUnlocked('door_foyer_to_office', curState);
    const bsOpen = isDoorUnlocked('door_aud_to_bs', curState);
    const audBoothOpen = isDoorUnlocked('door_aud_to_booth', curState);
    const bsBoothOpen = isDoorUnlocked('door_bs_to_booth', curState);
    const bsDressingOpen = isDoorUnlocked('door_bs_to_dressing', curState);
    const officeDressingOpen = isDoorUnlocked('door_office_to_dressing', curState);
    const r13DoorOpen = isDoorUnlocked('door_dressing_to_room13', curState);

    // 12 ô vạch tượng trưng cho 12 phòng hóa trang dọc hành lang 12,8 m
    const cubicleTicks = Array.from({ length: 12 }, (_, i) => {
      const tx = 432 + i * 20.5;
      return `<line x1="${tx.toFixed(1)}" y1="80" x2="${tx.toFixed(1)}" y2="87" stroke="#5b7287" stroke-width="1.4"/>`;
    }).join('');

    const dimBrackets = revealRoom13
      ? `<g font-family="${fontSans}" font-weight="700" text-anchor="middle">
          <line x1="418" y1="36" x2="782" y2="36" stroke="#8ecae6" stroke-width="1.6"/>
          <line x1="418" y1="30" x2="418" y2="42" stroke="#8ecae6" stroke-width="1.6"/>
          <line x1="782" y1="30" x2="782" y2="42" stroke="#8ecae6" stroke-width="1.6"/>
          <rect x="548" y="25" width="104" height="19" rx="4" fill="#0c1017"/>
          <text x="600" y="39" font-size="11.5" fill="#b8e3f5">Tổng 16,0 m</text>

          <line x1="418" y1="64" x2="674" y2="64" stroke="#b69f78" stroke-width="1.4"/>
          <line x1="418" y1="59" x2="418" y2="69" stroke="#b69f78" stroke-width="1.4"/>
          <line x1="674" y1="59" x2="674" y2="69" stroke="#b69f78" stroke-width="1.4"/>
          <rect x="518" y="54" width="56" height="17" rx="3" fill="#0c1017"/>
          <text x="546" y="66.5" font-size="10.5" fill="#e8c589">12,8 m</text>

          <line x1="686" y1="64" x2="782" y2="64" stroke="#8ecae6" stroke-width="1.4" stroke-dasharray="4 3"/>
          <line x1="686" y1="59" x2="686" y2="69" stroke="#8ecae6" stroke-width="1.4"/>
          <line x1="782" y1="59" x2="782" y2="69" stroke="#8ecae6" stroke-width="1.4"/>
          <rect x="712" y="54" width="44" height="17" rx="3" fill="#0c1017"/>
          <text x="734" y="66.5" font-size="10.5" fill="#8ecae6">3,2 m</text>
        </g>`
      : `<g font-family="${fontSans}" font-weight="700" text-anchor="middle">
          <line x1="418" y1="60" x2="674" y2="60" stroke="#b69f78" stroke-width="1.5"/>
          <line x1="418" y1="54" x2="418" y2="66" stroke="#b69f78" stroke-width="1.5"/>
          <line x1="674" y1="54" x2="674" y2="66" stroke="#b69f78" stroke-width="1.5"/>
          <rect x="514" y="50" width="64" height="18" rx="3" fill="#0c1017"/>
          <text x="546" y="63" font-size="11" fill="#e8c589">12,8 m</text>
        </g>`;

    const room13Svg = revealRoom13
      ? `${drawDoorLink(674, 115, 686, 115, r13DoorOpen, { label: 'Gương nứt', labelX: 680, labelY: 168, align: 'middle' })}
        ${drawRoomBox({
          id: 'room13',
          x: 686,
          y: 80,
          w: 96,
          h: 70,
          title: 'Phòng 13',
          sub: '3,2 m',
          dashed: true,
          currentFill: '#12364a',
          openFill: '#0e2432',
        })}
        <line x1="786" y1="84" x2="786" y2="146" stroke="#5f94ad" stroke-width="2" stroke-dasharray="3 3"/>`
      : `<line x1="678" y1="84" x2="678" y2="146" stroke="#62574c" stroke-width="3"/>`;

    const extBadge = curState.flags.found_train_ticket
      ? `<g transform="translate(36,376)">
          <rect width="172" height="30" rx="6" fill="#0f2533" stroke="#8ecae6" stroke-width="1.5"/>
          <text x="86" y="19" text-anchor="middle" font-size="10.2" font-weight="600" fill="#c2e8f8" font-family="${fontSans}">Hướng Ga Bạch Liễu →</text>
        </g>`
      : '';

    const extActive = currentRoomId === 'exterior';
    const extSvg = `<g data-room-id="exterior">
      <line x1="302" y1="368" x2="302" y2="383" stroke="#77b892" stroke-width="3"/>
      <polygon points="302,368 297,375 307,375" fill="#77b892"/>
      <rect x="234" y="383" width="136" height="27" rx="5" fill="${extActive ? '#5b1a23' : '#1b222c'}" stroke="${extActive ? '#f0cf88' : '#7693ab'}" stroke-width="${extActive ? 2.4 : 1.5}"/>
      <text x="302" y="400.5" text-anchor="middle" font-size="10.8" font-weight="600" fill="#f1eadc" font-family="${fontSans}">Ngoài phố (Lối vào)</text>
    </g>`;

    // Cửa đôi đỏ nổi bật nối Sảnh <-> Khán phòng
    const doubleRedDoorSvg = `<g>
      <rect x="284" y="284" width="36" height="22" fill="#180b0d"/>
      <rect x="285" y="291" width="16" height="8" rx="1.5" fill="#9e2d38" stroke="#e8c589" stroke-width="1.2"/>
      <rect x="303" y="291" width="16" height="8" rx="1.5" fill="#9e2d38" stroke="#e8c589" stroke-width="1.2"/>
      ${audDoorOpen ? '' : lockGlyph(302, 295, { size: 0.72, badge: true, color: '#f0a2a2' })}
      <text x="274" y="298.5" text-anchor="end" font-size="9.5" font-weight="600" fill="#e6b8a2" font-family="${fontSans}">Cửa đôi đỏ</text>
    </g>`;

    const mapAria = revealRoom13
      ? 'Mặt bằng Nhà Hát Màn Đen gồm Phòng 13 nét đứt sau Phòng hóa trang'
      : 'Mặt bằng Nhà Hát Màn Đen';

    return `<svg viewBox="0 0 820 420" class="u1-map-svg" role="img" aria-label="${mapAria}">
      <defs>
        <pattern id="u1-locked-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="#12151c"/>
          <line x1="0" y1="0" x2="0" y2="8" stroke="#1e232d" stroke-width="3"/>
        </pattern>
      </defs>
      <rect width="820" height="420" rx="8" fill="#0c1017"/>
      <g opacity="0.16" stroke="#4f6073" stroke-width="0.6">
        <line x1="20" y1="150" x2="800" y2="150"/>
        <line x1="20" y1="284" x2="800" y2="284"/>
      </g>

      <!-- La bàn hướng Bắc -->
      <g transform="translate(54,40)" font-family="${fontSans}">
        <circle cx="0" cy="0" r="19" fill="#121721" stroke="#4c5d70" stroke-width="1.2"/>
        <polygon points="0,-13 -4.5,-2 4.5,-2" fill="#e8c589"/>
        <line x1="0" y1="-2" x2="0" y2="9" stroke="#7d8da0" stroke-width="1.6"/>
        <text x="0" y="-23" text-anchor="middle" font-size="9.5" font-weight="700" fill="#e8c589">B</text>
        <text x="30" y="3" text-anchor="start" font-size="9.5" fill="#9fb0c2">Mặt bằng</text>
      </g>

      <!-- Góc nhìn từ ô kính Phòng điều khiển xuống Khán phòng -->
      <polygon points="182,190 212,174 212,240 182,226" fill="rgba(142, 202, 230, 0.08)" stroke="#5b8aa3" stroke-width="1" stroke-dasharray="3 3"/>

      <!-- Cánh nối cửa -->
      ${drawDoorLink(182, 138, 212, 138, bsBoothOpen)}
      ${drawDoorLink(182, 222, 212, 222, audBoothOpen)}
      ${drawDoorLink(302, 150, 302, 168, bsOpen, { label: 'Cánh gà', labelX: 316, labelY: 162, align: 'start' })}
      ${drawDoorLink(392, 115, 418, 115, bsDressingOpen)}
      ${drawDoorLink(468, 150, 468, 188, officeDressingOpen)}
      ${drawDoorLink(468, 284, 468, 306, officeOpen)}
      ${doubleRedDoorSvg}

      <!-- Khối phòng chính -->
      ${drawRoomBox({ id: 'booth', x: 36, y: 126, w: 146, h: 124, title: 'Phòng điều khiển', sub: 'Tầng lửng • Ô kính' })}
      ${drawRoomBox({ id: 'backstage', x: 212, y: 80, w: 180, h: 70, title: 'Hậu trường' })}
      ${drawRoomBox({ id: 'auditorium', x: 212, y: 168, w: 180, h: 116, title: 'Khán phòng' })}
      <!-- Sân khấu & dãy ghế mờ trong Khán phòng -->
      <rect x="234" y="175" width="136" height="16" rx="2" fill="rgba(232, 197, 137, 0.08)" stroke="rgba(232, 197, 137, 0.3)" stroke-width="1"/>
      <text x="302" y="186.5" text-anchor="middle" font-size="8.6" fill="#d4b986" font-family="${fontSans}">Sân khấu</text>
      <g fill="none" stroke="rgba(182, 158, 148, 0.25)" stroke-width="1.3">
        <path d="M242 260 Q302 271 362 260"/>
        <path d="M234 270 Q302 281 370 270"/>
      </g>

      ${drawRoomBox({ id: 'foyer', x: 212, y: 306, w: 292, h: 62, title: 'Sảnh', sub: currentRoomId === 'foyer' ? '' : 'Quầy vé • Đồng hồ 00:13' })}
      ${drawRoomBox({ id: 'office', x: 418, y: 188, w: 140, h: 96, title: 'Văn phòng', sub: 'Giám đốc' })}
      ${drawRoomBox({ id: 'dressing', x: 418, y: 80, w: 256, h: 70, title: 'Phòng hóa trang', sub: currentRoomId === 'dressing' ? '' : '12 phòng • 12,8 m' })}
      ${cubicleTicks}

      ${room13Svg}
      ${dimBrackets}
      ${extSvg}
      ${extBadge}
    </svg>`;
  };

  function openMapModal() {
    if (isRoomTransitioning) return;
    isPaused = false;
    const currentRoomId = activeRoomId || state.scene || 'foyer';
    const revealRoom13 = Boolean(state.flags.opened_hidden_door || state.flags.entered_echo);
    const totalVisible = revealRoom13 ? SCENE_ORDER.length : SCENE_ORDER.length - 1;
    const unlockedVisible = SCENE_ORDER.filter(
      (id) => (id !== 'room13' || revealRoom13) && isSceneUnlocked(state, id)
    ).length;
    const currentName = SCENES[currentRoomId]?.name || 'Sảnh';

    const body = document.createElement('div');
    body.className = 'u1-map-modal';

    const head = document.createElement('div');
    head.className = 'u1-map-head';
    const locSpan = document.createElement('span');
    locSpan.append(document.createTextNode('Đang ở: '), Object.assign(document.createElement('strong'), { textContent: currentName }));
    const countSpan = document.createElement('span');
    countSpan.textContent = `Đã mở: ${unlockedVisible}/${totalVisible} khu vực`;
    head.append(locSpan, countSpan);
    body.appendChild(head);

    const svgWrap = document.createElement('div');
    svgWrap.className = 'u1-map-svg-wrap';
    svgWrap.innerHTML = renderTheaterFloorplanSvg(state, currentRoomId);
    body.appendChild(svgWrap);

    const legend = document.createElement('div');
    legend.className = 'u1-map-legend';
    const legendItems = [
      ['<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><rect x="1" y="1" width="16" height="12" rx="3" fill="#5b1a23" stroke="#f0cf88" stroke-width="2"/></svg>', 'Đang đứng'],
      ['<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><rect x="1" y="1" width="16" height="12" rx="3" fill="#1d2633" stroke="#7693ab" stroke-width="1.6"/></svg>', 'Đã mở'],
      ['<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><rect x="1" y="1" width="16" height="12" rx="3" fill="#12151c" stroke="#404856" stroke-width="1.6"/></svg>', 'Đang khóa'],
      ['<svg viewBox="0 0 16 14" width="16" height="14" aria-hidden="true"><line x1="1" y1="7" x2="15" y2="7" stroke="#77b892" stroke-width="2.6"/><circle cx="8" cy="7" r="3.4" fill="#182b22" stroke="#77b892" stroke-width="1.5"/></svg>', 'Cửa mở khóa'],
      ['<svg viewBox="0 0 16 14" width="16" height="14" aria-hidden="true"><circle cx="8" cy="7" r="6" fill="#241215" stroke="#b9565a" stroke-width="1.2"/><path d="M5.6 6.4V5a2.4 2.4 0 0 1 4.8 0v1.4" fill="none" stroke="#e69090" stroke-width="1.3"/><rect x="4.6" y="6.4" width="6.8" height="4.8" rx="1" fill="#e69090"/></svg>', 'Cửa đang khóa'],
      ['<svg viewBox="0 0 22 14" width="22" height="14" aria-hidden="true"><rect x="1" y="3" width="9" height="8" rx="1.2" fill="#9e2d38" stroke="#e8c589" stroke-width="1.1"/><rect x="12" y="3" width="9" height="8" rx="1.2" fill="#9e2d38" stroke="#e8c589" stroke-width="1.1"/></svg>', 'Cửa đôi đỏ'],
    ];
    if (revealRoom13) {
      legendItems.push([
        '<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><rect x="1" y="1" width="16" height="12" rx="3" fill="#0e2432" stroke="#8ecae6" stroke-width="1.6" stroke-dasharray="3.5 2.5"/></svg>',
        'Buồng cụt (3,2 m)',
      ]);
    }
    for (const [iconSvg, label] of legendItems) {
      const item = document.createElement('span');
      item.className = 'u1-map-legend-item';
      item.innerHTML = iconSvg;
      item.appendChild(document.createTextNode(label));
      legend.appendChild(item);
    }
    body.appendChild(legend);

    const actions = document.createElement('div');
    actions.className = 'foyer-modal-actions';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-primary';
    closeBtn.textContent = 'Đóng [M]';
    closeBtn.addEventListener('click', () => {
      audio.playUiClick();
      closeModal({ resumeLock: true });
    });
    actions.appendChild(closeBtn);
    body.appendChild(actions);

    openModal('Bản đồ Nhà Hát Màn Đen', body, { dockTab: 'map', modalClass: 'u1-modal-map' });
  }

  function openTrainTicketModal({ fromEvidence = false } = {}) {
    if (isRoomTransitioning) return;
    const card = createTrainTicketCardNode({
      audio,
      closeLabel: 'Tiếp tục quan sát',
      onClose: () => closeModal({ resumeLock: true }),
      backAction: fromEvidence
        ? {
            label: '← Quay lại Vật chứng',
            cls: 'btn-ghost',
            onClick: () => openEvidenceModal(),
          }
        : null,
    });
    if (!card) return;
    openModal(card.ev.name, card.body, {
      dockTab: fromEvidence ? 'evidence' : null,
      modalClass: 'u1-modal-ticket',
    });
  }

  function openEvidenceModal() {
    if (isRoomTransitioning) return;
    isPaused = false;
    const body = document.createElement('div');
    body.className = 'foyer-list-modal';
    const meta = document.createElement('p');
    meta.className = 'foyer-meta';
    meta.textContent = `Đã thu thập ${state.evidence.length}/${EVIDENCE.length} vật chứng`;
    body.appendChild(meta);

    if (state.evidence.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'foyer-body-text';
      empty.textContent = 'Chưa thu thập vật chứng nào ở Sảnh.';
      body.appendChild(empty);
    } else {
      const list = document.createElement('ul');
      list.className = 'foyer-list';
      for (const id of state.evidence) {
        const ev = EVIDENCE_BY_ID[id];
        if (!ev) continue;
        const li = document.createElement('li');
        li.className = id === 'ev_train_ticket' ? 'foyer-list-item u1-ev-ticket-row' : 'foyer-list-item';
        if (id === 'ev_train_ticket') {
          li.dataset.evidenceId = 'ev_train_ticket';
          li.tabIndex = 0;
          li.setAttribute('role', 'button');
          li.setAttribute('aria-label', 'Mở thẻ vé tàu cổ phóng to');
          const headRow = document.createElement('div');
          headRow.className = 'u1-ev-ticket-head';
          const strong = document.createElement('strong');
          strong.textContent = ev.name;
          const openBtn = document.createElement('button');
          openBtn.type = 'button';
          openBtn.className = 'btn btn-sm btn-accent u1-ev-ticket-btn';
          openBtn.textContent = 'Xem cuống vé phóng to';
          openBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            audio.playUiClick();
            openTrainTicketModal({ fromEvidence: true });
          });
          headRow.append(strong, openBtn);
          const p = document.createElement('p');
          p.textContent = ev.text;
          li.append(headRow, p);
          li.addEventListener('click', () => {
            audio.playUiClick();
            openTrainTicketModal({ fromEvidence: true });
          });
          li.addEventListener('keydown', (e) => {
            if (e.code === 'Enter' || e.code === 'Space') {
              e.preventDefault();
              audio.playUiClick();
              openTrainTicketModal({ fromEvidence: true });
            }
          });
        } else {
          const strong = document.createElement('strong');
          strong.textContent = ev.name;
          const p = document.createElement('p');
          p.textContent = ev.text;
          li.append(strong, p);
        }
        list.appendChild(li);
      }
      body.appendChild(list);
    }

    if (state.flags.found_old_plan || state.flags.found_phuc_tape || state.evidence.includes('ev_phuc_tape')) {
      const actions = document.createElement('div');
      actions.className = 'foyer-modal-actions';
      if (state.flags.found_old_plan) {
        const bpBtn = document.createElement('button');
        bpBtn.className = 'btn btn-accent';
        bpBtn.type = 'button';
        bpBtn.textContent = 'Mở Câu đố 1 — Căn chỉnh hai bản vẽ';
        bpBtn.addEventListener('click', () => {
          audio.playUiClick();
          closeModal({ resumeLock: false });
          openBlueprintModal();
        });
        actions.appendChild(bpBtn);
      }
      if (state.flags.found_phuc_tape || state.evidence.includes('ev_phuc_tape')) {
        const tapeBtn = document.createElement('button');
        tapeBtn.className = 'btn btn-accent';
        tapeBtn.type = 'button';
        tapeBtn.textContent = 'Mở máy cassette — Băng của Phúc';
        tapeBtn.addEventListener('click', () => {
          audio.playUiClick();
          closeModal({ resumeLock: false });
          openCassetteModal();
        });
        actions.appendChild(tapeBtn);
      }
      body.appendChild(actions);
    }

    openModal('Vật chứng', body, { dockTab: 'evidence' });
  }

  function openNotebookModal() {
    if (isRoomTransitioning) return;
    isPaused = false;
    const body = document.createElement('div');
    body.className = 'foyer-list-modal';
    const meta = document.createElement('p');
    meta.className = 'foyer-meta';
    meta.textContent = `${state.notes.length} ghi chú trong hồ sơ`;
    body.appendChild(meta);

    if (state.notes.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'foyer-body-text';
      empty.textContent = 'Hãy nói chuyện với Khoa và kiểm tra đồng hồ, bảng thông báo hoặc sơ đồ.';
      body.appendChild(empty);
    } else {
      const list = document.createElement('ul');
      list.className = 'foyer-list';
      for (const note of state.notes) {
        const li = document.createElement('li');
        li.className = 'foyer-list-item';
        const certainty = NOTE_CERTAINTY_LABELS[note.certainty] || 'Ghi chú';
        const strong = document.createElement('strong');
        strong.textContent = `${note.tag} • ${certainty}`;
        const p = document.createElement('p');
        p.textContent = note.text;
        li.append(strong, p);
        list.appendChild(li);
      }
      body.appendChild(list);
    }

    if (state.testimonies.length > 0) {
      const tMeta = document.createElement('p');
      tMeta.className = 'foyer-meta';
      tMeta.textContent = `Lời khai nhân chứng (${state.testimonies.length})`;
      const tList = document.createElement('ul');
      tList.className = 'foyer-list';
      for (const t of state.testimonies) {
        const li = document.createElement('li');
        li.className = 'foyer-list-item';
        const strong = document.createElement('strong');
        strong.textContent = `${t.speaker} • ${t.isRevised ? 'Đã sửa lời khai' : 'Lời khai đầu'}`;
        const p = document.createElement('p');
        p.textContent = t.summary;
        li.append(strong, p);
        tList.appendChild(li);
      }
      body.append(tMeta, tList);
    }

    const actions = document.createElement('div');
    actions.className = 'foyer-modal-actions';
    if (state.flags.inspected_stage_sound || state.flags.found_speaker_wire || state.flags.inspected_wall_speaker) {
      const compareBtn = document.createElement('button');
      compareBtn.className = 'btn btn-accent';
      compareBtn.type = 'button';
      compareBtn.textContent = 'Mở Câu đố 3 — So sánh âm thanh';
      compareBtn.addEventListener('click', () => {
        audio.playUiClick();
        closeModal({ resumeLock: false });
        openSoundCompareModal();
      });
      actions.appendChild(compareBtn);
    }
    if (canOpenTimelinePuzzle()) {
      const tlBtn = document.createElement('button');
      tlBtn.className = 'btn btn-primary';
      tlBtn.type = 'button';
      tlBtn.textContent = state.flags.solved_timeline
        ? 'Xem lại Câu đố 4 — Dòng thời gian'
        : 'Mở Câu đố 4 — Dòng thời gian';
      tlBtn.addEventListener('click', () => {
        audio.playUiClick();
        closeModal({ resumeLock: false });
        openTimelineModal();
      });
      actions.appendChild(tlBtn);
    }
    if (canOpenDeductionBoard(state)) {
      const dedBtn = document.createElement('button');
      dedBtn.className = 'btn btn-accent';
      dedBtn.type = 'button';
      dedBtn.textContent = state.flags.submitted_final_deduction
        ? 'Xem màn kết Tập 1'
        : 'Mở Câu đố 5 — Bảng suy luận';
      dedBtn.addEventListener('click', () => {
        audio.playUiClick();
        closeModal({ resumeLock: false });
        if (state.flags.submitted_final_deduction) openEndingModal({ fromDock: true });
        else openDeductionModal();
      });
      actions.appendChild(dedBtn);
    }
    if (actions.childElementCount > 0) body.appendChild(actions);

    openModal('Sổ tay điều tra', body, { dockTab: 'notebook' });
  }

  function openDeductionFromDock() {
    if (isRoomTransitioning || !canOpenDeductionBoard(state)) return false;
    isPaused = false;
    if (state.flags.submitted_final_deduction) openEndingModal({ fromDock: true });
    else openDeductionModal();
    return true;
  }

  const onGlobalKeyDown = (event) => {
    if (event.key === 'Tab') {
      const container = puzzleModalOpen
        ? puzzleModalShell
        : modalOpen
          ? modalShell
          : pauseOverlay && !pauseOverlay.classList.contains('hidden')
            ? pauseOverlay
            : null;
      if (container) {
        const focusables = getFocusableElements(container);
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (!container.contains(active)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus({ preventScroll: true });
        } else if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        }
        return;
      }
    }

    if (event.code === 'Escape') {
      if (puzzleModalOpen) {
        event.preventDefault();
        closePuzzleModal({ resumeLock: false });
        if (inGame) {
          isPaused = false;
          syncPauseState();
        }
        return;
      }
      if (modalOpen) {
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
        dialogueModalOpen
      ) {
        return;
      }
      if (event.code === 'KeyJ') {
        event.preventDefault();
        audio.playUiClick();
        if (modalOpen && activeDockModal === 'notebook') closeModal({ resumeLock: true });
        else openNotebookModal();
        return;
      }
      if (event.code === 'KeyI') {
        event.preventDefault();
        audio.playUiClick();
        if (modalOpen && activeDockModal === 'evidence') closeModal({ resumeLock: true });
        else openEvidenceModal();
        return;
      }
      if (event.code === 'KeyM') {
        event.preventDefault();
        audio.playUiClick();
        if (modalOpen && activeDockModal === 'map') closeModal({ resumeLock: true });
        else openMapModal();
        return;
      }
      if (event.code === 'KeyB') {
        if (puzzleModalOpen && activeDockModal === 'deduction') {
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
      modalOpen &&
      dialogueModalOpen &&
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
    const orientation = player.getOrientation();
    audio.updateListener(orientation);

    if (foyerRoom && auditoriumRoom && inGame) {
      if (activeRoomId === 'foyer' && orientation.position.z > DOOR_THRESHOLD_Z + DOOR_HYSTERESIS_M) {
        setActiveZone('auditorium');
      } else if (activeRoomId === 'auditorium' && orientation.position.z < DOOR_THRESHOLD_Z - DOOR_HYSTERESIS_M) {
        setActiveZone('foyer');
      }
    }

    if (activeRoomId === 'foyer' || Boolean(foyerEvents?.getState().activeEvent)) {
      foyerEvents?.update(dt, { isActive: isPlayingActive(), orientation });
    }
    if (foyerRoom && auditoriumRoom) {
      updateSharedAtmosphere(dt);
    }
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
        foyerRoom?.auditoriumDoor?.setOpen(true, { immediate });
        syncAuditoriumDoorPrompt();
      },
      closeAuditoriumDoor: (immediate = false) => {
        foyerRoom?.auditoriumDoor?.setOpen(false, { immediate });
        syncAuditoriumDoorPrompt();
      },
      teleportTo: (x, y, z, facingYawDeg = 0) => {
        player.spawnAt({ position: { x, y, z }, facingYaw: facingYawDeg });
      },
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
        if (id === 'door_foyer_to_aud') {
          handleAuditoriumDoorToggle();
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
        room13MirrorSlidOpen: activeRoomId === 'dressing' && Boolean(state.flags.opened_hidden_door || state.flags.entered_echo),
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
        auditoriumOffset: { ...AUDITORIUM_OFFSET },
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
    puzzleGlyphObserver?.disconnect();
    puzzleGlyphObserver = null;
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
