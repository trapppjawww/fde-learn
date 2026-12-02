"use client";

import { SceneMount } from "@/components/SceneMount";

const loadAmbient = () => import("@/components/scenes/ambient");

function AmbientFallback() {
  return (
    <svg className="scene-fallback-svg ambient-fallback-svg" viewBox="0 0 100 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="8" cy="12" r="0.7" fill="#2f5bea" opacity="0.35" />
      <circle cx="22" cy="40" r="0.6" fill="#2f5bea" opacity="0.28" />
      <circle cx="70" cy="8" r="0.8" fill="#2f5bea" opacity="0.32" />
      <circle cx="88" cy="28" r="0.55" fill="#2f5bea" opacity="0.3" />
      <circle cx="95" cy="52" r="0.7" fill="#2f5bea" opacity="0.25" />
      <circle cx="50" cy="6" r="0.5" fill="#2f5bea" opacity="0.22" />
      <circle cx="12" cy="55" r="0.5" fill="#2f5bea" opacity="0.2" />
    </svg>
  );
}

export function AmbientScene() {
  return (
    <SceneMount
      className="ambient-scene"
      decorative
      load={loadAmbient}
      fallback={<AmbientFallback />}
    />
  );
}
