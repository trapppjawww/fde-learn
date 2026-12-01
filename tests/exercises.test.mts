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
  topUpFee:
    "function topUp(a) { const fee = Math.round(Math.max(a * 0.055, 0.8) * 100) / 100; return { fee, total: Math.round((a + fee) * 100) / 100, feePct: Math.round(1000 * fee / a) / 10 }; }",
  effortFields:
    "function fields(route, effort, e) { if (effort === 'none' && e.mandatory) throw new Error('mandatory'); if (!e.efforts.includes(effort)) throw new Error('unsupported'); if (route === 'openai-chat') return { reasoning_effort: effort }; if (route === 'openai-responses' || route === 'openrouter') return { reasoning: { effort } }; if (route === 'anthropic') { const o = { output_config: { effort } }; if (e.thinking && (e.thinkingEfforts || []).includes(effort)) o.thinking = e.thinking; return o; } if (route === 'gemini-native') return { generationConfig: { thinkingConfig: { thinkingLevel: effort.toUpperCase() } } }; return {}; }",
  costFromLog:
    "function costFromLog(line, prices) {\n  const r = JSON.parse(line);\n  if (r.mode === 'recorded') return 0;\n  const p = prices[r.model];\n  if (!p) return null;\n  return (r.input_tokens * p.input_per_mtok + r.output_tokens * p.output_per_mtok) / 1e6;\n}",
  monthlyCost:
    "function monthlyCost(w, p) { const n = w.requestsPerDay * w.days; const c = w.inputTokens * w.cachedFraction; const ci = p.cachedIn ?? p.input; return n * ((w.inputTokens - c) * p.input + c * ci + w.outputTokens * p.output) / 1e6; }",
  softmaxTemp:
    "function probs(l, t) { if (t === 0) { const m = Math.max(...l); return l.map(x => x === m ? 1 : 0); } const e = l.map(x => Math.exp(x / t)); const s = e.reduce((a, b) => a + b, 0); return e.map(x => x / s); }",
  triageScore:
    "const C = ['billing','technical','account','cancellation','other'];\nfunction parse(t) { try { const o = JSON.parse(t.trim()); const k = Object.keys(o).sort().join(); if (k !== 'category,urgent' || !C.includes(o.category) || typeof o.urgent !== 'boolean') return null; return o; } catch { return null; } }\nfunction score(cases, outs) { let f = 0, p = 0; cases.forEach((c, i) => { const o = parse(outs[i]); if (o) { f++; if (o.category === c.category && o.urgent === c.urgent) p++; } }); return { formatPct: 100 * f / cases.length, passPct: 100 * p / cases.length }; }",
  loopCost:
    "function loopCost(first, added, out, steps, price) { let t = 0; for (let k = 0; k < steps; k++) t += (first + k * added) * price.input + out * price.output; return t / 1e6; }",
  budgetGuard:
    "class Guard { constructor(maxSteps, maxUsd, inPerM, outPerM) { Object.assign(this, { maxSteps, maxUsd, inPerM, outPerM, steps: 0, spent: 0 }); } cost(i, o) { return (i * this.inPerM + o * this.outPerM) / 1e6; } beforeCall(i, m) { if (this.steps >= this.maxSteps) throw new Error('steps'); if (this.spent + this.cost(i, m) > this.maxUsd) throw new Error('usd'); this.steps++; } afterCall(i, o) { this.spent += this.cost(i, o); } }",
  majorityVote:
    "function vote(a) { const c = new Map(); let best = null, n = 0; for (const x of a) { if (!x) continue; const k = x.eligible + '|' + x.refund_usd; const v = (c.get(k) || 0) + 1; c.set(k, v); } for (const x of a) { if (!x) continue; const v = c.get(x.eligible + '|' + x.refund_usd); if (v > n) { n = v; best = x; } } return best; }",
  pickPattern:
    "function pick(rows, minPass, maxLatency) { const ok = rows.filter(r => r.pass >= minPass && r.latency <= maxLatency).sort((a, b) => a.complexity - b.complexity || a.usdPer1k - b.usdPer1k); return ok.length ? ok[0].name : null; }",
  withRetry:
    "async function withRetry(fn, { retries = 3, baseMs = 100, sleep }) { for (let a = 0; ; a++) { try { return await fn(); } catch (e) { if (!e.retryable || a >= retries) throw e; await sleep(baseMs * 2 ** a); } } }",
};

for (const [id, ex] of Object.entries(exercises)) {
  test(`${id}: reference solution passes`, async () => {
    const results = await ex.run(solutions[id as keyof typeof exercises]);
    assert.deepEqual(results.filter((r) => !r.ok).map((r) => r.name), []);
  });
  test(`${id}: starter does not pass everything`, async () => {
    let results;
    try { results = await ex.run(ex.starter); } catch { return; }
    assert.ok(results.some((r) => !r.ok));
  });
}

import { quizzes, recallDecks } from "../components/quizzes.ts";
test("quizzes: answers in range, https remediation, every T0 skill covered", () => {
  for (const q of Object.values(quizzes)) for (const it of q.items) {
    assert.ok(it.answer >= 0 && it.answer < it.options.length, it.q);
    assert.match(it.remediation.href, /^https:\/\//);
  }
  const skills = new Set(quizzes["t0-baseline"].items.map((i) => i.skill));
  for (const s of ["TS async", "SQL", "git", "Docker", "HTTP", "JSON Schema"]) assert.ok(skills.has(s), s);
  assert.ok(recallDecks["t0-1"].length >= 5);
});
