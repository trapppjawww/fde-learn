"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { currentNavLabel, groupForPath, NAV_GROUPS, type NavItem } from "@/lib/outline";

function norm(path: string) {
  if (!path) return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

function ItemLink({ item, path }: { item: NavItem; path: string }) {
  const href = item.href === "/" ? "/" : item.href.endsWith("/") ? item.href : `${item.href}/`;
  const isCurrent = path === href;
  return (
    <li className={item.indent ? "indent" : undefined}>
      <Link
        href={item.href}
        className={`${item.stub ? "is-stub" : "ready"}${isCurrent ? " is-current" : ""}`}
        aria-current={isCurrent ? "page" : undefined}
      >
        {item.label}
        {item.code ? <span className="mid"> {item.code}</span> : null}
      </Link>
    </li>
  );
}

export function Sidebar() {
  const path = norm(usePathname() || "/");
  const openId = groupForPath(path);

  return (
    <nav className="sidebar" id="course-nav" aria-label="Course">
      {NAV_GROUPS.map((g) => {
        const sections = new Map<string | undefined, NavItem[]>();
        for (const item of g.items) {
          const key = item.section;
          const list = sections.get(key) ?? [];
          list.push(item);
          sections.set(key, list);
        }
        return (
          <details key={g.id} open={openId === g.id}>
            <summary>{g.heading}</summary>
            {[...sections.entries()].map(([section, items]) => (
              <ul key={section ?? "main"}>
                {section ? <li className="nav-section">{section}</li> : null}
                {items.map((item) => (
                  <ItemLink key={item.href + (item.id ?? "")} item={item} path={path} />
                ))}
              </ul>
            ))}
          </details>
        );
      })}
    </nav>
  );
}

export function CourseChrome({ children }: { children: React.ReactNode }) {
  const path = norm(usePathname() || "/");
  const label = currentNavLabel(path);
  const [open, setOpen] = useState(false);

  return (
    <div className="shell">
      <div className={`nav-slot${open ? " is-open" : ""}`}>
        <button
          type="button"
          className="course-menu-toggle"
          aria-expanded={open}
          aria-controls="course-nav"
          onClick={() => setOpen((v) => !v)}
        >
          Course menu · {label}
        </button>
        <Sidebar />
      </div>
      <main id="main-content" className="content" tabIndex={-1}>{children}</main>
    </div>
  );
}
