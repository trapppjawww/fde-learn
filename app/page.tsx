import Link from "next/link";
import { LoopExplainer } from "@/components/LoopExplainer";
import { PART_HOURS } from "@/lib/outline";

export default function Home() {
  const total = PART_HOURS.total;
  const parts = [
    { n: "1", t: "Core skills", h: PART_HOURS.part1, m: 27, d: "Build an agent from raw API calls, give it tools, test it, secure it, demo it — plus discovery, scoping and writing for a customer." },
    { n: "2", t: "Production", h: PART_HOURS.part2, m: 8, d: "MCP, evals in CI, cost and latency, messy data, and working inside a customer’s rules." },
    { n: "3", t: "Advanced", h: PART_HOURS.part3, m: 10, d: "Context engineering, memory, multi-agent systems, coding-agent internals, prompt-injection testing, governance." },
  ];
  return (
    <article className="landing">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Free course · about {total} hours · no account</p>
          <h1 className="display">Learn to build, test and ship <em>AI agents</em>.</h1>
          <p className="hero-lede">
            Build AI agents from raw API calls, test why they fail, and ship them into a
            customer’s messy systems. You write Python or TypeScript and use git.
          </p>
          <div className="paths">
            <Link className="path" href="/start/">
              <span className="path-k">I already ship code</span>
              <span className="path-v">Set up your workspace · ~90 min</span>
              <span className="path-arrow" aria-hidden="true">→</span>
            </Link>
            <Link className="path path-quiet" href="/modules/t0-3/">
              <span className="path-k">I’m new to production engineering</span>
              <span className="path-v">Check your basics first · ~2 h</span>
              <span className="path-arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <LoopExplainer hero />
      </section>

      <section className="route" aria-labelledby="route-h">
        <h2 id="route-h" className="section-h">The route</h2>
        <p className="section-sub">Three parts, in order. Each builds on the one before.</p>
        <div className="route-bar" aria-hidden="true">
          {parts.map((p) => <span key={p.n} style={{ flexGrow: p.h }} />)}
        </div>
        <ol className="route-parts">
          {parts.map((p) => (
            <li key={p.n} style={{ flexGrow: p.h }}>
              <span className="route-n">Part {p.n}{p.n === "1" ? " · start here" : ""}</span>
              <h3>{p.t}</h3>
              <p className="readout">~{p.h} h · {p.m} modules</p>
              <p>{p.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="facts">
        <div>
          <h2 className="section-h">Who it is for</h2>
          <p>You write Python or TypeScript and use git. You don’t need to know anything about agents yet. This is not a first programming course.</p>
        </div>
        <div>
          <h2 className="section-h">What you will be able to do</h2>
          <ul>
            <li>Build an agent from raw API calls and measure it.</li>
            <li>Find out why it fails, and test it.</li>
            <li>Deploy a demo into a customer’s messy systems.</li>
          </ul>
        </div>
      </section>

      <section className="ink-band" aria-labelledby="cost-h">
        <h2 id="cost-h" className="section-h">$0 is a real route</h2>
        <p>Labs replay saved model responses in recorded mode: no key, no card. If you later pick a paid provider, plan on about $5–10 of prepaid credit with auto-reload off.</p>
        <p className="readout">This site never asks for, accepts or stores API keys.</p>
      </section>
    </article>
  );
}
