"use client";
import { useState } from "react";
import { quizzes } from "./quizzes";

export function Quiz({ id }: { id: string }) {
  const quiz = quizzes[id];
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [graded, setGraded] = useState(false);
  if (!quiz) return <p className="exercise-error">Unknown quiz: {id}</p>;
  const skills = [...new Set(quiz.items.map((i) => i.skill))];
  const wrong = quiz.items.filter((it, i) => picks[i] !== it.answer);
  return (
    <section className="exercise quiz">
      <div className="exercise-head">
        <strong>{quiz.title}</strong>
        <span className="muted">Graded in your browser. Nothing is saved or sent.</span>
      </div>
      <ol>
        {quiz.items.map((it, i) => (
          <li key={i} className="quiz-item">
            <span className="pill">{it.skill}</span> <Inline text={it.q} />
            <div className="quiz-options">
              {it.options.map((o, j) => (
                <label key={j} className={graded ? (j === it.answer ? "ok" : picks[i] === j ? "warn" : "") : ""}>
                  <input type="radio" name={`${id}-${i}`} checked={picks[i] === j} onChange={() => { setPicks({ ...picks, [i]: j }); setGraded(false); }} />{" "}
                  <Inline text={o} />
                </label>
              ))}
            </div>
            {graded && picks[i] !== it.answer ? (
              <p className="small">{it.why} Review: <a href={it.remediation.href} target="_blank" rel="noreferrer">{it.remediation.label}</a></p>
            ) : null}
          </li>
        ))}
      </ol>
      <div className="exercise-actions">
        <button onClick={() => setGraded(true)}>Grade</button>
        <button className="secondary" onClick={() => { setPicks({}); setGraded(false); }}>Reset</button>
        {graded ? <span>{quiz.items.length - wrong.length}/{quiz.items.length} correct</span> : null}
      </div>
      {graded ? (
        <ul className="results">
          {skills.map((s) => {
            const items = quiz.items.map((it, i) => ({ it, i })).filter((x) => x.it.skill === s);
            const ok = items.every((x) => picks[x.i] === x.it.answer);
            return <li key={s} className={ok ? "ok" : "warn"}>{ok ? "✓" : "→"} {s}: {ok ? "fluent" : "review the links above, then retake"}</li>;
          })}
        </ul>
      ) : null}
    </section>
  );
}

export function Inline({ text }: { text: string }) {
  return <>{text.split(/(`[^`]+`)/).map((p, i) => (p.startsWith("`") ? <code key={i}>{p.slice(1, -1)}</code> : <span key={i}>{p}</span>))}</>;
}
