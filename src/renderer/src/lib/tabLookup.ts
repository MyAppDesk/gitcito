import type { TabState } from '../../../shared/types'
import { canonicalRepoPath } from './repoAlias'

/**
 * Where a repository is already open, standalone or inside a group, matched by
 * path since a repo can be renamed independently. Opening the same repo twice
 * would make two tabs fight over one working tree, so callers focus this
 * instead of creating another.
 */
export function focusOpenRepo(
  tabs: TabState[],
  path: string
): { tabs: TabState[]; activeTabId: string } | null {
  // Canonical match: a recent entry spelled `/work/app/` must find the tab
  // holding `/work/app`, or opening it makes a second tab on one working tree.
  const key = canonicalRepoPath(path)
  const existing = tabs.find(
    (t): t is Exclude<TabState, { kind: 'page' }> =>
      t.kind !== 'page' && t.repos.some((r) => canonicalRepoPath(r.path) === key)
  )
  if (!existing) return null
  // The tab's own spelling, so activeRepoPath still matches one of its repos.
  const stored = existing.repos.find((r) => canonicalRepoPath(r.path) === key)?.path ?? path
  const next =
    existing.kind === 'group'
      ? tabs.map((t) => (t.id === existing.id ? { ...t, activeRepoPath: stored } : t))
      : tabs
  return { tabs: next, activeTabId: existing.id }
}
