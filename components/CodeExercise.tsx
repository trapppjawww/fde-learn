"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ScrollPre } from "./ScrollPre";
import { exercises, type Exercise, type TestResult } from "./exerciseSuites";

const loadEditor = () => import("./MonacoEditor").then((m) => { void m.warm(); });
const loadEditorModule = () => import("./MonacoEditor");
// Monaco is ~2.8 MB gzip: only fetched after the reader asks to edit.
const MonacoEditor = dynamic(loadEditorModule, { ssr: false });

export function CodeExercise({ id }: { id: keyof typeof exercises }) {
  const ex: Exercise = exercises[id];
  const [code, setCode] = useState(ex.starter);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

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
        {editing ? (
          <MonacoEditor
            height={ex.height ?? 220}
            language={ex.language}
            value={code}
            onChange={setCode}
            loading={<ScrollPre className="editor-fallback" label="Code loading">{code}</ScrollPre>}
          />
        ) : (
          <ScrollPre className="editor-fallback" label={`Starter code for ${ex.title}`}>{code}</ScrollPre>
        )}
      </div>
      <div className="exercise-actions">
        <button onClick={run}>Run checks</button>
        {!editing ? (
          <button
            className="secondary"
            onPointerEnter={() => void loadEditor()}
            onFocus={() => void loadEditor()}
            onClick={() => setEditing(true)}
          >
            Edit code
          </button>
        ) : null}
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
