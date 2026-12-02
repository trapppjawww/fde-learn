import {
  AmbientLight,
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import type { SceneModule } from "@/components/SceneMount";

const STEPS = [
  { label: "Prompt", color: "#6b6b70" },
  { label: "Model", color: "#2f5bea" },
  { label: "Tool", color: "#1b7f4b" },
  { label: "Result", color: "#a15c00" },
];

function labelSprite(text: string) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d");
  const font = "600 26px ui-sans-serif, system-ui, sans-serif";
  ctx.font = font;
  const width = Math.ceil(ctx.measureText(text).width) + 24;
  const height = 40;
  canvas.width = width * 2;
  canvas.height = height * 2;
  const g = canvas.getContext("2d");
  if (!g) throw new Error("2d");
  g.scale(2, 2);
  g.font = font;
  g.fillStyle = "#1d1d1f";
  g.textBaseline = "middle";
  g.fillText(text, 12, height / 2);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  const sprite = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(width / 130, height / 130, 1);
  return sprite;
}

function disposeGroup(root: Group) {
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material as { map?: { dispose: () => void }; dispose: () => void } | undefined;
    if (mat) { mat.map?.dispose(); mat.dispose(); }
  });
}

export const mount: SceneModule["mount"] = (el, signal) => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.set(0, 2.5, 5.4);
  camera.lookAt(0, 0, 0);

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power", preserveDrawingBuffer: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  el.appendChild(renderer.domElement);

  scene.add(new HemisphereLight(0xf7f7f4, 0xd9d9d4, 1.0));
  scene.add(new AmbientLight(0xffffff, 0.25));
  const key = new DirectionalLight(0xffffff, 0.75);
  key.position.set(2, 4, 3);
  scene.add(key);

  const group = new Group();
  scene.add(group);

  const ring = new Mesh(
    new TorusGeometry(1.6, 0.03, 12, 80),
    new MeshStandardMaterial({ color: "#cfcfc8", roughness: 0.5, metalness: 0.05 }),
  );
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  const stations: Vector3[] = [];
  STEPS.forEach((step, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 2;
    const x = Math.cos(angle) * 1.6;
    const z = Math.sin(angle) * 1.6;
    const pos = new Vector3(x, 0, z);
    stations.push(pos);
    const mesh = new Mesh(
      new SphereGeometry(0.28, 28, 28),
      new MeshStandardMaterial({
        color: new Color(step.color),
        roughness: 0.35,
        metalness: 0.1,
        emissive: new Color(step.color),
        emissiveIntensity: 0.18,
      }),
    );
    mesh.position.copy(pos);
    const label = labelSprite(step.label);
    label.position.set(0, 0.48, 0);
    mesh.add(label);
    group.add(mesh);
  });

  const token = new Mesh(
    new SphereGeometry(0.12, 20, 20),
    new MeshStandardMaterial({
      color: "#2f5bea",
      emissive: new Color("#2f5bea"),
      emissiveIntensity: 0.6,
      roughness: 0.25,
    }),
  );
  group.add(token);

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
    group.rotation.y = t * 0.12;
    // Token travels the ring, pausing slightly at each station.
    const speed = 0.28;
    const along = (t * speed) % 1;
    const seg = along * 4;
    const i = Math.min(3, Math.floor(seg));
    const f = seg - i;
    const eased = f * f * (3 - 2 * f);
    const a = stations[i];
    const b = stations[(i + 1) % 4];
    if (a && b) {
      token.position.lerpVectors(a, b, eased);
      token.position.y = 0.02 + Math.sin(f * Math.PI) * 0.08;
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  const stop = () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    disposeGroup(group);
    renderer.dispose();
    renderer.domElement.remove();
  };
  signal.addEventListener("abort", stop, { once: true });
  return stop;
};
