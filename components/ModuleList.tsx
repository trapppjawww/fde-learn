import Link from "next/link";
import { moduleById, type Module } from "@/lib/curriculum";
import { content } from "@/lib/content";

export function StatusPill({ id }: { id: string }) {
  return content[id] ? <span className="pill pill-ready">ready</span> : <span className="pill">outline</span>;
}

export function ModuleLink({ id }: { id: string }) {
  const m = moduleById(id);
  if (!m) return <span>{id}</span>;
  return (
    <Link href={`/modules/${m.slug}/`}>
      {m.id} {m.title}
    </Link>
  );
}

export function ModuleCards({ modules }: { modules: Module[] }) {
  return (
    <div className="cards">
      {modules.map((m) => (
        <Link key={m.id} href={`/modules/${m.slug}/`} className="card">
          <div className="card-top">
            <span className="mid">{m.id}</span> <StatusPill id={m.id} />
          </div>
          <strong>{m.title}</strong>
          <span className="muted">{m.stage} · {m.depth}</span>
        </Link>
      ))}
    </div>
  );
}
