import { notFound } from "next/navigation";
import { tracks, trackBySlug } from "@/lib/curriculum";
import { TRACK_PLAIN } from "@/lib/outline";
import { ModuleCards } from "@/components/ModuleList";

export const dynamicParams = false;
export function generateStaticParams() {
  return tracks.map((t) => ({ track: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ track: string }> }) {
  const t = trackBySlug((await params).track);
  return { title: t ? (TRACK_PLAIN[t.slug] ?? t.label) : "Topic" };
}

export default async function TrackPage({ params }: { params: Promise<{ track: string }> }) {
  const t = trackBySlug((await params).track);
  if (!t) notFound();
  const byStage = ["L-min", "Stage 1", "Stage 2", "Stage 3"] as const;
  const partName: Record<(typeof byStage)[number], string> = {
    "L-min": "Start here",
    "Stage 1": "Part 1 · Core skills",
    "Stage 2": "Part 2 · Production",
    "Stage 3": "Part 3 · Advanced",
  };
  return (
    <article>
      <h1>{TRACK_PLAIN[t.slug] ?? t.title}</h1>
      <p className="lede">{t.why}</p>
      {byStage.map((s) => {
        const mods = t.modules.filter((m) => m.stage === s);
        return mods.length ? (
          <section key={s}>
            <h2>{partName[s]}</h2>
            <ModuleCards modules={mods} />
          </section>
        ) : null;
      })}
    </article>
  );
}
