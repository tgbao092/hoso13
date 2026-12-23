// Khởi tạo Chặng 1 – Session 1: phòng hộp Sảnh + góc nhìn thứ nhất + đèn pin + nhìn tương tác.
import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { Color4 } from '@babylonjs/core/Maths/math.color';
import { createFoyerRoom } from './3d/rooms/foyer.js';
import { createPlayerController } from './3d/player-controller.js';
import { createFlashlight } from './3d/flashlight.js';
import { createInteractionSystem } from './3d/interaction.js';

export function initFoyerApp(canvas) {
  const engine = new Engine(canvas, true, { preserveDrawingBuffer: false, stencil: false });
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.03, 0.04, 0.06, 1);

  const titleScreen = document.getElementById('title-screen');
  const gameScreen = document.getElementById('game-screen');
  const pauseOverlay = document.getElementById('pause-overlay');
  const crosshair = document.getElementById('hud-crosshair');
  const interactPrompt = document.getElementById('hud-interact-prompt');
  const interactText = document.getElementById('hud-interact-text');
  const flashlightBadge = document.getElementById('hud-flashlight-status');
  const flashlightText = document.getElementById('hud-flashlight-text');
  const toggleHeadBob = document.getElementById('toggle-headbob');
  const toastEl = document.getElementById('toast');

  let inGame = false;
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.add('hidden');
      toastTimer = null;
    }, 2200);
  };

  const updatePrompt = (target) => {
    crosshair?.classList.toggle('active', Boolean(target));
    if (!interactPrompt || !interactText) return;
    if (!target) {
      interactPrompt.classList.add('hidden');
      return;
    }
    interactText.textContent = `Xem ${target.label}`;
    interactPrompt.classList.remove('hidden');
  };

  const updateFlashlightHud = (enabled) => {
    flashlightBadge?.classList.toggle('is-off', !enabled);
    if (flashlightText) {
      flashlightText.textContent = enabled ? 'Đèn pin: Bật [F]' : 'Đèn pin: Tắt [F]';
    }
  };

  const foyer = createFoyerRoom(scene);

  const syncPauseState = () => {
    const paused = inGame && !player.isLocked();
    gameScreen?.classList.toggle('is-paused', paused);
    pauseOverlay?.classList.toggle('hidden', !paused);
    if (paused) interaction.clearTarget();
  };

  const player = createPlayerController(scene, canvas, {
    onLockChange: () => syncPauseState(),
  });

  const isPlayingActive = () => inGame && player.isLocked();

  const flashlight = createFlashlight(scene, player.camera, {
    isActive: isPlayingActive,
    onToggle: updateFlashlightHud,
  });
  updateFlashlightHud(flashlight.isEnabled());

  const interaction = createInteractionSystem(scene, player.camera, {
    maxDistance: 3.0,
    isActive: isPlayingActive,
    onTargetChange: updatePrompt,
    onInteract: (target) => showToast(`Tương tác: ${target.id} (${target.label})`),
  });

  if (toggleHeadBob) {
    toggleHeadBob.checked = player.config.headBobEnabled;
    toggleHeadBob.addEventListener('change', () => {
      player.setConfig({ headBobEnabled: toggleHeadBob.checked });
    });
  }

  const showScreen = (name) => {
    inGame = name === 'game';
    titleScreen?.classList.toggle('active', !inGame);
    gameScreen?.classList.toggle('active', inGame);
    player.setActive(inGame);
    if (inGame) {
      syncPauseState();
      player.requestLock();
    } else {
      interaction.clearTarget();
      gameScreen?.classList.remove('is-paused');
      pauseOverlay?.classList.add('hidden');
    }
  };

  const onCanvasClick = () => {
    if (inGame && !player.isLocked()) {
      player.requestLock();
    }
  };
  canvas.addEventListener('click', onCanvasClick);

  document.getElementById('btn-new-game')?.addEventListener('click', () => showScreen('game'));
  document.getElementById('btn-continue')?.addEventListener('click', () => showScreen('game'));
  document.getElementById('btn-resume')?.addEventListener('click', () => player.requestLock());
  document.getElementById('btn-menu')?.addEventListener('click', () => showScreen('title'));
  document.getElementById('btn-pause-menu')?.addEventListener('click', () => showScreen('title'));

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
    window.removeEventListener('resize', onResize);
    canvas.removeEventListener('click', onCanvasClick);
    interaction.dispose();
    flashlight.dispose();
    player.dispose();
    foyer.dispose();
    scene.dispose();
    engine.dispose();
  };

  return { engine, scene, foyer, player, flashlight, interaction, dispose };
}

const canvas = document.getElementById('render-canvas');
if (canvas) {
  const { dispose } = initFoyerApp(canvas);
  window.addEventListener('beforeunload', dispose, { once: true });
}
