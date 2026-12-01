// Reference solutions must pass every check, and the starters must not.
// Run: npm test   (Node's built-in test runner with type stripping)
import { test } from "node:test";
import assert from "node:assert/strict";
import { exercises } from "../components/exerciseSuites.ts";

const solutions: Record<keyof typeof exercises, string> = {
  gitignore: "# Secrets\n.env\n.env.*\n!.env.example\nruns/*\n!runs/.gitkeep\n",
  leakRegex: "/fdelab_fake_[0-9a-f]{32}(?![0-9a-f])/",
  budget:
    "function allowCall({ promptTokens, maxOutputTokens, inPerM, outPerM, capUSD }) {\n  return (promptTokens * inPerM + maxOutputTokens * outPerM) / 1e6 <= capUSD;\n}",
  costFromLog:
    "function costFromLog(line, prices) {\n  const r = JSON.parse(line);\n  if (r.mode === 'recorded') return 0;\n  const p = prices[r.model];\n  if (!p) return null;\n  return (r.input_tokens * p.input_per_mtok + r.output_tokens * p.output_per_mtok) / 1e6;\n}",
};

for (const [id, ex] of Object.entries(exercises)) {
  test(`${id}: reference solution passes`, () => {
    const results = ex.run(solutions[id as keyof typeof exercises]);
    assert.deepEqual(results.filter((r) => !r.ok).map((r) => r.name), []);
  });
  test(`${id}: starter does not pass everything`, () => {
    const results = ex.run(ex.starter);
    assert.ok(results.some((r) => !r.ok));
  });
}
