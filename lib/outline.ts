// Learning-order outline and plain-language labels for the sidebar, Path, and Next links.
// Stage 2 and Stage 3 module order is unchanged from the shipped curriculum.

import { content } from "@/lib/content";
import { moduleById, type Module } from "@/lib/curriculum";
import { nextStudyFrom, type NextStudy } from "@/lib/nextStudy";
import { LEARN_ORDER } from "@/lib/learnOrder";

export { LEARN_ORDER };

/** Plain title used in the sidebar and Next links. Codes may appear only as a muted suffix. */
export const PLAIN_TITLE: Record<string, string> = {
  "L.1": "Make your own copy of the labs and protect it",
  "L.2": "Practise handling a leaked key",
  "L.3": "Choose how to run models and cap spending",
  "L.4": "Run your first model call",
  "L.5": "Dev environment",
  "L.6": "Budget guards",
  "L.7": "Local models",
  "L.8": "Tracing setup",
  "L.9": "Sandboxes",
  "L.10": "Deploy setup",
  "L.11": "CI on your own GitHub Actions",
  "0.1": "How language models behave",
  "0.2": "From prompts to context",
  "0.3": "Check your basics",
  A1: "Workflows vs agents",
  A2: "Designing tools for agents",
  A3: "Model Context Protocol (MCP)",
  A4: "Context engineering",
  A5: "Retrieval and search",
  A6: "Memory and state",
  A7: "Multi-agent systems",
  A8: "Human in the loop, voice and realtime",
  B1: "The agent loop, unrolled",
  B2: "Sandboxes and tools",
  B3: "Context and memory inside the harness",
  B4: "Long runs",
  B5: "Extensions",
  C1: "Finding why it fails (error analysis)",
  C2: "Building test datasets",
  C3: "Trustworthy graders",
  C4: "Reliability across repeated runs",
  C5: "Evals in CI",
  D1: "Seeing what your agent did (tracing)",
  D2: "Security and guardrails",
  D3: "Deploying a demo",
  D4: "Cost and latency",
  D5: "Governance",
  E1: "Connecting to customer systems",
  E2: "Messy data",
  E3: "Working inside customer constraints",
  F1: "Discovery",
  F2: "Scoping and validation criteria",
  F3: "Writing for customers",
  F4: "Demos",
  F5: "Feeding field lessons back to the product",
  F6: "Interview readiness",
};

export function plainTitle(id: string): string {
  return PLAIN_TITLE[id] ?? moduleById(id)?.title.replace(/^(L-min|Just in time): /, "") ?? id;
}

export function hasContent(id: string): boolean {
  return Boolean(content[id]);
}

export function nextInCourse(currentId: string): NextStudy<Module> {
  const current = moduleById(currentId);
  const modules = LEARN_ORDER.map((id) => moduleById(id)).filter((m): m is Module => Boolean(m));
  if (currentId === "0.3") {
    return { module: moduleById("L.1"), warnA8: false };
  }
  if (current?.hostId) {
    return nextStudyFrom(modules, current.hostId, hasContent);
  }
  return nextStudyFrom(modules, currentId, hasContent);
}

export type NavItem = {
  id?: string;
  href: string;
  label: string;
  code?: string;
  stub?: boolean;
  indent?: boolean;
  section?: string;
};

export type NavGroup = {
  id: string;
  heading: string;
  items: NavItem[];
};

const setupSteps: NavItem[] = [
  { id: "L.1", href: "/modules/l-1/", label: plainTitle("L.1"), code: "L.1", indent: true },
  { id: "L.2", href: "/modules/l-2/", label: plainTitle("L.2"), code: "L.2", indent: true },
  { id: "L.3", href: "/modules/l-3/", label: plainTitle("L.3"), code: "L.3", indent: true },
  { id: "L.4", href: "/modules/l-4/", label: plainTitle("L.4"), code: "L.4", indent: true },
];

const part1: NavItem[] = [
  "0.1", "0.2", "A1", "A2", "E1", "D1", "C1", "C2", "C3", "A5", "D2", "D3",
  "F1", "F2", "F3", "F4",
].map((id) => ({ id, href: `/modules/${moduleById(id)!.slug}/`, label: plainTitle(id), code: id }));

const part2: NavItem[] = [
  "A3", "C5", "D4", "E2", "E3", "F5", "F6",
].map((id) => ({ id, href: `/modules/${moduleById(id)!.slug}/`, label: plainTitle(id), code: id }));

const part3: NavItem[] = [
  "A4", "A6", "A7", "B1", "B2", "B3", "B4", "B5", "C4", "D5", "A8",
].map((id) => ({
  id,
  href: `/modules/${moduleById(id)!.slug}/`,
  label: id === "A8" ? `${plainTitle(id)} (coming soon)` : plainTitle(id),
  code: id,
  stub: !hasContent(id),
}));

const jit: NavItem[] = [
  "L.5", "L.6", "L.7", "L.8", "L.9", "L.10", "L.11",
].map((id) => ({ id, href: `/modules/${moduleById(id)!.slug}/`, label: plainTitle(id), code: id }));

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "start",
    heading: "Start here",
    items: [
      { href: "/", label: "About this course" },
      { href: "/start/", label: "Set up your workspace", code: "~1.5 h" },
      ...setupSteps,
      { id: "0.3", href: "/modules/t0-3/", label: "Check your basics", code: "0.3 · optional" },
    ],
  },
  { id: "part1", heading: "Part 1 · Core skills · about 54 h", items: part1 },
  { id: "part2", heading: "Part 2 · Production · about 21 h", items: part2 },
  { id: "part3", heading: "Part 3 · Advanced · about 29 h", items: part3 },
  { id: "capstones", heading: "Capstones · coming later", items: [{ href: "/capstones/", label: "Capstones" }] },
  {
    id: "reference",
    heading: "Reference",
    items: [
      { href: "/topics/", label: "How we chose the topics" },
      { href: "/tracks/", label: "Browse by topic" },
      ...jit.map((i) => ({ ...i, section: "Set up when you need it" })),
    ],
  },
];

// The "Set up when you need it" items are the JIT list; they live under Reference.
export const JIT_GROUP_LABEL = "Set up when you need it";

export function groupForPath(path: string): string {
  const p = path.endsWith("/") ? path : `${path}/`;
  if (p === "/") return "start";
  if (p === "/start/") return "start";
  if (p === "/topics/") return "reference";
  if (p.startsWith("/tracks/")) return "reference";
  if (p === "/capstones/") return "capstones";
  for (const g of NAV_GROUPS) {
    if (g.items.some((i) => i.href === p)) return g.id;
  }
  return "start";
}

export function currentNavLabel(path: string): string {
  const p = path.endsWith("/") ? path : `${path}/`;
  for (const g of NAV_GROUPS) {
    const hit = g.items.find((i) => i.href === p);
    if (hit) return hit.label;
  }
  return "Course menu";
}

export const PART_HOURS = { part1: 54, part2: 21, part3: 29, total: 105 } as const;

export function partForModule(id: string): string {
  const g = NAV_GROUPS.find((grp) => grp.items.some((i) => i.id === id));
  if (!g) return "";
  if (g.id === "start") return "Start here";
  if (g.id === "part1") return "Part 1 · Core skills";
  if (g.id === "part2") return "Part 2 · Production";
  if (g.id === "part3") return "Part 3 · Advanced";
  if (g.id === "reference") return "Set up when you need it";
  return g.heading;
}

export const TRACK_PLAIN: Record<string, string> = {
  l: "Setup guides",
  t0: "Foundations",
  a: "Agents",
  b: "Harnesses",
  c: "Evals",
  d: "Production",
  e: "Integration",
  f: "Customer work",
};
