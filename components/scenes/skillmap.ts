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
  Raycaster,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
  BufferGeometry,
  Line,
  LineBasicMaterial,
  Vector3,
} from "three";
import type { SceneModule } from "@/components/SceneMount";

type NodeSpec = {
  id: string;
  label: string;
  href: string;
  position: [number, number, number];
  radius: number;
  color: string;
};

const NODES: NodeSpec[] = [
  { id: "p1", label: "1. Core skills", href: "/modules/t0-1/", position: [-2.6, 0.15, 0], radius: 0.28, color: "#2f5bea" },
  { id: "a1", label: "Workflows vs agents", href: "/modules/a1/", position: [-2.1, -0.85, 0.4], radius: 0.14, color: "#7b91d6" },
  { id: "c1", label: "Error analysis", href: "/modules/c1/", position: [-3.15, -0.7, -0.15], radius: 0.14, color: "#7b91d6" },
  { id: "d3", label: "Deploying a demo", href: "/modules/d3/", position: [-2.35, -0.55, 0.95], radius: 0.14, color: "#7b91d6" },
  { id: "p2", label: "2. Production", href: "/modules/a3/", position: [0, 0.45, 0], radius: 0.28, color: "#1b7f4b" },
  { id: "a3", label: "MCP", href: "/modules/a3/", position: [0.15, -0.55, 0.55], radius: 0.14, color: "#6aa984" },
  { id: "c5", label: "Evals in CI", href: "/modules/c5/", position: [-0.55, -0.7, -0.2], radius: 0.14, color: "#6aa984" },
  { id: "d4", label: "Cost and latency", href: "/modules/d4/", position: [0.7, -0.5, -0.35], radius: 0.14, color: "#6aa984" },
  { id: "p3", label: "3. Advanced", href: "/modules/a4/", position: [2.6, 0.85, 0], radius: 0.28, color: "#a15c00" },
  { id: "a4", label: "Context engineering", href: "/modules/a4/", position: [2.2, 0.05, 0.55], radius: 0.14, color: "#c4924a" },
  { id: "b1", label: "The agent loop", href: "/modules/b1/", position: [3.15, 0.15, -0.15], radius: 0.14, color: "#c4924a" },
  { id: "d5", label: "Governance", href: "/modules/d5/", position: [2.7, 0.05, 0.9], radius: 0.14, color: "#c4924a" },
];

const EDGES: [string, string][] = [
  ["p1", "a1"], ["p1", "c1"], ["p1", "d3"],
  ["p1", "p2"],
  ["p2", "a3"], ["p2", "c5"], ["p2", "d4"],
  ["p2", "p3"],
  ["p3", "a4"], ["p3", "b1"], ["p3", "d5"],
];

function labelSprite(text: string) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d");
  const font = "600 22px ui-sans-serif, system-ui, sans-serif";
  ctx.font = font;
  const width = Math.ceil(ctx.measureText(text).width) + 24;
  const height = 36;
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
  sprite.scale.set(width / 140, height / 140, 1);
  sprite.center.set(0.5, 0);
  return sprite;
}

function disposeObject(root: Group) {
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material as { map?: { dispose: () => void }; dispose: () => void } | { map?: { dispose: () => void }; dispose: () => void }[] | undefined;
    if (Array.isArray(mat)) mat.forEach((m) => { m.map?.dispose(); m.dispose(); });
    else if (mat) { mat.map?.dispose(); mat.dispose(); }
  });
}

export const mount: SceneModule["mount"] = (el, signal) => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 40);
  camera.position.set(0, 1.6, 6.4);
  camera.lookAt(0, 0.15, 0);

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  el.appendChild(renderer.domElement);
  renderer.domElement.style.cursor = "default";

  scene.add(new HemisphereLight(0xf7f7f4, 0xd9d9d4, 1.0));
  scene.add(new AmbientLight(0xffffff, 0.3));
  const key = new DirectionalLight(0xffffff, 0.7);
  key.position.set(2, 4, 3);
  scene.add(key);

  const group = new Group();
  scene.add(group);

  const byId = new Map<string, Mesh>();
  for (const spec of NODES) {
    const mat = new MeshStandardMaterial({
      color: new Color(spec.color),
      roughness: 0.35,
      metalness: 0.08,
      emissive: new Color(spec.color),
      emissiveIntensity: 0.12,
    });
    const mesh = new Mesh(new SphereGeometry(spec.radius, 28, 28), mat);
    mesh.position.set(...spec.position);
    mesh.userData = { href: spec.href, label: spec.label };
    const label = labelSprite(spec.label);
    label.position.set(0, spec.radius + 0.08, 0);
    mesh.add(label);
    group.add(mesh);
    byId.set(spec.id, mesh);
  }

  const lineMat = new LineBasicMaterial({ color: 0xb0b0aa, transparent: true, opacity: 0.7 });
  for (const [a, b] of EDGES) {
    const pa = byId.get(a)!.position;
    const pb = byId.get(b)!.position;
    const geom = new BufferGeometry().setFromPoints([pa.clone(), pb.clone()]);
    group.add(new Line(geom, lineMat));
  }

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

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const pickables = [...byId.values()];

  const setPointer = (event: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  };

  const hit = () => {
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    return hits[0]?.object as Mesh | undefined;
  };

  const onMove = (event: PointerEvent) => {
    setPointer(event);
    renderer.domElement.style.cursor = hit() ? "pointer" : "default";
  };
  const onClick = (event: PointerEvent) => {
    setPointer(event);
    const obj = hit();
    const href = obj?.userData?.href as string | undefined;
    if (href) window.location.assign(href);
  };
  renderer.domElement.addEventListener("pointermove", onMove);
  renderer.domElement.addEventListener("click", onClick);

  let raf = 0;
  const t0 = performance.now();
  const tick = (now: number) => {
    const t = (now - t0) / 1000;
    group.rotation.y = Math.sin(t * 0.2) * 0.18;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  const stop = () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    renderer.domElement.removeEventListener("pointermove", onMove);
    renderer.domElement.removeEventListener("click", onClick);
    disposeObject(group);
    lineMat.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
  signal.addEventListener("abort", stop, { once: true });
  return stop;
};
