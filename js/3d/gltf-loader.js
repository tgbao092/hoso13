// Nạp glTF/GLB 2.0 theo kiểu lazy-import để tách chunk khỏi entry đầu và chuẩn hóa PBR không dùng IBL.
import { LoadAssetContainerAsync } from '@babylonjs/core/Loading/sceneLoader';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Material } from '@babylonjs/core/Materials/material';

// Submodule glTF 2.0 tự đăng ký cả GLTF2Loader lẫn plugin .gltf/.glb (không kéo barrel @babylonjs/loaders hay glTF 1.0)
let gltfPluginPromise = null;

function ensureGltf2Loader() {
  if (!gltfPluginPromise) {
    gltfPluginPromise = import('@babylonjs/loaders/glTF/2.0/glTFLoader').catch((err) => {
      gltfPluginPromise = null;
      throw err;
    });
  }
  return gltfPluginPromise;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function isPbrMaterial(mat) {
  return Boolean(mat && ('metallic' in mat || mat.getClassName?.().includes('PBR')));
}

function matchesMaterialList(name, patterns) {
  if (!name || !Array.isArray(patterns) || patterns.length === 0) return false;
  const lower = String(name).toLowerCase();
  return patterns.some((pattern) => {
    if (pattern instanceof RegExp) return pattern.test(name);
    if (typeof pattern === 'string' && pattern.length > 0) {
      return lower.includes(pattern.toLowerCase());
    }
    return false;
  });
}

export async function loadStyledGlb(scene, url, options = {}) {
  const {
    maxLights = 4,
    roughness = 0.9,
    metallic = 0.0,
    rootName = 'glb_root',
    alphaMaskMaterials = null,
    alphaCutOff = 0.35,
  } = options;

  await ensureGltf2Loader();

  const pluginExtension = /\.gltf(\?.*)?$/i.test(url) ? '.gltf' : '.glb';
  const container = await LoadAssetContainerAsync(url, scene, { pluginExtension });

  if (scene.isDisposed) {
    container.dispose();
    throw new Error('Scene disposed while loading GLB');
  }

  container.addAllToScene();

  const root = new TransformNode(rootName, scene);
  root.rotationQuaternion = null;

  // Bọc __root__ dưới TransformNode dùng Euler (.rotation.y), giữ nguyên quaternion & scaling handedness của glTF
  const attachedRootNodes = [...container.rootNodes];
  for (const node of attachedRootNodes) {
    node.parent = root;
  }

  const clampedDefaultRoughness = clamp(roughness, 0.85, 0.95);
  for (const mat of container.materials) {
    if (!isPbrMaterial(mat)) continue;
    mat.metallic = metallic;
    mat.roughness =
      typeof mat.roughness === 'number' && Number.isFinite(mat.roughness)
        ? clamp(mat.roughness, 0.85, 0.95)
        : clampedDefaultRoughness;
    mat.maxSimultaneousLights = maxLights;
    mat.disableLighting = false;

    if (matchesMaterialList(mat.name, alphaMaskMaterials)) {
      mat.transparencyMode = Material.MATERIAL_ALPHATEST;
      mat.alphaCutOff = alphaCutOff;
      mat.needDepthPrePass = false;
    }
  }

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    for (const group of container.animationGroups) {
      group.stop();
    }
    for (const node of new Set([...attachedRootNodes, ...container.rootNodes])) {
      if (node && !node.isDisposed?.()) {
        node.parent = null;
      }
    }
    container.removeAllFromScene();
    container.dispose();
    if (!root.isDisposed?.()) {
      root.dispose();
    }
  };

  return {
    root,
    container,
    meshes: container.meshes,
    animationGroups: container.animationGroups,
    dispose,
  };
}
