import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const LOOK_AT = new THREE.Vector3(0, 1.6, 0);
const DEFAULT_POSITION = new THREE.Vector3(15, 12, 20);

export function createCamera(scene, container) {
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100,
  );
  const startingPosition = DEFAULT_POSITION.clone();
  if (window.matchMedia("(max-width: 700px)").matches) {
    startingPosition.set(0, 7.5, 19);
  }
  camera.position.copy(startingPosition);
  camera.lookAt(LOOK_AT);

  const controls = new OrbitControls(camera, container);
  controls.target.copy(LOOK_AT);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 8;
  controls.maxDistance = 45;
  controls.update();
  controls.saveState();

  const roof = scene.getObjectByName("Atap Pos Ronda");
  if (!roof) throw new Error("Atap Pos Ronda tidak ditemukan untuk kontrol tampak atas.");

  function showDefaultView() {
    roof.visible = true;
    camera.position.copy(startingPosition);
    controls.target.copy(LOOK_AT);
    controls.update();
  }

  document.querySelector("#view-front")?.addEventListener("click", () => {
    roof.visible = true;
    camera.position.set(0, 8, 24);
    controls.target.copy(LOOK_AT);
    controls.update();
  });

  document.querySelector("#view-top")?.addEventListener("click", () => {
    roof.visible = false;
    camera.position.set(0, 24, 0.01);
    controls.target.copy(LOOK_AT);
    controls.update();
  });

  document.querySelector("#view-reset")?.addEventListener("click", showDefaultView);

  // OrbitControls mengatur putaran dan zoom kamera dengan mouse atau sentuhan.
  return { camera, controls };
}
