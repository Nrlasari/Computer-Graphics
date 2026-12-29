import { reportStatus } from "./ui.js";

const SCREEN_COLORS = ["#173b49", "#39734d", "#8a3d45", "#d0a23a", "#453c81"];

export function createInteractions(objects, lighting) {
  const kentongan = objects.find((object) => object.name === "Kentongan");
  const television = objects.find((object) => object.name === "TV Tabung");
  const petromax = objects.find((object) => object.name === "Lampu Petromaks");
  if (!kentongan || !television || !petromax) {
    throw new Error("Objek interaktif wajib tidak ditemukan.");
  }

  const screen = television.userData.screen;
  const flame = petromax.userData.flame;
  let audioContext = null;
  let shakeTime = 0;
  let screenIndex = 0;
  let lanternEnabled = true;
  const kentonganRotation = kentongan.rotation.z;

  function playKentonganSound() {
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) {
      reportStatus("Web Audio API tidak didukung browser ini.");
      return;
    }

    audioContext ??= new AudioContextConstructor();
    audioContext.resume().then(() => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(190, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(95, audioContext.currentTime + 0.18);
      gain.gain.setValueAtTime(0.35, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.22);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.23);
    }).catch((error) => {
      reportStatus(`Audio kentongan gagal: ${error.message}`);
    });
  }

  function activate(object) {
    if (object === kentongan) {
      shakeTime = 0.45;
      playKentonganSound();
      reportStatus("Kentongan berbunyi.");
    } else if (object === petromax) {
      lanternEnabled = !lanternEnabled;
      flame.visible = lanternEnabled;
      lighting.setLanternEnabled(lanternEnabled);
      reportStatus(`Petromaks ${lanternEnabled ? "menyala" : "mati"}.`);
    } else if (object === television) {
      screenIndex = (screenIndex + 1) % SCREEN_COLORS.length;
      screen.material.color.set(SCREEN_COLORS[screenIndex]);
      screen.material.emissive.set(SCREEN_COLORS[screenIndex]);
      reportStatus("Warna layar TV diganti.");
    }
  }

  function update(deltaSeconds) {
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - deltaSeconds);
      const progress = shakeTime / 0.45;
      kentongan.rotation.z = kentonganRotation + Math.sin((0.45 - shakeTime) * 55) * 0.12 * progress;
    } else {
      kentongan.rotation.z = kentonganRotation;
    }
  }

  return { activate, update };
}
