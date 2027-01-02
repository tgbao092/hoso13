// Raycast tương tác từ tâm crosshair (~3.0m), chặn vật sau tường, làm sáng nhẹ và bắt phím E.
import '@babylonjs/core/Culling/ray';
import { Color3 } from '@babylonjs/core/Maths/math.color';

// Linear-space subtle warm hover highlight for PBR materials (avoids turning dark clothing/wood into flat grey)
const HIGHLIGHT_BOOST = new Color3(0.022, 0.016, 0.008);

export function isInteractRaycastMesh(mesh) {
  if (!mesh || !mesh.isEnabled() || !mesh.isVisible || mesh.visibility <= 0) return false;
  if (mesh.metadata?.isCollider || /_collider$/i.test(mesh.name || '')) return false;
  // Giữ tương tác với trigger bán trong suốt (vd. khe tiếng vọng Phòng 13 alpha = 0.22)
  if (mesh.isPickable && mesh.metadata?.interactId) return true;
  // Chặn tia xuyên vật đục kể cả khi isPickable = false, nhưng bỏ qua kính/hiệu ứng trong suốt (alpha < 0.85)
  if (mesh.visibility < 0.85) return false;
  const mat = mesh.material;
  if (mat && typeof mat.alpha === 'number' && mat.alpha < 0.85) return false;
  return true;
}

export function createInteractionSystem(scene, camera, options = {}) {
  const maxDistance = options.maxDistance ?? 3.0;
  let currentTarget = null;
  let highlighted = [];

  const restoreHighlights = () => {
    for (const entry of highlighted) {
      if (entry.material && !entry.material.isDisposed?.()) {
        entry.material.emissiveColor.copyFrom(entry.originalEmissive);
      }
    }
    highlighted = [];
  };

  const applyHighlights = (interactId) => {
    const seen = new Set();
    for (const mesh of scene.meshes) {
      if (mesh.metadata?.interactId !== interactId) continue;
      if (mesh.metadata?.skipEmissiveBoost) continue;
      const mat = mesh.material;
      if (!mat || !mat.emissiveColor || mat.metadata?.skipEmissiveBoost || seen.has(mat)) continue;
      seen.add(mat);
      const original = mat.emissiveColor.clone();
      highlighted.push({ material: mat, originalEmissive: original });
      mat.emissiveColor.set(
        Math.min(1, original.r + HIGHLIGHT_BOOST.r),
        Math.min(1, original.g + HIGHLIGHT_BOOST.g),
        Math.min(1, original.b + HIGHLIGHT_BOOST.b)
      );
    }
  };

  const clearTarget = () => {
    if (!currentTarget && highlighted.length === 0) return;
    restoreHighlights();
    currentTarget = null;
    options.onTargetChange?.(null);
  };

  const resolvePickHit = (hit) => {
    const picked = hit?.hit && hit.distance <= maxDistance ? hit.pickedMesh : null;
    const meta = picked?.isPickable ? picked.metadata : null;
    const nextId = meta?.interactId || null;
    if (!nextId) return null;
    if (options.canPickTarget && !options.canPickTarget(nextId)) return null;
    return { id: nextId, label: meta.label || nextId, promptText: meta.promptText || null };
  };

  const pickAtClientPoint = (clientX, clientY) => {
    if (options.isActive && !options.isActive()) return null;
    const engine = scene.getEngine?.();
    const canvas = engine?.getRenderingCanvas?.();
    let pickX = scene.pointerX;
    let pickY = scene.pointerY;

    if (canvas && Number.isFinite(clientX) && Number.isFinite(clientY)) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      const hw = engine.getHardwareScalingLevel?.() || 1;
      const scaleX = (engine.getRenderWidth() * hw) / rect.width;
      const scaleY = (engine.getRenderHeight() * hw) / rect.height;
      pickX = (clientX - rect.left) * scaleX;
      pickY = (clientY - rect.top) * scaleY;
    }

    camera.getViewMatrix(true);
    const hit = scene.pick(pickX, pickY, isInteractRaycastMesh, false, camera);
    return resolvePickHit(hit);
  };

  const triggerInteract = (target = currentTarget) => {
    if ((options.isActive && !options.isActive()) || !target) return false;
    options.onInteract?.(target);
    return true;
  };

  const beforeRenderObserver = scene.onBeforeRenderObservable.add(() => {
    if (options.isActive && !options.isActive()) {
      clearTarget();
      return;
    }

    const ray = camera.getForwardRay(maxDistance);
    const hit = scene.pickWithRay(ray, isInteractRaycastMesh);
    const nextTarget = resolvePickHit(hit);

    if (
      (nextTarget?.id || null) === (currentTarget?.id || null) &&
      (nextTarget?.label || null) === (currentTarget?.label || null) &&
      (nextTarget?.promptText || null) === (currentTarget?.promptText || null)
    ) {
      return;
    }

    restoreHighlights();
    if (nextTarget) {
      applyHighlights(nextTarget.id);
      currentTarget = nextTarget;
    } else {
      currentTarget = null;
    }
    options.onTargetChange?.(currentTarget);
  });

  const onKeyDown = (event) => {
    if (event.repeat || event.code !== 'KeyE') return;
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (options.isActive && !options.isActive()) return;
    triggerInteract();
  };

  window.addEventListener('keydown', onKeyDown);

  const dispose = () => {
    window.removeEventListener('keydown', onKeyDown);
    scene.onBeforeRenderObservable.remove(beforeRenderObserver);
    restoreHighlights();
    currentTarget = null;
  };

  return {
    getTarget: () => currentTarget,
    pickAtClientPoint,
    triggerInteract,
    clearTarget,
    dispose,
  };
}
