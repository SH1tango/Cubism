export function drawNet(svg, faceCanvasesByFace, layout, baseSize=80, pad=6) {
  const ns = "http://www.w3.org/2000/svg";
  const faces = ["U","D","L","R","F","B"];

  // 1) Work out the net bounds (in cells)
  const xs = faces.map(f => layout[f][0]);
  const ys = faces.map(f => layout[f][1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const cols = (maxX - minX + 1);
  const rows = (maxY - minY + 1);

  // 2) Compute pixel size that fits the SVG viewport
  // If svg has a CSS pixel size, use it to scale cells down if needed.
  const vpW = svg.clientWidth || svg.getAttribute("width") || 360;
  const vpH = svg.clientHeight || svg.getAttribute("height") || 270;
  const vpw = Number(vpW), vph = Number(vpH);

  // total px needed at current baseSize
  const needW = cols * baseSize + (cols - 1) * pad;
  const needH = rows * baseSize + (rows - 1) * pad;

  // scale down to fit, but don't scale up beyond baseSize
  const scale = Math.min(1, vpw / needW, vph / needH);
  const size = baseSize * scale;
  const spad = pad * scale;

  // 3) Set a tight viewBox and centre content
  const drawW = cols * size + (cols - 1) * spad;
  const drawH = rows * size + (rows - 1) * spad;
  svg.setAttribute("viewBox", `0 0 ${drawW} ${drawH}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");

  // Clear before drawing
  while (svg.lastChild) svg.removeChild(svg.lastChild);

  function addImage(x, y, canvas) {
    const img = document.createElementNS(ns, "image");
    img.setAttribute("href", canvas.toDataURL());
    img.setAttribute("x", x);
    img.setAttribute("y", y);
    img.setAttribute("width", size);
    img.setAttribute("height", size);
    svg.appendChild(img);

    const rect = document.createElementNS(ns, "rect");
    rect.setAttribute("x", x);
    rect.setAttribute("y", y);
    rect.setAttribute("width", size);
    rect.setAttribute("height", size);
    rect.setAttribute("fill", "none");
    rect.setAttribute("stroke", "#333");
    svg.appendChild(rect);
  }

  // 4) Draw faces normalised to the minX/minY and scaled
  for (const f of faces) {
    const cnv = faceCanvasesByFace[f];
    const [col, row] = layout[f];
    const x = (col - minX) * (size + spad);
    const y = (row - minY) * (size + spad);
    addImage(x, y, cnv);
  }
}
