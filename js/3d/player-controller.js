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
  reducedShake: false,
};

const HEAD_CLEARANCE = 0.11; // > camera.minZ (0.08m); đỉnh = 1.65 + 0.11 = 1.76m < khung cửa 2.10m
const DRAG_THRESHOLD_PX = 6;
const TOUCH_LOOK_SCALE = 1.35;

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
  camera.ellipsoid = new Vector3();
  camera.ellipsoidOffset = new Vector3();
  const syncCameraEllipsoid = () => {
    const ellY = (config.eyeHeight + HEAD_CLEARANCE) / 2;
    camera.ellipsoid.set(config.ellipsoidRadius, ellY, config.ellipsoidRadius);
    // FreeCamera._collideWithWorld đặt tâm ellipsoid tại cam.y - ellipsoid.y + ellipsoidOffset.y
    // => đáy = cam.y - 2*ellipsoid.y + ellipsoidOffset.y = 0 khi offset.y = 2*ellipsoid.y - eyeHeight (+0.11m),
    // đỉnh = cam.y + offset.y = 1.76m < khung cửa 2.10m.
    camera.ellipsoidOffset.set(0, 2 * ellY - config.eyeHeight, 0);
  };
  syncCameraEllipsoid();
  camera.checkCollisions = true;
  camera.applyGravity = true;
  camera.needMoveForGravity = false;
  camera.inputs.clear();

  let yaw = (initialSpawn.facingYaw * Math.PI) / 180;
  let pitch = 0;
  let isActive = false;
  let isLocked = document.pointerLockElement === canvas;
  let pointerLockUnavailable = typeof canvas?.requestPointerLock !== 'function';
  let lockRequestPending = false;
  let activePointerId = null;
  let activePointerType = null;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let pointerLastX = 0;
  let pointerLastY = 0;
  let pointerTotalDist = 0;
  let pointerMovedBeyondThreshold = false;
  let bobPhase = 0;
  let bobOffset = 0;
  let appliedBob = 0;
  let shakeTime = 0;
  let shakeDuration = 0;
  let shakeAmount = 0;
  let appliedShakePitch = 0;
  let appliedShakeYaw = 0;

  const pressedKeys = new Set();
  const virtualDirs = new Set();
  const maxPitchRad = (config.maxPitchDeg * Math.PI) / 180;

  const applyRotation = () => {
    camera.rotation.set(pitch, yaw, 0);
  };
  applyRotation();

  const clearVirtualDirections = () => {
    virtualDirs.clear();
  };

  const setVirtualDirection = (dir, active) => {
    if (!dir) return;
    if (active) {
      if (isActive) virtualDirs.add(dir);
    } else {
      virtualDirs.delete(dir);
    }
  };

  const clearKeys = () => {
    pressedKeys.clear();
    virtualDirs.clear();
  };

  const cancelDrag = () => {
    if (activePointerId !== null) {
      try {
        if (canvas?.hasPointerCapture?.(activePointerId)) {
          canvas.releasePointerCapture(activePointerId);
        }
      } catch {
        // Bỏ qua nếu pointer capture đã được trình duyệt giải phóng
      }
    }
    activePointerId = null;
    activePointerType = null;
    pointerTotalDist = 0;
    pointerMovedBeyondThreshold = false;
    canvas?.classList?.remove('is-dragging-look');
  };

  const markPointerLockUnavailable = () => {
    lockRequestPending = false;
    if (!pointerLockUnavailable) {
      pointerLockUnavailable = true;
      options.onPointerLockUnavailable?.();
    }
  };

  const spawnAt = (spawnPoint) => {
    if (!spawnPoint) return;
    camera.position.set(
      spawnPoint.position.x,
      spawnPoint.position.y + config.eyeHeight,
      spawnPoint.position.z
    );
    camera.cameraDirection?.setAll(0);
    camera._oldPosition?.copyFrom(camera.position);
    yaw = ((spawnPoint.facingYaw || 0) * Math.PI) / 180;
    pitch = 0;
    bobPhase = 0;
    bobOffset = 0;
    appliedBob = 0;
    applyRotation();
  };

  const adjustYaw = (deltaRad) => {
    if (!deltaRad) return;
    yaw += deltaRad;
    applyRotation();
  };

  const setPitchDeg = (deg) => {
    pitch = clamp(((Number(deg) || 0) * Math.PI) / 180, -maxPitchRad, maxPitchRad);
    applyRotation();
  };

  const setConfig = (patch = {}) => {
    Object.assign(config, patch);
    if (patch.fov !== undefined) {
      camera.fov = (config.fov * Math.PI) / 180;
    }
    if (patch.ellipsoidRadius !== undefined || patch.eyeHeight !== undefined) {
      syncCameraEllipsoid();
    }
    if (patch.headBobEnabled === false) {
      bobOffset = 0;
    }
    if (patch.reducedShake === true) {
      shakeDuration = 0;
      shakeAmount = 0;
    }
  };

  const triggerShake = (amount = 0.003, durationSec = 0.25) => {
    if (config.reducedShake || amount <= 0 || durationSec <= 0) return;
    shakeAmount = amount;
    shakeDuration = durationSec;
    shakeTime = 0;
  };

  const getOrientation = () => ({
    position: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
    forward: {
      x: Math.sin(yaw) * Math.cos(pitch),
      y: -Math.sin(pitch),
      z: Math.cos(yaw) * Math.cos(pitch),
    },
    flatForward: { x: Math.sin(yaw), y: 0, z: Math.cos(yaw) },
    up: { x: 0, y: 1, z: 0 },
    yaw,
    pitch,
  });

  const onKeyDown = (event) => {
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable) return;
    if (!isActive) return;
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

  const onWindowBlur = () => {
    clearKeys();
    cancelDrag();
  };

  const onMouseMove = (event) => {
    if (!isActive || !isLocked) return;
    const dx = clamp(event.movementX || 0, -120, 120);
    const dy = clamp(event.movementY || 0, -120, 120);
    yaw += dx * config.mouseSensitivity;
    pitch = clamp(pitch + dy * config.mouseSensitivity, -maxPitchRad, maxPitchRad);
    applyRotation();
  };

  const onPointerDown = (event) => {
    if (!isActive || isLocked || event.target !== canvas) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    options.onCanvasPointerDown?.(event);
    if (activePointerId !== null) return;
    activePointerId = event.pointerId;
    activePointerType = event.pointerType || 'mouse';
    pointerStartX = pointerLastX = event.clientX;
    pointerStartY = pointerLastY = event.clientY;
    pointerTotalDist = 0;
    pointerMovedBeyondThreshold = false;
    try {
      canvas.setPointerCapture?.(event.pointerId);
    } catch {
      // Một số môi trường/event tổng hợp không hỗ trợ pointer capture
    }
  };

  const onPointerMove = (event) => {
    if (activePointerId === null || event.pointerId !== activePointerId) return;
    if (!isActive || isLocked) {
      cancelDrag();
      return;
    }
    const dx = event.clientX - pointerLastX;
    const dy = event.clientY - pointerLastY;
    pointerLastX = event.clientX;
    pointerLastY = event.clientY;
    pointerTotalDist += Math.hypot(dx, dy);
    const netDist = Math.hypot(event.clientX - pointerStartX, event.clientY - pointerStartY);
    const scale = activePointerType === 'touch' ? TOUCH_LOOK_SCALE : 1.0;

    if (!pointerMovedBeyondThreshold) {
      if (pointerTotalDist <= DRAG_THRESHOLD_PX && netDist <= DRAG_THRESHOLD_PX) return;
      pointerMovedBeyondThreshold = true;
      canvas?.classList?.add('is-dragging-look');
      const initDx = clamp(event.clientX - pointerStartX, -120, 120);
      const initDy = clamp(event.clientY - pointerStartY, -120, 120);
      yaw += initDx * config.mouseSensitivity * scale;
      pitch = clamp(pitch + initDy * config.mouseSensitivity * scale, -maxPitchRad, maxPitchRad);
      applyRotation();
      return;
    }

    const clampedDx = clamp(dx, -120, 120);
    const clampedDy = clamp(dy, -120, 120);
    yaw += clampedDx * config.mouseSensitivity * scale;
    pitch = clamp(pitch + clampedDy * config.mouseSensitivity * scale, -maxPitchRad, maxPitchRad);
    applyRotation();
  };

  const onPointerUp = (event) => {
    if (activePointerId === null || event.pointerId !== activePointerId) return;
    const wasDrag = pointerMovedBeyondThreshold;
    const pointerType = activePointerType;
    const finalDist = Math.max(
      pointerTotalDist,
      Math.hypot(event.clientX - pointerStartX, event.clientY - pointerStartY)
    );
    cancelDrag();
    if (!wasDrag && finalDist <= DRAG_THRESHOLD_PX && isActive && !isLocked) {
      options.onCanvasTap?.({ clientX: event.clientX, clientY: event.clientY, pointerType, event });
    }
  };

  const onPointerCancel = (event) => {
    if (activePointerId !== null && event.pointerId === activePointerId) {
      cancelDrag();
    }
  };

  const onPointerLockChange = () => {
    const prevLocked = isLocked;
    isLocked = document.pointerLockElement === canvas;
    if (isLocked) {
      lockRequestPending = false;
      cancelDrag();
    } else if (prevLocked) {
      clearKeys();
    }
    options.onLockChange?.(isLocked, { wasLocked: prevLocked });
  };

  const onPointerLockError = () => {
    markPointerLockUnavailable();
  };

  // Gắn input vào FreeCameraInputsManager để chạy ngay trước bước giải va chạm của Babylon
  const movementInput = {
    getClassName: () => 'FppMovementInput',
    getSimpleName: () => 'fppMovement',
    attachControl() {},
    detachControl() {},
    checkInputs() {
      const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
      const safeDt = Math.min(Math.max(dt, 0), 0.033);
      scene.gravity.y = -4.5 * safeDt;
      if (!isActive) {
        camera.cameraDirection.setAll(0);
        bobOffset *= Math.max(0, 1 - dt * 12);
        return;
      }

      const fwd =
        (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp') || virtualDirs.has('forward') ? 1 : 0) -
        (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown') || virtualDirs.has('backward') ? 1 : 0);
      const strafe =
        (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight') || virtualDirs.has('right') ? 1 : 0) -
        (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft') || virtualDirs.has('left') ? 1 : 0);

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

  // Tách head-bob và micro-shake khỏi vị trí/góc vật lý để va chạm sàn luôn ổn định
  const beforeRenderObserver = scene.onBeforeCameraRenderObservable.add((cam) => {
    if (cam !== camera) return;
    let dirty = false;

    if (Math.abs(bobOffset) > 1e-4) {
      appliedBob = bobOffset;
      camera.position.y += appliedBob;
      dirty = true;
    }

    if (shakeDuration > 0 && !config.reducedShake) {
      const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
      shakeTime += dt;
      if (shakeTime >= shakeDuration) {
        shakeDuration = 0;
        shakeAmount = 0;
      } else {
        const decay = 1 - shakeTime / shakeDuration;
        appliedShakePitch = Math.sin(shakeTime * 52) * shakeAmount * decay;
        appliedShakeYaw = Math.cos(shakeTime * 41) * shakeAmount * decay * 0.7;
        camera.rotation.x += appliedShakePitch;
        camera.rotation.y += appliedShakeYaw;
        dirty = true;
      }
    }

    if (dirty) camera.getViewMatrix(true);
  });

  const afterRenderObserver = scene.onAfterCameraRenderObservable.add((cam) => {
    if (cam !== camera) return;
    if (appliedBob !== 0) {
      camera.position.y -= appliedBob;
      appliedBob = 0;
    }
    if (appliedShakePitch !== 0 || appliedShakeYaw !== 0) {
      camera.rotation.x -= appliedShakePitch;
      camera.rotation.y -= appliedShakeYaw;
      appliedShakePitch = 0;
      appliedShakeYaw = 0;
    }
  });

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onWindowBlur);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerCancel);
  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('pointerlockchange', onPointerLockChange);
  document.addEventListener('pointerlockerror', onPointerLockError);
  canvas?.addEventListener?.('pointerdown', onPointerDown);

  const requestLock = () => {
    if (pointerLockUnavailable || isLocked || lockRequestPending) return false;
    if (!canvas || typeof canvas.requestPointerLock !== 'function') {
      markPointerLockUnavailable();
      return false;
    }
    lockRequestPending = true;
    try {
      const result = canvas.requestPointerLock();
      if (result && typeof result.catch === 'function') {
        result
          .then(() => {
            lockRequestPending = false;
          })
          .catch(() => {
            markPointerLockUnavailable();
          });
      } else {
        lockRequestPending = false;
      }
      return true;
    } catch {
      markPointerLockUnavailable();
      return false;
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
      cancelDrag();
      exitLock();
    }
  };

  const dispose = () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onWindowBlur);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('pointerlockchange', onPointerLockChange);
    document.removeEventListener('pointerlockerror', onPointerLockError);
    canvas?.removeEventListener?.('pointerdown', onPointerDown);
    scene.onBeforeCameraRenderObservable.remove(beforeRenderObserver);
    scene.onAfterCameraRenderObservable.remove(afterRenderObserver);
    cancelDrag();
    clearKeys();
    exitLock();
    camera.dispose();
  };

  return {
    camera,
    config,
    spawnAt,
    adjustYaw,
    setPitchDeg,
    setActive,
    setConfig,
    triggerShake,
    getOrientation,
    requestLock,
    exitLock,
    isLocked: () => isLocked,
    isPointerLockUnavailable: () => pointerLockUnavailable,
    setVirtualDirection,
    clearVirtualDirections,
    dispose,
  };
}
