import * as THREE from "three";

function createMaterial(material, mode, wireframe) {
  const common = {
    color: material.color?.clone() ?? new THREE.Color("#ffffff"),
    map: material.map,
    alphaMap: material.alphaMap,
    transparent: material.transparent,
    opacity: material.opacity,
    side: material.side,
    vertexColors: material.vertexColors,
    wireframe,
    alphaTest: material.alphaTest,
    depthWrite: material.depthWrite,
    emissive: material.emissive?.clone(),
    emissiveMap: material.emissiveMap,
    emissiveIntensity: material.emissiveIntensity,
  };
  Object.keys(common).forEach((key) => {
    if (common[key] === undefined) delete common[key];
  });

  let replacement;
  switch (mode) {
    case "flat":
      replacement = new THREE.MeshStandardMaterial({
        ...common,
        roughness: material.roughness ?? 0.8,
        metalness: material.metalness ?? 0,
        flatShading: true,
      });
      break;
    case "lambert":
      replacement = new THREE.MeshLambertMaterial(common);
      break;
    case "phong":
      replacement = new THREE.MeshPhongMaterial({
        ...common,
        shininess: material.shininess ?? 30,
      });
      break;
    case "standard":
      replacement = new THREE.MeshStandardMaterial({
        ...common,
        roughness: material.roughness ?? 0.8,
        metalness: material.metalness ?? 0,
      });
      break;
    default:
      throw new Error(`Mode shading tidak dikenal: ${mode}`);
  }
  replacement.name = material.name;
  replacement.userData = { ...material.userData };
  return replacement;
}

export function setupShading(scene) {
  let mode = "standard";
  let wireframe = false;

  function apply() {
    const oldMaterials = new Set();
    const updateTree = (node) => {
      if (node.userData.excludeFromShading) return;
      if (node.isMesh) {
        const replace = (material) => {
          oldMaterials.add(material);
          return createMaterial(material, mode, wireframe);
        };
        node.material = Array.isArray(node.material)
          ? node.material.map(replace)
          : replace(node.material);
      }
      node.children.forEach(updateTree);
    };
    scene.children.forEach(updateTree);
    oldMaterials.forEach((material) => material.dispose());
  }

  // Konversi material menjaga warna, tekstur, transparansi, dan wireframe.
  document.querySelector("#shading-mode")?.addEventListener("change", (event) => {
    mode = event.currentTarget.value;
    apply();
  });
  document.querySelector("#wireframe")?.addEventListener("change", (event) => {
    wireframe = event.currentTarget.checked;
    apply();
  });
}
