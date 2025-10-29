import * as THREE from "https://unpkg.com/three@0.160.0/build/three.module.js";

function toTex(c){
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/**
 * Render a cube to a canvas of given size, then replace it with an <img>.
 * This avoids keeping 5 WebGL contexts alive on mobile.
 */
export function renderCubeFromMaterials(materialCanvases, container, size=180, angle=[0.6,0.8,0.1]) {
  // clean previous content
  container.innerHTML = "";

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xffffff);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(2.2, 1.8, 2.8);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);          // stable crispness for snapshot
  renderer.setSize(size, size, false);

  const mats = materialCanvases.map(c => new THREE.MeshBasicMaterial({ map: toTex(c) }));
  const cube = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mats);
  cube.rotation.set(...angle);
  scene.add(cube);

  // Optional slim outline
  const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.001,1.001,1.001));
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x222222 }));
  line.rotation.copy(cube.rotation);
  scene.add(line);

  renderer.render(scene, camera);

  // snapshot to <img> and dispose WebGL
  const url = renderer.domElement.toDataURL("image/png");
  renderer.dispose();

  const img = new Image();
  img.src = url;
  img.decoding = "async";
  img.alt = "cube option";
  img.style.width = "100%";
  img.style.height = "100%";
  img.style.objectFit = "contain";
  container.appendChild(img);
}
