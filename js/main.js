import * as THREE from "three";
import { createCamera } from "./camera.js";
import { createInteractions } from "./interaction.js";
import { createLighting } from "./lighting.js";
import { createRoomScene } from "./scene.js";
import { setupShading } from "./shading.js";
import { createTransform } from "./transform.js";

const container = document.querySelector("#scene-container");

if (!(container instanceof HTMLElement)) {
  throw new Error("Elemen #scene-container tidak ditemukan.");
}

const scene = createRoomScene();
const { camera, controls } = createCamera(scene, container);
const lighting = createLighting(scene);
setupShading(scene);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.append(renderer.domElement);

const objects = scene.userData.selectableObjects;
const transform = createTransform(scene, camera, container, controls, objects);
const interactions = createInteractions(objects, lighting);
transform.setObjectClickHandler(interactions.activate);

function resizeRenderer() {
  const width = container.clientWidth;
  const height = container.clientHeight;

  if (width === 0 || height === 0) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

window.addEventListener("resize", resizeRenderer);

let previousFrameTime = performance.now();
function render(now = performance.now()) {
  const deltaSeconds = Math.min((now - previousFrameTime) / 1000, 0.05);
  previousFrameTime = now;
  interactions.update(deltaSeconds);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(render);
}

render();
