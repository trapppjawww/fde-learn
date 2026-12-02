import Link from "next/link";
import { SkillMapScene } from "@/components/SkillMapScene";
import { PART_HOURS } from "@/lib/outline";

export default function Home() {
  return (
    <article>
      <h1>Learn to build, test and ship AI agents</h1>
      <p className="lede">
        A free course for working developers. Forward deployed engineers (FDEs) — also called agent
        engineers — build and run AI systems inside a customer&apos;s company. This course teaches the
        engineering and the customer-facing skills that job needs.
      </p>

      <h2>Who it is for</h2>
      <p>
        You write Python or TypeScript and you use git. You do not need to know anything about agents
        already. This is not a beginner programming course. The job bar is real: of the
        postings we read that stated a minimum, the median was about 5 years of engineering
        experience. None of the 41 postings we read in full explicitly accepted career switchers.
      </p>

      <h2>What you will be able to do</h2>
      <ul>
        <li>Build an agent from raw API calls and measure it.</li>
        <li>Find out why it fails and test it.</li>
        <li>Deploy a demo and work with a customer&apos;s messy systems.</li>
      </ul>

      <p className="stat">
        <strong>40 of 41</strong> job postings we read in full ask for customer-facing work.{" "}
        <Link href="/topics/">How we chose the topics</Link>
      </p>

      <h2>Start here</h2>
      <p>Pick the path that matches you. Both are needed; only the order changes.</p>
      <div className="choices">
        <Link className="choice" href="/start/">
          <strong>I already ship code →</strong>
          <span>Go to setup (about 90 minutes). You can take the production-engineering baseline later if you want.</span>
        </Link>
        <Link className="choice" href="/modules/t0-3/">
          <strong>I&apos;m new to production engineering →</strong>
          <span>Start with the 0.3 baseline (about 2 hours), then set up your workspace.</span>
        </Link>
      </div>

      <h2>Time and cost</h2>
      <p>
        The course is about {PART_HOURS.total} hours in total (our estimates, not measurements):
        about {PART_HOURS.part1} hours of core skills, {PART_HOURS.part2} of production work, and {PART_HOURS.part3} of
        advanced modules. Parts 1–3 are written; one elective in Part 3 is still an outline, and the
        capstones are coming later.
      </p>
      <p>
        The content is free. There is no account on this site. You need a GitHub account, git and
        Python 3.10+. There is a $0 route: many labs replay saved model responses in recorded mode
        (no key, no card), and some exercises use a local mock, a stub reviewer, or a free local
        model such as Ollama. If you later choose a paid provider, a typical budget path starts at
        about $5–10 of prepaid credit (the usual provider minimums), with auto-reload off.
      </p>

      <h2 id="path">How the course is ordered</h2>
      <p>
        The course has three parts. Do them in order; each part builds on the one before. Every
        module says how long it should take, and the times below are our estimates, not measurements.
      </p>
      <figure className="skill-map-figure">
        <SkillMapScene />
        <figcaption className="muted">
          A map of the three parts. You can click a node to open that part. The same starting
          points are listed here, and work with a keyboard:
        </figcaption>
        <ul className="skill-map-links">
          <li><Link href="/modules/t0-1/">1. Core skills</Link> — starts at How language models behave</li>
          <li><Link href="/modules/a3/">2. Production</Link> — starts at Model Context Protocol (MCP)</li>
          <li><Link href="/modules/a4/">3. Advanced</Link> — starts at Context engineering</li>
        </ul>
      </figure>
      <div className="parts">
        <section className="part-card">
          <h3>1. Core skills</h3>
          <p className="muted">About {PART_HOURS.part1} hours · 27 modules</p>
          <p>
            Set up safely, build an agent from raw API calls, give it tools, connect it to a
            customer&apos;s systems, find out why it fails and test it, secure it, deploy a demo.
            Alongside, practise the customer side: discovery, scoping, writing and demos.
          </p>
        </section>
        <section className="part-card">
          <h3>2. Production</h3>
          <p className="muted">About {PART_HOURS.part2} hours · 8 modules</p>
          <p>
            Add what real deployments need: the Model Context Protocol, evals in CI, cost and
            latency control, messy data, working inside a customer&apos;s rules.
          </p>
        </section>
        <section className="part-card">
          <h3>3. Advanced</h3>
          <p className="muted">About {PART_HOURS.part3} hours · 10 modules (plus 1 elective, coming soon)</p>
          <p>
            Go deeper: context engineering, memory, multi-agent systems, how coding agents work
            inside, reliability across repeated runs, prompt-injection testing, governance.
          </p>
        </section>
      </div>
      <p>
        <strong>Why this order.</strong> Part 1 covers the core skills you need to build, test, secure
        and demo an agent, plus the customer work that goes with that. Part 2 adds what real
        deployments need. Part 3 goes deeper into topics that take more judgment. The notes on how we
        picked what sits in each part are on{" "}
        <Link href="/topics/">How we chose the topics</Link>.
      </p>
    </article>
  );
}
