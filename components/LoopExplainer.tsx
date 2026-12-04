"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useState } from "react";

const LoopScene = dynamic(() => import("./LoopScene").then((m) => m.LoopScene), { ssr: false });

export const LOOP_STEPS = [
  { t: "Prompt", d: "System prompt and task go in" },
  { t: "Model", d: "Returns text, a tool call, or an answer" },
  { t: "Tool", d: "Your code runs the tool" },
  { t: "Result", d: "Append it, call the model again" },
] as const;

const STATIONS = [
  { x: 200, y: 82 },
  { x: 318, y: 200 },
  { x: 200, y: 318 },
  { x: 82, y: 200 },
] as const;

const AUTOPLAY_MS = 5000;
const STEP_MS = 1200;

function useMq(query: string): boolean | undefined {
  const [matches, setMatches] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const sync = () => setMatches(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [query]);
  return matches;
}

type Props = {
  caption?: string;
  /** When true, hide the figure itself on narrow screens (landing hero). Controls and list stay. */
  hero?: boolean;
};

export function LoopExplainer({
  caption = "The loop you will build in Part 1, by hand, from raw API calls.",
  hero = false,
}: Props) {
  const reduced = useMq("(prefers-reduced-motion: reduce)");
  const narrow = useMq("(max-width: 860px)");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const capId = useId();
  const token = STATIONS[step];
  const can3d = reduced === false && narrow === false;
  const [load3d, setLoad3d] = useState(false);

  useEffect(() => {
    if (!can3d) {
      setLoad3d(false);
      return;
    }
    let ric = 0;
    let timeout = 0;
    const start = () => setLoad3d(true);
    if (typeof window.requestIdleCallback === "function") {
      ric = window.requestIdleCallback(start, { timeout: 1500 });
    } else {
      timeout = window.setTimeout(start, 400);
    }
    return () => {
      if (ric && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(ric);
      if (timeout) window.clearTimeout(timeout);
    };
  }, [can3d]);

  useEffect(() => {
    if (reduced === undefined || narrow === undefined) return;
    if (reduced || narrow) {
      setPlaying(false);
      return;
    }
    setPlaying(true);
    const t = window.setTimeout(() => setPlaying(false), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [reduced, narrow]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setStep((s) => (s + 1) % LOOP_STEPS.length), STEP_MS);
    return () => window.clearInterval(t);
  }, [playing]);

  const goStep = () => {
    setPlaying(false);
    setStep((s) => (s + 1) % LOOP_STEPS.length);
  };

  return (
    <figure className={`loop loop-explainer${hero ? " loop-hero" : ""}${load3d && can3d ? " is-3d" : ""}`} aria-labelledby={capId}>
      <div className="loop-stage">
      {load3d && can3d ? <LoopScene step={step} playing={playing} /> : null}
      <svg className="loop-ring" viewBox="0 0 400 400" aria-hidden="true">
        <circle cx="200" cy="200" r="118" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.5" />
        {STATIONS.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={i === step ? 9 : 6}
            fill={i === step ? "var(--signal)" : "currentColor"}
          />
        ))}
        <circle className="loop-token" cx={token.x} cy={token.y} r="5" fill="var(--ink)" />
      </svg>
      <ol className="loop-steps">
        {LOOP_STEPS.map((s, i) => (
          <li key={s.t} aria-current={i === step ? "step" : undefined}>
            <span className="loop-n">{String(i + 1).padStart(2, "0")}</span>
            <strong>{s.t}</strong>
            <span>{s.d}</span>
          </li>
        ))}
      </ol>
      <figcaption id={capId} className="loop-cap">{caption}</figcaption>
      </div>
      <div className="loop-controls">
        {reduced ? null : (
          <button type="button" className="secondary" onClick={() => setPlaying((p) => !p)}>
            {playing ? "Pause" : "Play"}
          </button>
        )}
        <button type="button" className="secondary" onClick={goStep}>Step</button>
      </div>
      <p className="loop-live" aria-live="polite">
        Step {step + 1} of {LOOP_STEPS.length}: {LOOP_STEPS[step].t}
      </p>
    </figure>
  );
}
