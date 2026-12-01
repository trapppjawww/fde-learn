// Copy Monaco's prebuilt files into public/ so the editor loads from this site,
// not a third-party CDN (static export, works offline, no external requests).
import { cpSync, existsSync, rmSync } from "node:fs";
const src = "node_modules/monaco-editor/min/vs";
const dest = "public/monaco/vs";
if (existsSync(src)) {
  rmSync(dest, { recursive: true, force: true });
  cpSync(src, dest, { recursive: true });
  console.log(`copied ${src} -> ${dest}`);
} else {
  console.warn("monaco-editor not installed yet; skipping copy");
}
