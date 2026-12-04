"use client";

import { useEffect, useRef } from "react";
import {
  AmbientLight,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function cssVar(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function disposeGroup(root: Group) {
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material as { dispose?: () => void } | undefined;
    mat?.dispose?.();
  });
}

const RADIUS = 1.6;

export function LoopScene({ step, playing }: { step: number; playing: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const stepRef = useRef(step);
  const playingRef = useRef(playing);
  useEffect(() => {
    stepRef.current = step;
    playingRef.current = playing;
  }, [step, playing]);

  useEffect(() => {
    const el = host.current;
    if (!el || !hasWebGL()) return;

    const ink = cssVar("--ink", "#14110f");
    const paper = cssVar("--paper", "#f4f1ea");
    const signal = cssVar("--signal", "#d9ff3d");
    const rule = cssVar("--rule", "#8a8378");

    const stations = [0, 1, 2, 3].map((i) => {
      const a = Math.PI / 2 - (i * Math.PI) / 2; // Prompt top, then clockwise
      return new Vector3(Math.cos(a) * RADIUS, Math.sin(a) * RADIUS, 0);
    });

    const scene = new Scene();
    const camera = new PerspectiveCamera(36, 1, 0.1, 40);
    camera.position.set(0, 0.15, 5.2);
    camera.lookAt(0, 0, 0);

    const renderer = new WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);

    scene.add(new HemisphereLight(new Color(paper), new Color(rule), 1.05));
    scene.add(new AmbientLight(0xffffff, 0.22));
    const key = new DirectionalLight(0xffffff, 0.7);
    key.position.set(2, 3, 4);
    scene.add(key);

    const group = new Group();
    scene.add(group);

    const ring = new Mesh(
      new TorusGeometry(RADIUS, 0.03, 12, 80),
      new MeshStandardMaterial({ color: new Color(rule), roughness: 0.5, metalness: 0.05 }),
    );
    group.add(ring);

    const bulbs = stations.map((pos) => {
      const mesh = new Mesh(
        new SphereGeometry(0.12, 24, 24),
        new MeshStandardMaterial({
          color: new Color(ink),
          roughness: 0.35,
          metalness: 0.08,
          emissive: new Color(signal),
          emissiveIntensity: 0,
        }),
      );
      mesh.position.copy(pos);
      group.add(mesh);
      return mesh;
    });

    const token = new Mesh(
      new SphereGeometry(0.11, 20, 20),
      new MeshStandardMaterial({
        color: new Color(ink),
        emissive: new Color(signal),
        emissiveIntensity: 0.45,
        roughness: 0.25,
      }),
    );
    token.position.copy(stations[0]!);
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

    let visible = true;
    let pageHidden = document.hidden;
    let raf = 0;
    let target = stations[stepRef.current]!.clone();
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    const onVis = () => {
      pageHidden = document.hidden;
    };
    document.addEventListener("visibilitychange", onVis);

    const tick = () => {
      raf = 0;
      const i = ((stepRef.current % 4) + 4) % 4;
      target.copy(stations[i]!);
      token.position.lerp(target, 0.14);
      bulbs.forEach((b, n) => {
        const mat = b.material as MeshStandardMaterial;
        mat.emissiveIntensity = n === i ? 0.55 : 0;
        mat.color.set(n === i ? signal : ink);
      });
      if (visible && !pageHidden) {
        renderer.render(scene, camera);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect();
      ro.disconnect();
      disposeGroup(group);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="loop-scene-host" aria-hidden="true" ref={host} />;
}
