"use client";

import { SceneMount } from "@/components/SceneMount";

const loadHero = () => import("@/components/scenes/hero");

function HeroFallback() {
  return (
    <svg className="scene-fallback-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="24" y="110" width="70" height="44" rx="4" fill="#e8e8e4" />
      <rect x="108" y="124" width="54" height="30" rx="4" fill="#e8e8e4" />
      <rect x="176" y="116" width="62" height="38" rx="4" fill="#e8e8e4" />
      <rect x="250" y="132" width="40" height="22" rx="4" fill="#e8e8e4" />
      <rect x="146" y="88" width="22" height="36" rx="3" fill="#cfd6ea" />
      <circle cx="157" cy="72" r="16" fill="#2f5bea" />
    </svg>
  );
}

export function HeroScene() {
  return (
    <SceneMount
      className="hero-scene"
      decorative
      load={loadHero}
      fallback={<HeroFallback />}
    />
  );
}
