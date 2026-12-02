// Registry of modules that have written content (MDX). Everything else renders as an outline stub.
import type { ComponentType } from "react";
import L1, { meta as l1 } from "@/content/modules/l-1.mdx";
import L2, { meta as l2 } from "@/content/modules/l-2.mdx";
import L3, { meta as l3 } from "@/content/modules/l-3.mdx";
import L4, { meta as l4 } from "@/content/modules/l-4.mdx";
import T01, { meta as t01 } from "@/content/modules/t0-1.mdx";
import T02, { meta as t02 } from "@/content/modules/t0-2.mdx";
import T03, { meta as t03 } from "@/content/modules/t0-3.mdx";
import L6, { meta as l6 } from "@/content/modules/l-6.mdx";
import L7, { meta as l7 } from "@/content/modules/l-7.mdx";
import A1, { meta as a1 } from "@/content/modules/a1.mdx";
import A2, { meta as a2 } from "@/content/modules/a2.mdx";
import L5, { meta as l5 } from "@/content/modules/l-5.mdx";
import E1, { meta as e1 } from "@/content/modules/e1.mdx";
import D1, { meta as d1 } from "@/content/modules/d1.mdx";
import L8, { meta as l8 } from "@/content/modules/l-8.mdx";
import C1, { meta as c1 } from "@/content/modules/c1.mdx";
import C2, { meta as c2 } from "@/content/modules/c2.mdx";
import C3, { meta as c3 } from "@/content/modules/c3.mdx";
import A5, { meta as a5 } from "@/content/modules/a5.mdx";
import D2, { meta as d2 } from "@/content/modules/d2.mdx";
import L9, { meta as l9 } from "@/content/modules/l-9.mdx";
import D3, { meta as d3 } from "@/content/modules/d3.mdx";
import L10, { meta as l10 } from "@/content/modules/l-10.mdx";
import A3, { meta as a3 } from "@/content/modules/a3.mdx";
import C5, { meta as c5 } from "@/content/modules/c5.mdx";
import C4, { meta as c4 } from "@/content/modules/c4.mdx";
import L11, { meta as l11 } from "@/content/modules/l-11.mdx";
import D4, { meta as d4 } from "@/content/modules/d4.mdx";
import D5, { meta as d5 } from "@/content/modules/d5.mdx";
import E2, { meta as e2 } from "@/content/modules/e2.mdx";
import E3, { meta as e3 } from "@/content/modules/e3.mdx";
import A4, { meta as a4 } from "@/content/modules/a4.mdx";
import A6, { meta as a6 } from "@/content/modules/a6.mdx";
import A7, { meta as a7 } from "@/content/modules/a7.mdx";
import F1, { meta as f1 } from "@/content/modules/f1.mdx";
import F2, { meta as f2 } from "@/content/modules/f2.mdx";
import F3, { meta as f3 } from "@/content/modules/f3.mdx";
import F4, { meta as f4 } from "@/content/modules/f4.mdx";
import F5, { meta as f5 } from "@/content/modules/f5.mdx";
import F6, { meta as f6 } from "@/content/modules/f6.mdx";
import B1, { meta as b1 } from "@/content/modules/b1.mdx";
import B2, { meta as b2 } from "@/content/modules/b2.mdx";
import B3, { meta as b3 } from "@/content/modules/b3.mdx";
import B4, { meta as b4 } from "@/content/modules/b4.mdx";
import B5, { meta as b5 } from "@/content/modules/b5.mdx";

export type ChangelogEntry = { date: string; note: string };
export type ModuleMeta = {
  lastVerified: string;
  verifiedWith: string;
  minutes: number;
  lab?: { id: string; tag?: string };
  changelog: ChangelogEntry[];
};

export const content: Record<string, { Body: ComponentType; meta: ModuleMeta }> = {
  "L.1": { Body: L1, meta: l1 as ModuleMeta },
  "L.2": { Body: L2, meta: l2 as ModuleMeta },
  "L.3": { Body: L3, meta: l3 as ModuleMeta },
  "L.4": { Body: L4, meta: l4 as ModuleMeta },
  "0.1": { Body: T01, meta: t01 as ModuleMeta },
  "0.2": { Body: T02, meta: t02 as ModuleMeta },
  "0.3": { Body: T03, meta: t03 as ModuleMeta },
  "L.6": { Body: L6, meta: l6 as ModuleMeta },
  "L.7": { Body: L7, meta: l7 as ModuleMeta },
  "A1": { Body: A1, meta: a1 as ModuleMeta },
  "A2": { Body: A2, meta: a2 as ModuleMeta },
  "L.5": { Body: L5, meta: l5 as ModuleMeta },
  "E1": { Body: E1, meta: e1 as ModuleMeta },
  "D1": { Body: D1, meta: d1 as ModuleMeta },
  "L.8": { Body: L8, meta: l8 as ModuleMeta },
  "C1": { Body: C1, meta: c1 as ModuleMeta },
  "C2": { Body: C2, meta: c2 as ModuleMeta },
  "C3": { Body: C3, meta: c3 as ModuleMeta },
  "A5": { Body: A5, meta: a5 as ModuleMeta },
  "D2": { Body: D2, meta: d2 as ModuleMeta },
  "L.9": { Body: L9, meta: l9 as ModuleMeta },
  "D3": { Body: D3, meta: d3 as ModuleMeta },
  "L.10": { Body: L10, meta: l10 as ModuleMeta },
  "A3": { Body: A3, meta: a3 as ModuleMeta },
  "C5": { Body: C5, meta: c5 as ModuleMeta },
  "C4": { Body: C4, meta: c4 as ModuleMeta },
  "L.11": { Body: L11, meta: l11 as ModuleMeta },
  "D4": { Body: D4, meta: d4 as ModuleMeta },
  "D5": { Body: D5, meta: d5 as ModuleMeta },
  "E2": { Body: E2, meta: e2 as ModuleMeta },
  "E3": { Body: E3, meta: e3 as ModuleMeta },
  "A4": { Body: A4, meta: a4 as ModuleMeta },
  "A6": { Body: A6, meta: a6 as ModuleMeta },
  "A7": { Body: A7, meta: a7 as ModuleMeta },
  "F1": { Body: F1, meta: f1 as ModuleMeta },
  "F2": { Body: F2, meta: f2 as ModuleMeta },
  "F3": { Body: F3, meta: f3 as ModuleMeta },
  "F4": { Body: F4, meta: f4 as ModuleMeta },
  "F5": { Body: F5, meta: f5 as ModuleMeta },
  "F6": { Body: F6, meta: f6 as ModuleMeta },
  "B1": { Body: B1, meta: b1 as ModuleMeta },
  "B2": { Body: B2, meta: b2 as ModuleMeta },
  "B3": { Body: B3, meta: b3 as ModuleMeta },
  "B4": { Body: B4, meta: b4 as ModuleMeta },
  "B5": { Body: B5, meta: b5 as ModuleMeta },
};

export const OUTLINE_CHANGELOG: ChangelogEntry[] = [
  { date: "2026-12-01", note: "Outline added from the curriculum blueprint. Lessons and lab not written yet." },
];
