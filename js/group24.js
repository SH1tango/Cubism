// Faces: U,D,L,R,F,B. Orientation: 0,1,2,3 quarter turns clockwise when looking at the face.
const order = ["U","D","L","R","F","B"];

function rotFace(face, turns) { return (face + turns) & 3; }

// Convenience
function clone(state){ 
  const out = {};
  for (const k of order) out[k] = { id: state[k].id, rot: state[k].rot };
  return out;
}

// Apply one axis rotation to remap faces and orientations.
// Clockwise when looking from +axis toward origin.
function rotX(s) {
  const t = clone(s);
  // U -> B, B -> D, D -> F, F -> U
  s.U = { id: t.F.id, rot: t.F.rot };
  s.F = { id: t.D.id, rot: t.D.rot };
  s.D = { id: t.B.id, rot: t.B.rot };
  s.B = { id: t.U.id, rot: t.U.rot };
  // L,R spin around x
  s.L = { id: t.L.id, rot: rotFace(t.L.rot, 0) };
  s.R = { id: t.R.id, rot: rotFace(t.R.rot, 0) };
  // Top and bottom rotate around x
  s.U.rot = rotFace(s.U.rot, 0);
  s.D.rot = rotFace(s.D.rot, 0);
  s.F.rot = rotFace(s.F.rot, 0);
  s.B.rot = rotFace(s.B.rot, 0);
  return s;
}

function rotY(s) {
  const t = clone(s);
  // F -> R, R -> B, B -> L, L -> F
  s.F = { id: t.L.id, rot: t.L.rot };
  s.R = { id: t.F.id, rot: t.F.rot };
  s.B = { id: t.R.id, rot: t.R.rot };
  s.L = { id: t.B.id, rot: t.B.rot };
  // U,D spin around y
  s.U = { id: t.U.id, rot: t.U.rot };
  s.D = { id: t.D.id, rot: t.D.rot };
  return s;
}

function rotZ(s) {
  const t = clone(s);
  // U -> R, R -> D, D -> L, L -> U
  s.U = { id: t.L.id, rot: t.L.rot };
  s.R = { id: t.U.id, rot: t.U.rot };
  s.D = { id: t.R.id, rot: t.R.rot };
  s.L = { id: t.D.id, rot: t.D.rot };
  // F,B spin around z
  s.F = { id: t.F.id, rot: t.F.rot };
  s.B = { id: t.B.id, rot: t.B.rot };
  return s;
}

// Generate all 24 orientations by spinning the cube
export function orientations(state){
  const seen = new Set();
  const list = [];

  function key(s){
    return order.map(f => `${f}:${s[f].id}@${s[f].rot}`).join("|");
  }
  function push(s){
    const k = key(s);
    if (!seen.has(k)){ seen.add(k); list.push(clone(s)); }
  }

  // six choices for "which face is up", four spins each
  const base = clone(state);
  const queue = [];

  // faces to top via rotations
  const upRotations = [
    [],                  // U up
    [rotX,rotX],         // D up
    [rotZ],              // L up
    [rotZ,rotZ,rotZ],    // R up
    [rotX],              // F up
    [rotX,rotX,rotX],    // B up
  ];

  for (const seq of upRotations){
    let s = clone(base);
    for (const fn of seq) s = fn(s);
    // now spin around vertical
    push(s);
    for (let i=0;i<3;i++){ s = rotY(s); push(s); }
  }
  return list;
}

export function equivalent(a,b){
  // Are a and b the same up to whole cube rotation, including per face orientation
  const B = clone(b);
  for (const o of orientations(a)){
    let same = true;
    for (const f of order){
      if (o[f].id !== B[f].id || o[f].rot !== B[f].rot){ same = false; break; }
    }
    if (same) return true;
  }
  return false;
}

export function serialise(s){
  return order.map(f => `${f}:${s[f].id}@${s[f].rot}`).join("|");
}
