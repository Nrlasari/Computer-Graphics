import * as THREE from "three";

function createSkyTexture(isNight) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D tidak tersedia untuk tekstur langit.");

  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  if (isNight) {
    gradient.addColorStop(0, "#09142e");
    gradient.addColorStop(0.48, "#172847");
    gradient.addColorStop(1, "#58677c");
  } else {
    gradient.addColorStop(0, "#4e9edb");
    gradient.addColorStop(0.48, "#83c6ed");
    gradient.addColorStop(1, "#e0f0f3");
  }
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  if (isNight) {
    for (let index = 0; index < 150; index += 1) {
      const x = (index * 191 + 37) % canvas.width;
      const y = (index * 83 + 19) % 238;
      context.globalAlpha = 0.45 + (index % 5) * 0.1;
      context.fillStyle = "#fff4d6";
      context.beginPath();
      context.arc(x, y, index % 11 === 0 ? 1.8 : 1, 0, Math.PI * 2);
      context.fill();
    }

    context.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  return texture;
}

export function createLighting(scene) {
  const hemisphere = new THREE.HemisphereLight("#fff4df", "#71604d", 2.1);
  hemisphere.name = "Cahaya langit";
  scene.add(hemisphere);

  const directional = new THREE.DirectionalLight("#fff0d6", 2.2);
  directional.name = "Cahaya utama";
  directional.position.set(5, 9, 6);
  directional.castShadow = true;
  directional.shadow.mapSize.set(2048, 2048);
  directional.shadow.camera.left = -12;
  directional.shadow.camera.right = 12;
  directional.shadow.camera.top = 12;
  directional.shadow.camera.bottom = -12;
  scene.add(directional);

  const lantern = scene.getObjectByName("Lampu Petromaks");
  if (!lantern) throw new Error("Objek Lampu Petromaks tidak ditemukan untuk cahaya.");
  const moon = scene.getObjectByName("Bulan");
  if (!moon) throw new Error("Objek Bulan tidak ditemukan untuk mode malam.");
  const stars = scene.getObjectByName("Bintang");
  if (!stars) throw new Error("Objek Bintang tidak ditemukan untuk mode malam.");
  const point = new THREE.PointLight("#ffb85c", 2.5, 8, 2);
  point.name = "Cahaya petromaks";
  point.position.set(0, 0.85, 0);
  lantern.add(point);
  lantern.userData.pointLight = point;

  let isNight = false;
  let intensityMultiplier = 1;
  let lanternEnabled = true;
  let customLightColor = null;
  const daySky = createSkyTexture(false);
  const nightSky = createSkyTexture(true);
  const day = {
    background: daySky,
    sky: "#fff4df",
    ground: "#71604d",
    direct: "#fff0d6",
    hemisphereIntensity: 2.1,
    directIntensity: 2.2,
  };
  const night = {
    background: nightSky,
    sky: "#687596",
    ground: "#181522",
    direct: "#8194c7",
    hemisphereIntensity: 0.55,
    directIntensity: 0.4,
  };

  function applyMode() {
    const palette = isNight ? night : day;
    scene.background = palette.background;
    moon.visible = isNight;
    stars.visible = isNight;
    hemisphere.color.set(customLightColor ?? palette.sky);
    hemisphere.groundColor.set(palette.ground);
    const activeColor = customLightColor ?? palette.direct;
    directional.color.set(activeColor);
    hemisphere.intensity = palette.hemisphereIntensity * intensityMultiplier;
    directional.intensity = palette.directIntensity * intensityMultiplier;
    point.visible = lanternEnabled;
    point.intensity = lanternEnabled ? 2.5 * intensityMultiplier : 0;
    const colorInput = document.querySelector("#light-color");
    if (colorInput) colorInput.value = activeColor;
  }

  // Slider mengalikan intensitas dasar yang berubah sesuai mode siang atau malam.
  document.querySelector("#light-intensity")?.addEventListener("input", (event) => {
    intensityMultiplier = Number(event.currentTarget.value);
    applyMode();
    const output = document.querySelector("#light-intensity-value");
    if (output) output.value = `${Math.round(intensityMultiplier * 100)}%`;
  });

  document.querySelector("#light-color")?.addEventListener("input", (event) => {
    const color = event.currentTarget.value;
    customLightColor = color;
    directional.color.set(color);
    hemisphere.color.set(color);
  });

  document.querySelector("#light-mode")?.addEventListener("click", (event) => {
    isNight = !isNight;
    applyMode();
    event.currentTarget.textContent = isNight ? "Mode Siang" : "Mode Malam";
  });

  applyMode();
  return {
    setLanternEnabled(enabled) {
      lanternEnabled = enabled;
      applyMode();
    },
  };
}
