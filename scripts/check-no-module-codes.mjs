#!/usr/bin/env node
/**
 * Fail if a lesson body still uses a bare module code (A1, L.3, 0.2, …)
 * in prose. Codes may remain in the `export const meta` block, in code
 * fences, inline code, markdown/URL targets, and lab tags.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "content", "modules");
const IDS = [
  "L.10", "L.11", "L.1", "L.2", "L.3", "L.4", "L.5", "L.6", "L.7", "L.8", "L.9",
  "0.1", "0.2", "0.3",
  "A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8",
  "B1", "B2", "B3", "B4", "B5",
  "C1", "C2", "C3", "C4", "C5",
  "D1", "D2", "D3", "D4", "D5",
  "E1", "E2", "E3",
  "F1", "F2", "F3", "F4", "F5", "F6",
].sort((a, b) => b.length - a.length);
const idRe = new RegExp(`(?<![A-Za-z0-9/])(?:${IDS.map((i) => i.replaceAll(".", "\\.")).join("|")})(?![A-Za-z0-9-])`);

const files = readdirSync(ROOT).filter((f) => f.endsWith(".mdx"));
const hits = [];
for (const name of files) {
  const text = readFileSync(join(ROOT, name), "utf8");
  const meta = text.match(/^export const meta = \{[\s\S]*?\n\};\n/);
  let body = meta ? text.slice(meta[0].length) : text;
  body = body.replace(/```[\s\S]*?```/g, "");
  body = body.replace(/\[[^\]]*\]\([^)]+\)/g, "");
  body = body.replace(/`[^`]+`/g, "");
  body = body.replace(/https?:\/\/\S+/g, "");
  const lines = body.split("\n");
  lines.forEach((line, i) => {
    if (idRe.test(line)) hits.push(`${name}:${i + 1}: ${line.trim()}`);
  });
}
if (hits.length) {
  console.error(`bare module codes in lesson bodies (${hits.length}):`);
  for (const h of hits) console.error("  " + h);
  process.exit(1);
}
console.log(`check-no-module-codes: 0 bare codes in ${files.length} module bodies`);
