import type { ChangelogEntry } from "@/lib/content";

export function VerifiedBadge({ date, detail }: { date?: string; detail?: string }) {
  return date ? (
    <span title={detail}>Last verified {date}</span>
  ) : (
    <span>Not yet verified (outline)</span>
  );
}

export function Changelog({ entries }: { entries: ChangelogEntry[] }) {
  if (!entries.length) return null;
  return (
    <details className="changelog">
      <summary>Changelog</summary>
      <ul>
        {entries.map((e) => (
          <li key={e.date + e.note}>
            <time>{e.date}</time> {e.note}
          </li>
        ))}
      </ul>
    </details>
  );
}
