// Cảnh smoke-test Babylon.js tối thiểu cho Chặng 0 (chưa dựng Sảnh, va chạm, đèn pin hay di chuyển FPP).
import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { UniversalCamera } from '@babylonjs/core/Cameras/universalCamera';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';

export function initSmokeScene(canvas) {
  const engine = new Engine(canvas, true, { preserveDrawingBuffer: false, stencil: false });
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.04, 0.05, 0.08, 1);

  const camera = new UniversalCamera('smoke-camera', new Vector3(0, 1.65, -4), scene);
  camera.setTarget(Vector3.Zero());

  const light = new HemisphericLight('smoke-light', new Vector3(0.2, 1, -0.3), scene);
  light.intensity = 0.9;

  const box = CreateBox('smoke-box', { size: 1.2 }, scene);
  const material = new StandardMaterial('smoke-mat', scene);
  material.diffuseColor = new Color3(0.55, 0.16, 0.2);
  material.emissiveColor = new Color3(0.08, 0.03, 0.04);
  box.material = material;

  scene.onBeforeRenderObservable.add(() => {
    const dt = engine.getDeltaTime() / 1000;
    box.rotation.y += dt * 0.6;
    box.rotation.x += dt * 0.2;
  });

  const onResize = () => engine.resize();
  window.addEventListener('resize', onResize);

  engine.runRenderLoop(() => {
    scene.render();
  });

  const dispose = () => {
    window.removeEventListener('resize', onResize);
    scene.dispose();
    engine.dispose();
  };

  return { engine, scene, dispose };
}

function wireMinimalScreens() {
  const titleScreen = document.getElementById('title-screen');
  const gameScreen = document.getElementById('game-screen');
  if (!titleScreen || !gameScreen) return;

  const showScreen = (name) => {
    titleScreen.classList.toggle('active', name === 'title');
    gameScreen.classList.toggle('active', name === 'game');
  };

  document.getElementById('btn-new-game')?.addEventListener('click', () => showScreen('game'));
  document.getElementById('btn-continue')?.addEventListener('click', () => showScreen('game'));
  document.getElementById('btn-menu')?.addEventListener('click', () => showScreen('title'));
}

const canvas = document.getElementById('render-canvas');
if (canvas) {
  const { dispose } = initSmokeScene(canvas);
  window.addEventListener('beforeunload', dispose, { once: true });
}
wireMinimalScreens();
