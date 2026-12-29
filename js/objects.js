import * as THREE from "three";
import { reportStatus } from "./ui.js";

function createWoodTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D tidak tersedia untuk tekstur kayu.");

  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#a8794e");
  gradient.addColorStop(0.5, "#80532f");
  gradient.addColorStop(1, "#684326");
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let line = 0; line < 38; line += 1) {
    const y = line * 7;
    context.strokeStyle = line % 3 === 0 ? "rgba(55, 32, 17, 0.25)" : "rgba(238, 193, 139, 0.12)";
    context.lineWidth = line % 5 === 0 ? 2 : 1;
    context.beginPath();
    context.moveTo(0, y);
    context.bezierCurveTo(150, y - 4, 360, y + 5, 512, y - 2);
    context.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

const woodTexture = createWoodTexture();
const wood = new THREE.MeshStandardMaterial({ color: "#ffffff", map: woodTexture, roughness: 0.8 });
const lightWood = new THREE.MeshStandardMaterial({ color: "#ffffff", map: woodTexture, roughness: 0.76 });
const darkWood = new THREE.MeshStandardMaterial({ color: "#492d1d", roughness: 0.82 });
const metal = new THREE.MeshStandardMaterial({
  color: "#454743",
  metalness: 0.5,
  roughness: 0.42,
});

function box(parent, name, size, position, material) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size[0], size[1], size[2]),
    material,
  );
  mesh.name = name;
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, name, radiusTop, radiusBottom, height, position, material, segments = 20) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
    material,
  );
  mesh.name = name;
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createTable() {
  const table = new THREE.Group();
  table.name = "Meja dengan Papan Catur";

  box(table, "Permukaan meja", [2.4, 0.16, 1.35], [0, 1.05, 0], lightWood);
  box(table, "Rangka depan", [2.1, 0.18, 0.12], [0, 0.9, 0.56], wood);
  box(table, "Rangka belakang", [2.1, 0.18, 0.12], [0, 0.9, -0.56], wood);
  for (const x of [-1.03, 1.03]) {
    box(table, "Rangka samping", [0.12, 0.18, 1.05], [x, 0.9, 0], wood);
    for (const z of [-0.52, 0.52]) {
      box(table, "Kaki meja", [0.16, 0.9, 0.16], [x, 0.45, z], wood);
    }
  }

  // Tekstur CanvasTexture membentuk 64 kotak papan catur tanpa tumpang tindih geometri.
  const chessCanvas = document.createElement("canvas");
  chessCanvas.width = 512;
  chessCanvas.height = 512;
  const chessContext = chessCanvas.getContext("2d");
  if (!chessContext) throw new Error("Canvas 2D tidak tersedia untuk tekstur papan catur.");
  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      chessContext.fillStyle = (row + column) % 2 === 0 ? "#e5d7b8" : "#34251c";
      chessContext.fillRect(column * 64, row * 64, 64, 64);
    }
  }
  const chessTexture = new THREE.CanvasTexture(chessCanvas);
  chessTexture.colorSpace = THREE.SRGBColorSpace;
  const chessBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 0.88),
    new THREE.MeshStandardMaterial({ map: chessTexture, roughness: 0.75 }),
  );
  chessBoard.name = "Papan catur bertekstur";
  chessBoard.rotation.x = -Math.PI / 2;
  chessBoard.position.set(0, 1.142, 0);
  chessBoard.receiveShadow = true;
  table.add(chessBoard);

  return table;
}

function createBench() {
  const bench = new THREE.Group();
  bench.name = "Bangku Panjang";
  bench.position.z = 1.8;

  box(bench, "Dudukan bangku", [2.5, 0.16, 0.48], [0, 0.62, 0], lightWood);
  for (const x of [-1.02, 1.02]) {
    box(bench, "Kaki bangku", [0.16, 0.58, 0.18], [x, 0.29, 0], wood);
  }
  box(bench, "Palang bangku", [2.15, 0.12, 0.12], [0, 0.35, 0], wood);

  return bench;
}

function createKentongan() {
  const kentongan = new THREE.Group();
  kentongan.name = "Kentongan";
  kentongan.position.set(-4.42, 0, 0.65);

  box(kentongan, "Tiang kiri", [0.14, 1.8, 0.14], [-0.58, 0.9, 0], darkWood);
  box(kentongan, "Tiang kanan", [0.14, 1.8, 0.14], [0.58, 0.9, 0], darkWood);
  box(kentongan, "Palang atas", [1.32, 0.14, 0.16], [0, 1.74, 0], darkWood);
  const body = cylinder(
    kentongan,
    "Badan kentongan",
    0.17,
    0.17,
    1.35,
    [0, 1.32, 0],
    lightWood,
    24,
  );
  body.rotation.z = Math.PI / 2;

  const mallet = box(
    kentongan,
    "Pemukul kentongan",
    [0.09, 0.52, 0.09],
    [0.72, 1.27, 0.12],
    wood,
  );
  mallet.rotation.z = -0.25;

  return kentongan;
}

function createTelevision() {
  const television = new THREE.Group();
  television.name = "TV Tabung";
  television.position.set(2.85, 0, -3.2);

  const casing = new THREE.MeshStandardMaterial({ color: "#343330", roughness: 0.6 });
  const screenMaterial = new THREE.MeshStandardMaterial({
    color: "#172d36",
    emissive: "#071820",
    emissiveIntensity: 0.3,
    roughness: 0.25,
  });

  // Meja TV berada dalam grup TV agar seluruh set dapat dipilih sebagai satu benda.
  box(television, "Permukaan meja TV", [2.15, 0.12, 1.3], [0, 0.47, 0], lightWood);
  for (const x of [-0.88, 0.88]) {
    for (const z of [-0.48, 0.48]) {
      box(television, "Kaki meja TV", [0.14, 0.47, 0.14], [x, 0.235, z], wood);
    }
  }

  box(television, "Bodi TV", [1.55, 1.22, 0.9], [0, 1.28, 0], casing);
  box(television, "Bingkai layar", [1.14, 0.88, 0.11], [-0.12, 1.32, 0.5], darkWood);
  const screen = box(
    television,
    "Layar TV",
    [0.98, 0.72, 0.035],
    [-0.12, 1.32, 0.57],
    screenMaterial,
  );
  television.userData.screen = screen;
  cylinder(television, "Knob kiri TV", 0.075, 0.075, 0.08, [0.61, 1.5, 0.5], metal).rotation.x = Math.PI / 2;
  cylinder(television, "Knob kanan TV", 0.075, 0.075, 0.08, [0.61, 1.25, 0.5], metal).rotation.x = Math.PI / 2;
  box(television, "Kaki kiri TV", [0.32, 0.14, 0.42], [-0.42, 0.6, 0], casing);
  box(television, "Kaki kanan TV", [0.32, 0.14, 0.42], [0.42, 0.6, 0], casing);

  return television;
}

function createThermos() {
  const thermos = new THREE.Group();
  thermos.name = "Termos";
  thermos.position.set(0.98, 1.14, -0.32);

  const red = new THREE.MeshStandardMaterial({ color: "#a9382c", roughness: 0.35 });
  cylinder(thermos, "Badan termos", 0.19, 0.19, 0.62, [0, 0.31, 0], red, 28);
  cylinder(thermos, "Leher termos", 0.13, 0.13, 0.12, [0, 0.66, 0], metal);
  cylinder(thermos, "Tutup termos", 0.17, 0.17, 0.15, [0, 0.79, 0], darkWood);
  cylinder(thermos, "Alas termos", 0.2, 0.2, 0.06, [0, 0.04, 0], metal, 28);

  return thermos;
}

function createPetromax() {
  const petromax = new THREE.Group();
  petromax.name = "Lampu Petromaks";
  petromax.position.set(-0.98, 1.14, -0.32);

  const brass = new THREE.MeshStandardMaterial({
    color: "#a47b3c",
    metalness: 0.62,
    roughness: 0.34,
  });
  const glass = new THREE.MeshStandardMaterial({
    color: "#c5e0dc",
    transparent: true,
    opacity: 0.3,
    roughness: 0.12,
    side: THREE.DoubleSide,
  });
  const flameMaterial = new THREE.MeshStandardMaterial({
    color: "#ffb43d",
    emissive: "#ff6d13",
    emissiveIntensity: 0.8,
  });

  cylinder(petromax, "Tangki petromaks", 0.24, 0.3, 0.32, [0, 0.18, 0], brass);
  cylinder(petromax, "Leher petromaks", 0.08, 0.13, 0.16, [0, 0.42, 0], brass);
  cylinder(petromax, "Rumah kaca", 0.18, 0.2, 0.48, [0, 0.74, 0], glass, 24);
  cylinder(petromax, "Tudung petromaks", 0.12, 0.34, 0.16, [0, 1.06, 0], brass);
  cylinder(petromax, "Kaki petromaks", 0.2, 0.24, 0.08, [0, 0.02, 0], brass);
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.07, 0.23, 16),
    flameMaterial,
  );
  flame.name = "Api petromaks";
  flame.position.set(0, 0.72, 0);
  petromax.add(flame);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 8, 24, Math.PI), brass);
  handle.name = "Pegangan petromaks";
  handle.position.set(0, 1.13, 0);
  handle.rotation.z = Math.PI;
  petromax.add(handle);

  petromax.userData.flame = flame;
  return petromax;
}

function createRondaPoster(name, imagePath, xPosition) {
  const photoSlotSize = 1.36;
  const frameBorder = 0.07;
  const frameSize = photoSlotSize + frameBorder * 2;
  const poster = new THREE.Group();
  poster.name = name;
  poster.position.set(xPosition, 1.7, -3.76);

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: "#80532f",
    roughness: 0.78,
  });
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(frameSize, frameSize, 0.08),
    frameMaterial,
  );
  backing.name = "Papan bingkai poster";
  backing.castShadow = true;
  backing.receiveShadow = true;
  poster.add(backing);

  const photoMaterial = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    emissive: "#ffffff",
    emissiveIntensity: 0.7,
    side: THREE.DoubleSide,
  });
  const photo = new THREE.Mesh(
    new THREE.PlaneGeometry(photoSlotSize, photoSlotSize),
    photoMaterial,
  );
  photo.name = "Foto kelompok";
  photo.position.z = 0.05;
  poster.add(photo);

  const frameParts = [
    new THREE.Mesh(
      new THREE.BoxGeometry(frameSize, frameBorder, 0.08),
      frameMaterial,
    ),
    new THREE.Mesh(
      new THREE.BoxGeometry(frameSize, frameBorder, 0.08),
      frameMaterial,
    ),
    new THREE.Mesh(
      new THREE.BoxGeometry(frameBorder, photoSlotSize, 0.08),
      frameMaterial,
    ),
    new THREE.Mesh(
      new THREE.BoxGeometry(frameBorder, photoSlotSize, 0.08),
      frameMaterial,
    ),
  ];
  frameParts.forEach((part, index) => {
    part.name = "Lis bingkai";
    part.position.set(
      index === 2 ? -photoSlotSize / 2 - frameBorder / 2
        : index === 3 ? photoSlotSize / 2 + frameBorder / 2 : 0,
      index === 0 ? photoSlotSize / 2 + frameBorder / 2
        : index === 1 ? -photoSlotSize / 2 - frameBorder / 2 : 0,
      0.055,
    );
    part.castShadow = true;
    poster.add(part);
  });

  // TextureLoader memakai path relatif; sRGB menjaga warna foto dan emissiveMap membantu visibilitas malam.
  new THREE.TextureLoader().load(
    imagePath,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      const ratio = texture.image.width / texture.image.height;
      const width = Math.min(photoSlotSize, photoSlotSize * ratio);
      const height = width / ratio;
      photo.geometry.dispose();
      photo.geometry = new THREE.PlaneGeometry(width, height);
      photoMaterial.map = texture;
      photoMaterial.emissiveMap = texture;
      photoMaterial.needsUpdate = true;
    },
    undefined,
    () => reportStatus(`Foto poster gagal dimuat dari ${imagePath}.`),
  );

  return poster;
}

export function createObjects() {
  return [
    createKentongan(),
    createTable(),
    createBench(),
    createTelevision(),
    createThermos(),
    createPetromax(),
    createRondaPoster("Poster Jadwal Ronda", "./assets/foto-kelompok.jpg", -2.55),
    createRondaPoster("Poster Foto Rekan", "./assets/foto-kelompok2.jpg", 4.5),
  ];
}
