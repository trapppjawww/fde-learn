import type { ChangelogEntry } from "@/lib/content";

export function VerifiedBadge({ date, detail }: { date?: string; detail?: string }) {
  return date ? (
    <span className="badge badge-ok" title={detail}>Last verified {date}</span>
  ) : (
    <span className="badge badge-muted">Not yet verified (outline)</span>
  );
}

export function Changelog({ entries }: { entries: ChangelogEntry[] }) {
  return (
    <section className="changelog">
      <h2>Changelog</h2>
      <ul>
        {entries.map((e) => (
          <li key={e.date + e.note}>
            <time>{e.date}</time> {e.note}
          </li>
        ))}
      </ul>
    </section>
  );
}
