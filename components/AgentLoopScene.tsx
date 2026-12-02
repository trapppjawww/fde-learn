"use client";

import { SceneMount } from "@/components/SceneMount";

const loadLoop = () => import("@/components/scenes/agentloop");

function AgentLoopFallback() {
  return (
    <svg className="scene-fallback-svg" viewBox="0 0 480 260" xmlns="http://www.w3.org/2000/svg" role="presentation">
      <circle cx="240" cy="130" r="78" fill="none" stroke="#cfcfc8" strokeWidth="4" />
      <circle cx="240" cy="52" r="18" fill="#6b6b70" />
      <circle cx="318" cy="130" r="18" fill="#2f5bea" />
      <circle cx="240" cy="208" r="18" fill="#1b7f4b" />
      <circle cx="162" cy="130" r="18" fill="#a15c00" />
      <text x="240" y="28" textAnchor="middle" fontSize="14" fontWeight="600" fill="#1d1d1f">Prompt</text>
      <text x="360" y="134" textAnchor="start" fontSize="14" fontWeight="600" fill="#1d1d1f">Model</text>
      <text x="240" y="244" textAnchor="middle" fontSize="14" fontWeight="600" fill="#1d1d1f">Tool</text>
      <text x="120" y="134" textAnchor="end" fontSize="14" fontWeight="600" fill="#1d1d1f">Result</text>
    </svg>
  );
}

export function AgentLoopScene() {
  return (
    <figure className="agent-loop-figure">
      <SceneMount
        className="agent-loop-scene"
        label="A loop of four steps: prompt, model, tool, and result."
        load={loadLoop}
        fallback={<AgentLoopFallback />}
      />
      <figcaption>
        The agent loop, unrolled. A token moves around the ring in the animated version.
        The same steps are listed here and work without the 3D view:
      </figcaption>
      <ol className="agent-loop-steps">
        <li><strong>Prompt</strong> — you send a system prompt and a user task.</li>
        <li><strong>Model</strong> — the model returns text, a tool call, or a final answer.</li>
        <li><strong>Tool</strong> — if it called a tool, your code runs that tool.</li>
        <li><strong>Result</strong> — you append a formatted result and call the model again, until a final answer, max turns, a budget, or an error.</li>
      </ol>
    </figure>
  );
}
