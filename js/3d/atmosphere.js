// Atmospheric volumetric light cones (custom Fresnel GLSL shader), floating dust motes,
// baseboard grime / ceiling dampness decals, sagging catenary cables & Vietnamese surface switches.
import { Effect } from '@babylonjs/core/Materials/effect';
import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { CreateTube } from '@babylonjs/core/Meshes/Builders/tubeBuilder';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { ParticleSystem } from '@babylonjs/core/Particles/particleSystem';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Engine } from '@babylonjs/core/Engines/engine';

let volumetricShaderRegistered = false;

function ensureVolumetricShader() {
  if (volumetricShaderRegistered) return;
  volumetricShaderRegistered = true;

  Effect.ShadersStore.hoso13VolConeVertexShader = `
    precision highp float;
    attribute vec3 position;
    attribute vec3 normal;
    attribute vec2 uv;
    uniform mat4 world;
    uniform mat4 worldViewProjection;
    varying vec3 vWorldPos;
    varying vec3 vWorldNormal;
    varying vec2 vUv;
    void main(void) {
      vec4 wp = world * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vWorldNormal = normalize(mat3(world) * normal);
      vUv = uv;
      gl_Position = worldViewProjection * vec4(position, 1.0);
    }
  `;

  Effect.ShadersStore.hoso13VolConeFragmentShader = `
    precision highp float;
    uniform vec3 uColor;
    uniform float uOpacity;
    uniform float uTime;
    uniform vec3 uCameraPos;
    varying vec3 vWorldPos;
    varying vec3 vWorldNormal;
    varying vec2 vUv;

    void main(void) {
      vec3 viewDir = normalize(uCameraPos - vWorldPos);
      // Soft edge fade: thickest in center of beam, smoothly zero at silhouette edges
      float ndv = abs(dot(normalize(vWorldNormal), viewDir));
      float edgeFade = pow(clamp(ndv, 0.0, 1.0), 1.05);

      // Vertical attenuation: vUv.y = 1 near lamp source, 0 near floor (stays visible through upper/mid beam)
      float topSoft = smoothstep(1.0, 0.86, vUv.y);
      float bottomFade = smoothstep(0.0, 0.42, vUv.y);
      float vertical = topSoft * pow(bottomFade, 0.95);

      // Fast analytic dust shaft striations (8x faster than 2-octave hash noise on Intel Iris Xe)
      float wisp = sin(vUv.x * 18.85 + uTime * 0.28) * cos(vUv.y * 9.42 - uTime * 0.22);
      float dustMod = 0.86 + 0.14 * wisp;

      // Fade out smoothly when camera walks right inside the beam
      float camDist = length(uCameraPos - vWorldPos);
      float nearFade = smoothstep(0.45, 1.45, camDist);

      float alpha = clamp(edgeFade * vertical * dustMod * nearFade * uOpacity, 0.0, 0.65);
      gl_FragColor = vec4(uColor * alpha, alpha);
    }
  `;
}

// Prompt 10: Soft Fresnel-faded volumetric light cone from practical lamps / stage spot / window shafts
export function createVolumetricCone(
  scene,
  {
    name = 'vol_cone',
    parent = null,
    position = { x: 0, y: 2.0, z: 0 },
    topDiameter = 0.32,
    bottomDiameter = 3.2,
    height = 2.6,
    color = '#ffd28c',
    opacity = 0.14,
    rotation = null,
  } = {}
) {
  ensureVolumetricShader();

  const mesh = CreateCylinder(
    name,
    {
      diameterTop: topDiameter,
      diameterBottom: bottomDiameter,
      height,
      tessellation: 28,
      subdivisions: 1,
      hasRings: false,
      cap: 0, // NO_CAP: open-ended cone
    },
    scene
  );
  if (parent) mesh.parent = parent;
  mesh.position.set(position.x, position.y, position.z);
  if (rotation) mesh.rotation.set(rotation.x || 0, rotation.y || 0, rotation.z || 0);
  mesh.isPickable = false;
  mesh.checkCollisions = false;
  mesh.receiveShadows = false;

  const mat = new ShaderMaterial(
    `${name}_mat`,
    scene,
    { vertex: 'hoso13VolCone', fragment: 'hoso13VolCone' },
    {
      attributes: ['position', 'normal', 'uv'],
      uniforms: ['world', 'worldViewProjection', 'uColor', 'uOpacity', 'uTime', 'uCameraPos'],
      needAlphaBlending: true,
    }
  );
  const c3 = typeof color === 'string' ? Color3.FromHexString(color) : color.clone();
  mat.setColor3('uColor', c3);
  mat.setFloat('uOpacity', opacity);
  mat.setFloat('uTime', 0);
  mat.setVector3('uCameraPos', Vector3.Zero());
  mat.backFaceCulling = true;
  mat.disableDepthWrite = true;
  mat.alphaMode = Engine.ALPHA_ADD;
  mesh.material = mat;

  let baseOpacity = opacity;
  let elapsed = 0;
  const obs = scene.onBeforeRenderObservable.add(() => {
    if (mesh.isDisposed?.()) return;
    elapsed += Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
    mat.setFloat('uTime', elapsed);
    const cam = scene.activeCamera;
    if (cam) mat.setVector3('uCameraPos', cam.globalPosition || cam.position);
  });

  return {
    mesh,
    material: mat,
    setOpacity(next) {
      baseOpacity = Math.max(0, next);
      mat.setFloat('uOpacity', baseOpacity);
    },
    setColor(hexOrColor) {
      const nc = typeof hexOrColor === 'string' ? Color3.FromHexString(hexOrColor) : hexOrColor;
      mat.setColor3('uColor', nc);
    },
    dispose() {
      scene.onBeforeRenderObservable.remove(obs);
      mesh.dispose(false, false);
      mat.dispose();
    },
  };
}

// Prompt 70 & 85: Floating dust motes drifting lazily in practical light shafts
export function createRoomDustMotes(
  scene,
  {
    name = 'room_dust',
    emitter = new Vector3(0, 1.8, 0),
    minEmitBox = new Vector3(-2.5, -1.0, -2.5),
    maxEmitBox = new Vector3(2.5, 1.0, 2.5),
    capacity = 90,
    emitRate = 12,
    color1 = new Color4(1.0, 0.90, 0.72, 0.22),
    color2 = new Color4(0.92, 0.80, 0.62, 0.13),
    minSize = 0.006,
    maxSize = 0.015,
    reducedMotion = false,
  } = {}
) {
  const clampedMinSize = Math.min(minSize, 0.009);
  const clampedMaxSize = Math.min(maxSize, 0.016);
  const tex = new DynamicTexture(`${name}_tex`, { width: 64, height: 64 }, scene, true);
  tex.hasAlpha = true;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, 64, 64);
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 248, 232, 0.95)');
  grad.addColorStop(0.35, 'rgba(255, 238, 204, 0.45)');
  grad.addColorStop(1, 'rgba(255, 232, 190, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  tex.update(true);

  const ps = new ParticleSystem(name, capacity, scene);
  ps.particleTexture = tex;
  ps.emitter = emitter;
  ps.minEmitBox = minEmitBox;
  ps.maxEmitBox = maxEmitBox;
  ps.color1 = color1;
  ps.color2 = color2;
  ps.colorDead = new Color4(color2.r, color2.g, color2.b, 0);
  ps.minSize = clampedMinSize;
  ps.maxSize = clampedMaxSize;
  ps.minLifeTime = 4.5;
  ps.maxLifeTime = 9.0;
  ps.emitRate = reducedMotion ? Math.max(4, Math.round(emitRate * 0.35)) : emitRate;
  ps.blendMode = ParticleSystem.BLENDMODE_ADD;
  ps.gravity = new Vector3(0, -0.008, 0);
  ps.direction1 = new Vector3(-0.04, -0.02, -0.04);
  ps.direction2 = new Vector3(0.04, 0.035, 0.04);
  ps.minEmitPower = reducedMotion ? 0.01 : 0.03;
  ps.maxEmitPower = reducedMotion ? 0.02 : 0.08;
  ps.updateSpeed = reducedMotion ? 0.006 : 0.012;
  ps.preWarmCycles = 40;
  ps.preWarmStepOffset = 5;
  ps.start();

  return {
    ps,
    texture: tex,
    dispose() {
      ps.stop();
      ps.dispose(false);
      tex.dispose();
    },
  };
}

// Prompt 39: Realistic catenary-sagging electrical wire or stage cable (never rigid straight lines!)
export function addCatenaryCable(
  scene,
  track,
  name,
  startPos,
  endPos,
  material,
  { sag = 0.22, radius = 0.009, segments = 14, parent = null } = {}
) {
  const path = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = startPos.x + (endPos.x - startPos.x) * t;
    const z = startPos.z + (endPos.z - startPos.z) * t;
    // Parabolic/catenary sag peaking at t=0.5
    const drop = 4 * t * (1 - t) * sag;
    const y = startPos.y + (endPos.y - startPos.y) * t - drop;
    path.push(new Vector3(x, y, z));
  }
  const cable = CreateTube(name, { path, radius, tessellation: 6 }, scene);
  cable.material = material;
  cable.isPickable = false;
  cable.checkCollisions = false;
  return track(cable, parent || undefined);
}

// Prompt 90: Vietnamese old theater/house surface-mounted Bakelite switch box + vertical electrical conduit pipe
export function addVietnameseWallSwitch(
  makeBox,
  prefix,
  pos,
  wallNormalAxis, // 'x+' | 'x-' | 'z+' | 'z-'
  { metalMat, bakeliteMat, brassMat, ceilingY = 3.2 } = {}
) {
  const nx = wallNormalAxis === 'x+' ? 1 : wallNormalAxis === 'x-' ? -1 : 0;
  const nz = wallNormalAxis === 'z+' ? 1 : wallNormalAxis === 'z-' ? -1 : 0;
  const isZWall = nz !== 0;

  // Surface-mounted rectangular aged Bakelite switch box (11cm x 7cm x 3cm)
  const boxSize = isZWall ? { x: 0.075, y: 0.115, z: 0.032 } : { x: 0.032, y: 0.115, z: 0.075 };
  makeBox(`${prefix}_switch_box`, boxSize, { x: pos.x + nx * 0.016, y: pos.y, z: pos.z + nz * 0.016 }, bakeliteMat);

  // Two tiny vintage toggle rockers
  const rockerSize = isZWall ? { x: 0.018, y: 0.026, z: 0.016 } : { x: 0.016, y: 0.026, z: 0.018 };
  for (const dy of [-0.022, 0.022]) {
    makeBox(
      `${prefix}_rocker_${dy > 0 ? 'top' : 'bot'}`,
      rockerSize,
      { x: pos.x + nx * 0.034, y: pos.y + dy, z: pos.z + nz * 0.034 },
      brassMat
    );
  }

  // Vertical exposed metal conduit pipe running up from switch box to ceiling cornice
  const pipeH = Math.max(0.4, ceilingY - (pos.y + 0.06));
  const pipeSize = { x: 0.018, y: pipeH, z: 0.018 };
  makeBox(
    `${prefix}_conduit`,
    pipeSize,
    { x: pos.x + nx * 0.012, y: pos.y + 0.06 + pipeH / 2, z: pos.z + nz * 0.012 },
    metalMat
  );

  // Conduit mounting clamps every 0.65m
  const clampSize = isZWall ? { x: 0.038, y: 0.016, z: 0.024 } : { x: 0.024, y: 0.016, z: 0.038 };
  for (let cy = pos.y + 0.35; cy < ceilingY - 0.15; cy += 0.65) {
    makeBox(`${prefix}_clamp_${Math.round(cy * 10)}`, clampSize, { x: pos.x + nx * 0.012, y: cy, z: pos.z + nz * 0.012 }, metalMat);
  }
}

// Prompt 15 & 90: Soft baseboard grime (30 cm floor-wall transition) & upper ceiling corner dampness decals
export function createGrimeStripTexture(scene, name, { flipY = false, color = [14, 10, 8], maxAlpha = 0.44 } = {}, trackList = null) {
  const tex = new DynamicTexture(name, { width: 256, height: 128 }, scene, true);
  tex.hasAlpha = true;
  tex.wrapU = Texture.WRAP_ADDRESSMODE;
  tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  if (Array.isArray(trackList)) trackList.push(tex);

  const ctx = tex.getContext();
  ctx.clearRect(0, 0, 256, 128);
  const grad = flipY
    ? ctx.createLinearGradient(0, 0, 0, 128)
    : ctx.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, `rgba(${color[0]},${color[1]},${color[2]},${maxAlpha})`);
  grad.addColorStop(0.35, `rgba(${color[0]},${color[1]},${color[2]},${(maxAlpha * 0.45).toFixed(3)})`);
  grad.addColorStop(1, `rgba(${color[0]},${color[1]},${color[2]},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  // Irregular damp/mold water-drip blotches along the strip
  for (let i = 0; i < 18; i++) {
    const bx = ((i * 53 + 17) % 240) + 8;
    const by = flipY ? 18 + (i * 19) % 42 : 110 - ((i * 19) % 42);
    const rx = 14 + (i * 13) % 28;
    const ry = 18 + (i * 11) % 34;
    const rg = ctx.createRadialGradient(bx, by, 2, bx, by, Math.max(rx, ry));
    rg.addColorStop(0, `rgba(${color[0]},${color[1]},${color[2]},${(maxAlpha * 0.45).toFixed(3)})`);
    rg.addColorStop(1, `rgba(${color[0]},${color[1]},${color[2]},0)`);
    ctx.fillStyle = rg;
    ctx.fillRect(bx - rx, by - ry, rx * 2, ry * 2);
  }
  tex.update(true);
  return tex;
}

const sharedContactShadowCache = new WeakMap();

function getSharedContactShadowTexture(scene) {
  let tex = sharedContactShadowCache.get(scene);
  if (tex && !tex.isDisposed?.()) return tex;
  tex = new DynamicTexture('hoso13_shared_contact_shadow_tex', { width: 128, height: 128 }, scene, true);
  tex.hasAlpha = true;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, 128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(6, 5, 4, 0.88)');
  grad.addColorStop(0.58, 'rgba(6, 5, 4, 0.36)');
  grad.addColorStop(1, 'rgba(6, 5, 4, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  tex.update(true);
  sharedContactShadowCache.set(scene, tex);
  scene.onDisposeObservable?.addOnce(() => {
    sharedContactShadowCache.delete(scene);
    tex.dispose();
  });
  return tex;
}

export function addFloorContactShadow(scene, track, makeMaterial, textures, name, pos, width, depth, opacity = 0.58) {
  void textures;
  const tex = getSharedContactShadowTexture(scene);

  const mat = makeMaterial(`${name}_shadow_mat`, '#ffffff', null, [0, 0, 0], Math.min(0.85, opacity), { skipEmissiveBoost: true });
  mat.diffuseTexture = tex;
  mat.useAlphaFromDiffuseTexture = true;
  mat.disableLighting = true;
  mat.disableDepthWrite = true;
  mat.emissiveColor = new Color3(0, 0, 0);

  const plane = CreatePlane(name, { width, height: depth }, scene);
  plane.position.set(pos.x, pos.y ?? 0.006, pos.z);
  plane.rotation.x = Math.PI / 2;
  plane.material = mat;
  plane.isPickable = false;
  plane.checkCollisions = false;
  plane.receiveShadows = false;
  return track(plane);
}
