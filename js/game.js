import { makePatternCanvas } from "./patterns.js";
import { equivalent, serialise } from "./group24.js";

// Three.js uses this face order for BoxGeometry materials: R, L, U, D, F, B
export const threeOrder = ["R","L","U","D","F","B"];

// One canonical net layout (you can add more later)
export const netLayout = { U:[1,0], L:[0,1], F:[1,1], R:[2,1], B:[3,1], D:[1,2] };

function rng(seed){ let s = seed>>>0; return () => ((s = (s*1664525+1013904223)>>>0)/0x100000000); }

function randomFaceAssignment(rand){
  // Six unique pattern ids and rotations
  const ids = [0,1,2,3,4,5].sort(()=> rand()-0.5);
  const rot = () => (rand()*4)|0;
  return {
    U:{ id: ids[0], rot: rot() },
    D:{ id: ids[1], rot: rot() },
    L:{ id: ids[2], rot: rot() },
    R:{ id: ids[3], rot: rot() },
    F:{ id: ids[4], rot: rot() },
    B:{ id: ids[5], rot: rot() },
  };
}

function rotateFaceCanvas(canvas, quarterTurns){
  if ((quarterTurns & 3) === 0) return canvas;
  const c = document.createElement("canvas");
  c.width = c.height = canvas.width;
  const g = c.getContext("2d");
  g.translate(c.width/2, c.height/2);
  g.rotate((Math.PI/2)* (quarterTurns&3));
  g.drawImage(canvas, -canvas.width/2, -canvas.height/2);
  return c;
}

function makeFaceCanvases(seed){
  // Make six base textures, each can later be rotated per face
  return [
    makePatternCanvas(seed+11, "stripes"),
    makePatternCanvas(seed+22, "dots"),
    makePatternCanvas(seed+33, "stripes"),
    makePatternCanvas(seed+44, "dots"),
    makePatternCanvas(seed+55, "stripes"),
    makePatternCanvas(seed+66, "dots"),
  ];
}

function toMaterialCanvases(faceAssignment, baseCanvases){
  // Map U,D,L,R,F,B to Three.js order R,L,U,D,F,B with rotations applied
  const map = {
    R: faceAssignment.R, L: faceAssignment.L,
    U: faceAssignment.U, D: faceAssignment.D,
    F: faceAssignment.F, B: faceAssignment.B,
  };
  return threeOrder.map(face => {
    const { id, rot } = map[face];
    return rotateFaceCanvas(baseCanvases[id], rot);
  });
}

function smallSwap(a){ // swap a pair of faces to create a plausible but wrong cube
  const faces = ["U","D","L","R","F","B"];
  const x = JSON.parse(JSON.stringify(a));
  // simple recipes
  const recipes = [
    ["U","F"], ["U","R"], ["F","R"], ["L","R"], ["F","B"], ["U","D"],
  ];
  const pick = recipes[(Math.random()*recipes.length)|0];
  const [f1,f2] = pick;
  const t = x[f1]; x[f1] = x[f2]; x[f2] = t;

  // maybe rotate one face by 90 to add variety
  if (Math.random() < 0.5){
    const k = faces[(Math.random()*faces.length)|0];
    x[k].rot = (x[k].rot + 1) & 3;
  }
  return x;
}

export function buildRound(seed = 1234){
  const rand = rng(seed);
  const baseTextures = makeFaceCanvases((seed*7)>>>0);
  const answerFaces = randomFaceAssignment(rand);

  // Materials for the answer cube
  const answerMaterials = toMaterialCanvases(answerFaces, baseTextures);

  // Build four unique distractors not equivalent under rotation
  const choices = [];
  const choiceKeys = new Set();
  const correct = { faces: answerFaces, mats: answerMaterials, isAnswer: true };
  choices.push(correct);
  choiceKeys.add(serialise(answerFaces));

  let safety = 0;
  while (choices.length < 5 && safety < 200){
    safety++;
    const candFaces = smallSwap(answerFaces);
    const candKey = serialise(candFaces);
    if (choiceKeys.has(candKey)) continue;

    // Ensure not equivalent by any cube rotation
    let clash = false;
    for (const c of choices){
      if (equivalent(c.faces, candFaces)) { clash = true; break; }
    }
    if (clash) continue;

    const mats = toMaterialCanvases(candFaces, baseTextures);
    choices.push({ faces: candFaces, mats, isAnswer: false });
    choiceKeys.add(candKey);
  }

  // Shuffle choices and record the index of the answer
  choices.sort(()=> Math.random()-0.5);
  const correctIndex = choices.findIndex(c => c.isAnswer);

  // Also return 2D net face canvases in U,D,L,R,F,B order with their rotations applied,
  // so the flat net matches the same orientation rules as the cube
    const facesList = ["U","D","L","R","F","B"];
    const netFaceCanvasesByFace = {};
    for (const face of facesList){
    const { id, rot } = answerFaces[face];
    netFaceCanvasesByFace[face] = rotateFaceCanvas(baseTextures[id], rot);
    }

    return {
    netFaceCanvasesByFace,   // <-- map, not array
    answerFaces,
    choices,
    correctIndex,
    };
}
