// Điều khiển góc nhìn thứ nhất (WASD / Mũi tên + Pointer Lock + va chạm ellipsoid).
import '@babylonjs/core/Collisions/collisionCoordinator';
import { UniversalCamera } from '@babylonjs/core/Cameras/universalCamera';
import { Camera } from '@babylonjs/core/Cameras/camera';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { getSpawnPoint } from './doors.js';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

export const PLAYER_DEFAULTS = {
  eyeHeight: 1.65,
  ellipsoidRadius: 0.32, // <= 0.35m để không kẹt góc foyer_from_office (0.55m tới mép quầy vé)
  walkSpeed: 2.5,
  mouseSensitivity: 0.0022,
  fov: 55, // FOV dọc (độ) — tương đương ~85° ngang trên màn 16:9
  maxPitchDeg: 80,
  headBobEnabled: true,
  headBobAmplitude: 0.024,
  headBobFrequency: 8.5,
};

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export function createPlayerController(scene, canvas, options = {}) {
  const config = {
    ...PLAYER_DEFAULTS,
    headBobEnabled: prefersReducedMotion() ? false : PLAYER_DEFAULTS.headBobEnabled,
    ...options.config,
  };

  scene.collisionsEnabled = true;
  scene.gravity = new Vector3(0, -0.35, 0);

  const initialSpawn =
    options.spawn ||
    getSpawnPoint('foyer', 'foyer_from_exterior') || { position: { x: 0, y: 0, z: 0.8 }, facingYaw: 0 };

  const camera = new UniversalCamera(
    'player-camera',
    new Vector3(initialSpawn.position.x, initialSpawn.position.y + config.eyeHeight, initialSpawn.position.z),
    scene
  );
  camera.minZ = 0.08;
  camera.maxZ = 40;
  camera.fovMode = Camera.FOVMODE_VERTICAL_FIXED;
  camera.fov = (config.fov * Math.PI) / 180;
  camera.inertia = 0;
  camera.ellipsoid = new Vector3(config.ellipsoidRadius, config.eyeHeight / 2, config.ellipsoidRadius);
  camera.ellipsoidOffset = Vector3.Zero();
  camera.checkCollisions = true;
  camera.applyGravity = true;
  camera.needMoveForGravity = true;
  camera.inputs.clear();

  let yaw = (initialSpawn.facingYaw * Math.PI) / 180;
  let pitch = 0;
  let isActive = false;
  let isLocked = document.pointerLockElement === canvas;
  let bobPhase = 0;
  let bobOffset = 0;
  let appliedBob = 0;

  const pressedKeys = new Set();
  const maxPitchRad = (config.maxPitchDeg * Math.PI) / 180;

  const applyRotation = () => {
    camera.rotation.set(pitch, yaw, 0);
  };
  applyRotation();

  const clearKeys = () => {
    pressedKeys.clear();
  };

  const spawnAt = (spawnPoint) => {
    if (!spawnPoint) return;
    camera.position.set(
      spawnPoint.position.x,
      spawnPoint.position.y + config.eyeHeight,
      spawnPoint.position.z
    );
    yaw = ((spawnPoint.facingYaw || 0) * Math.PI) / 180;
    pitch = 0;
    bobPhase = 0;
    bobOffset = 0;
    appliedBob = 0;
    applyRotation();
  };

  const setConfig = (patch = {}) => {
    Object.assign(config, patch);
    if (patch.fov !== undefined) {
      camera.fov = (config.fov * Math.PI) / 180;
    }
    if (patch.ellipsoidRadius !== undefined) {
      camera.ellipsoid.set(config.ellipsoidRadius, config.eyeHeight / 2, config.ellipsoidRadius);
    }
    if (patch.headBobEnabled === false) {
      bobOffset = 0;
    }
  };

  const onKeyDown = (event) => {
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!isActive || !isLocked) return;
    if (
      event.code === 'ArrowUp' ||
      event.code === 'ArrowDown' ||
      event.code === 'ArrowLeft' ||
      event.code === 'ArrowRight' ||
      event.code === 'Space'
    ) {
      event.preventDefault();
    }
    pressedKeys.add(event.code);
  };

  const onKeyUp = (event) => {
    pressedKeys.delete(event.code);
  };

  const onMouseMove = (event) => {
    if (!isActive || !isLocked) return;
    const dx = clamp(event.movementX || 0, -120, 120);
    const dy = clamp(event.movementY || 0, -120, 120);
    yaw += dx * config.mouseSensitivity;
    pitch = clamp(pitch + dy * config.mouseSensitivity, -maxPitchRad, maxPitchRad);
    applyRotation();
  };

  const onPointerLockChange = () => {
    isLocked = document.pointerLockElement === canvas;
    if (!isLocked) clearKeys();
    options.onLockChange?.(isLocked);
  };

  // Gắn input vào FreeCameraInputsManager để chạy ngay trước bước giải va chạm của Babylon
  const movementInput = {
    getClassName: () => 'FppMovementInput',
    getSimpleName: () => 'fppMovement',
    attachControl() {},
    detachControl() {},
    checkInputs() {
      const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
      if (!isActive || !isLocked) {
        camera.cameraDirection.setAll(0);
        bobOffset *= Math.max(0, 1 - dt * 12);
        return;
      }

      const fwd = (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp') ? 1 : 0) -
        (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown') ? 1 : 0);
      const strafe = (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight') ? 1 : 0) -
        (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft') ? 1 : 0);

      if (fwd === 0 && strafe === 0) {
        camera.cameraDirection.setAll(0);
        bobOffset *= Math.max(0, 1 - dt * 12);
        return;
      }

      const forwardX = Math.sin(yaw);
      const forwardZ = Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);

      let moveX = forwardX * fwd + rightX * strafe;
      let moveZ = forwardZ * fwd + rightZ * strafe;
      const len = Math.hypot(moveX, moveZ) || 1;
      moveX /= len;
      moveZ /= len;

      const step = config.walkSpeed * dt;
      camera.cameraDirection.set(moveX * step, 0, moveZ * step);

      if (config.headBobEnabled) {
        bobPhase += dt * config.headBobFrequency;
        bobOffset = Math.sin(bobPhase) * config.headBobAmplitude;
      } else {
        bobOffset = 0;
      }
    },
  };
  camera.inputs.add(movementInput);

  // Tách head-bob khỏi vị trí vật lý để va chạm sàn luôn thấy y = 1.65 ổn định
  const beforeRenderObserver = scene.onBeforeCameraRenderObservable.add((cam) => {
    if (cam !== camera || Math.abs(bobOffset) <= 1e-4) return;
    appliedBob = bobOffset;
    camera.position.y += appliedBob;
    camera.getViewMatrix(true);
  });

  const afterRenderObserver = scene.onAfterCameraRenderObservable.add((cam) => {
    if (cam !== camera || appliedBob === 0) return;
    camera.position.y -= appliedBob;
    appliedBob = 0;
  });

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearKeys);
  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('pointerlockchange', onPointerLockChange);

  const requestLock = () => {
    if (!canvas?.requestPointerLock) return;
    try {
      const result = canvas.requestPointerLock();
      if (result && typeof result.catch === 'function') {
        result.catch(() => {});
      }
    } catch {
      // Bỏ qua nếu trình duyệt từ chối khóa chuột
    }
  };

  const exitLock = () => {
    if (document.pointerLockElement === canvas) {
      document.exitPointerLock?.();
    }
  };

  const setActive = (active) => {
    isActive = Boolean(active);
    if (!isActive) {
      clearKeys();
      exitLock();
    }
  };

  const dispose = () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', clearKeys);
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('pointerlockchange', onPointerLockChange);
    scene.onBeforeCameraRenderObservable.remove(beforeRenderObserver);
    scene.onAfterCameraRenderObservable.remove(afterRenderObserver);
    exitLock();
    camera.dispose();
  };

  return {
    camera,
    config,
    spawnAt,
    setActive,
    setConfig,
    requestLock,
    exitLock,
    isLocked: () => isLocked,
    dispose,
  };
}
