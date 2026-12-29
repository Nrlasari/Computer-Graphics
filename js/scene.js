import * as THREE from "three";
import { createObjects } from "./objects.js";

const FLOOR_WIDTH = 12;
const FLOOR_DEPTH = 10;
const BUILDING_WIDTH = 10.6;
const BUILDING_DEPTH = 8.2;
const WALL_HEIGHT = 2.8;
const POST_HEIGHT = 4.5;

function addBox(parent, name, size, position, material) {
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

function createBuilding(wallMaterial) {
  const building = new THREE.Group();
  building.name = "Pos Ronda";

  const postMaterial = new THREE.MeshStandardMaterial({
    color: "#55351f",
    roughness: 0.82,
  });
  const postX = BUILDING_WIDTH / 2 - 0.18;
  const postZ = BUILDING_DEPTH / 2 - 0.18;

  for (const x of [-postX, postX]) {
    for (const z of [-postZ, postZ]) {
      addBox(
        building,
        "Tiang penyangga",
        [0.3, POST_HEIGHT, 0.3],
        [x, POST_HEIGHT / 2, z],
        postMaterial,
      );
    }
  }

  addBox(
    building,
    "Dinding belakang",
    [BUILDING_WIDTH, WALL_HEIGHT, 0.18],
    [0, WALL_HEIGHT / 2, -BUILDING_DEPTH / 2 + 0.09],
    wallMaterial,
  );
  for (const x of [-BUILDING_WIDTH / 2 + 0.09, BUILDING_WIDTH / 2 - 0.09]) {
    addBox(
      building,
      "Dinding samping",
      [0.18, WALL_HEIGHT, BUILDING_DEPTH],
      [x, WALL_HEIGHT / 2, 0],
      wallMaterial,
    );
  }

  const roof = new THREE.Group();
  roof.name = "Atap Pos Ronda";
  const roofMaterial = new THREE.MeshStandardMaterial({
    color: "#70442b",
    roughness: 0.88,
  });
  const halfDepth = BUILDING_DEPTH / 2 + 0.35;
  const rise = 1.4;
  const slopeLength = Math.sqrt(halfDepth ** 2 + rise ** 2);
  const roofAngle = Math.atan(rise / halfDepth);

  for (const side of [-1, 1]) {
    const panel = addBox(
      roof,
      "Bidang atap",
      [BUILDING_WIDTH + 0.6, 0.18, slopeLength],
      [0, POST_HEIGHT + rise / 2, side * halfDepth / 2],
      roofMaterial,
    );
    panel.rotation.x = side * roofAngle;
  }
  addBox(
    roof,
    "Bubungan atap",
    [BUILDING_WIDTH + 0.7, 0.2, 0.24],
    [0, POST_HEIGHT + rise, 0],
    postMaterial,
  );
  building.add(roof);

  return building;
}

function createFence() {
  const fence = new THREE.Group();
  fence.name = "Pagar Pembatas";
  const fenceMaterial = new THREE.MeshStandardMaterial({
    color: "#765032",
    roughness: 0.86,
  });
  const frontZ = FLOOR_DEPTH / 2 - 0.35;
  const sideX = FLOOR_WIDTH / 2 - 0.35;

  for (const side of [-1, 1]) {
    const startX = side * 3.65;
    const endX = side * 5.55;
    const centerX = (startX + endX) / 2;
    const segmentWidth = Math.abs(endX - startX);
    for (const y of [0.55, 1.05]) {
      addBox(
        fence,
        "Palang pagar depan",
        [segmentWidth, 0.12, 0.12],
        [centerX, y, frontZ],
        fenceMaterial,
      );
    }
    for (const x of [startX, centerX, endX]) {
      addBox(fence, "Tiang pagar depan", [0.14, 1.15, 0.14], [x, 0.575, frontZ], fenceMaterial);
    }
  }

  for (const side of [-1, 1]) {
    for (const y of [0.55, 1.05]) {
      addBox(
        fence,
        "Palang pagar samping",
        [0.12, 0.12, FLOOR_DEPTH / 2],
        [side * sideX, y, 0.15],
        fenceMaterial,
      );
    }
    for (const z of [-2.3, 0, 2.45]) {
      addBox(
        fence,
        "Tiang pagar samping",
        [0.14, 1.15, 0.14],
        [side * sideX, 0.575, z],
        fenceMaterial,
      );
    }
  }

  return fence;
}

function createGrassGround() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D tidak tersedia untuk tekstur rumput.");

  context.fillStyle = "#668b50";
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let index = 0; index < 1800; index += 1) {
    const x = (index * 137.5) % canvas.width;
    const y = (index * 83.3) % canvas.height;
    context.strokeStyle = index % 3 === 0 ? "#88a968" : "#4d7540";
    context.globalAlpha = 0.18 + (index % 5) * 0.04;
    context.lineWidth = 1 + (index % 2);
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + ((index % 5) - 2), y - 3 - (index % 4));
    context.stroke();
  }
  context.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(150, 150);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 300),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.96 }),
  );
  ground.name = "Tanah berumput";
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.06;
  ground.receiveShadow = true;
  return ground;
}

function createTree() {
  const tree = new THREE.Group();
  tree.name = "Pohon";
  tree.position.set(-8, 0, 2.2);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.48, 2.7, 10),
    new THREE.MeshStandardMaterial({ color: "#70442b", roughness: 0.9 }),
  );
  trunk.position.y = 1.35;
  trunk.castShadow = true;
  tree.add(trunk);

  const foliageColors = ["#477b42", "#568b49", "#669653"];
  const foliage = [
    [1.65, 2.5, 2.9],
    [1.25, 2, 3.8],
    [0.82, 1.5, 4.65],
  ];
  foliage.forEach(([radius, height, y], index) => {
    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 9),
      new THREE.MeshStandardMaterial({ color: foliageColors[index], roughness: 0.88 }),
    );
    leaves.position.y = y;
    leaves.castShadow = true;
    tree.add(leaves);
  });

  return tree;
}

function createPlanter() {
  const planter = new THREE.Group();
  planter.name = "Pot tanaman";
  planter.position.set(6.7, 0, 2.8);

  const potMaterial = new THREE.MeshStandardMaterial({ color: "#a85f3e", roughness: 0.82 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.36, 0.62, 16), potMaterial);
  pot.position.y = 0.31;
  pot.castShadow = true;
  pot.receiveShadow = true;
  planter.add(pot);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.43, 0.43, 0.06, 16),
    new THREE.MeshStandardMaterial({ color: "#493421", roughness: 1 }),
  );
  soil.position.y = 0.63;
  planter.add(soil);

  const plantMaterial = new THREE.MeshStandardMaterial({ color: "#4d8142", roughness: 0.9 });
  for (let index = 0; index < 5; index += 1) {
    const angle = (index / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.78, 7), plantMaterial);
    leaf.position.set(Math.cos(angle) * 0.2, 1.05, Math.sin(angle) * 0.2);
    leaf.rotation.z = Math.cos(angle) * 0.3;
    leaf.rotation.x = -Math.sin(angle) * 0.3;
    leaf.castShadow = true;
    planter.add(leaf);
  }

  return planter;
}

function createMoon() {
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1.25, 24, 16),
    new THREE.MeshBasicMaterial({ color: "#fff1c8" }),
  );
  moon.name = "Bulan";
  moon.position.set(-5, 5, -20);
  moon.visible = false;
  moon.userData.excludeFromShading = true;
  return moon;
}

function createStars() {
  const stars = new THREE.Group();
  stars.name = "Bintang";
  stars.visible = false;
  stars.userData.excludeFromShading = true;

  const material = new THREE.MeshBasicMaterial({ color: "#fff2d1" });
  const positions = [
    [-12, 7, -30],
    [-3, 9, -34],
    [0, 8, -30],
    [-8, 6, -25],
    [-15, 10, -35],
    [-1, 11, -40],
    [-20, 9, -45],
    [-6, 12, -45],
  ];

  positions.forEach(([x, y, z], index) => {
    const star = new THREE.Mesh(
      new THREE.SphereGeometry(index % 3 === 0 ? 0.14 : 0.1, 8, 6),
      material,
    );
    star.position.set(x, y, z);
    stars.add(star);
  });

  return stars;
}

function createNameSign() {
  const sign = new THREE.Group();
  sign.name = "Papan nama POS RONDA";

  const boardMaterial = new THREE.MeshStandardMaterial({ color: "#573822", roughness: 0.78 });
  addBox(sign, "Papan nama", [2.8, 0.72, 0.12], [0, 4.32, 4.58], boardMaterial);
  for (const x of [-1.05, 1.05]) {
    addBox(sign, "Penyangga papan nama", [0.1, 0.4, 0.1], [x, 3.88, 4.52], boardMaterial);
  }

  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D tidak tersedia untuk papan nama.");
  context.fillStyle = "#573822";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "#d4b77e";
  context.lineWidth = 12;
  context.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
  context.fillStyle = "#fff0cd";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "bold 112px Arial";
  context.fillText("POS RONDA", canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(2.62, 0.58),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.8, side: THREE.DoubleSide }),
  );
  label.name = "Tulisan POS RONDA";
  label.position.set(0, 4.32, 4.646);
  sign.add(label);

  return sign;
}

function createFloorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D tidak tersedia untuk tekstur lantai.");

  context.fillStyle = "#795638";
  context.fillRect(0, 0, canvas.width, canvas.height);

  const plankHeight = 128;
  for (let row = 0; row < 8; row += 1) {
    const y = row * plankHeight;
    const offset = row % 2 === 0 ? 0 : 128;

    context.fillStyle = row % 2 === 0 ? "#896342" : "#795638";
    context.fillRect(0, y, canvas.width, plankHeight);
    context.strokeStyle = "rgba(45, 28, 16, 0.48)";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(0, y + plankHeight);
    context.lineTo(canvas.width, y + plankHeight);
    context.stroke();

    for (let x = offset; x < canvas.width; x += 256) {
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x, y + plankHeight);
      context.stroke();
    }

    context.strokeStyle = "rgba(232, 191, 137, 0.13)";
    context.lineWidth = 2;
    for (let grain = 0; grain < 7; grain += 1) {
      const grainY = y + 15 + grain * 17;
      context.beginPath();
      context.moveTo(0, grainY);
      context.bezierCurveTo(280, grainY - 5, 680, grainY + 6, 1024, grainY - 2);
      context.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

function createWallTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D tidak tersedia untuk tekstur dinding.");

  context.fillStyle = "#d8c6a9";
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let index = 0; index < 1800; index += 1) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const alpha = Math.random() * 0.07;
    context.fillStyle = index % 2 === 0
      ? `rgba(255, 247, 229, ${alpha})`
      : `rgba(112, 82, 52, ${alpha})`;
    context.fillRect(x, y, 2 + Math.random() * 10, 1 + Math.random() * 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

export function createRoomScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#b7c8cd");

  // Tekstur lantai dan dinding dibuat dari canvas agar tidak bergantung aset eksternal.
  const floorMaterial = new THREE.MeshStandardMaterial({
    map: createFloorTexture(),
    roughness: 0.82,
  });
  const wallMaterial = new THREE.MeshStandardMaterial({
    map: createWallTexture(),
    roughness: 0.95,
  });

  scene.add(createGrassGround());
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(FLOOR_WIDTH, FLOOR_DEPTH),
    floorMaterial,
  );
  floor.name = "Lantai";
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  scene.add(floor);

  scene.add(createBuilding(wallMaterial));
  scene.add(createFence());
  scene.add(createTree());
  scene.add(createPlanter());
  scene.add(createMoon());
  scene.add(createStars());
  scene.add(createNameSign());
  const objects = createObjects();
  scene.userData.selectableObjects = objects;
  for (const object of objects) {
    scene.add(object);
  }

  return scene;
}
