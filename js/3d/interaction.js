// Raycast tương tác từ tâm crosshair (~3.0m), chặn vật sau tường, làm sáng nhẹ và bắt phím E.
import '@babylonjs/core/Culling/ray';
import { Color3 } from '@babylonjs/core/Maths/math.color';

const HIGHLIGHT_BOOST = new Color3(0.14, 0.11, 0.07);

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

  const isRaycastBlockerOrTarget = (mesh) => {
    if (!mesh || !mesh.isEnabled() || !mesh.isVisible || mesh.visibility <= 0) return false;
    if (mesh.metadata?.isCollider || /_collider$/i.test(mesh.name || '')) return false;
    // Giữ tương tác với trigger bán trong suốt (vd. khe tiếng vọng Phòng 13 alpha = 0.22)
    if (mesh.isPickable && mesh.metadata?.interactId) return true;
    // Chặn tia xuyên vật đục kể cả khi isPickable = false, nhưng bỏ qua kính/hiệu ứng trong suốt (alpha < 0.85)
    if (mesh.visibility < 0.85) return false;
    const mat = mesh.material;
    if (mat && typeof mat.alpha === 'number' && mat.alpha < 0.85) return false;
    return true;
  };

  const beforeRenderObserver = scene.onBeforeRenderObservable.add(() => {
    if (options.isActive && !options.isActive()) {
      clearTarget();
      return;
    }

    const ray = camera.getForwardRay(maxDistance);
    const hit = scene.pickWithRay(ray, isRaycastBlockerOrTarget);
    const picked = hit?.hit && hit.distance <= maxDistance ? hit.pickedMesh : null;
    const meta = picked?.isPickable ? picked.metadata : null;
    let nextId = meta?.interactId || null;
    if (nextId && options.canPickTarget && !options.canPickTarget(nextId)) {
      nextId = null;
    }

    if (nextId === (currentTarget?.id || null)) return;

    restoreHighlights();
    if (nextId) {
      applyHighlights(nextId);
      currentTarget = { id: nextId, label: meta.label || nextId, promptText: meta.promptText || null };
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
    if (currentTarget) {
      options.onInteract?.(currentTarget);
    }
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
    clearTarget,
    dispose,
  };
}
