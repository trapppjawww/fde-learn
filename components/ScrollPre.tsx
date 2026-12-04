"use client";

import { useEffect, useRef, useState, type HTMLAttributes } from "react";

/** A <pre> that becomes keyboard-focusable (and named) only when it actually scrolls. */
export function ScrollPre({ label = "Code", ...props }: HTMLAttributes<HTMLPreElement> & { label?: string }) {
  const ref = useRef<HTMLPreElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <pre
      ref={ref}
      {...props}
      tabIndex={scrolls ? 0 : undefined}
      role={scrolls ? "region" : undefined}
      aria-label={scrolls ? `${label} (scrollable)` : undefined}
    />
  );
}
