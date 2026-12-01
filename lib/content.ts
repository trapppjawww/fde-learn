// Registry of modules that have written content (MDX). Everything else renders as an outline stub.
import type { ComponentType } from "react";
import L1, { meta as l1 } from "@/content/modules/l-1.mdx";
import L2, { meta as l2 } from "@/content/modules/l-2.mdx";
import L3, { meta as l3 } from "@/content/modules/l-3.mdx";
import L4, { meta as l4 } from "@/content/modules/l-4.mdx";
import T01, { meta as t01 } from "@/content/modules/t0-1.mdx";
import T02, { meta as t02 } from "@/content/modules/t0-2.mdx";
import T03, { meta as t03 } from "@/content/modules/t0-3.mdx";

export type ChangelogEntry = { date: string; note: string };
export type ModuleMeta = {
  lastVerified: string;
  verifiedWith: string;
  minutes: number;
  lab?: { id: string; tag: string };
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
};

export const OUTLINE_CHANGELOG: ChangelogEntry[] = [
  { date: "2026-12-01", note: "Outline added from the curriculum blueprint. Lessons and lab not written yet." },
];
