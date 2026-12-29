import * as THREE from "three";
import { TransformControls } from "three/addons/controls/TransformControls.js";
import { updateSelectedName } from "./ui.js";

const AXES = ["x", "y", "z"];

export function createTransform(scene, camera, domElement, orbitControls, objects) {
  const gizmo = new TransformControls(camera, domElement);
  const helper = gizmo.getHelper();
  helper.userData.excludeFromShading = true;
  scene.add(helper);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const initialTransforms = new Map(
    objects.map((object) => [
      object,
      {
        position: object.position.clone(),
        rotation: object.rotation.clone(),
        scale: object.scale.clone(),
      },
    ]),
  );
  let selected = null;
  let pointerStart = null;
  let onObjectClick = () => {};

  gizmo.addEventListener("dragging-changed", (event) => {
    orbitControls.enabled = !event.value;
  });

  function selectObject(object) {
    selected = object;
    gizmo.detach();
    if (selected) gizmo.attach(selected);
    updateSelectedName(selected?.name);
    document.querySelectorAll("[data-object]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.object === selected?.name);
    });
  }

  document.querySelectorAll("[data-object]").forEach((button) => {
    button.addEventListener("click", () => {
      const object = objects.find((candidate) => candidate.name === button.dataset.object);
      if (object) selectObject(object);
    });
  });

  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      gizmo.setMode(button.dataset.mode);
      document.querySelectorAll("[data-mode]").forEach((modeButton) => {
        modeButton.classList.toggle("is-active", modeButton === button);
      });
    });
  });

  // Tombol sumbu mengubah transformasi lokal objek terpilih dengan langkah kecil.
  document.querySelectorAll("[data-axis][data-step]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!selected) return;
      const axis = button.dataset.axis;
      const step = Number(button.dataset.step);
      if (!AXES.includes(axis) || !Number.isFinite(step)) return;

      switch (gizmo.getMode()) {
        case "translate":
          selected.position[axis] += step * 0.25;
          break;
        case "rotate":
          selected.rotation[axis] += step * Math.PI / 12;
          break;
        case "scale":
          selected.scale[axis] = Math.max(0.1, selected.scale[axis] + step * 0.1);
          break;
        default:
          break;
      }
    });
  });

  document.querySelector("#reset-object")?.addEventListener("click", () => {
    if (!selected) return;
    const initial = initialTransforms.get(selected);
    selected.position.copy(initial.position);
    selected.rotation.copy(initial.rotation);
    selected.scale.copy(initial.scale);
  });

  domElement.addEventListener("pointerdown", (event) => {
    pointerStart = { x: event.clientX, y: event.clientY };
  });
  domElement.addEventListener("pointerup", (event) => {
    if (!pointerStart || gizmo.dragging) return;
    const distance = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
    pointerStart = null;
    if (distance > 5) return;

    const bounds = domElement.getBoundingClientRect();
    pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(objects, true)[0];
    if (!hit) {
      selectObject(null);
      return;
    }

    let root = hit.object;
    while (root.parent && !objects.includes(root)) root = root.parent;
    if (objects.includes(root)) {
      selectObject(root);
      onObjectClick(root);
    }
  });

  return {
    selectObject,
    setObjectClickHandler(handler) {
      onObjectClick = handler;
    },
  };
}
