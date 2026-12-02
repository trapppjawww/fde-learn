import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Points,
  PointsMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import type { SceneModule } from "@/components/SceneMount";

export const mount: SceneModule["mount"] = (el, signal) => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 20);
  camera.position.set(0, 0, 6);

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power", preserveDrawingBuffer: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  el.appendChild(renderer.domElement);

  const count = 120;
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() * 8) - 2; // bias right
    positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 2;
    phases[i] = Math.random() * Math.PI * 2;
  }
  const geom = new BufferGeometry();
  geom.setAttribute("position", new BufferAttribute(positions, 3));
  const mat = new PointsMaterial({
    color: new Color("#2f5bea"),
    size: 0.07,
    transparent: true,
    opacity: 0.55,
    sizeAttenuation: true,
    depthWrite: false,
  });
  const points = new Points(geom, mat);
  scene.add(points);

  const resize = () => {
    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(el);

  let raf = 0;
  const t0 = performance.now();
  const tick = (now: number) => {
    const t = (now - t0) / 1000;
    const arr = geom.getAttribute("position") as BufferAttribute;
    for (let i = 0; i < count; i++) {
      const y = arr.getY(i);
      // very slow drift; wrap softly
      let ny = y + 0.012;
      if (ny > 3) ny = -3;
      arr.setY(i, ny + Math.sin(t * 0.3 + phases[i]) * 0.0008);
      arr.setX(i, arr.getX(i) + Math.sin(t * 0.12 + phases[i]) * 0.0015);
    }
    arr.needsUpdate = true;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  const stop = () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    geom.dispose();
    mat.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
  signal.addEventListener("abort", stop, { once: true });
  return stop;
};
