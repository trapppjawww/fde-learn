// Curriculum structure, taken from the blueprint canvas snapshot in data/blueprint.json
// ("Agent Engineering & FDE Curriculum Blueprint", read 2026-12-01).
import blueprint from "@/data/blueprint.json";
import { nextStudyFrom, type NextStudy } from "@/lib/nextStudy";
export type { NextStudy };

export type BlueprintModule = {
  id: string;
  title: string;
  depth: string;
  objectives: string[];
  lessons: string[];
  lab: string;
  assessment: string;
  signal: string;
};
type BlueprintTrack = { key: string; label: string; title: string; why: string; modules: BlueprintModule[] };

export type Stage = "L-min" | "Stage 1" | "Stage 2" | "Stage 3";

export type Module = BlueprintModule & {
  slug: string;
  trackKey: string;
  stage: Stage;
  /** Just-in-time setup modules (Track L) attached to this module. */
  setup: string[];
  /** For Track L just-in-time modules: the module that hosts it. */
  hostId?: string;
  prereqs: string[];
};

export type Track = Omit<BlueprintTrack, "modules"> & { slug: string; modules: Module[] };

export const BLUEPRINT_SNAPSHOT = "2026-12-01";

export const slugFor = (id: string) => id.toLowerCase().replace(/\./g, "-").replace(/^(\d)/, "t$1");

// Stage membership from the blueprint's stage table.
const STAGE: Record<string, Stage> = {
  "L.1": "L-min", "L.2": "L-min", "L.3": "L-min", "L.4": "L-min",
  "L.5": "Stage 1", "L.6": "Stage 1", "L.7": "Stage 1", "L.8": "Stage 1", "L.9": "Stage 1", "L.10": "Stage 1",
  "L.11": "Stage 2",
  "0.1": "Stage 1", "0.2": "Stage 1", "0.3": "Stage 1",
  A1: "Stage 1", A2: "Stage 1", A5: "Stage 1",
  C1: "Stage 1", C2: "Stage 1", C3: "Stage 1",
  D1: "Stage 1", D2: "Stage 1", D3: "Stage 1",
  E1: "Stage 1",
  F1: "Stage 1", F2: "Stage 1", F3: "Stage 1", F4: "Stage 1",
  A3: "Stage 2", C5: "Stage 2", D4: "Stage 2", E2: "Stage 2", E3: "Stage 2", F5: "Stage 2", F6: "Stage 2",
  A4: "Stage 3", A6: "Stage 3", A7: "Stage 3", A8: "Stage 3",
  B1: "Stage 3", B2: "Stage 3", B3: "Stage 3", B4: "Stage 3", B5: "Stage 3",
  C4: "Stage 3", D5: "Stage 3",
};

// Just-in-time setup map: setup module -> host module.
const JIT_HOST: Record<string, string> = {
  "L.5": "A2", "L.6": "A1", "L.7": "A1", "L.8": "D1", "L.9": "D2", "L.10": "D3", "L.11": "C5",
};

// Prerequisites from the blueprint's Stage 1 order table.
const PREREQS: Record<string, string[]> = {
  "L.1": ["0.3"], A1: ["L.4"], A2: ["A1"], E1: ["A2"], D1: ["A1"],
  C1: ["A1", "D1"], C2: ["C1"], C3: ["C2"], A5: ["A2"], D2: ["A2", "E1"], D3: ["E1"],
};

export const tracks: Track[] = (blueprint.tracks as BlueprintTrack[]).map((t) => ({
  ...t,
  slug: t.key.toLowerCase(),
  modules: t.modules.map((m) => ({
    ...m,
    slug: slugFor(m.id),
    trackKey: t.key,
    stage: STAGE[m.id] ?? "Stage 3",
    setup: Object.entries(JIT_HOST).filter(([, host]) => host === m.id).map(([s]) => s),
    hostId: JIT_HOST[m.id],
    prereqs: PREREQS[m.id] ?? [],
  })),
}));

export const allModules: Module[] = tracks.flatMap((t) => t.modules);
export const moduleById = (id: string) => allModules.find((m) => m.id === id);
export const moduleBySlug = (slug: string) => allModules.find((m) => m.slug === slug);
export const trackBySlug = (slug: string) => tracks.find((t) => t.slug === slug);

export const stageRows = blueprint.stageRows as string[][];
export const stage1Weights = blueprint.stage1Weights as string[][];
export const skillRows = blueprint.skillRows as string[][];
export const freeRouteRows = blueprint.freeRouteRows as string[][];
export const capstones = blueprint.capstones as { key: string; label: string; title: string; mirrors: string }[];

/** Stage 1 in prerequisite order (blueprint "Stage 1: prerequisite order and time weights"). */
export const stage1Order: { order: string; label: string; ids: string[]; share: string }[] = [
  { order: "1", label: "T0 diagnostic and foundations", ids: ["0.1", "0.2", "0.3"], share: "Fixed, short" },
  { order: "1b", label: "L-min: protect, drill, route, first run", ids: ["L.1", "L.2", "L.3", "L.4"], share: "Fixed, ~1–2 h" },
  { order: "2", label: "Workflows, agents and tools", ids: ["A1", "A2"], share: "19%" },
  { order: "3", label: "Field craft (parallel from week 1)", ids: ["F1", "F2", "F3", "F4"], share: "19%" },
  { order: "4", label: "Integrations", ids: ["E1"], share: "18%" },
  { order: "5", label: "Observability and tracing", ids: ["D1"], share: "6%" },
  { order: "6", label: "Error analysis, datasets, evaluators", ids: ["C1", "C2", "C3"], share: "11%" },
  { order: "7", label: "Retrieval", ids: ["A5"], share: "8%" },
  { order: "8", label: "Security core: OWASP threat model, guardrails, least privilege", ids: ["D2"], share: "12%" },
  { order: "9", label: "Deployment", ids: ["D3"], share: "8%" },
];

/** Next module for the in-page "Next" link: skip just-in-time setup modules and outline stubs. */
export function nextStudyModule(currentId: string, hasContent: (id: string) => boolean): NextStudy<Module> {
  return nextStudyFrom(allModules, currentId, hasContent);
}
