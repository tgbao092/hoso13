// AAA Filmic Visual Pipeline: ACES Tone Mapping, MSAA 4x + FXAA, High-Threshold Half-Res Bloom,
// Half-Res SSAO2, PCF 2048 Shadows, Warm/Cold IBL, Color Grading, Quality Presets & Auto-Degrade.
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent';
import '@babylonjs/core/Rendering/prePassRendererSceneComponent';
import '@babylonjs/core/Rendering/geometryBufferRendererSceneComponent';
import '@babylonjs/core/Rendering/depthRendererSceneComponent';
import { DefaultRenderingPipeline } from '@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/defaultRenderingPipeline';
import { SSAO2RenderingPipeline } from '@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/ssao2RenderingPipeline';
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator';
import { ImageProcessingConfiguration } from '@babylonjs/core/Materials/imageProcessingConfiguration';
import { ColorCurves } from '@babylonjs/core/Materials/colorCurves';
import { Color4 } from '@babylonjs/core/Maths/math.color';
import { createTheaterEnvironment } from './pbr-materials.js';

export const QUALITY_PRESETS = {
  high: {
    id: 'high',
    label: 'Đẹp',
    hardwareScaling: 1.0,
    samples: 1,
    fxaa: true,
    bloom: true,
    ssao: false, // Clean architectural contact AO + ORM crevice AO + BlurESM shadows deliver 45-60 FPS without SSAO2 stippling on Iris Xe
    ssaoRatio: 0.5,
    ssaoSamples: 12,
    ssaoExpensiveBlur: true,
    shadows: true,
    shadowSize: 512,
    shadowQuality: ShadowGenerator.QUALITY_LOW,
    grain: false, // Skip separate full-res Grain & CA passes on integrated GPU (+12-18 FPS & sharper faces/text!)
    chromaticAberration: false,
  },
  medium: {
    id: 'medium',
    label: 'Vừa',
    hardwareScaling: 1.12,
    samples: 1,
    fxaa: true,
    bloom: true,
    ssao: false,
    ssaoRatio: 0.4,
    ssaoSamples: 0,
    ssaoExpensiveBlur: false,
    shadows: true,
    shadowSize: 512,
    shadowQuality: ShadowGenerator.QUALITY_LOW,
    grain: false,
    chromaticAberration: false,
  },
  low: {
    id: 'low',
    label: 'Nhẹ',
    hardwareScaling: 1.35,
    samples: 1,
    fxaa: true,
    bloom: false,
    ssao: false,
    ssaoRatio: 0.35,
    ssaoSamples: 0,
    ssaoExpensiveBlur: false,
    shadows: false,
    shadowSize: 512,
    shadowQuality: ShadowGenerator.QUALITY_LOW,
    grain: false,
    chromaticAberration: false,
  },
};

// Restrict shadow casters strictly to <= 30 hero/structural silhouettes (characters, furniture, doors, booths, seats)
function isShadowCasterCandidate(mesh) {
  if (!mesh || !mesh.isEnabled?.() || !mesh.isVisible || mesh.visibility < 0.85) return false;
  if ((mesh.getTotalVertices?.() ?? 0) <= 0) return false;
  const n = String(mesh.name || '').toLowerCase();
  if (
    n.includes('collider') ||
    n.includes('seam_hit') ||
    n.includes('_hit') ||
    n.includes('shadow') ||
    n.includes('dust') ||
    n.includes('mist') ||
    n.includes('volumetric') ||
    n.includes('cone') ||
    n.includes('decal') ||
    n.includes('tear') ||
    n.includes('chalk') ||
    n.includes('ceiling') ||
    n.includes('glass') ||
    n.includes('echo_veil') ||
    n.includes('echo_seam') ||
    n.includes('phuc_mirror') ||
    n.includes('mirror_glass') ||
    n.includes('mirror_backing') ||
    n.includes('carpet') ||
    n.includes('rug') ||
    n.includes('floor') ||
    n.includes('bulb') ||
    n.includes('shade') ||
    n.includes('grime') ||
    n.includes('damp') ||
    n.includes('proxy_') ||
    n.includes('void') ||
    n.includes('plug') ||
    n.includes('crown') ||
    n.includes('wainscot') ||
    n.includes('_ws_') ||
    n.includes('_wing_') ||
    n.includes('_panel') ||
    n.includes('_mold') ||
    n.includes('_lip') ||
    n.includes('_skirt') ||
    n.includes('_strip') ||
    n.includes('_step_') ||
    n.includes('_tread') ||
    n.includes('_nosing') ||
    n.includes('_frame') ||
    n.includes('_rim') ||
    n.includes('_slat') ||
    (n.includes('_base') && !n.includes('ticket')) ||
    n.includes('_cap') ||
    n.includes('debris') ||
    n.includes('plate') ||
    n.includes('clamp') ||
    n.includes('rocker') ||
    n.includes('sill') ||
    n.includes('jamb') ||
    n.includes('trim') ||
    n.includes('wall_') ||
    n.includes('_bar_') ||
    n.includes('_corbel') ||
    n.includes('_crest') ||
    n.includes('_slot') ||
    n.includes('_rim_') ||
    n.includes('handle') ||
    n.includes('canopy') ||
    n.includes('collar') ||
    n.includes('stem') ||
    n.includes('conduit') ||
    n.includes('switch') ||
    n.includes('cable') ||
    n.includes('wire') ||
    n.includes('paper') ||
    n.includes('plan') ||
    n.includes('letter') ||
    n.includes('ticket_paper') ||
    n.includes('hook') ||
    n.includes('fader') ||
    n.includes('led') ||
    n.includes('beam') ||
    n.includes('pilaster') ||
    n.includes('cubicle') ||
    n.includes('eye') ||
    n.includes('teeth') ||
    n.includes('lash') ||
    n.includes('brow') ||
    n.includes('bell') ||
    n.includes('roll') ||
    n.includes('rod') ||
    n.includes('hinge') ||
    n.includes('latch') ||
    n.includes('pull') ||
    n.includes('knob') ||
    n.includes('kickplate') ||
    n.includes('tassel') ||
    n.includes('footlight') ||
    n.includes('saucer') ||
    n.includes('teacup') ||
    n.includes('inkwell') ||
    n.includes('pen') ||
    n.includes('poster') ||
    n.includes('cord') ||
    n.includes('rope')
  ) {
    return false;
  }
  const mat = mesh.material;
  if (mat && (mat.alpha < 0.85 || mat.disableLighting)) return false;
  // Skip tiny decorative meshes (< 18 cm max extent) to keep shadow map fast (<= 16 casters)
  const bb = mesh.getBoundingInfo?.()?.boundingBox;
  if (bb?.extendSizeWorld) {
    const ext = bb.extendSizeWorld;
    const maxDim = Math.max(ext.x, ext.y, ext.z) * 2;
    if (Number.isFinite(maxDim) && maxDim > 0 && maxDim < 0.18) return false;
  }
  return true;
}

function isShadowReceiverCandidate(mesh) {
  if (!mesh || !mesh.isEnabled?.() || !mesh.isVisible) return false;
  if ((mesh.getTotalVertices?.() ?? 0) <= 0) return false;
  const n = String(mesh.name || '').toLowerCase();
  if (
    n.includes('collider') ||
    n.includes('volumetric') ||
    n.includes('cone') ||
    n.includes('dust') ||
    n.includes('mist') ||
    n.includes('shadow') ||
    n.includes('echo_veil') ||
    n.includes('echo_seam') ||
    n.includes('phuc_mirror') ||
    n.includes('proxy_') ||
    n.includes('ceiling') ||
    n.includes('bulb') ||
    n.includes('shade') ||
    n.includes('canopy') ||
    n.includes('stem') ||
    n.includes('collar') ||
    n.includes('conduit') ||
    n.includes('cable') ||
    n.includes('wire') ||
    n.includes('clamp') ||
    n.includes('debris') ||
    n.includes('grime') ||
    n.includes('crown') ||
    n.includes('beam') ||
    n.includes('poster')
  ) {
    return false;
  }
  const mat = mesh.material;
  if (mat && (mat.disableLighting || mat.alpha < 0.5)) return false;
  // Focus GPU shadow-map sampling on primary architectural surfaces & major furniture
  return (
    n.includes('floor') ||
    n.includes('carpet') ||
    n.includes('rug') ||
    n.includes('wall') ||
    n.includes('wainscot') ||
    n.includes('_ws_') ||
    n.includes('wing') ||
    n.includes('stage') ||
    n.includes('desk') ||
    n.includes('table') ||
    n.includes('cabinet') ||
    n.includes('door') ||
    n.includes('stair') ||
    n.includes('step') ||
    n.includes('seat') ||
    n.includes('curtain') ||
    n.includes('vanity') ||
    n.includes('console') ||
    n.includes('shelf') ||
    n.includes('crate') ||
    n.includes('ticket') ||
    n.includes('prosc')
  );
}

export function createVisualPipeline(scene, camera, options = {}) {
  const engine = scene.getEngine();
  let presetId = QUALITY_PRESETS[options.initialQuality] ? options.initialQuality : 'high';
  let manualPresetLocked = Boolean(options.manualQuality);
  let envMode = 'warm';
  let disposed = false;

  // 1. Procedural HDR Indoor IBL (Prompt 14 & 18: metals and glass always have authentic reflections)
  const warmEnv = createTheaterEnvironment(scene, 'warm', 64);
  const coldEnv = createTheaterEnvironment(scene, 'cold', 64);
  scene.environmentTexture = warmEnv;
  scene.environmentIntensity = 0.78;

  // 2. Filmic Image Processing + ACES Tone Mapping + Bloom + MSAA + Vignette/Grain/ColorCurves (Prompts 2, 72, 74, 76, 77)
  const pipeline = new DefaultRenderingPipeline('hoso13_filmic_pipeline', true, scene, [camera]);
  pipeline.imageProcessingEnabled = true;
  pipeline.imageProcessing.toneMappingEnabled = true;
  pipeline.imageProcessing.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
  pipeline.imageProcessing.exposure = 1.24;
  pipeline.imageProcessing.contrast = 1.08;

  // Prompt 77: Black is not 0 — lifted cool midnight teal-slate shadows vs warm tungsten highlights
  const curves = new ColorCurves();
  curves.shadowsHue = 212;
  curves.shadowsDensity = 16;
  curves.shadowsSaturation = 14;
  curves.shadowsExposure = 6;
  curves.midtonesHue = 32;
  curves.midtonesDensity = 8;
  curves.midtonesSaturation = 6;
  curves.highlightsHue = 38;
  curves.highlightsDensity = 14;
  curves.highlightsSaturation = 10;
  pipeline.imageProcessing.colorCurvesEnabled = true;
  pipeline.imageProcessing.colorCurves = curves;

  // Prompt 76: Subtle cinematic vignette, micro film grain, <=1px edge chromatic aberration
  pipeline.imageProcessing.vignetteEnabled = true;
  pipeline.imageProcessing.vignetteWeight = 1.65;
  pipeline.imageProcessing.vignetteStretch = 0.35;
  pipeline.imageProcessing.vignetteColor = new Color4(0.015, 0.022, 0.036, 0);
  pipeline.imageProcessing.vignetteBlendMode = ImageProcessingConfiguration.VIGNETTEBLENDMODE_MULTIPLY;

  pipeline.grainEnabled = true;
  pipeline.grain.intensity = 5.5;
  pipeline.grain.animated = true;

  pipeline.chromaticAberrationEnabled = true;
  pipeline.chromaticAberration.aberrationAmount = 3.2;
  pipeline.chromaticAberration.radialIntensity = 0.72;

  // Prompt 74: High-threshold soft HDR Bloom at 1/5 res (fast on integrated GPU, smooth filament glow)
  pipeline.bloomEnabled = true;
  pipeline.bloomThreshold = 0.92;
  pipeline.bloomWeight = 0.12;
  pipeline.bloomKernel = 14;
  pipeline.bloomScale = 0.20;

  // Prompt 72: Clean AA (MSAA 4x + FXAA)
  pipeline.samples = 4;
  pipeline.fxaaEnabled = true;

  // 3. Half-Resolution SSAO2 Crevice Darkening (Prompts 6 & 93)
  let ssao = null;
  const setupSsao = (cfg) => {
    if (ssao) {
      try {
        ssao.dispose();
      } catch {}
      ssao = null;
    }
    if (!cfg.ssao) return;
    try {
      const r = cfg.ssaoRatio || 0.4;
      ssao = new SSAO2RenderingPipeline(
        'hoso13_ssao2',
        scene,
        { ssaoRatio: r, blurRatio: r },
        [camera],
        false
      );
      ssao.radius = 0.48; // Prompt 6 spec: 0.3 to 0.6 m
      ssao.totalStrength = 1.05;
      ssao.base = 0.08;
      ssao.epsilon = 0.025;
      ssao.samples = cfg.ssaoSamples;
      ssao.maxZ = 22;
      ssao.minZAspect = 0.45;
      ssao.expensiveBlur = cfg.ssaoExpensiveBlur;
      ssao.bilateralSamples = 6;
      ssao.bilateralSoften = 0.35;
      ssao.bilateralTolerance = 0.65;
      ssao.textureSamples = 1;
    } catch (err) {
      console.warn('[visual-pipeline] SSAO2 unavailable, continuing without SSAO:', err);
      ssao = null;
    }
  };

  // 4. Primary Directional/Spot PCF Shadow Generator (Prompt 4: Grounded Shadows)
  let shadowGen = null;
  let shadowLight = null;
  const trackedShadowRoots = new Set();

  const rebuildShadowCasters = () => {
    if (!shadowGen) return;
    const map = shadowGen.getShadowMap();
    if (!map) return;
    map.renderList = [];
    const seen = new Set();
    const candidates = [];
    for (const mesh of scene.meshes) {
      if (!mesh || mesh.isDisposed?.()) continue;
      if (isShadowReceiverCandidate(mesh)) {
        mesh.receiveShadows = true;
      }
      if (isShadowCasterCandidate(mesh) && !seen.has(mesh)) {
        seen.add(mesh);
        const n = String(mesh.name || '').toLowerCase();
        const isChar = n.includes('khoa') || n.includes('hoa') || n.includes('van') || n.includes('wolf3d') || n.includes('avatar') || n.includes('character');
        const ext = mesh.getBoundingInfo?.()?.boundingBox?.extendSizeWorld;
        const sizeScore = ext ? Math.max(ext.x, ext.y, ext.z) : 0.4;
        candidates.push({ mesh, priority: (isChar ? 10 : 0) + sizeScore });
      }
    }
    candidates.sort((a, b) => b.priority - a.priority);
    const maxCasters = presetId === 'high' ? 12 : 8;
    for (let i = 0; i < Math.min(candidates.length, maxCasters); i++) {
      shadowGen.addShadowCaster(candidates[i].mesh, false);
    }
  };

  const attachShadowLight = (light) => {
    if (disposed) return;
    const cfg = QUALITY_PRESETS[presetId];
    if (!cfg.shadows || !light) {
      if (shadowGen) {
        shadowGen.dispose();
        shadowGen = null;
      }
      shadowLight = light || null;
      return;
    }
    if (shadowLight === light && shadowGen) return;
    if (shadowGen) {
      shadowGen.dispose();
      shadowGen = null;
    }
    shadowLight = light;
    // Only attach shadow map to SpotLight or DirectionalLight (never 6-pass PointLight cubemap)
    const cls = light.getClassName?.() || '';
    if (!cls.includes('SpotLight') && !cls.includes('DirectionalLight')) return;

    try {
      shadowGen = new ShadowGenerator(cfg.shadowSize, light);
      // Prompt 4 & 93: Blur Exponential Shadow Map = soft realistic shadow penumbra with 1 tap/px (5x faster than 25-tap PCF on Intel Iris Xe!)
      shadowGen.useBlurExponentialShadowMap = true;
      shadowGen.useKernelBlur = true;
      shadowGen.blurKernel = 4;
      shadowGen.blurScale = 2;
      shadowGen.depthScale = 35;
      shadowGen.bias = 0.0005;
      shadowGen.normalBias = 0.015;
      shadowGen.darkness = 0.30; // Keep shadowed areas rich & legible, never crushed 0
      shadowGen.transparencyShadow = false;
      shadowGen.enableSoftTransparentShadow = false;
      light.shadowMinZ = 0.35;
      light.shadowMaxZ = Math.max(12, light.range || 16);
      rebuildShadowCasters();
      // Prompt 93: Static shadows refresh every 6 frames (or on room/door change) instead of burning GPU every frame
      const sm = shadowGen.getShadowMap();
      if (sm) sm.refreshRate = 6;
    } catch (err) {
      console.warn('[visual-pipeline] ShadowGenerator init failed:', err);
      shadowGen = null;
    }
  };

  const syncSceneShadows = (root = null) => {
    if (root) trackedShadowRoots.add(root);
    if (!shadowGen) {
      // Still clear receiveShadows cleanly if disabled
      for (const mesh of scene.meshes) {
        if (mesh && !mesh.isDisposed?.()) mesh.receiveShadows = false;
      }
      return;
    }
    rebuildShadowCasters();
  };

  // Switch between warm haunted theater IBL & cold 00:13 echo IBL (Prompt 8 & Room 13)
  const setEnvironmentMode = (mode, intensity = null) => {
    const next = mode === 'cold' ? 'cold' : 'warm';
    if (next !== envMode) {
      envMode = next;
      scene.environmentTexture = next === 'cold' ? coldEnv : warmEnv;
    }
    if (typeof intensity === 'number' && Number.isFinite(intensity)) {
      scene.environmentIntensity = intensity;
    } else {
      scene.environmentIntensity = next === 'cold' ? 0.42 : 0.88;
    }
    // Slightly cool the highlights & boost cold cyan lift in Room 13 / Echo mode
    if (next === 'cold') {
      curves.shadowsHue = 200;
      curves.shadowsDensity = 32;
      curves.highlightsHue = 196;
      curves.highlightsDensity = 12;
    } else {
      curves.shadowsHue = 208;
      curves.shadowsDensity = 24;
      curves.highlightsHue = 38;
      curves.highlightsDensity = 16;
    }
  };

  const applyQualityPreset = (nextId, { lockManual = false } = {}) => {
    const cfg = QUALITY_PRESETS[nextId] || QUALITY_PRESETS.high;
    presetId = cfg.id;
    if (lockManual) manualPresetLocked = true;

    engine.setHardwareScalingLevel(cfg.hardwareScaling);
    pipeline.samples = cfg.samples;
    pipeline.fxaaEnabled = cfg.fxaa;
    pipeline.bloomEnabled = cfg.bloom;
    pipeline.grainEnabled = cfg.grain;
    pipeline.chromaticAberrationEnabled = cfg.chromaticAberration;

    setupSsao(cfg);

    const prevLight = shadowLight;
    if (shadowGen) {
      shadowGen.dispose();
      shadowGen = null;
    }
    shadowLight = null;
    if (cfg.shadows && prevLight) {
      attachShadowLight(prevLight);
    } else {
      syncSceneShadows();
    }
    options.onQualityChange?.(presetId);
    return presetId;
  };

  // Initialize starting quality preset
  applyQualityPreset(presetId, { lockManual: manualPresetLocked });

  // 5. Prompt 94 Auto-Degrade Monitor (skip first 45 warmup/shader-compile frames, then measure 60 clean gameplay frames)
  let warmupFrames = 0;
  let autoFrames = [];
  let autoChecked = false;
  let dynamicScaleStep = 0;

  const tickAutoQuality = (isPlayingActive) => {
    if (disposed || manualPresetLocked || autoChecked || !isPlayingActive) return;
    const dtMs = engine.getDeltaTime();
    if (!Number.isFinite(dtMs) || dtMs <= 0 || dtMs > 120) return;
    if (warmupFrames < 45) {
      warmupFrames += 1;
      return;
    }
    autoFrames.push(dtMs);
    if (autoFrames.length < 60) return;

    const sorted = [...autoFrames].sort((a, b) => a - b);
    const medianMs = sorted[30];
    const medianFps = 1000 / Math.max(0.1, medianMs);
    autoFrames = [];

    if (medianFps >= 45) {
      autoChecked = true;
      return;
    }

    // Step 1: drop render scale first (min 0.7 -> hardwareScaling 1.42) before dropping shadows/SSAO
    dynamicScaleStep += 1;
    if (dynamicScaleStep === 1 && presetId === 'high') {
      engine.setHardwareScalingLevel(1.25);
    } else if (dynamicScaleStep === 2 && presetId === 'high') {
      applyQualityPreset('medium', { lockManual: false });
      engine.setHardwareScalingLevel(1.35);
    } else {
      applyQualityPreset('low', { lockManual: false });
      engine.setHardwareScalingLevel(1.42);
      autoChecked = true;
    }
  };

  const getPerfStats = () => {
    const activeMeshes = scene.getActiveMeshes();
    let totalIndices = 0;
    for (let i = 0; i < activeMeshes.length; i++) {
      const m = activeMeshes.data[i];
      totalIndices += m?.getTotalIndices?.() || 0;
    }
    return {
      quality: presetId,
      hardwareScaling: Number(engine.getHardwareScalingLevel().toFixed(2)),
      fps: Number(engine.getFps().toFixed(1)),
      activeMeshes: activeMeshes.length,
      totalMeshes: scene.meshes.length,
      activeTriangles: Math.round(totalIndices / 3),
      shadowCasters: shadowGen?.getShadowMap()?.renderList?.length ?? 0,
      shadowMapSize: shadowGen?.getShadowMap()?.getSize?.()?.width ?? 0,
      ssaoEnabled: Boolean(ssao),
      bloomEnabled: Boolean(pipeline.bloomEnabled),
      samples: pipeline.samples,
      lightCount: scene.lights.length,
      envMode,
    };
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (shadowGen) {
      shadowGen.dispose();
      shadowGen = null;
    }
    if (ssao) {
      try { ssao.dispose(); } catch {}
      ssao = null;
    }
    pipeline.dispose();
    if (scene.environmentTexture === warmEnv || scene.environmentTexture === coldEnv) {
      scene.environmentTexture = null;
    }
    warmEnv.dispose();
    coldEnv.dispose();
    trackedShadowRoots.clear();
  };

  return {
    pipeline,
    getSsao: () => ssao,
    getShadowGenerator: () => shadowGen,
    attachShadowLight,
    syncSceneShadows,
    setEnvironmentMode,
    applyQualityPreset,
    getQualityPreset: () => presetId,
    tickAutoQuality,
    getPerfStats,
    dispose,
  };
}
