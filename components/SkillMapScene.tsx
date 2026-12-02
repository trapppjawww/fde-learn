"use client";

import { SceneMount } from "@/components/SceneMount";

const loadMap = () => import("@/components/scenes/skillmap");

function SkillMapFallback() {
  return (
    <svg className="scene-fallback-svg" viewBox="0 0 640 280" xmlns="http://www.w3.org/2000/svg" role="presentation">
      <line x1="90" y1="120" x2="320" y2="100" stroke="#b0b0aa" />
      <line x1="320" y1="100" x2="550" y2="80" stroke="#b0b0aa" />
      <line x1="90" y1="120" x2="50" y2="190" stroke="#b0b0aa" />
      <line x1="90" y1="120" x2="130" y2="200" stroke="#b0b0aa" />
      <line x1="320" y1="100" x2="280" y2="190" stroke="#b0b0aa" />
      <line x1="320" y1="100" x2="360" y2="195" stroke="#b0b0aa" />
      <line x1="550" y1="80" x2="510" y2="170" stroke="#b0b0aa" />
      <line x1="550" y1="80" x2="590" y2="165" stroke="#b0b0aa" />
      <circle cx="90" cy="120" r="16" fill="#2f5bea" />
      <circle cx="320" cy="100" r="16" fill="#1b7f4b" />
      <circle cx="550" cy="80" r="16" fill="#a15c00" />
      <circle cx="50" cy="190" r="8" fill="#7b91d6" />
      <circle cx="130" cy="200" r="8" fill="#7b91d6" />
      <circle cx="280" cy="190" r="8" fill="#6aa984" />
      <circle cx="360" cy="195" r="8" fill="#6aa984" />
      <circle cx="510" cy="170" r="8" fill="#c4924a" />
      <circle cx="590" cy="165" r="8" fill="#c4924a" />
      <text x="90" y="72" textAnchor="middle" fill="#1d1d1f" fontSize="14" fontWeight="600">1. Core skills</text>
      <text x="320" y="52" textAnchor="middle" fill="#1d1d1f" fontSize="14" fontWeight="600">2. Production</text>
      <text x="550" y="32" textAnchor="middle" fill="#1d1d1f" fontSize="14" fontWeight="600">3. Advanced</text>
    </svg>
  );
}

export function SkillMapScene() {
  return (
    <SceneMount
      className="skill-map-scene is-interactive"
      label="A 3D map of the three parts of the course. The same starting points are listed as text links below."
      load={loadMap}
      fallback={<SkillMapFallback />}
    />
  );
}
