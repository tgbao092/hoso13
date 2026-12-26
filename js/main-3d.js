// Khởi tạo Chặng 1 – Session 2: Sảnh greybox, âm thanh 3D, tương tác canon, tiếp cận và 3 sự kiện.
import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Matrix, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Viewport } from '@babylonjs/core/Maths/math.viewport';
import { CHAPTERS, CHARACTERS, DIALOGUES, EVIDENCE, HINTS, SCENES, SCENE_ORDER } from './data.js';
import {
  createInitialState,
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
import { createRoom13Interactions } from './3d/room13-interactions.js';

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

function loadInitialSettings() {
  const hasSaved = (() => {
    try {
      return Boolean(globalThis.localStorage?.getItem(SETTINGS_KEY_3D));
    } catch {
      return false;
    }
  })();
  const loaded = load3dSettings();
  if (!hasSaved && typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    loaded.headBobEnabled = false;
    loaded.reducedFlash = true;
    loaded.reducedShake = true;
  }
  return loaded;
}

export function initFoyerApp(canvas) {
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
    subtitles: document.getElementById('toggle-subtitles'),
    reducedFlash: document.getElementById('toggle-reduced-flash'),
    reducedShake: document.getElementById('toggle-reduced-shake'),
    headBob: document.getElementById('toggle-headbob'),
    sensitivity: document.getElementById('range-sensitivity'),
    sensitivityValue: document.getElementById('value-sensitivity'),
    fov: document.getElementById('range-fov'),
    fovValue: document.getElementById('value-fov'),
  };

  let settings = loadInitialSettings();
  let state = load3dState() || createInitialState();
  let inGame = false;
  let enteringFoyer = false;
  let modalOpen = false;
  let dialogueModalOpen = false;
  let puzzleModalOpen = false;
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

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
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
      const unlockedCount = SCENE_ORDER.filter((id) => isSceneUnlocked(state, id)).length;
      dockScenesCount.textContent = `${unlockedCount}/${SCENE_ORDER.length}`;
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
    getSettings: () => settings,
    onSubtitle: showSubtitle,
  });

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

  const player = createPlayerController(scene, canvas, {
    config: {
      mouseSensitivity: settings.mouseSensitivity,
      fov: settings.fov,
      headBobEnabled: settings.headBobEnabled,
      reducedShake: settings.reducedShake,
    },
    onLockChange: () => {
      pauseDismissed = false;
      syncPauseState();
    },
  });

  const isAnyModalOpen = () => modalOpen || puzzleModalOpen;
  let pauseDismissed = false;

  const syncPauseState = () => {
    const anyModal = isAnyModalOpen();
    const paused = inGame && !player.isLocked() && !pauseDismissed && !anyModal && !isRoomTransitioning;
    gameScreen?.classList.toggle('is-paused', paused || anyModal);
    pauseOverlay?.classList.toggle('hidden', !paused);
    if (paused || anyModal) interaction.clearTarget();
  };

  const clearDialogueHeaderMeta = () => {
    modalHeader?.querySelectorAll('.dialogue-speaker-inline, .dialogue-step-inline').forEach((node) => node.remove());
  };

  const openModal = (title, contentNode) => {
    if (isRoomTransitioning) return;
    const isDialogue = Boolean(contentNode?.classList?.contains('foyer-dialogue'));
    modalOpen = true;
    dialogueModalOpen = isDialogue;
    clearDialogueHeaderMeta();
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
    player.exitLock();
    syncPauseState();
    if (isDialogue) {
      modalBody?.querySelector('.foyer-modal-actions .btn-primary')?.focus({ preventScroll: true });
    }
  };

  const closeModal = ({ resumeLock = false } = {}) => {
    if (!modalOpen) return;
    modalOpen = false;
    dialogueModalOpen = false;
    clearDialogueHeaderMeta();
    modalBackdrop?.classList.remove('modal-dialogue');
    gameScreen?.classList.remove('is-dialogue-open');
    modalBackdrop?.classList.add('hidden');
    if (inGame && resumeLock && !puzzleModalOpen) {
      player.requestLock();
    }
    syncPauseState();
  };

  const closePuzzleModal = ({ resumeLock = false } = {}) => {
    if (!puzzleModalOpen) return;
    puzzleModalOpen = false;
    puzzleModalShell?.classList.remove('is-ending');
    puzzleModalBackdrop?.classList.add('hidden');
    if (inGame && resumeLock && !modalOpen) {
      player.requestLock();
    }
    syncPauseState();
  };

  const isPlayingActive = () => inGame && player.isLocked() && !isAnyModalOpen() && !isRoomTransitioning;

  const flashlight = createFlashlight(scene, player.camera, {
    isActive: isPlayingActive,
    onToggle: updateFlashlightHud,
  });
  updateFlashlightHud(flashlight.isEnabled());

  const canUnlockAuditoriumDoor = () =>
    Boolean(state.flags.talked_to_khoa || state.flags.unlocked_backstage || debugBypassDoorLock);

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
    if (modalOpen) closeModal({ resumeLock: false });
    puzzleModalOpen = true;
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
    puzzleModalBackdrop?.classList.remove('hidden');
    interaction.clearTarget();
    player.exitLock();
    syncPauseState();
  }

  function openLightPuzzleModal() {
    if (isRoomTransitioning) return;
    if (modalOpen) closeModal({ resumeLock: false });
    puzzleModalOpen = true;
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
    puzzleModalBackdrop?.classList.remove('hidden');
    interaction.clearTarget();
    player.exitLock();
    syncPauseState();
  }

  function openSoundCompareModal() {
    if (isRoomTransitioning) return;
    if (modalOpen) closeModal({ resumeLock: false });
    puzzleModalOpen = true;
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
    puzzleModalBackdrop?.classList.remove('hidden');
    interaction.clearTarget();
    player.exitLock();
    syncPauseState();
  }

  function openCassetteModal() {
    if (isRoomTransitioning) return;
    if (modalOpen) closeModal({ resumeLock: false });
    puzzleModalShell?.classList.remove('is-ending');
    puzzleModalOpen = true;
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
    puzzleModalBackdrop?.classList.remove('hidden');
    interaction.clearTarget();
    player.exitLock();
    syncPauseState();
  }

  function openTimelineModal() {
    if (isRoomTransitioning) return;
    if (modalOpen) closeModal({ resumeLock: false });
    puzzleModalShell?.classList.remove('is-ending');
    puzzleModalOpen = true;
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
    puzzleModalBackdrop?.classList.remove('hidden');
    interaction.clearTarget();
    player.exitLock();
    syncPauseState();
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
    if (modalOpen) closeModal({ resumeLock: false });
    puzzleModalShell?.classList.remove('is-ending');
    puzzleModalOpen = true;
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
          closePuzzleModal({ resumeLock: false });
          openEndingModal();
        },
        onOpenTimeline: openTimelineModal,
        onGoOffice: () => {
          closePuzzleModal({ resumeLock: false });
          if (activeRoomId !== 'office') {
            transitionToRoom('office', 'office_from_foyer');
          } else {
            player.requestLock();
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
          openEndingModal();
        });
        actions.appendChild(endBtn);
        puzzleModalBody.appendChild(actions);
      }
    }
    puzzleModalBackdrop?.classList.remove('hidden');
    interaction.clearTarget();
    player.exitLock();
    syncPauseState();
  }

  function openEndingModal() {
    if (isRoomTransitioning) return;
    if (modalOpen) closeModal({ resumeLock: false });
    puzzleModalOpen = true;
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
    puzzleModalBackdrop?.classList.remove('hidden');
    interaction.clearTarget();
    player.exitLock();
    syncPauseState();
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

  const syncSettingsUi = () => {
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
    audio.updateVolumes();
    save3dSettings(settings);
    syncSettingsUi();
  };

  const bindRangeAndToggle = () => {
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

    const makeRange = (labelText, min, max, step, value, format, onChange) => {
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
      input.addEventListener('input', () => {
        const num = Number(input.value);
        out.textContent = format(num);
        onChange(num);
      });
      label.append(head, input);
      return label;
    };

    form.append(
      makeCheck('Phụ đề & chỉ báo sóng âm', settings.subtitlesEnabled, (v) => applySettings({ subtitlesEnabled: v })),
      makeCheck('Giảm chớp sáng', settings.reducedFlash, (v) => applySettings({ reducedFlash: v })),
      makeCheck('Giảm rung máy ảnh', settings.reducedShake, (v) => applySettings({ reducedShake: v })),
      makeCheck('Lắc đầu nhẹ khi bước', settings.headBobEnabled, (v) => applySettings({ headBobEnabled: v })),
      makeRange('Độ nhạy chuột', 0.0008, 0.005, 0.0002, settings.mouseSensitivity, (v) => v.toFixed(4), (v) => applySettings({ mouseSensitivity: v })),
      makeRange('Góc nhìn (FOV dọc)', 45, 75, 1, Math.round(settings.fov), (v) => `${Math.round(v)}°`, (v) => applySettings({ fov: v }))
    );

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
    if (inGame) audio.startAmbient();
  };

  const showScreen = (name) => {
    inGame = name === 'game';
    pauseDismissed = false;
    enteringFoyer = false;
    titleScreen?.classList.remove('is-entering', 'is-entering-reduced');
    titleScreen?.classList.toggle('active', !inGame);
    gameScreen?.classList.toggle('active', inGame);
    player.setActive(inGame);
    if (inGame) {
      closeModal();
      closePuzzleModal();
      syncHudState();
      syncPauseState();
      player.requestLock();
    } else {
      cancelRoomTransition();
      dispatchCall.cancel();
      exteriorWalk.cancel();
      unloadCurrentRoom();
      closeModal();
      closePuzzleModal();
      interaction.clearTarget();
      hideSubtitle();
      hideKhoaBubble();
      audioIndicator?.classList.add('hidden');
      gameScreen?.classList.remove('is-paused');
      pauseOverlay?.classList.add('hidden');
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
                  : state.scene === 'auditorium'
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

  const onCanvasClick = () => {
    unlockAudio();
    if (inGame && !isAnyModalOpen() && !player.isLocked()) {
      player.requestLock();
    }
  };
  canvas.addEventListener('click', onCanvasClick);

  const onGlobalKeyDown = (event) => {
    if (event.code === 'Escape') {
      if (puzzleModalOpen) {
        event.preventDefault();
        closePuzzleModal({ resumeLock: false });
        return;
      }
      if (modalOpen) {
        event.preventDefault();
        closeModal({ resumeLock: false });
        return;
      }
      if (inGame && !isRoomTransitioning && !event.repeat && !dispatchCall.isActive() && !exteriorWalk.isActive()) {
        const isPauseVisible = Boolean(pauseOverlay && !pauseOverlay.classList.contains('hidden'));
        if (isPauseVisible) {
          event.preventDefault();
          pauseDismissed = true;
          syncPauseState();
          unlockAudio();
          player.requestLock();
        } else if (!player.isLocked()) {
          event.preventDefault();
          pauseDismissed = false;
          syncPauseState();
        }
      }
      return;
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
    pauseDismissed = true;
    syncPauseState();
    player.requestLock();
  });
  document.getElementById('btn-menu')?.addEventListener('click', () => showScreen('title'));
  document.getElementById('btn-pause-menu')?.addEventListener('click', () => showScreen('title'));
  document.getElementById('btn-settings')?.addEventListener('click', () => {
    if (isRoomTransitioning) return;
    closeModal();
    closePuzzleModal();
    pauseDismissed = false;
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
  document.getElementById('dock-evidence')?.addEventListener('click', () => {
    if (isRoomTransitioning) return;
    foyerInteractions.renderSimpleListModal('evidence');
    if (modalBody && (state.flags.found_old_plan || state.flags.found_phuc_tape || state.evidence.includes('ev_phuc_tape'))) {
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
      modalBody.appendChild(actions);
    }
  });
  document.getElementById('dock-notebook')?.addEventListener('click', () => {
    if (isRoomTransitioning) return;
    foyerInteractions.renderSimpleListModal('notebook');
    if (modalBody) {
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
        modalBody.append(tMeta, tList);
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
          if (state.flags.submitted_final_deduction) openEndingModal();
          else openDeductionModal();
        });
        actions.appendChild(dedBtn);
      }
      modalBody.appendChild(actions);
    }
  });
  dockDeduction?.addEventListener('click', () => {
    if (isRoomTransitioning) return;
    audio.playUiClick();
    if (state.flags.submitted_final_deduction) openEndingModal();
    else openDeductionModal();
  });
  document.getElementById('dock-map')?.addEventListener('click', () => {
    if (isRoomTransitioning) return;
    const body = document.createElement('div');
    body.className = 'foyer-list-modal';
    const meta = document.createElement('p');
    meta.className = 'foyer-meta';
    meta.textContent = 'Bản 3D hiện dựng: Sảnh, Khán phòng, Văn phòng, Hậu trường, Phòng điều khiển, Phòng hóa trang & Phòng 13';
    body.appendChild(meta);
    const list = document.createElement('ul');
    list.className = 'foyer-list';
    for (const id of SCENE_ORDER) {
      const info = SCENES[id];
      if (!info) continue;
      const unlocked = isSceneUnlocked(state, id);
      const isCurrent = id === (activeRoomId || state.scene);
      const li = document.createElement('li');
      li.className = 'foyer-list-item';
      const strong = document.createElement('strong');
      strong.textContent = `${info.name} — ${unlocked ? 'Đã mở' : 'Khóa'}${isCurrent ? ' (bạn đang ở đây)' : ''}`;
      li.appendChild(strong);
      list.appendChild(li);
    }
    body.appendChild(list);
    openModal('Bản đồ', body);
  });
  btnFullscreen?.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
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

  if (typeof window !== 'undefined') {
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
    if (typeof window !== 'undefined' && window.__hoso13Debug) {
      delete window.__hoso13Debug;
    }
    if (toastTimer) window.clearTimeout(toastTimer);
    if (subtitleTimer) window.clearTimeout(subtitleTimer);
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
    canvas.removeEventListener('click', onCanvasClick);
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
