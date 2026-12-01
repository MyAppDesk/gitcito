// The Open repository window's search field narrows its lists. Matches the
// same way the ⌘J switcher does — the name first, the path as a fallback — but
// never reorders what it keeps: the launcher lists are recent-first, and a hit
// list that shuffled itself would be harder to aim at. Pure, so what a query
// keeps can be tested without a DOM.

import { fuzzyMatch } from './fuzzy'

export interface LauncherSearchable {
  name: string
  path: string
}

/** Keep the items `query` could mean, in the order they came in. Fragments
 *  match in order, so 'ocr' finds 'octopus-merge'; an empty query keeps the
 *  list untouched. */
export function filterLauncherItems<T extends LauncherSearchable>(items: T[], query: string): T[] {
  const q = query.trim()
  if (!q) return items
  return items.filter((item) => !!fuzzyMatch(q, item.name) || !!fuzzyMatch(q, item.path))
}
