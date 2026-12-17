/** Growth diary shows this many entries per page. */
export const DIARY_PAGE_SIZE = 5;

/** Slices one page (0-based, clamped to the valid range) out of a list. */
export function pageOf<T>(items: readonly T[], page: number, size: number = DIARY_PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(0, page), pages - 1);
  return { items: items.slice(current * size, current * size + size), page: current, pages };
}
