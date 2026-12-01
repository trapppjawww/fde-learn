// In-browser exercise suites. Learner code runs locally in the page; nothing leaves the browser.

export type TestResult = { name: string; ok: boolean; hint?: string };
export type Exercise = {
  title: string;
  prompt: string;
  language: string;
  starter: string;
  height?: number;
  run: (code: string) => TestResult[] | Promise<TestResult[]>;
  solutionNote?: string;
};

// ---- minimal .gitignore matcher (enough git semantics for the exercise) ------------------
function globToRegex(glob: string): string {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") {
      if (glob[i + 1] === "*") { re += ".*"; i++; if (glob[i + 1] === "/") i++; }
      else re += "[^/]*";
    } else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return re;
}

export function isIgnored(gitignore: string, path: string): boolean {
  let ignored = false;
  for (const raw of gitignore.split("\n")) {
    let line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const negate = line.startsWith("!");
    if (negate) line = line.slice(1);
    const dirOnly = line.endsWith("/");
    if (dirOnly) line = line.slice(0, -1);
    const anchored = line.includes("/");
    if (line.startsWith("/")) line = line.slice(1);
    const body = globToRegex(line);
    // anchored: match from repo root; otherwise match any path segment (file or parent dir)
    const re = anchored ? new RegExp(`^${body}(/.*)?$`) : new RegExp(`(^|/)${body}${dirOnly ? "/" : "(/|$)"}`);
    if (re.test(path)) ignored = !negate;
  }
  return ignored;
}

const FAKE = (hex: string) => "fdelab_" + "fake_" + hex; // built at runtime: no key-shaped literals in source

export const exercises = {
  gitignore: {
    title: "A .gitignore that protects secrets",
    prompt:
      "Edit this .gitignore so every .env variant is ignored (at any depth), .env.example is still committed, and the lab's runs/ output is ignored except runs/.gitkeep.",
    language: "plaintext",
    height: 200,
    starter: "# Secrets\n.env\n",
    run(code: string): TestResult[] {
      const want: [string, boolean][] = [
        [".env", true],
        [".env.local", true],
        ["config/.env.production", true],
        [".env.example", false],
        ["runs/runs.jsonl", true],
        ["runs/.gitkeep", false],
        ["run.py", false],
        ["labkit/adapter.py", false],
      ];
      return want.map(([p, ign]) => ({
        name: `${p} is ${ign ? "ignored" : "kept"}`,
        ok: isIgnored(code, p) === ign,
        hint: ign ? "add a pattern that matches it" : "a later `!pattern` re-includes a file",
      }));
    },
    solutionNote: "This is exactly what lab-0's .gitignore does. Check yours with `git check-ignore -v .env`.",
  },

  leakRegex: {
    title: "Write the scanner rule for the drill key",
    prompt:
      "Secret scanners are mostly regexes plus keywords. The leak drill key is `fdelab_fake_` followed by exactly 32 lowercase hex characters. Write a JavaScript regex literal that catches it without flagging docs that merely mention the prefix.",
    language: "javascript",
    height: 90,
    starter: "/fdelab_fake_/",
    run(code: string): TestResult[] {
      const re = new Function(`"use strict"; return (${code.trim()});`)();
      if (!(re instanceof RegExp)) throw new Error("Return a regex literal, e.g. /abc[0-9]+/");
      const t = (s: string) => new RegExp(re.source, re.flags.replace("g", "")).test(s);
      const key = FAKE("0123456789abcdef0123456789abcdef");
      return [
        { name: "catches the key in Python", ok: t(`API_KEY = "${key}"`) },
        { name: "catches the key in a .env line", ok: t(`OPENAI_API_KEY=${key}`) },
        { name: "catches the key inside a log line", ok: t(`{"auth": "Bearer ${key}"}`) },
        { name: "ignores docs that mention the prefix", ok: !t("Keys look like fdelab_fake_ plus hex."), hint: "require the 32 hex chars" },
        { name: "ignores 31 hex chars", ok: !t(FAKE("0123456789abcdef0123456789abcde")), hint: "use an exact count {32}" },
        { name: "ignores non-hex characters", ok: !t(FAKE("zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz")), hint: "limit to [0-9a-f]" },
      ];
    },
    solutionNote: "Compare with the rule in lab-0's .gitleaks.toml. Real provider rules work the same way.",
  },

  budget: {
    title: "A worst-case budget check",
    prompt:
      "Before any live call, decide whether its worst case fits under your cap. Prices are USD per million tokens. Worst case = all prompt tokens plus the full maxOutputTokens.",
    language: "javascript",
    height: 170,
    starter:
      "function allowCall({ promptTokens, maxOutputTokens, inPerM, outPerM, capUSD }) {\n  // return true if the worst-case cost is <= capUSD\n  return true;\n}\n",
    run(code: string): TestResult[] {
      const f = new Function(`"use strict"; ${code}; return allowCall;`)();
      const c = (a: object) => f(a);
      return [
        { name: "small call under a 5¢ cap", ok: c({ promptTokens: 1000, maxOutputTokens: 500, inPerM: 0.1, outPerM: 0.5, capUSD: 0.05 }) === true },
        { name: "huge output budget on a mid model is refused", ok: c({ promptTokens: 2000, maxOutputTokens: 8000, inPerM: 2, outPerM: 10, capUSD: 0.05 }) === false },
        { name: "exactly at the cap is allowed", ok: c({ promptTokens: 1_000_000, maxOutputTokens: 0, inPerM: 1, outPerM: 1, capUSD: 1 }) === true },
        { name: "output tokens priced separately", ok: c({ promptTokens: 0, maxOutputTokens: 100_000, inPerM: 0, outPerM: 10, capUSD: 0.5 }) === false },
      ];
    },
    solutionNote: "labkit does the same pre-flight check when you set LAB_MAX_USD_PER_RUN. It complements, never replaces, the hard cap at the provider.",
  },

  topUpFee: {
    title: "What a credit top-up really costs",
    prompt:
      "OpenRouter charges 5.5% when you buy credits, with a $0.80 minimum. Write topUp(amountUSD) returning { fee, total, feePct }: fee and total in dollars (rounded to cents), feePct = fee as a percent of the credit bought, rounded to one decimal.",
    language: "javascript",
    height: 170,
    starter: "function topUp(amountUSD) {\n  const fee = amountUSD * 0.055;\n  return { fee, total: amountUSD + fee, feePct: 5.5 };\n}\n",
    run(code: string): TestResult[] {
      const f = new Function(`"use strict"; ${code}; return topUp;`)();
      const eq = (a: { fee: number; total: number; feePct: number }, fee: number, total: number, pct: number) =>
        !!a && Math.abs(a.fee - fee) < 0.005 && Math.abs(a.total - total) < 0.005 && Math.abs(a.feePct - pct) < 0.05;
      return [
        { name: "$5 hits the $0.80 minimum (16%)", ok: eq(f(5), 0.8, 5.8, 16), hint: "max(5.5% of the amount, $0.80)" },
        { name: "$10 still pays the minimum (8%)", ok: eq(f(10), 0.8, 10.8, 8) },
        { name: "$20 pays the plain 5.5%", ok: eq(f(20), 1.1, 21.1, 5.5) },
        { name: "$100 pays the plain 5.5%", ok: eq(f(100), 5.5, 105.5, 5.5) },
      ];
    },
    solutionNote: "Below about $14.55 the $0.80 minimum dominates. That's why the course says buy $10 once (it also lifts the :free cap to 1,000 a day), not $5.",
  },

  effortFields: {
    title: "One effort setting, four wire formats",
    prompt:
      "labkit keeps one reasoning map and turns it into each API's own field. Write fields(route, effort, entry) returning the object to merge into the request body. Routes: 'openai-chat' -> { reasoning_effort }, 'openai-responses' and 'openrouter' -> { reasoning: { effort } }, 'anthropic' -> { output_config: { effort } } plus entry.thinking when effort is in entry.thinkingEfforts, 'gemini-native' -> { generationConfig: { thinkingConfig: { thinkingLevel: EFFORT_IN_CAPS } } }. Throw an Error when effort is 'none' and entry.mandatory is true, or when effort is not in entry.efforts.",
    language: "javascript",
    height: 260,
    starter:
      "function fields(route, effort, entry) {\n  // entry = { efforts: [...], mandatory?: bool, thinking?: {...}, thinkingEfforts?: [...] }\n  return { reasoning_effort: effort };\n}\n",
    run(code: string): TestResult[] {
      const f = new Function(`"use strict"; ${code}; return fields;`)();
      const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
      const throws = (fn: () => unknown) => { try { fn(); return false; } catch { return true; } };
      const oa = { efforts: ["none", "low", "medium", "high", "xhigh", "max"] };
      const haiku = { efforts: ["low", "medium", "high", "xhigh", "max"], thinking: { type: "disabled" }, thinkingEfforts: ["low", "medium", "high"] };
      const hydrogen = { efforts: ["low", "medium", "high", "xhigh"] };
      const sonnetOR = { efforts: ["low", "medium", "high", "xhigh", "max"], mandatory: true };
      return [
        { name: "OpenAI Chat Completions", ok: same(f("openai-chat", "low", oa), { reasoning_effort: "low" }) },
        { name: "OpenAI Responses", ok: same(f("openai-responses", "low", oa), { reasoning: { effort: "low" } }) },
        { name: "Anthropic Haiku: effort plus thinking disabled", ok: same(f("anthropic", "low", haiku), { output_config: { effort: "low" }, thinking: { type: "disabled" } }) },
        { name: "Anthropic Haiku at xhigh: no thinking field", ok: same(f("anthropic", "xhigh", haiku), { output_config: { effort: "xhigh" } }) },
        { name: "Gemini native thinkingLevel", ok: same(f("gemini-native", "low", hydrogen), { generationConfig: { thinkingConfig: { thinkingLevel: "LOW" } } }) },
        { name: "Hydrogen has no 'minimal'", ok: throws(() => f("gemini-native", "minimal", hydrogen)) },
        { name: "OpenRouter Sonnet 5.5 refuses 'none'", ok: throws(() => f("openrouter", "none", sonnetOR)) },
        { name: "OpenRouter shape", ok: same(f("openrouter", "low", sonnetOR), { reasoning: { effort: "low" } }) },
      ];
    },
    solutionNote: "Compare with labkit/reasoning.py in any lab. Never send budget_tokens to these Claude models: it returns 400.",
  },

  costFromLog: {
    title: "Read the cost of a call from your run log",
    prompt:
      "lab-0 appends one JSON line per run to runs/runs.jsonl. Write costFromLog(line, prices) that returns the call's cost in USD: 0 for recorded runs, null if the model has no price, otherwise tokens × price per million.",
    language: "javascript",
    height: 200,
    starter:
      "function costFromLog(line, prices) {\n  const run = JSON.parse(line);\n  // run.mode, run.model, run.input_tokens, run.output_tokens\n  // prices[model] = { input_per_mtok, output_per_mtok }\n  return null;\n}\n",
    run(code: string): TestResult[] {
      const f = new Function(`"use strict"; ${code}; return costFromLog;`)();
      const prices = { "small-1": { input_per_mtok: 0.1, output_per_mtok: 0.5 } };
      const line = (o: object) => JSON.stringify({ ok: true, lab: "lab-0", ...o });
      const near = (a: unknown, b: number) => typeof a === "number" && Math.abs(a - b) < 1e-12;
      return [
        { name: "recorded run costs 0", ok: f(line({ mode: "recorded", model: "recorded-seed", input_tokens: 34, output_tokens: 62 }), prices) === 0 },
        { name: "live run on a priced model", ok: near(f(line({ mode: "live", model: "small-1", input_tokens: 2000, output_tokens: 1000 }), prices), 0.0007) },
        { name: "unknown model returns null", ok: f(line({ mode: "live", model: "mystery", input_tokens: 5, output_tokens: 5 }), prices) === null },
      ];
    },
    solutionNote: "That's the number lab-0 prints as `cost:`. Keep pricing.json current from your provider's pricing page.",
  },

  monthlyCost: {
    title: "What will this workload cost per month?",
    prompt:
      "Write monthlyCost(w, price). Prices are USD per 1M tokens. cachedFraction of the input tokens are billed at price.cachedIn (default: price.input). Each request = inputTokens in + outputTokens out.",
    language: "javascript",
    height: 200,
    starter:
      "function monthlyCost(w, price) {\n  // w = { requestsPerDay, days, inputTokens, outputTokens, cachedFraction }\n  // price = { input, output, cachedIn? }  (USD per 1M tokens)\n  return 0;\n}\n",
    run(code: string): TestResult[] {
      const f = new Function(`"use strict"; ${code}; return monthlyCost;`)();
      const p = { input: 0.1, output: 0.5, cachedIn: 0.01 };
      const near = (a: unknown, b: number) => typeof a === "number" && Math.abs(a - b) < 1e-6;
      return [
        { name: "no caching: 400 docs/day × 30 days, 12k in / 600 out", ok: near(f({ requestsPerDay: 400, days: 30, inputTokens: 12000, outputTokens: 600, cachedFraction: 0 }, p), 18) },
        { name: "80% of input cached", ok: near(f({ requestsPerDay: 2000, days: 30, inputTokens: 1500, outputTokens: 250, cachedFraction: 0.8 }, p), 10.02), hint: "cached tokens are part of inputTokens, billed at cachedIn" },
        { name: "no cachedIn price → cached input costs full price", ok: near(f({ requestsPerDay: 100, days: 10, inputTokens: 1000, outputTokens: 0, cachedFraction: 0.5 }, { input: 1, output: 1 }), 1) },
      ];
    },
    solutionNote: "Same model as the t0-1 lab. Notice caching barely matters when output tokens dominate the bill.",
  },

  softmaxTemp: {
    title: "Temperature, by hand",
    prompt:
      "A model scores three next tokens with logits [2, 1, 0]. Write probs(logits, t): softmax of logits / t. With t = 0, return all probability on the highest logit (greedy).",
    language: "javascript",
    height: 170,
    starter: "function probs(logits, t) {\n  // return an array of probabilities that sums to 1\n  return logits.map(() => 1 / logits.length);\n}\n",
    run(code: string): TestResult[] {
      const f = new Function(`"use strict"; ${code}; return probs;`)();
      const near = (a: number[], b: number[]) => Array.isArray(a) && a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-3);
      return [
        { name: "t = 1 gives plain softmax", ok: near(f([2, 1, 0], 1), [0.665, 0.245, 0.09]) },
        { name: "t = 0.5 sharpens", ok: near(f([2, 1, 0], 0.5), [0.867, 0.117, 0.016]) },
        { name: "t = 2 flattens", ok: near(f([2, 1, 0], 2), [0.506, 0.307, 0.186]) },
        { name: "t = 0 is greedy", ok: near(f([2, 1, 0], 0), [1, 0, 0]), hint: "special-case t = 0" },
      ];
    },
    solutionNote: "That's why temperature 1.0 gave 11 distinct names in 20 runs in the t0-1 recordings. Temperature 0 still gave 2: serving stacks aren't perfectly deterministic.",
  },

  triageScore: {
    title: "Score outputs against a contract",
    prompt:
      "Write score(cases, outputs). An output passes only if it is exactly one JSON object with keys category (one of billing, technical, account, cancellation, other) and urgent (boolean), and both match the case. Return { formatPct, passPct }.",
    language: "javascript",
    height: 230,
    starter:
      "const CATEGORIES = [\"billing\", \"technical\", \"account\", \"cancellation\", \"other\"];\n\nfunction score(cases, outputs) {\n  // cases[i] = { category, urgent }, outputs[i] = raw model text\n  return { formatPct: 0, passPct: 0 };\n}\n",
    run(code: string): TestResult[] {
      const f = new Function(`"use strict"; ${code}; return score;`)();
      const cases = [
        { category: "billing", urgent: false },
        { category: "technical", urgent: true },
        { category: "account", urgent: false },
        { category: "other", urgent: false },
      ];
      const outs = [
        '{"category": "billing", "urgent": false}',
        '```json\n{"category": "technical", "urgent": true}\n```',
        '{"category": "account", "urgent": "false"}',
        '{"category": "other", "urgent": false, "reason": "hiring"}',
      ];
      const r = f(cases, outs);
      const r2 = f(cases.slice(0, 1), ['{"category": "billing", "urgent": true}']);
      return [
        { name: "only the clean JSON line counts as well-formatted", ok: r?.formatPct === 25, hint: "code fences, string booleans and extra keys all break the contract" },
        { name: "pass rate 25%", ok: r?.passPct === 25 },
        { name: "right format but wrong urgency fails", ok: r2?.formatPct === 100 && r2?.passPct === 0 },
      ];
    },
    solutionNote: "This is eval.py's parse() and score() from the t0-2 lab. Strict contracts make prompt changes measurable.",
  },

  withRetry: {
    title: "Retry with exponential backoff (async)",
    prompt:
      "Write async withRetry(fn, { retries, baseMs, sleep }). Call fn(); if it throws an error with err.retryable === true, wait sleep(baseMs * 2 ** attempt) and try again, up to `retries` retries. Rethrow non-retryable errors at once, and the last error when retries run out.",
    language: "javascript",
    height: 220,
    starter:
      "async function withRetry(fn, { retries = 3, baseMs = 100, sleep }) {\n  return fn();\n}\n",
    async run(code: string): Promise<TestResult[]> {
      const f = new Function(`"use strict"; ${code}; return withRetry;`)();
      const err = (retryable: boolean) => Object.assign(new Error(retryable ? "503" : "400"), { retryable });
      const flaky = (fails: number, retryable = true) => {
        let n = 0;
        return async () => { n++; if (n <= fails) throw err(retryable); return `ok after ${n}`; };
      };
      const waits: number[] = [];
      const sleep = async (ms: number) => { waits.push(ms); };
      const out: TestResult[] = [];
      try { out.push({ name: "succeeds after 2 retryable failures", ok: (await f(flaky(2), { retries: 3, baseMs: 100, sleep })) === "ok after 3" }); }
      catch { out.push({ name: "succeeds after 2 retryable failures", ok: false }); }
      out.push({ name: "waits 100 then 200 ms", ok: waits.join(",") === "100,200", hint: "baseMs * 2 ** attempt" });
      let calls = 0;
      try { await f(async () => { calls++; throw err(false); }, { retries: 3, baseMs: 1, sleep }); out.push({ name: "non-retryable error is rethrown at once", ok: false }); }
      catch { out.push({ name: "non-retryable error is rethrown at once", ok: calls === 1 }); }
      try { await f(flaky(10), { retries: 2, baseMs: 1, sleep }); out.push({ name: "gives up after `retries` retries", ok: false }); }
      catch (e) { out.push({ name: "gives up after `retries` retries", ok: (e as Error).message === "503" }); }
      return out;
    },
    solutionNote: "Same idea as the t0-3 Python client, which also honours Retry-After and caps concurrency.",
  },

  loopCost: {
    title: "What does an N-step agent loop cost?",
    prompt:
      "Every call re-sends the whole conversation. Write loopCost(first, added, out, steps, price): call 1 sends `first` input tokens, each later call sends everything before plus `added` new tokens, and every call returns `out` tokens. price = { input, output } in USD per 1M tokens.",
    language: "javascript",
    height: 170,
    starter: "function loopCost(first, added, out, steps, price) {\n  // hint: call k (0-based) sends first + k * added input tokens\n  return steps * (first * price.input + out * price.output) / 1e6;\n}\n",
    run(code: string): TestResult[] {
      const f = new Function(`"use strict"; ${code}; return loopCost;`)();
      const near = (a: unknown, b: number) => typeof a === "number" && Math.abs(a - b) < 1e-9;
      const terra = { input: 1, output: 5 };
      return [
        { name: "one call is just one call", ok: near(f(91, 273, 13, 1, terra), (91 + 65) / 1e6) },
        { name: "the l-6 guarded run: 5 steps", ok: near(f(91, 273, 13, 5, terra), (5 * 91 + 273 * 10 + 5 * 13 * 5) / 1e6), hint: "input tokens: 91, 364, 637, 910, 1183" },
        { name: "doubling the steps roughly quadruples the input cost", ok: (() => { const a = f(0, 100, 0, 10, terra), b = f(0, 100, 0, 20, terra); return typeof a === "number" && b / a > 3.5; })() },
      ];
    },
    solutionNote: "Input grows linearly per call, so the total grows with the square of the steps. That's why a loop with no step limit gets expensive fast.",
  },

  budgetGuard: {
    title: "A guard that refuses the call that would break the budget",
    prompt:
      "Write class Guard(maxSteps, maxUsd, inPerM, outPerM) with beforeCall(inTokens, maxOut) and afterCall(inTokens, outTokens). beforeCall throws when maxSteps calls were made, or when spent + the worst case of this call (all maxOut tokens) would exceed maxUsd. It counts the step only if allowed. afterCall adds the actual cost to this.spent.",
    language: "javascript",
    height: 260,
    starter:
      "class Guard {\n  constructor(maxSteps, maxUsd, inPerM, outPerM) {\n    Object.assign(this, { maxSteps, maxUsd, inPerM, outPerM, steps: 0, spent: 0 });\n  }\n  beforeCall(inTokens, maxOut) {\n    this.steps++;\n  }\n  afterCall(inTokens, outTokens) {}\n}\n",
    run(code: string): TestResult[] {
      const G = new Function(`"use strict"; ${code}; return Guard;`)();
      const throws = (fn: () => void) => { try { fn(); return false; } catch { return true; } };
      const a = new G(2, 1, 1, 5);
      a.beforeCall(10, 10); a.afterCall(10, 10); a.beforeCall(10, 10); a.afterCall(10, 10);
      const stepStop = throws(() => a.beforeCall(10, 10));
      const b = new G(100, 0.003, 1, 5);
      b.beforeCall(1000, 200); b.afterCall(1000, 100);
      const spentOk = Math.abs(b.spent - 0.0015) < 1e-12;
      const dollarStop = throws(() => b.beforeCall(1000, 200));
      return [
        { name: "third call refused with maxSteps = 2", ok: stepStop && a.steps === 2 },
        { name: "afterCall adds the actual cost", ok: spentOk },
        { name: "refuses BEFORE a call whose worst case would cross the limit", ok: dollarStop && b.steps === 1, hint: "0.0015 spent + up to 0.002 > 0.003" },
      ];
    },
    solutionNote: "This is the l-6 lab's guard. The pre-flight check is what lets your code stop first: provider limits notice only after the spend.",
  },

  majorityVote: {
    title: "Voting: take the majority answer",
    prompt:
      "Write vote(answers). Each answer is { eligible, refund_usd } or null (unparseable). Return the most common (eligible, refund_usd) pair, ties going to the earliest; null if nothing parsed.",
    language: "javascript",
    height: 170,
    starter: "function vote(answers) {\n  return answers[0];\n}\n",
    run(code: string): TestResult[] {
      const f = new Function(`"use strict"; ${code}; return vote;`)();
      const A = (e: boolean, r: number) => ({ eligible: e, refund_usd: r });
      const eq = (x: { eligible: boolean; refund_usd: number } | null, y: { eligible: boolean; refund_usd: number } | null) =>
        x === y || (!!x && !!y && x.eligible === y.eligible && x.refund_usd === y.refund_usd);
      return [
        { name: "2 of 3 wins", ok: eq(f([A(true, 40), A(true, 34), A(true, 34)]), A(true, 34)) },
        { name: "nulls are ignored", ok: eq(f([null, A(false, 0), null]), A(false, 0)) },
        { name: "tie goes to the earliest", ok: eq(f([A(true, 1), A(true, 2)]), A(true, 1)) },
        { name: "nothing parsed gives null", ok: f([null, null]) === null },
      ];
    },
    solutionNote: "p4_parallel.py does this with Python's Counter. Voting buys reliability with tokens; parallel calls keep latency near one call.",
  },

  pickPattern: {
    title: "Pick the simplest pattern that meets the bar",
    prompt:
      "Write pick(rows, minPass, maxLatency). rows = [{ name, pass, usdPer1k, latency, complexity }] (complexity 1 = simplest). Keep rows with pass >= minPass and latency <= maxLatency, then pick the lowest complexity, then the lowest cost. Return the name, or null if none qualifies.",
    language: "javascript",
    height: 180,
    starter: "function pick(rows, minPass, maxLatency) {\n  return rows.sort((a, b) => b.pass - a.pass)[0].name;\n}\n",
    run(code: string): TestResult[] {
      const f = new Function(`"use strict"; ${code}; return pick;`)();
      const rows = () => [
        { name: "augmented", pass: 72, usdPer1k: 0.08, latency: 4, complexity: 1 },
        { name: "routing", pass: 75, usdPer1k: 0.07, latency: 5, complexity: 2 },
        { name: "voting", pass: 81, usdPer1k: 0.24, latency: 5, complexity: 2 },
        { name: "agent", pass: 88, usdPer1k: 0.3, latency: 12, complexity: 4 },
      ];
      return [
        { name: "70% bar: the baseline is enough", ok: f(rows(), 70, 10) === "augmented" },
        { name: "80% bar within 10 s: voting", ok: f(rows(), 80, 10) === "voting" },
        { name: "85% bar but 10 s limit: nothing qualifies", ok: f(rows(), 85, 10) === null },
        { name: "85% bar, 15 s allowed: the agent", ok: f(rows(), 85, 15) === "agent" },
      ];
    },
    solutionNote: "The design review asks for exactly this reasoning, with your own table's numbers.",
  },
} satisfies Record<string, Exercise>;
