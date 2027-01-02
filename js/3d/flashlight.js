// Đèn pin SpotLight vật lý gắn theo camera (vùng sáng định hình inner/outer + tắt dần bình phương khoảng cách).
import { SpotLight } from '@babylonjs/core/Lights/spotLight';
import { Light } from '@babylonjs/core/Lights/light';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';

export function createFlashlight(scene, camera, options = {}) {
  const light = new SpotLight(
    'player_flashlight',
    new Vector3(0.20, -0.10, -0.22),
    new Vector3(-0.04, 0.015, 1).normalize(),
    Math.PI * 0.38,
    2.8,
    scene
  );
  light.parent = camera;
  light.falloffType = Light.FALLOFF_PHYSICAL;
  light.innerAngle = Math.PI * 0.14;
  light.intensity = 7.4;
  light.range = 15.0;
  light.diffuse = new Color3(1.0, 0.93, 0.80);
  light.specular = new Color3(0.96, 0.90, 0.80);

  let enabled = options.initialEnabled !== false;
  light.setEnabled(enabled);

  const setEnabled = (next) => {
    enabled = Boolean(next);
    light.setEnabled(enabled);
    options.onToggle?.(enabled);
  };

  const toggle = () => setEnabled(!enabled);

  const onKeyDown = (event) => {
    if (event.repeat || event.code !== 'KeyF') return;
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (options.isActive && !options.isActive()) return;
    toggle();
  };

  window.addEventListener('keydown', onKeyDown);

  const dispose = () => {
    window.removeEventListener('keydown', onKeyDown);
    light.dispose();
  };

  return {
    light,
    toggle,
    setEnabled,
    isEnabled: () => enabled,
    dispose,
  };
}
