"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { evaluateSceneBudget, hasWebGL, type SceneReason } from "@/lib/sceneBudget";

export type SceneModule = {
  mount: (el: HTMLElement, signal: AbortSignal) => void | (() => void);
};

type Props = {
  load: () => Promise<SceneModule>;
  fallback: ReactNode;
  className?: string;
  /** Accessible name when the scene is not purely decorative. */
  label?: string;
  decorative?: boolean;
};

/**
 * Lazy-mounts a WebGL scene after first paint. The static fallback is shown
 * immediately (SSR and first paint), and again if the device, motion preference,
 * or WebGL context cannot support a scene.
 */
export function SceneMount({ load, fallback, className, label, decorative }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"fallback" | "live">("fallback");
  const [reason, setReason] = useState<SceneReason>("ssr");

  useEffect(() => {
    const budget = evaluateSceneBudget();
    if (!budget.allow3d) {
      setMode("fallback");
      setReason(budget.reason);
      return;
    }
    if (!hasWebGL()) {
      setMode("fallback");
      setReason("no-webgl");
      return;
    }

    const el = hostRef.current;
    if (!el) return;
    const ac = new AbortController();
    let cleanup: void | (() => void);
    let cancelled = false;

    const start = () => {
      if (cancelled) return;
      load()
        .then((mod) => {
          if (cancelled || ac.signal.aborted) return;
          cleanup = mod.mount(el, ac.signal);
          if (!cancelled) {
            setReason("ok");
            setMode("live");
          } else if (typeof cleanup === "function") {
            cleanup();
          }
        })
        .catch(() => {
          if (!cancelled) {
            setReason("no-webgl");
            setMode("fallback");
          }
        });
    };

    let idleId = 0;
    let usedRic = false;
    if (typeof window.requestIdleCallback === "function") {
      usedRic = true;
      idleId = window.requestIdleCallback(start, { timeout: 1200 });
    } else {
      idleId = window.setTimeout(start, 200);
    }

    return () => {
      cancelled = true;
      ac.abort();
      if (usedRic) window.cancelIdleCallback(idleId);
      else clearTimeout(idleId);
      if (typeof cleanup === "function") cleanup();
    };
  }, [load]);

  return (
    <div
      className={`scene-mount${className ? ` ${className}` : ""}`}
      data-scene-mode={mode}
      data-scene-reason={reason}
      aria-hidden={decorative ? true : undefined}
      aria-label={!decorative ? label : undefined}
      role={!decorative && label ? "img" : undefined}
    >
      <div className="scene-fallback" hidden={mode === "live"}>{fallback}</div>
      <div
        className="scene-host"
        ref={hostRef}
        data-active={mode === "live" ? "true" : "false"}
      />
    </div>
  );
}
