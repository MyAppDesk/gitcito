import type { DiscoveredRepoPath } from '../../../shared/types'
import { canonicalRepoPath } from './repoAlias'

/** One row of the add-from-folder dialog. */
export interface AddFromFolderRow {
  path: string
  name: string
  /** Already in the registry, on the recent list, or open — not offered again. */
  alreadyAdded: boolean
}

/**
 * Match discovered folders against the paths Gitcito already knows.
 *
 * Comparison is canonical, so a trailing slash or a different slash does not
 * make the same folder look new. Duplicate discoveries collapse to one row.
 */
export function classifyDiscovered(found: DiscoveredRepoPath[], knownPaths: string[]): AddFromFolderRow[] {
  const known = new Set(knownPaths.map((p) => canonicalRepoPath(p)))
  const seen = new Set<string>()
  const rows: AddFromFolderRow[] = []
  for (const repo of found) {
    const key = canonicalRepoPath(repo.path)
    if (!key || seen.has(key)) continue
    seen.add(key)
    rows.push({
      path: repo.path,
      name: repo.name || key.split('/').filter(Boolean).pop() || repo.path,
      alreadyAdded: known.has(key)
    })
  }
  rows.sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path))
  return rows
}

/** Paths the user is allowed to tick. Already-added rows stay out of the selection. */
export function selectablePaths(rows: AddFromFolderRow[]): string[] {
  return rows.filter((r) => !r.alreadyAdded).map((r) => r.path)
}
