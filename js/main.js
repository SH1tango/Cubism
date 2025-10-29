import { drawNet } from "./net2d.js";
import { renderCubeFromMaterials } from "./cube3d.js";
import { buildRound } from "./game.js";
import { NET_LAYOUTS, normaliseLayout } from "./nets.js";

const svg = document.getElementById("net");
const choicesWrap = document.getElementById("choices");
const statusEl = document.getElementById("status");
const nextBtn = document.getElementById("next");

let seed = Math.floor(Math.random() * 1e9);
let round;

// accept older rounds that returned an array
function arrayToFaceMap(arr){
  if (!arr) return null;
  const faces = ["U","D","L","R","F","B"];
  const m = {};
  faces.forEach((f,i)=> m[f] = arr[i]);
  return m;
}

function pickLayout(seed){
  const raw = NET_LAYOUTS[seed % NET_LAYOUTS.length];
  return normaliseLayout(raw);
}

function renderRound() {
  try {
    // reset UI
    choicesWrap.innerHTML = "";
    svg.innerHTML = "";
    statusEl.textContent = "";

    // build the round
    round = buildRound(seed);
    console.log("Round built:", { choices: round?.choices?.length, correctIndex: round?.correctIndex });

    // pick and draw the net
    const chosenLayout = pickLayout(seed);
    const faceMap = round.netFaceCanvasesByFace || arrayToFaceMap(round.netFaceCanvases);
    if (!faceMap) {
      statusEl.textContent = "Round build error (no face canvases).";
      console.error("No face canvases on round:", round);
      return;
    }
    drawNet(svg, faceMap, chosenLayout, 80, 6);

    // guard: need 5 choices
    if (!Array.isArray(round.choices) || round.choices.length !== 5) {
      statusEl.textContent = "Round build error (need 5 choices).";
      console.error("Bad choices array:", round.choices);
      return;
    }

    // 1) create exactly 5 slots
    for (let i = 0; i < round.choices.length; i++) {
      const slot = document.createElement("div");
      slot.className = "choice";
      slot.style.border = "1px solid #ddd";
      slot.style.borderRadius = "12px";
      slot.style.background = "#fff";
      slot.style.display = "flex";
      slot.style.alignItems = "center";
      slot.style.justifyContent = "center";
      slot.style.cursor = "pointer";
      choicesWrap.appendChild(slot);
    }

    // 2) size the grid to fit the screen and get a target render size
    const targetSize = layoutChoices();

    // 3) render each cube once, wire click
    [...choicesWrap.children].forEach((slot, idx) => {
      const choice = round.choices[idx]; // guaranteed to exist now
      try {
        renderCubeFromMaterials(choice.mats, slot, targetSize);
      } catch (e) {
        console.error("renderCube error", e);
        const p = document.createElement("div");
        p.style.padding = "8px";
        p.textContent = `Fallback [${["R","L","U","D","F","B"].map(f => choice.faces[f]?.id ?? "?").join(", ")}]`;
        slot.appendChild(p);
      }
      slot.addEventListener("click", () => onPick(idx, slot));
    });

  } catch (e) {
    console.error("renderRound failed:", e);
    statusEl.textContent = "Error rendering round, see console.";
  }
}


function onPick(idx, slot){
  const correct = idx === round.correctIndex;
  statusEl.textContent = correct ? "Correct!" : "Try again";
  slot.style.outline = correct ? "3px solid #22aa55" : "3px solid #cc4444";
}

// choose the largest square size that fits 2×2 + 1 rows in remaining space
function layoutChoices() {
  const app = document.getElementById("app");
  const netWrap = document.getElementById("net-wrap");
  const choices = document.getElementById("choices");

  const gap = 10; // keep in sync with --gap
  const totalH = app.clientHeight;
  const usedH = netWrap.clientHeight + document.getElementById("status").offsetHeight + document.getElementById("next").offsetHeight + (gap*3) + 2; // rough padding
  const availH = Math.max(120, totalH - usedH);

  // We need two rows for the first 4, plus one extra row for the 5th.
  // Let each square be S. Two rows => height ≈ 2S + gap; plus third row => + S + gap.
  // So S ≤ (availH - 2*gap) / 3
  const sByHeight = Math.floor((availH - 2*gap) / 3);

  // Width: two columns, so S ≤ (choices width - gap)/2
  const choicesW = choices.clientWidth || window.innerWidth;
  const sByWidth = Math.floor((choicesW - gap) / 2);

  const S = Math.max(100, Math.min(sByHeight, sByWidth, 240)); // clamp

  // apply sizes
  [...choices.children].forEach((el, i) => {
    el.style.width = `${S}px`;
    el.style.height = `${S}px`;
    if (i === 4) {
      el.style.width = `${Math.min(S*1.6, choicesW - 2*gap)}px`;
      el.style.height = `${S}px`;
    }
  });

  return S;
}

// keep tiles responsive; images scale with boxes so no re-render needed
if (!window.__choicesResizeBound) {
  window.addEventListener("resize", () => {
    layoutChoices();
  }, { passive: true });
  window.__choicesResizeBound = true;
}


nextBtn.addEventListener("click", () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  renderRound();
});

renderRound();
