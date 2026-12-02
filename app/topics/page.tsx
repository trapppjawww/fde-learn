import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { moduleById, skillRows } from "@/lib/curriculum";
import { plainTitle } from "@/lib/outline";

export const metadata: Metadata = { title: "How we chose the topics" };

const ID_RE = /\b(L\.\d+|A\d+|B\d+|C\d+|D\d+|E\d+|F\d+|0\.\d+)\b/g;

function expandRange(part: string): string[] | null {
  const range = part.match(/([A-Z])(\d+)[–-]([A-Z])(\d+)/);
  if (range && range[1] === range[3]) {
    const from = Number(range[2]), to = Number(range[4]);
    const list: string[] = [];
    for (let n = from; n <= to; n++) list.push(`${range[1]}${n}`);
    return list;
  }
  return null;
}

function taughtIn(raw: string): ReactNode {
  const parts = raw.split(/,\s*/);
  const nodes: ReactNode[] = [];
  parts.forEach((part, i) => {
    if (i) nodes.push(", ");
    if (/not teachable/i.test(part) || /^capstones$/i.test(part.trim())) {
      nodes.push(part);
      return;
    }
    const ids = expandRange(part) ?? (part.match(ID_RE) ?? []);
    if (!ids.length) {
      nodes.push(part);
      return;
    }
    nodes.push(
      <span key={part}>
        {ids.map((id, j) => {
          const m = moduleById(id);
          return m ? (
            <span key={id}>
              {j ? ", " : ""}
              <Link href={`/modules/${m.slug}/`}>{plainTitle(id)}</Link>
              <span className="mid"> {id}</span>
            </span>
          ) : (
            <span key={id}>{id}</span>
          );
        })}
      </span>,
    );
  });
  return nodes;
}

export default function TopicsPage() {
  const notCovered = skillRows.filter((r) => /capstones|not teachable/i.test(r[5]) && !/[A-F]\d/.test(r[5]));
  const taught = skillRows.filter((r) => !notCovered.includes(r));

  return (
    <article>
      <h1>How we chose the topics</h1>
      <p className="lede">
        The course order is based on a reading of job postings for forward deployed engineers and
        agent engineers, plus judgment where postings were thin. This page is the method and the
        numbers. It is not a claim about what interviews actually test.
      </p>

      <h2>What we looked at</h2>
      <p>
        On 30 November 2026 we sampled 51 job postings and read 41 of them in full. The other 10
        were excerpts only or already closed, so they are not counted below. 17 of the 41 were from
        enterprises, consultancies, banks and SaaS companies — that is, outside AI labs and
        AI-native startups.
      </p>
      <p>
        We searched public job-board APIs (Ashby, Greenhouse, Lever) across about 130 company boards
        (83 were reachable) and kept postings whose titles matched forward deployed, deployed or
        deployment engineer, agent engineer, applied AI engineer, or AI solutions engineer. A web
        search added enterprise and consultancy postings on Workday and Built In. We included one
        individual-contributor posting per company role type, and we excluded managers, strategists,
        most product-manager roles (one PM posting from the first round was kept), infrastructure,
        SRE, security-only, intern, and non-AI roles. We counted only postings that were live on
        30 November 2026, except two closed postings kept from the first round, which are in the
        sample list but not in the counts.
      </p>

      <h2>How we counted</h2>
      <p>
        For each skill we searched the posting text for related terms and checked the hits by hand.
        A skill counts if the posting names it as a requirement or a responsibility. Counts are
        split into core (requirements and responsibilities) and preferred (nice-to-have). One person
        did the coding. Keyword searches miss paraphrases and can catch boilerplate — one false
        hit on “Harness” the CI tool was removed by hand — so a skill may be needed in a job even
        when our search did not catch the wording. Treat low counts as a lower bound, not an exact
        share.
      </p>

      <h2>The rule for including a topic</h2>
      <p>
        Part 1 is the core path: skills asked for by about 40% of the postings, plus the
        prerequisites those skills need. Part 2 covers skills that showed up less often (roughly the
        next band). Part 3 includes topics that appear in fewer postings — some in fewer than a
        quarter — but that practitioners and lab FDE teams still expect; those are judgment calls,
        taught last.
      </p>
      <p>
        Postings are wish lists. They show what employers <em>say</em> they want, not what they
        screen for, how much each skill matters on the job, or how companies differ.
      </p>

      <h2>What the counts show</h2>
      <p>
        For example, 40 of the 41 postings (98%) expect customer-facing work, and 32 (78%) expect
        you to build LLM or agent systems. Only 19 (46%) mention evals.
      </p>
      <table>
        <thead>
          <tr>
            <th>Skill</th>
            <th>Postings (of 41)</th>
            <th>Taught in</th>
          </tr>
        </thead>
        <tbody>
          {taught.map((r) => (
            <tr key={r[0]}>
              <td>{r[0]}</td>
              <td>{r[3]}</td>
              <td>{taughtIn(r[5])}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Skills not yet covered as a written module</h2>
      <ul>
        {notCovered.map((r) => (
          <li key={r[0]}>
            <strong>{r[0]}</strong> — named in {r[3]} of 41 postings. Listed as {r[5].toLowerCase()}.
          </li>
        ))}
      </ul>

      <p className="muted small">
        Snapshot 30 November 2026, revised after a review of the first sample.{" "}
        <Link href="/">Back to the course overview</Link>.
      </p>
    </article>
  );
}
