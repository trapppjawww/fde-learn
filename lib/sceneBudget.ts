/** Decide whether a page may mount a WebGL scene. Never persisted; read live from the environment. */

export type SceneReason =
  | "ok"
  | "ssr"
  | "reduced-motion"
  | "narrow"
  | "save-data"
  | "low-power"
  | "no-webgl";

export type SceneBudget = { allow3d: boolean; reason: SceneReason };

type NavigatorHints = {
  saveData?: boolean;
  hardwareConcurrency?: number;
  deviceMemory?: number;
};

/** Narrow viewports, including phones, always get the static fallback. */
export const NARROW_MQ = "(max-width: 860px)";
export const REDUCED_MOTION_MQ = "(prefers-reduced-motion: reduce)";

export function evaluateSceneBudget(
  win: Window | undefined = typeof window === "undefined" ? undefined : window,
): SceneBudget {
  if (!win) return { allow3d: false, reason: "ssr" };
  if (win.matchMedia(REDUCED_MOTION_MQ).matches) return { allow3d: false, reason: "reduced-motion" };
  if (win.matchMedia(NARROW_MQ).matches) return { allow3d: false, reason: "narrow" };
  const nav = win.navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  const hints: NavigatorHints = {
    saveData: nav.connection?.saveData,
    hardwareConcurrency: nav.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
  };
  if (hints.saveData) return { allow3d: false, reason: "save-data" };
  if (typeof hints.hardwareConcurrency === "number" && hints.hardwareConcurrency > 0 && hints.hardwareConcurrency <= 2) {
    return { allow3d: false, reason: "low-power" };
  }
  if (typeof hints.deviceMemory === "number" && hints.deviceMemory > 0 && hints.deviceMemory <= 2) {
    return { allow3d: false, reason: "low-power" };
  }
  return { allow3d: true, reason: "ok" };
}

export function hasWebGL(doc: Document | undefined = typeof document === "undefined" ? undefined : document): boolean {
  if (!doc) return false;
  try {
    const c = doc.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}
