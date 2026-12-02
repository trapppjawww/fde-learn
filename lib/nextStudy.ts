/** Next-link helper with no path aliases, so unit tests can import it directly. */

export type StudyRef = { id: string; hostId?: string };

export type NextStudy<T extends StudyRef> = {
  module: T | undefined;
  /** True when A8 (elective, currently outline-only) sits between this module and the next link. */
  warnA8: boolean;
};

export function nextStudyFrom<T extends StudyRef>(
  modules: T[],
  currentId: string,
  hasContent: (id: string) => boolean,
): NextStudy<T> {
  const idx = modules.findIndex((m) => m.id === currentId);
  if (idx < 0) return { module: undefined, warnA8: false };
  let warnA8 = false;
  for (let i = idx + 1; i < modules.length; i++) {
    const cand = modules[i];
    if (cand.id === "A8") warnA8 = true;
    if (cand.hostId) continue;
    if (!hasContent(cand.id)) continue;
    return { module: cand, warnA8 };
  }
  return { module: undefined, warnA8 };
}
