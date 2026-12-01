"use client";

import Editor, { loader } from "@monaco-editor/react";
import { useState } from "react";
import { exercises, type Exercise, type TestResult } from "./exerciseSuites";

// Load Monaco from this site's own copy (public/monaco), never a CDN.
loader.config({ paths: { vs: "/monaco/vs" } });

export function CodeExercise({ id }: { id: keyof typeof exercises }) {
  const ex: Exercise = exercises[id];
  const [code, setCode] = useState(ex.starter);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    try {
      setError(null);
      setResults(await ex.run(code));
    } catch (e) {
      setResults(null);
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  const passed = results?.filter((r) => r.ok).length ?? 0;

  return (
    <div className="exercise">
      <div className="exercise-head">
        <strong>Exercise: {ex.title}</strong>
        <span className="muted">Runs in your browser only. Nothing is sent anywhere.</span>
      </div>
      <p>{ex.prompt.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}</p>
      <div className="editor">
        <Editor
          height={ex.height ?? 220}
          language={ex.language}
          value={code}
          onChange={(v) => setCode(v ?? "")}
          options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false, wordWrap: "on" }}
          theme="vs-dark"
          loading={<pre className="editor-fallback">{code}</pre>}
        />
      </div>
      <div className="exercise-actions">
        <button onClick={run}>Run checks</button>
        <button className="secondary" onClick={() => { setCode(ex.starter); setResults(null); setError(null); }}>
          Reset
        </button>
        {results ? (
          <span className={passed === results.length ? "ok" : "warn"}>
            {passed}/{results.length} passing{passed === results.length ? " ✓" : ""}
          </span>
        ) : null}
      </div>
      {error ? <pre className="exercise-error">{error}</pre> : null}
      {results ? (
        <ul className="results">
          {results.map((r) => (
            <li key={r.name} className={r.ok ? "ok" : "warn"}>
              {r.ok ? "✓" : "✗"} {r.name}
              {!r.ok && r.hint ? <span className="muted"> — {r.hint}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {results && passed === results.length && ex.solutionNote ? <p className="muted">{ex.solutionNote}</p> : null}
    </div>
  );
}
