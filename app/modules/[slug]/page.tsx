import Link from "next/link";
import { notFound } from "next/navigation";
import { allModules, moduleById, moduleBySlug, tracks } from "@/lib/curriculum";
import { nextInCourse, partForModule, plainTitle } from "@/lib/outline";
import { content, OUTLINE_CHANGELOG } from "@/lib/content";
import { Changelog, VerifiedBadge } from "@/components/ModuleMeta";
import { ModuleLink } from "@/components/ModuleList";
import { LabLink } from "@/components/LabLink";

function stripPostingIds(text: string) {
  return text.replace(/\s*\(P\d+(?:,\s*P\d+)*\)/g, "").trim();
}

export const dynamicParams = false;
export function generateStaticParams() {
  return allModules.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const m = moduleBySlug((await params).slug);
  return { title: m ? plainTitle(m.id) : "Module" };
}

export default async function ModulePage({ params }: { params: Promise<{ slug: string }> }) {
  const m = moduleBySlug((await params).slug);
  if (!m) notFound();
  const track = tracks.find((t) => t.key === m.trackKey)!;
  const written = content[m.id];
  const { module: next, warnA8 } = nextInCourse(m.id);
  const nextWritten = next ? content[next.id] : undefined;

  return (
    <article>
      <p className="kicker crumbs">
        <Link href={`/tracks/${track.slug}/`}>{partForModule(m.id) || track.label}</Link>
      </p>
      <h1>{plainTitle(m.id)}</h1>
      <p className="readout-row">
        <VerifiedBadge date={written?.meta.lastVerified} detail={written?.meta.verifiedWith} />
        {written ? <span>~{written.meta.minutes} min</span> : null}
        {written?.meta.lab ? (
          <span>
            Lab: <LabLink id={written.meta.lab.id} tag={written.meta.lab.tag}>{written.meta.lab.tag ?? written.meta.lab.id}</LabLink>
          </span>
        ) : null}
      </p>

      {m.prereqs.length || m.hostId || m.setup.length ? (
        <p className="muted small">
          {m.prereqs.length ? <>Before this: {m.prereqs.map((p, i) => <span key={p}>{i ? ", " : ""}<ModuleLink id={p} /></span>)}. </> : null}
          {m.hostId ? <>Set up when you need it, for <ModuleLink id={m.hostId} />. </> : null}
          {m.setup.length ? <>Setup for this module: {m.setup.map((s, i) => <span key={s}>{i ? ", " : ""}<ModuleLink id={s} /></span>)}.</> : null}
        </p>
      ) : null}

      <section className="objectives">
        <h2>You will be able to</h2>
        <ul>{m.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
        <p className="employer">Why employers care: {stripPostingIds(m.signal)}</p>
      </section>

      {written ? (
        <div className="mdx"><written.Body /></div>
      ) : (
        <section className="stub">
          <p className="pill">Outline only. Lessons and lab come in a later phase.</p>
          <h2>Planned lessons</h2>
          <ul>{m.lessons.map((l) => <li key={l}>{l}</li>)}</ul>
          <h2>Planned lab</h2>
          <p>{m.lab}</p>
          <h2>Assessment</h2>
          <p>{m.assessment}</p>
        </section>
      )}

      <Changelog entries={written?.meta.changelog ?? OUTLINE_CHANGELOG} />

      {next ? (
        <Link className="next-tile" href={`/modules/${next.slug}/`}>
          <span className="readout">Next{moduleById(next.id) && next.trackKey !== m.trackKey ? " · new track" : ""}</span>
          <strong>{plainTitle(next.id)}</strong>
          {nextWritten ? <span className="muted">~{Math.round(nextWritten.meta.minutes / 60) || 1} h</span> : null}
          {warnA8 ? <span className="muted">The human-in-the-loop module is an elective and is still outline-only; this link skips it.</span> : null}
        </Link>
      ) : warnA8 ? (
        <p className="next muted">The human-in-the-loop module is an elective and is still outline-only. There is no further written module after this one.</p>
      ) : null}
    </article>
  );
}
