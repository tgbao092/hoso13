// Thực thể nhân vật Khoa (lazy-load 3D GLB với Idle/Walk/Talk, fallback sprite 2.5D billboard + bóng tiếp đất + collider + neo bong bóng thoại).
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';

// Quãng bước gốc trong khoa_final.glb: 1.8362 m / 1.033 s
const WALK_BASE_SPEED = 1.78;
const PASSIVE_WALK_THRESHOLD = 0.05;
const TURN_BLEND_RATE = 10;

// __root__ của Babylon glTF 2.0 (hệ tay trái) gán quat=(0,1,0,0) + scale=(1,1,-1) => (x,y,z)->(-x,y,+z),
// nên mặt trước (+Z trong khoa_final.glb) hướng thẳng +Z ở rotation.y = 0.
const MODEL_YAW_OFFSET = Math.PI;

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(current, target, alpha) {
  return current + normalizeAngle(target - current) * alpha;
}

let activeKhoaEntity = null;

export function setActiveKhoaTalking(talking) {
  activeKhoaEntity?.setTalking?.(talking);
}

// Bóng tiếp đất elip mờ dưới chân Khoa nối liền xuống sàn ván gỗ
function drawContactShadowTexture(texture) {
  const ctx = texture.getContext();
  const s = texture.getSize().width;
  ctx.clearRect(0, 0, s, s);
  const grad = ctx.createRadialGradient(s / 2, s / 2, s * 0.06, s / 2, s / 2, s * 0.48);
  grad.addColorStop(0, 'rgba(12, 9, 7, 0.56)');
  grad.addColorStop(0.55, 'rgba(12, 9, 7, 0.24)');
  grad.addColorStop(1, 'rgba(12, 9, 7, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);
  texture.update(true);
}

export function createKhoaEntity(scene, options = {}) {
  const {
    parent = null,
    id = 'foyer_khoa',
    label = 'Khoa',
    position = { x: 0, y: 0, z: 0 },
    yaw = 0,
    height = 1.7,
    spriteHeight = null,
    colliderWidth = 0.5,
    colliderDepth = 0.36,
    reducedMotion = false,
    textureUrl = './3d/foyer/khoa_billboard.webp',
    modelUrl = './3d/foyer/khoa.glb',
    eyebrowsAlphaMask = true,
    blendingSpeed = 0.08,
    anchorOffsetY = 0.3,
    patrol = null,
    getPlayerPosition = null,
  } = options;

  const posX = position?.x ?? 0;
  const posY = position?.y ?? 0;
  const posZ = position?.z ?? 0;

  const khoaRoot = new TransformNode(`${id}_root`, scene);
  if (parent) khoaRoot.parent = parent;
  khoaRoot.position.set(posX, posY, posZ);

  const resolvedSpriteHeight = spriteHeight ?? height;
  const spriteWidth = Number((resolvedSpriteHeight * (356 / 1024)).toFixed(3));
  const spriteHalfH = resolvedSpriteHeight / 2;

  const khoaTex = new Texture(textureUrl, scene);
  khoaTex.hasAlpha = true;
  khoaTex.wrapU = Texture.CLAMP_ADDRESSMODE;
  khoaTex.wrapV = Texture.CLAMP_ADDRESSMODE;

  // MATERIAL_ALPHATEST loại bỏ viền trong suốt trước khi highlight [E] và ghi depth sạch với hạt bụi
  const matKhoa = new StandardMaterial(`${id}_mat`, scene);
  matKhoa.diffuseColor = new Color3(1, 1, 1);
  matKhoa.emissiveColor = new Color3(0, 0, 0);
  matKhoa.specularColor = new Color3(0, 0, 0);
  matKhoa.diffuseTexture = khoaTex;
  matKhoa.useAlphaFromDiffuseTexture = true;
  matKhoa.transparencyMode = StandardMaterial.MATERIAL_ALPHATEST;
  matKhoa.alphaCutOff = 0.4;
  matKhoa.backFaceCulling = false;

  const khoaPlane = CreatePlane(id, { width: spriteWidth, height: resolvedSpriteHeight }, scene);
  khoaPlane.parent = khoaRoot;
  khoaPlane.position.set(0, spriteHalfH, 0);
  khoaPlane.billboardMode = TransformNode.BILLBOARDMODE_Y;
  khoaPlane.material = matKhoa;
  khoaPlane.checkCollisions = false;
  khoaPlane.isPickable = true;
  khoaPlane.isVisible = true;
  khoaPlane.metadata = { interactId: id, label };

  // Bóng tiếp đất elip mờ dưới chân Khoa (không pickable/va chạm)
  const shadowTex = new DynamicTexture(`${id}_shadow_tex`, { width: 128, height: 128 }, scene, true);
  shadowTex.hasAlpha = true;
  drawContactShadowTexture(shadowTex);

  const matShadow = new StandardMaterial(`${id}_shadow_mat`, scene);
  matShadow.diffuseColor = new Color3(1, 1, 1);
  matShadow.specularColor = new Color3(0, 0, 0);
  matShadow.diffuseTexture = shadowTex;
  matShadow.useAlphaFromDiffuseTexture = true;

  const shadowPlane = CreatePlane(`${id}_shadow`, { width: 0.68, height: 0.44 }, scene);
  shadowPlane.parent = khoaRoot;
  shadowPlane.position.set(0, 0.009, 0);
  shadowPlane.rotation.x = Math.PI / 2;
  shadowPlane.material = matShadow;
  shadowPlane.isPickable = false;
  shadowPlane.checkCollisions = false;

  // Collider vô hình không nhận raycast (giữ nguyên yaw cũ)
  const khoaCollider = CreateBox(
    `${id}_collider`,
    { width: colliderWidth, height, depth: colliderDepth },
    scene
  );
  khoaCollider.parent = khoaRoot;
  khoaCollider.position.set(0, height / 2, 0);
  khoaCollider.rotation.y = yaw;
  khoaCollider.isVisible = false;
  khoaCollider.isPickable = false;
  khoaCollider.checkCollisions = true;

  let khoaBreathObserver = null;
  if (!reducedMotion) {
    let breathTime = 0;
    khoaBreathObserver = scene.onBeforeRenderObservable.add(() => {
      breathTime += Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
      const scaleY = 1 + Math.sin(breathTime * 1.6) * 0.005;
      khoaPlane.scaling.y = scaleY;
      khoaPlane.position.y = spriteHalfH * scaleY;
    });
  }

  let anyOverlayOpen = false;
  let overlayObserver = null;
  if (typeof document !== 'undefined') {
    const overlayEls = [
      ...document.querySelectorAll('#modal-backdrop, #puzzle-modal-backdrop, #pause-overlay, #dispatch-overlay'),
    ];
    const syncOverlayOpen = () => {
      anyOverlayOpen = overlayEls.some((el) => !el.classList.contains('hidden'));
    };
    syncOverlayOpen();
    if (typeof MutationObserver !== 'undefined' && overlayEls.length > 0) {
      overlayObserver = new MutationObserver(syncOverlayOpen);
      for (const el of overlayEls) {
        overlayObserver.observe(el, { attributes: true, attributeFilter: ['class'] });
      }
    }
  }

  let disposed = false;
  let loadedGlb = null;
  let currentYaw = normalizeAngle(MODEL_YAW_OFFSET + yaw);
  let manualState = null;
  let manualTalking = false;
  let manualMoveSpeed = 0;
  let moveTarget = null;
  let currentAnimState = 'idle';
  let activeAnimGroup = null;
  const animGroups = { idle: null, walk: null, talk: null };

  let patrolWaypoints =
    Array.isArray(patrol?.waypoints) && patrol.waypoints.length >= 2
      ? patrol.waypoints.map((wp) => ({ x: Number(wp.x) || 0, z: Number(wp.z) || 0 }))
      : null;
  const patrolSpeed = Math.max(0.2, Number(patrol?.speed) || 1.4);
  const patrolPauseDistance = Math.max(0.5, Number(patrol?.pauseDistance) || 1.6);
  const patrolIdleMin = Math.max(0.5, Number(patrol?.idleMinSec) || 3.2);
  const patrolIdleMax = Math.max(patrolIdleMin, Number(patrol?.idleMaxSec) || 4.8);
  const pickPatrolIdle = () => patrolIdleMin + Math.random() * (patrolIdleMax - patrolIdleMin);
  let patrolIndex =
    patrolWaypoints && Math.hypot(patrolWaypoints[0].x - posX, patrolWaypoints[0].z - posZ) <= 0.1
      ? 1
      : 0;
  let patrolMode = 'walk';
  let patrolIdleTimer = 0;
  let patrolPaused = false;

  const anchorYOffset = resolvedSpriteHeight + anchorOffsetY;
  const bubbleAnchor = new Vector3(posX, posY + anchorYOffset, posZ);

  const resolvePlayerPosition = () => {
    if (typeof getPlayerPosition === 'function') return getPlayerPosition();
    return (scene.activeCamera || scene.cameras?.[0])?.position || null;
  };

  const facePlayerSmooth = (playerPos, dt) => {
    const dx = playerPos.x - khoaRoot.position.x;
    const dz = playerPos.z - khoaRoot.position.z;
    if (Math.hypot(dx, dz) > 0.001) {
      applyYaw(lerpAngle(currentYaw, Math.atan2(dx, dz), Math.min(1, dt * TURN_BLEND_RATE)));
    }
  };

  const applyYaw = (nextYaw) => {
    currentYaw = normalizeAngle(nextYaw);
    if (loadedGlb && !loadedGlb.root.isDisposed?.()) {
      loadedGlb.root.rotation.y = currentYaw;
    }
    if (!khoaCollider.isDisposed?.()) {
      khoaCollider.rotation.y = currentYaw;
    }
  };

  const playState = (nextState, { moveSpeed = 0 } = {}) => {
    const resolvedState = animGroups[nextState] ? nextState : 'idle';
    const nextGroup = animGroups[resolvedState];
    if (!nextGroup) {
      currentAnimState = nextState;
      return;
    }

    const speedRatio =
      resolvedState === 'walk'
        ? Math.max(0.2, (moveSpeed || manualMoveSpeed || WALK_BASE_SPEED) / WALK_BASE_SPEED)
        : 1.0;

    if (resolvedState === 'walk') {
      nextGroup.speedRatio = speedRatio;
    }

    if (currentAnimState === resolvedState && activeAnimGroup === nextGroup && nextGroup.isPlaying) {
      return;
    }

    if (activeAnimGroup && activeAnimGroup !== nextGroup) {
      activeAnimGroup.stop();
    }

    currentAnimState = resolvedState;
    activeAnimGroup = nextGroup;
    nextGroup.start(true, speedRatio, nextGroup.from, nextGroup.to, false);
  };

  const setState = (state, opts = {}) => {
    if (state === null || state === undefined || state === 'auto') {
      manualState = null;
      return;
    }
    const key = String(state).toLowerCase();
    manualState = key;
    if (opts.moveSpeed !== undefined) manualMoveSpeed = Math.max(0, opts.moveSpeed);
    playState(key, { moveSpeed: manualMoveSpeed });
  };

  const setTalking = (talking) => {
    const next = Boolean(talking);
    const wasTalking = manualTalking;
    manualTalking = next;
    if (next) {
      if (loadedGlb && !manualState) playState('talk');
    } else if (wasTalking) {
      if (patrolWaypoints) {
        patrolMode = 'idle';
        patrolIdleTimer = pickPatrolIdle();
      }
      if (loadedGlb && !manualState) playState('idle');
    }
  };

  const setPatrolPaused = (paused) => {
    patrolPaused = Boolean(paused);
    if (patrolPaused) {
      manualTalking = false;
      if (loadedGlb && !manualState) playState('idle');
    }
  };

  const setMoveSpeed = (speed) => {
    manualMoveSpeed = Math.max(0, Number(speed) || 0);
    if (currentAnimState === 'walk' && animGroups.walk) {
      animGroups.walk.speedRatio = Math.max(0.2, manualMoveSpeed / WALK_BASE_SPEED);
    }
  };

  const moveTo = (target, { speed = WALK_BASE_SPEED, onArrive = null } = {}) => {
    if (!target) return;
    moveTarget = {
      x: target.x ?? khoaRoot.position.x,
      z: target.z ?? khoaRoot.position.z,
      speed: Math.max(0.1, Number(speed) || WALK_BASE_SPEED),
      onArrive,
    };
  };

  const stopMove = () => {
    moveTarget = null;
  };

  const faceTarget = (target) => {
    if (!target) return;
    const dx = (target.x ?? khoaRoot.position.x) - khoaRoot.position.x;
    const dz = (target.z ?? khoaRoot.position.z) - khoaRoot.position.z;
    if (Math.hypot(dx, dz) > 0.001) {
      applyYaw(Math.atan2(dx, dz));
    }
  };

  let lastX = khoaRoot.position.x;
  let lastZ = khoaRoot.position.z;
  const updateObserver = scene.onBeforeRenderObservable.add(() => {
    if (disposed || khoaRoot.isDisposed?.()) return;
    const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);

    const khoaTalking = manualTalking;
    const anyModalOpen = anyOverlayOpen;
    const playerPos = resolvePlayerPosition();
    const playerDist = playerPos
      ? Math.hypot(playerPos.x - khoaRoot.position.x, playerPos.z - khoaRoot.position.z)
      : Infinity;

    let desiredState = manualState || 'idle';
    let effectiveMoveSpeed = manualMoveSpeed;

    if (moveTarget) {
      const dx = moveTarget.x - khoaRoot.position.x;
      const dz = moveTarget.z - khoaRoot.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.03) {
        khoaRoot.position.x = moveTarget.x;
        khoaRoot.position.z = moveTarget.z;
        const doneCb = moveTarget.onArrive;
        moveTarget = null;
        doneCb?.();
      } else {
        const step = Math.min(dist, moveTarget.speed * dt);
        khoaRoot.position.x += (dx / dist) * step;
        khoaRoot.position.z += (dz / dist) * step;
        const targetYaw = Math.atan2(dx, dz);
        applyYaw(lerpAngle(currentYaw, targetYaw, Math.min(1, dt * TURN_BLEND_RATE)));
        if (!manualState) {
          desiredState = 'walk';
          effectiveMoveSpeed = moveTarget.speed;
        }
      }
    } else if (loadedGlb && patrolWaypoints && !manualState) {
      // Chỉ tự đi tuần sau khi khoa.glb tải xong (fallback billboard đứng yên)
      if (patrolPaused) {
        desiredState = 'idle';
      } else if (khoaTalking || anyModalOpen || playerDist < patrolPauseDistance) {
        if (playerPos) facePlayerSmooth(playerPos, dt);
        desiredState = khoaTalking ? 'talk' : 'idle';
      } else if (patrolMode === 'idle') {
        desiredState = 'idle';
        patrolIdleTimer -= dt;
        if (patrolIdleTimer <= 0) {
          patrolIndex = (patrolIndex + 1) % patrolWaypoints.length;
          patrolMode = 'walk';
        }
      } else {
        const wp = patrolWaypoints[patrolIndex];
        const dx = wp.x - khoaRoot.position.x;
        const dz = wp.z - khoaRoot.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= 0.04) {
          khoaRoot.position.x = wp.x;
          khoaRoot.position.z = wp.z;
          patrolMode = 'idle';
          patrolIdleTimer = pickPatrolIdle();
          desiredState = 'idle';
        } else {
          const step = Math.min(dist, patrolSpeed * dt);
          khoaRoot.position.x += (dx / dist) * step;
          khoaRoot.position.z += (dz / dist) * step;
          const targetYaw = Math.atan2(dx, dz);
          applyYaw(lerpAngle(currentYaw, targetYaw, Math.min(1, dt * TURN_BLEND_RATE)));
          desiredState = 'walk';
          effectiveMoveSpeed = patrolSpeed;
        }
      }
    } else if (dt > 1e-4) {
      const dx = khoaRoot.position.x - lastX;
      const dz = khoaRoot.position.z - lastZ;
      const passiveSpeed = Math.hypot(dx, dz) / dt;
      if (passiveSpeed > PASSIVE_WALK_THRESHOLD) {
        const targetYaw = Math.atan2(dx, dz);
        applyYaw(lerpAngle(currentYaw, targetYaw, Math.min(1, dt * TURN_BLEND_RATE)));
        if (!manualState) {
          desiredState = 'walk';
          effectiveMoveSpeed = passiveSpeed;
        }
      } else if (!manualState) {
        desiredState = khoaTalking ? 'talk' : 'idle';
      }
    }

    lastX = khoaRoot.position.x;
    lastZ = khoaRoot.position.z;
    bubbleAnchor.set(khoaRoot.position.x, khoaRoot.position.y + anchorYOffset, khoaRoot.position.z);

    if (loadedGlb) {
      playState(desiredState, { moveSpeed: effectiveMoveSpeed });
    }
  });

  const ready = (async () => {
    try {
      const { loadStyledGlb } = await import('../gltf-loader.js');
      if (disposed || scene.isDisposed) return { loaded: false };

      const loaded = await loadStyledGlb(scene, modelUrl, {
        maxLights: 4,
        roughness: 0.9,
        metallic: 0.0,
        rootName: `${id}_model`,
        // Đổi Mat_Khoa_Eyebrows từ BLEND sang MASK (alphaCutOff = 0.35) để ghi depth sạch với bụi và viền highlight [E]
        alphaMaskMaterials: eyebrowsAlphaMask ? ['Eyebrows'] : null,
        alphaCutOff: 0.35,
      });

      if (disposed || scene.isDisposed) {
        loaded.dispose();
        return { loaded: false };
      }

      loadedGlb = loaded;
      loaded.root.parent = khoaRoot;
      loaded.root.rotation.y = currentYaw;
      khoaCollider.rotation.y = currentYaw;

      // Đưa đáy đế giày về sát mặt sàn y = 0 theo tọa độ local của khoaRoot
      khoaRoot.computeWorldMatrix?.(true);
      loaded.root.computeWorldMatrix?.(true);
      const meshesWithVerts = loaded.meshes.filter((m) => (m.getTotalVertices?.() ?? 0) > 0);
      const shoeMeshes = meshesWithVerts.filter((m) => /shoes/i.test(m.name || ''));
      const boundTargets = shoeMeshes.length > 0 ? shoeMeshes : meshesWithVerts;
      let minWorldY = Infinity;
      for (const m of boundTargets) {
        m.computeWorldMatrix?.(true);
        const y = m.getBoundingInfo?.()?.boundingBox?.minimumWorld?.y;
        if (typeof y === 'number' && Number.isFinite(y) && y < minWorldY) {
          minWorldY = y;
        }
      }
      const rootWorldY = khoaRoot.getAbsolutePosition?.()?.y ?? khoaRoot.position.y;
      const localMinY = minWorldY - rootWorldY;
      if (Number.isFinite(localMinY) && Math.abs(localMinY) > 0.0005 && Math.abs(localMinY) < 0.5) {
        loaded.root.position.y = -localMinY;
      }

      // Hạ bóng tiếp đất sát dưới đế giày khi hiển thị model 3D
      shadowPlane.position.y = 0.004;

      for (const m of meshesWithVerts) {
        m.isPickable = true;
        m.checkCollisions = false;
        m.metadata = { interactId: id, label };
      }

      for (const group of loaded.animationGroups) {
        group.stop();
        group.enableBlending = true;
        group.blendingSpeed = blendingSpeed;
        const key = String(group.name || '').trim().toLowerCase();
        if (key === 'idle' || key === 'walk' || key === 'talk') {
          animGroups[key] = group;
        }
      }

      if (khoaBreathObserver) {
        scene.onBeforeRenderObservable.remove(khoaBreathObserver);
        khoaBreathObserver = null;
      }
      khoaPlane.isVisible = false;
      khoaPlane.isPickable = false;

      const initialState = manualState || (manualTalking ? 'talk' : 'idle');
      playState(initialState, { moveSpeed: manualMoveSpeed });

      return { loaded: true, meshes: loaded.meshes, animationGroups: loaded.animationGroups };
    } catch (err) {
      console.warn('[khoa] Falling back to billboard:', err);
      return { loaded: false, error: err };
    }
  })();

  const getBubbleAnchor = () => {
    if (!disposed && !khoaRoot.isDisposed?.()) {
      khoaRoot.computeWorldMatrix?.(true);
      const worldPos = khoaRoot.getAbsolutePosition?.() ?? khoaRoot.position;
      bubbleAnchor.set(worldPos.x, worldPos.y + anchorYOffset, worldPos.z);
    }
    return bubbleAnchor;
  };
  getBubbleAnchor();

  let api = null;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    manualTalking = false;
    moveTarget = null;
    patrolWaypoints = null;
    patrolIdleTimer = 0;
    overlayObserver?.disconnect();
    overlayObserver = null;
    if (activeKhoaEntity === api) activeKhoaEntity = null;
    if (khoaBreathObserver) {
      scene.onBeforeRenderObservable.remove(khoaBreathObserver);
      khoaBreathObserver = null;
    }
    scene.onBeforeRenderObservable.remove(updateObserver);
    if (loadedGlb) {
      loadedGlb.dispose();
      loadedGlb = null;
    }
    activeAnimGroup = null;
    animGroups.idle = null;
    animGroups.walk = null;
    animGroups.talk = null;
    khoaPlane.dispose(false, false);
    shadowPlane.dispose(false, false);
    khoaCollider.dispose(false, false);
    khoaTex.dispose();
    shadowTex.dispose();
    matKhoa.dispose();
    matShadow.dispose();
    khoaRoot.dispose();
  };

  api = {
    id,
    label,
    root: khoaRoot,
    mesh: khoaPlane,
    collider: khoaCollider,
    bubbleAnchor,
    getBubbleAnchor,
    ready,
    setState,
    getState: () => currentAnimState,
    setTalking,
    setPatrolPaused,
    isPatrolPaused: () => patrolPaused,
    setMoveSpeed,
    moveTo,
    stopMove,
    faceTarget,
    setYaw: applyYaw,
    dispose,
  };
  activeKhoaEntity = api;
  return api;
}
