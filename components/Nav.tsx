import Link from "next/link";
import { tracks } from "@/lib/curriculum";
import { content } from "@/lib/content";

export function Sidebar() {
  return (
    <nav className="sidebar" aria-label="Curriculum">
      <Link href="/" className="side-home">Skill map</Link>
      <Link href="/start/" className="side-home">Start here: L-min</Link>
      {tracks.map((t) => (
        <details key={t.key} open={t.key === "L"}>
          <summary>
            <Link href={`/tracks/${t.slug}/`}>{t.label}</Link>
          </summary>
          <ul>
            {t.modules.map((m) => (
              <li key={m.id}>
                <Link href={`/modules/${m.slug}/`} className={content[m.id] ? "ready" : "is-stub"}>
                  <span className="mid">{m.id}</span> {m.title.replace(/^(L-min|Just in time): /, "")}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
      <Link href="/capstones/" className="side-home">Capstones</Link>
    </nav>
  );
}
