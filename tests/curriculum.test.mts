import { test } from "node:test";
import assert from "node:assert/strict";
import { nextStudyFrom, type StudyRef } from "../lib/nextStudy.ts";
import { LEARN_ORDER } from "../lib/learnOrder.ts";

const JIT = new Set(["L.5", "L.6", "L.7", "L.8", "L.9", "L.10", "L.11"]);
const modules: StudyRef[] = LEARN_ORDER.map((id) => ({ id }));
const hasContent = (id: string) => id !== "A8";

test("L.4 next is 0.1, not a JIT setup module and not 0.3", () => {
  const { module, warnA8 } = nextStudyFrom(modules, "L.4", hasContent);
  assert.equal(module?.id, "0.1");
  assert.equal(warnA8, false);
});

test("A7 goes to B1 (A8 is an elective at the end of Part 3, not between them)", () => {
  const { module, warnA8 } = nextStudyFrom(modules, "A7", hasContent);
  assert.equal(module?.id, "B1");
  assert.equal(warnA8, false);
});

test("D5 warns that A8 is still outline-only and has no further written module", () => {
  const { module, warnA8 } = nextStudyFrom(modules, "D5", hasContent);
  assert.equal(module, undefined);
  assert.equal(warnA8, true);
});

test("D3 stays in Part 1 (customer work) before Part 2", () => {
  const { module } = nextStudyFrom(modules, "D3", hasContent);
  assert.equal(module?.id, "F1");
});

test("Part 1 ends at F4 then Part 2; Part 2 ends at F6 then Part 3; Stage 2/3 order is unchanged", () => {
  assert.equal(nextStudyFrom(modules, "F4", hasContent).module?.id, "A3");
  assert.equal(nextStudyFrom(modules, "A3", hasContent).module?.id, "C5");
  assert.equal(nextStudyFrom(modules, "F6", hasContent).module?.id, "A4");
  assert.equal(nextStudyFrom(modules, "A4", hasContent).module?.id, "A6");
  assert.equal(nextStudyFrom(modules, "A7", hasContent).module?.id, "B1");
  assert.equal(nextStudyFrom(modules, "B5", hasContent).module?.id, "C4");
  assert.equal(nextStudyFrom(modules, "C4", hasContent).module?.id, "D5");
});

test("next never targets a JIT module or a stub", () => {
  for (const id of LEARN_ORDER) {
    const { module } = nextStudyFrom(modules, id, hasContent);
    if (!module) continue;
    assert.equal(JIT.has(module.id), false, `${id} nexted to JIT ${module.id}`);
    assert.ok(hasContent(module.id), `${id} nexted to stub ${module.id}`);
  }
});

test("LEARN_ORDER has no L-min/T0/A–F track headings and includes all three parts", () => {
  assert.ok(LEARN_ORDER.indexOf("L.4") < LEARN_ORDER.indexOf("0.1"));
  assert.ok(LEARN_ORDER.indexOf("F4") < LEARN_ORDER.indexOf("A3"));
  assert.ok(LEARN_ORDER.indexOf("F6") < LEARN_ORDER.indexOf("A4"));
  assert.equal(LEARN_ORDER.includes("L.5"), false);
});
