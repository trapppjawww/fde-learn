import Link from "next/link";
import { BLUEPRINT_SNAPSHOT, moduleById, skillRows, stage1Order, stageRows, tracks } from "@/lib/curriculum";
import { StatusPill } from "@/components/ModuleList";
import { NoKeysHere } from "@/components/Callout";

export default function Home() {
  return (
    <article>
      <h1>Agent engineering &amp; FDE, learned by building</h1>
      <p className="lede">
        A free, self-paced curriculum for forward deployed engineering: build agents, evaluate them, ship them safely,
        and do the customer-facing work around them. Bring your own model, or run everything at $0 in recorded mode.
      </p>
      <p>
        <Link className="button" href="/start/">Start with L-min (about 1–2 hours) →</Link>
      </p>
      <NoKeysHere />

      <h2>The path</h2>
      <table>
        <thead><tr><th>Stage</th><th>Rule</th><th>Modules</th></tr></thead>
        <tbody>
          {stageRows.map((r) => (
            <tr key={r[0]}><td><strong>{r[0]}</strong></td><td>{r[1]}</td><td>{r[2]}</td></tr>
          ))}
        </tbody>
      </table>

      <h2>Stage 1 in prerequisite order</h2>
      <p className="muted">
        Order follows prerequisites; time within the stage is weighted by how many of 41 FDE job postings ask for the
        skill. Track F (field craft) runs in parallel from week 1. Setup modules arrive just in time inside the module
        that first needs them.
      </p>
      <table>
        <thead><tr><th>#</th><th>Block</th><th>Modules</th><th>Share of Stage 1 time</th></tr></thead>
        <tbody>
          {stage1Order.map((row) => (
            <tr key={row.order}>
              <td>{row.order}</td>
              <td>{row.label}</td>
              <td>
                {row.ids.map((id) => {
                  const m = moduleById(id)!;
                  return (
                    <div key={id}>
                      <Link href={`/modules/${m.slug}/`}>{m.id} {m.title.replace(/^L-min: /, "")}</Link> <StatusPill id={id} />
                      {m.setup.length ? (
                        <div className="muted small">
                          setup:{" "}
                          {m.setup.map((s) => (
                            <Link key={s} href={`/modules/${moduleById(s)!.slug}/`}>{s} </Link>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </td>
              <td>{row.share}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Tracks</h2>
      <div className="cards">
        {tracks.map((t) => (
          <Link key={t.key} href={`/tracks/${t.slug}/`} className="card">
            <strong>{t.label}</strong>
            <span className="muted">{t.modules.length} modules</span>
          </Link>
        ))}
      </div>

      <h2>What employers ask for</h2>
      <p className="muted">Share of 41 full-text FDE postings naming each skill (keyword coding, a floor). Snapshot {BLUEPRINT_SNAPSHOT}.</p>
      <table>
        <thead><tr><th>Skill</th><th>Postings</th><th>Taught in</th></tr></thead>
        <tbody>
          {skillRows.slice(0, 14).map((r) => (
            <tr key={r[0]}><td>{r[0]}</td><td>{r[3]}</td><td>{r[5]}</td></tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
