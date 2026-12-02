import {
  AmbientLight,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import type { SceneModule } from "@/components/SceneMount";

function disposeRenderer(renderer: WebGLRenderer, group: Group) {
  group.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });
  renderer.dispose();
  renderer.domElement.remove();
}

export const mount: SceneModule["mount"] = (el, signal) => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.set(3.2, 2.1, 5.2);
  camera.lookAt(0, 0.35, 0);

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  el.appendChild(renderer.domElement);

  scene.add(new HemisphereLight(0xf7f7f4, 0xd9d9d4, 1.05));
  scene.add(new AmbientLight(0xffffff, 0.25));
  const key = new DirectionalLight(0x2f5bea, 0.7);
  key.position.set(3, 5, 2);
  scene.add(key);
  const fill = new DirectionalLight(0xffffff, 0.35);
  fill.position.set(-2, 2, 4);
  scene.add(fill);

  const group = new Group();
  scene.add(group);

  const matStone = new MeshStandardMaterial({ color: new Color("#e8e8e4"), roughness: 0.55, metalness: 0.05 });
  const matAccent = new MeshStandardMaterial({
    color: new Color("#2f5bea"),
    roughness: 0.28,
    metalness: 0.15,
    emissive: new Color("#2f5bea"),
    emissiveIntensity: 0.22,
  });
  const matSoft = new MeshStandardMaterial({ color: new Color("#cfd6ea"), roughness: 0.45, metalness: 0.08 });

  const boxes: Mesh[] = [
    [ -1.4, 0.28, 0.2, 0.9, 0.56, 0.7 ],
    [ -0.35, 0.18, 0.55, 0.7, 0.36, 0.55 ],
    [ 0.85, 0.22, -0.15, 0.8, 0.44, 0.6 ],
    [ 1.55, 0.14, 0.55, 0.5, 0.28, 0.45 ],
  ].map(([x, y, z, w, h, d]) => {
    const m = new Mesh(new BoxGeometry(w, h, d), matStone);
    m.position.set(x, y, z);
    m.rotation.y = (x - z) * 0.12;
    group.add(m);
    return m;
  });

  const agent = new Mesh(new SphereGeometry(0.32, 32, 32), matAccent);
  agent.position.set(0.15, 0.95, 0.05);
  group.add(agent);

  const pedestal = new Mesh(new CylinderGeometry(0.18, 0.22, 0.5, 24), matSoft);
  pedestal.position.set(0.15, 0.25, 0.05);
  group.add(pedestal);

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
    group.rotation.y = Math.sin(t * 0.18) * 0.28;
    agent.position.y = 0.95 + Math.sin(t * 0.9) * 0.06;
    boxes[0].rotation.y = -0.15 + Math.sin(t * 0.22) * 0.05;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  const stop = () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    disposeRenderer(renderer, group);
  };
  signal.addEventListener("abort", stop, { once: true });
  return stop;
};
