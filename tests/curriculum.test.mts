import { test } from "node:test";
import assert from "node:assert/strict";
import { nextStudyFrom, type StudyRef } from "../lib/nextStudy.ts";

// Mirror of lib/curriculum.ts: Track L then T0, A…F, with JIT hostIds and A8 as the only stub.
const JIT: Record<string, string> = {
  "L.5": "A2", "L.6": "A1", "L.7": "A1", "L.8": "D1", "L.9": "D2", "L.10": "D3", "L.11": "C5",
};
const IDS = [
  "L.1", "L.2", "L.3", "L.4", "L.5", "L.6", "L.7", "L.8", "L.9", "L.10", "L.11",
  "0.1", "0.2", "0.3",
  "A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8",
  "B1", "B2", "B3", "B4", "B5",
  "C1", "C2", "C3", "C4", "C5",
  "D1", "D2", "D3", "D4", "D5",
  "E1", "E2", "E3",
  "F1", "F2", "F3", "F4", "F5", "F6",
];
const modules: StudyRef[] = IDS.map((id) => ({ id, hostId: JIT[id] }));
const hasContent = (id: string) => id !== "A8";

test("nextStudyFrom skips JIT setup modules: L.4 goes to T0 0.1, not L.5", () => {
  const { module, warnA8 } = nextStudyFrom(modules, "L.4", hasContent);
  assert.equal(module?.id, "0.1");
  assert.equal(warnA8, false);
});

test("nextStudyFrom does not jump from A7 into the A8 stub, and warns first", () => {
  const { module, warnA8 } = nextStudyFrom(modules, "A7", hasContent);
  assert.equal(module?.id, "B1");
  assert.equal(warnA8, true);
});

test("nextStudyFrom never targets a JIT module or a stub", () => {
  for (const m of modules) {
    const { module } = nextStudyFrom(modules, m.id, hasContent);
    if (!module) continue;
    assert.equal(module.hostId, undefined, `${m.id} nexted to JIT ${module.id}`);
    assert.ok(hasContent(module.id), `${m.id} nexted to stub ${module.id}`);
  }
});
