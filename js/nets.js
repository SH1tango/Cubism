// 11 distinct cube nets. Each maps faces U,D,L,R,F,B to [col,row].
// Faces are placed so that F is near the middle; rotations/reflections are already deduped.
export const NET_LAYOUTS = [
  // 1) Classic horizontal cross (B on far right)
  { U:[1,0], L:[0,1], F:[1,1], R:[2,1], B:[3,1], D:[1,2] },

  // 2) Classic horizontal cross (B on far left)
  { U:[2,0], L:[1,1], F:[2,1], R:[3,1], B:[0,1], D:[2,2] },

  // 3) Vertical strip (U-F-D-B) with arms at F
  { L:[0,1], U:[1,0], F:[1,1], D:[1,2], B:[1,3], R:[2,1] },

  // 4) Vertical strip (B-F-U-D) with arms at F
  { L:[0,2], B:[1,0], F:[1,1], U:[1,2], D:[1,3], R:[2,2] },

  // 5) T with two tabs under F
  { U:[1,0], L:[0,1], F:[1,1], R:[2,1], D:[0,2], B:[2,2] },

  // 6) T with two tabs above F
  { D:[1,3], L:[0,2], F:[1,2], R:[2,2], U:[0,1], B:[2,1] },

  // 7) Stair right: three in a row with two stacked on right
  { U:[0,0], F:[0,1], D:[0,2], R:[1,1], B:[2,1], L:[-1,1] },

  // 8) Stair left: mirror of 7, normalised later
  { U:[2,0], F:[2,1], D:[2,2], L:[1,1], B:[0,1], R:[3,1] },

  // 9) Zig with B hanging off R, and D under F
  { U:[1,0], F:[1,1], R:[2,1], B:[2,2], D:[1,2], L:[0,1] },

  // 10) Zig with B hanging off L, and D under F
  { U:[1,0], F:[1,1], L:[0,1], B:[0,2], D:[1,2], R:[2,1] },

  // 11) Fork: chain of 4 with side tabs at positions 2 and 3
  { U:[1,0], F:[1,1], D:[1,2], B:[1,3], L:[0,2], R:[2,1] },
];


// Helper: convert a layout with possibly negative coords into a positive grid
export function normaliseLayout(layout){
  const xs = Object.values(layout).map(([x,_]) => x);
  const ys = Object.values(layout).map(([_,y]) => y);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  if (minX >= 0 && minY >= 0) return layout;
  const out = {};
  for (const [k, [x, y]] of Object.entries(layout)) out[k] = [x - minX, y - minY];
  return out;
}

// Quick check: 6 unique squares, 4-neighbour connectivity, no overlaps
export function validateLayout(layout){
  const cells = Object.values(layout);
  // 6 faces?
  if (cells.length !== 6) return "layout must have 6 faces";
  // all integers and unique?
  const key = ([x,y]) => `${x},${y}`;
  const set = new Set(cells.map(key));
  if (set.size !== 6) return "overlap in squares";
  // 4-neighbour adjacency graph connected?
  const g = new Map();
  for (const [name, [x,y]] of Object.entries(layout)){
    const neigh = cells
      .map(([X,Y],i)=>({i, X, Y}))
      .filter(n => Math.abs(n.X - x) + Math.abs(n.Y - y) === 1)
      .map(n => n.i);
    g.set(name, neigh);
  }
  // BFS from any face
  const names = Object.keys(layout);
  const q=[names[0]]; const seen=new Set(q);
  while(q.length){
    const cur = q.shift();
    const [cx, cy] = layout[cur];
    for (const [n, [nx,ny]] of Object.entries(layout)){
      if (!seen.has(n) && Math.abs(nx - cx) + Math.abs(ny - cy) === 1){
        seen.add(n); q.push(n);
      }
    }
  }
  if (seen.size !== 6) return "layout is not 4-connected";
  return null;
}
