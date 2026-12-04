"use client";

import Editor, { loader } from "@monaco-editor/react";
import type { ReactNode } from "react";

// Loaded only on demand. Monaco comes from this site's own copy, never a CDN.
loader.config({ paths: { vs: "/monaco/vs" } });

/** Starts fetching Monaco itself (not just this wrapper) so the click feels instant. */
export const warm = () => loader.init();

/**
 * vs-dark tokens whose contrast on #1E1E1E is below 4.5:1, recomputed and
 * lightened to ≥ 4.7:1 so axe rounding cannot drop them under AA.
 * comment was already raised to 7.88:1.
 */
const FDE_DARK_RULES = [
  { token: "comment", foreground: "8FBF7F" }, // 7.88 (was 608B4E, 4.21)
  { token: "regexp", foreground: "BA719D" }, // 4.71 (was B46695, 4.19) — .mtk20 on /modules/l-2/
  { token: "variable.predefined", foreground: "7288BE" }, // 4.75 (was 4864AA, 2.92)
  { token: "tag.id.pug", foreground: "698AB8" }, // 4.71 (was 4F76AC, 3.59)
  { token: "tag.class.pug", foreground: "698AB8" }, // 4.71
  { token: "string.sql", foreground: "FF3B3B" }, // 4.72 (was FF0000, 4.17)
  { token: "delimiter.html", foreground: "888888" }, // 4.70 (was 808080, 4.22)
  { token: "delimiter.xml", foreground: "888888" }, // 4.70
  { token: "annotation", foreground: "CE6B6B" }, // 4.72 (was cc6666, 4.49)
];

export default function MonacoEditor({ value, onChange, language, height, loading }: {
  value: string; onChange: (v: string) => void; language: string; height: number; loading: ReactNode;
}) {
  return (
    <Editor
      height={height}
      language={language}
      value={value}
      onChange={(v) => onChange(v ?? "")}
      beforeMount={(monaco) => {
        monaco.editor.defineTheme("fde-dark", {
          base: "vs-dark",
          inherit: true,
          rules: FDE_DARK_RULES,
          colors: {
            // vs-dark line numbers are #707070 (3.37:1). Not a token, but visible text.
            "editorLineNumber.foreground": "#8A8A8A", // 4.83
            "editorLineNumber.activeForeground": "#C8C8C8",
            // Default dimmedForeground is the line-number colour at 40% opacity
            // (#494949, 1.85:1) on the final newline. Same floor as regular numbers.
            "editorLineNumber.dimmedForeground": "#8A8A8A",
            // vs-dark fades unused code to ~67% opacity (string #CE9178 becomes
            // #936B5A, 3.56:1). Opacity 1 keeps tokens at their themed contrast;
            // showUnused is also off in options.
            "editorUnnecessaryCode.opacity": "#000000ff",
          },
        });
      }}
      options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false, wordWrap: "on", showUnused: false }}
      theme="fde-dark"
      loading={loading}
    />
  );
}
