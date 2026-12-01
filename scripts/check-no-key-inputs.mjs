// Guardrail: the site must never accept or store API keys.
// Fails if source code adds password inputs, key-ish form fields, or browser storage.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const roots = ["app", "components", "lib", "content"];
const banned = [
  [/type=["']password["']/i, "password input"],
  [/(api[_-]?key|secret|token)["'\s]*[:=]\s*["']?\s*<input/i, "key input"],
  [/<input[^>]*(api.?key|secret|token)/i, "key-named input"],
  [/\b(localStorage|sessionStorage|indexedDB|document\.cookie)\b/, "browser storage"],
  [/\bfetch\s*\(\s*["'`]https?:/i, "network call to an external URL"],
];
let bad = 0;
const walk = (d) => readdirSync(d).forEach((f) => {
  const p = join(d, f);
  if (statSync(p).isDirectory()) return walk(p);
  if (!/\.(tsx?|mdx?|jsx?)$/.test(p)) return;
  const text = readFileSync(p, "utf8");
  const isCode = /\.(tsx?|jsx?)$/.test(p);
  for (const [re, what] of banned) {
    // Lesson prose may name localStorage or a URL; the ban is for site code that stores or sends keys.
    if (!isCode && (what === "browser storage" || what === "network call to an external URL")) continue;
    if (re.test(text)) { console.error(`${p}: ${what}`); bad++; }
  }
});
roots.forEach((r) => { try { walk(r); } catch {} });
if (bad) { console.error(`\n${bad} problem(s): this site must not accept, store or send keys.`); process.exit(1); }
console.log("OK: no key inputs, no browser storage, no external fetches.");
