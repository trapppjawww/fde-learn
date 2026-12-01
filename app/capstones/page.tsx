import { capstones } from "@/lib/curriculum";

export const metadata = { title: "Capstones" };

export default function Capstones() {
  return (
    <article>
      <h1>Capstone engagements</h1>
      <p className="lede">
        Simulated customer engagements with AI-played stakeholders, messy assets and a mid-project scope change,
        graded on job artifacts. Outline only; built in a later phase.
      </p>
      {capstones.map((c) => (
        <section key={c.key} className="stub">
          <h2>{c.title}</h2>
          <p className="muted">{c.mirrors}</p>
        </section>
      ))}
    </article>
  );
}
