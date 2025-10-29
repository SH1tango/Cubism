export function seededRand(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 0x100000000);
}

export function makePatternCanvas(seed, kind = "stripes") {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const rnd = seededRand(seed);

  g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256);

  if (kind === "stripes") {
    const w = 24;
    for (let x = 0; x < 256; x += w) {
      g.fillStyle = `hsl(${Math.floor(rnd() * 360)},70%,60%)`;
      g.fillRect(x, 0, w / 2, 256);
    }
  } else if (kind === "dots") {
    for (let i = 0; i < 120; i++) {
      g.beginPath();
      g.arc(rnd() * 256, rnd() * 256, 6 + rnd() * 8, 0, Math.PI * 2);
      g.fillStyle = `hsl(${Math.floor(rnd() * 360)},70%,50%)`;
      g.fill();
    }
  }
  return c;
}
