"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { tracks } from "@/lib/curriculum";
import { content } from "@/lib/content";

function norm(path: string) {
  if (!path) return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

export function Sidebar() {
  const path = norm(usePathname() || "/");
  const currentTrack = tracks.find((t) => {
    if (path === `/tracks/${t.slug}/`) return true;
    return t.modules.some((m) => path === `/modules/${m.slug}/`);
  });

  return (
    <nav className="sidebar" aria-label="Curriculum">
      <Link href="/" className={`side-home${path === "/" ? " is-current" : ""}`} aria-current={path === "/" ? "page" : undefined}>
        Skill map
      </Link>
      <Link href="/start/" className={`side-home${path === "/start/" ? " is-current" : ""}`} aria-current={path === "/start/" ? "page" : undefined}>
        Start here: L-min
      </Link>
      {tracks.map((t) => (
        <details key={t.key} open={currentTrack ? currentTrack.key === t.key : t.key === "L"}>
          <summary>{t.label}</summary>
          <ul>
            <li>
              <Link
                href={`/tracks/${t.slug}/`}
                className={path === `/tracks/${t.slug}/` ? "is-current" : undefined}
                aria-current={path === `/tracks/${t.slug}/` ? "page" : undefined}
              >
                Track overview
              </Link>
            </li>
            {t.modules.map((m) => {
              const href = `/modules/${m.slug}/`;
              const current = path === href;
              return (
                <li key={m.id}>
                  <Link
                    href={href}
                    className={`${content[m.id] ? "ready" : "is-stub"}${current ? " is-current" : ""}`}
                    aria-current={current ? "page" : undefined}
                  >
                    <span className="mid">{m.id}</span> {m.title.replace(/^(L-min|Just in time): /, "")}
                  </Link>
                </li>
              );
            })}
          </ul>
        </details>
      ))}
      <Link href="/capstones/" className={`side-home${path === "/capstones/" ? " is-current" : ""}`} aria-current={path === "/capstones/" ? "page" : undefined}>
        Capstones
      </Link>
    </nav>
  );
}
