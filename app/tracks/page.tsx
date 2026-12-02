import type { Metadata } from "next";
import Link from "next/link";
import { tracks } from "@/lib/curriculum";
import { TRACK_PLAIN } from "@/lib/outline";

export const metadata: Metadata = { title: "Browse by topic" };

export default function TracksIndex() {
  return (
    <article>
      <h1>Browse by topic</h1>
      <p className="lede">
        The course is organised in learning order in the menu. These pages group the same modules
        by topic, if you want to jump to one area.
      </p>
      <div className="cards">
        {tracks.map((t) => (
          <Link key={t.key} href={`/tracks/${t.slug}/`} className="card">
            <strong>{TRACK_PLAIN[t.slug] ?? t.label}</strong>
            <span className="muted">{t.modules.length} modules</span>
          </Link>
        ))}
      </div>
    </article>
  );
}
