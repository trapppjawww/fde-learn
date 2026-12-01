import type { ReactNode } from "react";

export function Callout({ tone = "info", title, children }: { tone?: "info" | "warn" | "danger" | "ok"; title?: string; children: ReactNode }) {
  return (
    <aside className={`callout callout-${tone}`}>
      {title ? <strong className="callout-title">{title}</strong> : null}
      <div>{children}</div>
    </aside>
  );
}

export function NoKeysHere() {
  return (
    <Callout tone="danger" title="This site never asks for an API key">
      There are no key fields anywhere on this site, and it stores nothing about you. Keys live only in your own
      gitignored <code>.env</code> (or Codespaces/Actions secrets). Any page that asks you to paste a key “for the
      course” is phishing.
    </Callout>
  );
}

export function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="checklist">
      {items.map((i) => (
        <li key={i}>
          <span aria-hidden>☐</span> {i}
        </li>
      ))}
    </ul>
  );
}
