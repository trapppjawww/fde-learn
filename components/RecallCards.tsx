"use client";
import { useState } from "react";
import { recallDecks } from "./quizzes";
import { Inline } from "./Quiz";

export function RecallCards({ deck }: { deck: string }) {
  const cards = recallDecks[deck] ?? [];
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const [missed, setMissed] = useState<number[]>([]);
  if (!cards.length) return <p className="exercise-error">Unknown deck: {deck}</p>;
  const done = i >= cards.length;
  const next = (gotIt: boolean) => { if (!gotIt) setMissed([...missed, i]); setShow(false); setI(i + 1); };
  return (
    <section className="exercise recall">
      <div className="exercise-head">
        <strong>Recall cards</strong>
        <span className="muted">Answer in your head, then flip. Come back in a few days and redo the ones you missed.</span>
      </div>
      {done ? (
        <div>
          <p>Done: {cards.length - missed.length}/{cards.length} recalled.</p>
          {missed.length ? <ul>{missed.map((m) => <li key={m}><Inline text={cards[m].front} /></li>)}</ul> : null}
          <button onClick={() => { setI(0); setMissed([]); }}>Start again</button>
        </div>
      ) : (
        <div>
          <p className="muted small">Card {i + 1} of {cards.length}</p>
          <p className="recall-front"><Inline text={cards[i].front} /></p>
          {show ? <p className="recall-back"><Inline text={cards[i].back} /></p> : null}
          <div className="exercise-actions">
            {show ? (
              <>
                <button onClick={() => next(true)}>I had it</button>
                <button className="secondary" onClick={() => next(false)}>Missed it</button>
              </>
            ) : <button onClick={() => setShow(true)}>Flip</button>}
          </div>
        </div>
      )}
    </section>
  );
}
