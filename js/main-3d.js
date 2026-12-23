// Khởi tạo Chặng 1 – Session 2: Sảnh greybox, âm thanh 3D, tương tác canon, tiếp cận và 3 sự kiện.
import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { Color4 } from '@babylonjs/core/Maths/math.color';
import { Matrix, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Viewport } from '@babylonjs/core/Maths/math.viewport';
import { CHAPTERS, EVIDENCE, HINTS } from './data.js';
import { createInitialState, getCurrentChapter } from './state.js';
import { getSpawnPoint } from './3d/doors.js';
import {
  SETTINGS_KEY_3D,
  load3dSettings,
  load3dState,
  save3dSettings,
  save3dState,
} from './3d/storage-3d.js';
import { createFoyerRoom } from './3d/rooms/foyer.js';
import { createExteriorWalk } from './3d/exterior-walk.js';
import { createDispatchCall } from './3d/dispatch-call.js';
import { createPlayerController } from './3d/player-controller.js';
import { createFlashlight } from './3d/flashlight.js';
import { createInteractionSystem } from './3d/interaction.js';
import { createAudio3D } from './3d/audio-3d.js';
import { createFoyerEvents } from './3d/foyer-events.js';
import { createFoyerInteractions } from './3d/foyer-interactions.js';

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
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const hudChapter = document.getElementById('hud-chapter');
  const hudSceneName = document.getElementById('hud-scene-name');
  const hudGoal = document.getElementById('hud-goal');
  const pauseTitle = document.getElementById('pause-title');
  const dockEvidenceCount = document.getElementById('dock-evidence-count');
  const dockNotesCount = document.getElementById('dock-notes-count');
  const epSaveEp1 = document.getElementById('ep-save-ep1');
  const btnContinue = document.getElementById('btn-continue');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const toastEl = document.getElementById('toast');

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
  let activeRoomId = null;
  let activeRoom = null;
  let foyerEvents = null;
  let toastTimer = null;
  let subtitleTimer = null;
  const scheduledTimers = new Set();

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

  const KHOA_BUBBLE_ANCHOR = new Vector3(-1.25, 2.02, 6.1);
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
    if (activeRoomId !== 'foyer' || !inGame || modalOpen || !settings.subtitlesEnabled) {
      khoaBubbleEl.classList.add('hidden');
      if (!settings.subtitlesEnabled && khoaBubble.fallbackShown) {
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
    const dx = KHOA_BUBBLE_ANCHOR.x - orient.position.x;
    const dy = KHOA_BUBBLE_ANCHOR.y - orient.position.y;
    const dz = KHOA_BUBBLE_ANCHOR.z - orient.position.z;
    const dot = orient.forward.x * dx + orient.forward.y * dy + orient.forward.z * dz;

    cam.getViewMatrix().multiplyToRef(cam.getProjectionMatrix(), bubbleViewProj);
    bubbleViewport.width = vw;
    bubbleViewport.height = vh;
    Vector3.ProjectToRef(
      KHOA_BUBBLE_ANCHOR,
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
    if (hudChapter) hudChapter.textContent = `Chương ${chapterNum}`;
    if (hudSceneName) hudSceneName.textContent = 'Sảnh';
    if (hudGoal) hudGoal.textContent = chapterInfo.goal;
    if (pauseTitle) pauseTitle.textContent = 'Tạm dừng — Sảnh';
    if (dockEvidenceCount) dockEvidenceCount.textContent = `${state.evidence.length}/${EVIDENCE.length}`;
    if (dockNotesCount) dockNotesCount.textContent = String(state.notes.length);
  };

  const updatePrompt = (target) => {
    crosshair?.classList.toggle('active', Boolean(target));
    if (!interactPrompt || !interactText) return;
    if (!target) {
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
    onLockChange: () => syncPauseState(),
  });

  const syncPauseState = () => {
    const paused = inGame && !player.isLocked() && !modalOpen;
    gameScreen?.classList.toggle('is-paused', paused || modalOpen);
    pauseOverlay?.classList.toggle('hidden', !paused);
    if (paused || modalOpen) interaction.clearTarget();
  };

  const openModal = (title, contentNode) => {
    modalOpen = true;
    if (modalTitle) modalTitle.textContent = title;
    if (modalBody) {
      modalBody.textContent = '';
      if (contentNode) modalBody.appendChild(contentNode);
    }
    modalBackdrop?.classList.remove('hidden');
    interaction.clearTarget();
    player.exitLock();
    syncPauseState();
  };

  const closeModal = ({ resumeLock = false } = {}) => {
    if (!modalOpen) return;
    modalOpen = false;
    modalBackdrop?.classList.add('hidden');
    if (inGame && resumeLock) {
      player.requestLock();
    }
    syncPauseState();
  };

  const isPlayingActive = () => inGame && player.isLocked() && !modalOpen;

  const flashlight = createFlashlight(scene, player.camera, {
    isActive: isPlayingActive,
    onToggle: updateFlashlightHud,
  });
  updateFlashlightHud(flashlight.isEnabled());

  const foyerInteractions = createFoyerInteractions({
    getState: () => state,
    onStateChange: () => {
      syncHudState();
      if (inGame && activeRoom) save3dState(state);
      syncSaveSummary();
    },
    audio,
    showToast,
    showKhoaBubble,
    openModal,
    closeModal: () => closeModal({ resumeLock: true }),
    scheduleTimeout,
  });

  const interaction = createInteractionSystem(scene, player.camera, {
    maxDistance: 3.0,
    isActive: isPlayingActive,
    onTargetChange: updatePrompt,
    onInteract: (target) => foyerInteractions.handleInteract(target),
  });

  const unloadCurrentRoom = () => {
    interaction.clearTarget();
    hideKhoaBubble();
    foyerEvents = null;
    if (activeRoom) {
      activeRoom.dispose();
      activeRoom = null;
    }
    activeRoomId = null;
  };

  const loadRoom = (roomId) => {
    unloadCurrentRoom();
    if (roomId === 'foyer') {
      activeRoom = createFoyerRoom(scene);
      activeRoomId = 'foyer';
      foyerEvents = createFoyerEvents({
        foyer: activeRoom,
        player,
        audio,
        getSettings: () => settings,
      });
      foyerEvents.reset();
      player.spawnAt(getSpawnPoint('foyer', 'foyer_from_exterior'));
    }
    syncHudState();
  };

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
    const body = document.createElement('div');
    body.className = 'foyer-list-modal';
    const meta = document.createElement('p');
    meta.className = 'foyer-meta';
    meta.textContent = HINTS.chapter1.title;
    body.appendChild(meta);
    const list = document.createElement('ul');
    list.className = 'foyer-list';
    for (let i = 0; i < HINTS.chapter1.levels.length; i++) {
      const li = document.createElement('li');
      li.className = 'foyer-list-item';
      const strong = document.createElement('strong');
      strong.textContent = `Gợi ý ${i + 1}`;
      const p = document.createElement('p');
      p.textContent = HINTS.chapter1.levels[i];
      li.append(strong, p);
      list.appendChild(li);
    }
    body.appendChild(list);
    openModal('Gợi ý', body);
  };

  const unlockAudio = () => {
    audio.unlock();
    if (inGame) audio.startAmbient();
  };

  const showScreen = (name) => {
    inGame = name === 'game';
    enteringFoyer = false;
    titleScreen?.classList.remove('is-entering', 'is-entering-reduced');
    titleScreen?.classList.toggle('active', !inGame);
    gameScreen?.classList.toggle('active', inGame);
    player.setActive(inGame);
    if (inGame) {
      closeModal();
      syncHudState();
      syncPauseState();
      player.requestLock();
    } else {
      dispatchCall.cancel();
      exteriorWalk.cancel();
      unloadCurrentRoom();
      closeModal();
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
      state.scene = 'foyer';
      audio.startAmbient();
      loadRoom('foyer');
      showScreen('game');
    });
  };

  const onCanvasClick = () => {
    unlockAudio();
    if (inGame && !modalOpen && !player.isLocked()) {
      player.requestLock();
    }
  };
  canvas.addEventListener('click', onCanvasClick);

  const onGlobalKeyDown = (event) => {
    if (event.code === 'Escape' && modalOpen) {
      event.preventDefault();
      closeModal({ resumeLock: false });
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
    player.requestLock();
  });
  document.getElementById('btn-menu')?.addEventListener('click', () => showScreen('title'));
  document.getElementById('btn-pause-menu')?.addEventListener('click', () => showScreen('title'));
  document.getElementById('btn-settings')?.addEventListener('click', () => {
    closeModal();
    player.exitLock();
    syncPauseState();
  });
  document.getElementById('btn-save')?.addEventListener('click', () => {
    if (!inGame || !activeRoom) return;
    audio.playUiClick();
    const ok = save3dState(state);
    syncSaveSummary();
    showToast(ok ? 'Đã lưu tiến độ Chặng 1 (3D).' : 'Không thể lưu cục bộ.');
  });
  document.getElementById('btn-hint')?.addEventListener('click', openHintModal);
  document.getElementById('btn-modal-close')?.addEventListener('click', () => {
    audio.playUiClick();
    closeModal({ resumeLock: inGame });
  });
  document.getElementById('dock-evidence')?.addEventListener('click', () =>
    foyerInteractions.renderSimpleListModal('evidence')
  );
  document.getElementById('dock-notebook')?.addEventListener('click', () =>
    foyerInteractions.renderSimpleListModal('notebook')
  );
  document.getElementById('dock-map')?.addEventListener('click', () =>
    foyerInteractions.renderSimpleListModal('map')
  );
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
    if (activeRoomId === 'foyer') {
      foyerEvents?.update(dt, { isActive: isPlayingActive(), orientation });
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

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (toastTimer) window.clearTimeout(toastTimer);
    if (subtitleTimer) window.clearTimeout(subtitleTimer);
    for (const id of scheduledTimers) window.clearTimeout(id);
    scheduledTimers.clear();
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
