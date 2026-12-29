export function updateSelectedName(name) {
  const label = document.querySelector("#selected-name");
  if (label) label.textContent = name || "Belum ada";
}

export function reportStatus(message) {
  const status = document.querySelector("#interaction-status");
  if (status) status.textContent = message;
}
