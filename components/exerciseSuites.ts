// In-browser exercise suites. Learner code runs locally in the page; nothing leaves the browser.

export type TestResult = { name: string; ok: boolean; hint?: string };
export type Exercise = {
  title: string;
  prompt: string;
  language: string;
  starter: string;
  height?: number;
  run: (code: string) => TestResult[];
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
} satisfies Record<string, Exercise>;
