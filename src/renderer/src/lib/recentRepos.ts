import type { RepoRef } from '../../../shared/types'
import { canonicalRepoName, canonicalRepoPath } from './repoAlias'

/**
 * The recent list behind the launcher, the welcome screen and File → Open
 * recent. Uncapped: a repository stays until the user removes it or clears the
 * list. Only the native menu trims what it shows (see `appMenu.ts`).
 *
 * Stored on `settings.recentRepos`, which is written with the rest of the
 * settings file. It is not the open tabs, and closing a tab does not remove
 * an entry. Paths and display names only — never tokens or file contents.
 */

function asRecent(existing: RepoRef | undefined, repo: RepoRef): RepoRef {
  const path = existing?.path ?? repo.path
  const name = repo.name.trim() || existing?.name || canonicalRepoName(path)
  const worktreeRoot = repo.worktreeRoot ?? existing?.worktreeRoot
  return worktreeRoot ? { path, name, worktreeRoot } : { path, name }
}

function sameRecent(a: RepoRef, b: RepoRef): boolean {
  return a.path === b.path && a.name === b.name && a.worktreeRoot === b.worktreeRoot
}

/**
 * Move `repo` to the front. Returns the same array when it is already there
 * with the same name, so a tab switch that changes nothing does not rewrite
 * settings.
 */
export function touchRecentRepos(list: RepoRef[] | undefined, repo: RepoRef): RepoRef[] {
  const current = list ?? []
  const key = canonicalRepoPath(repo.path)
  const existing = current.find((r) => canonicalRepoPath(r.path) === key)
  const next = asRecent(existing, repo)
  if (current[0] && sameRecent(current[0], next)) return current
  return [next, ...current.filter((r) => canonicalRepoPath(r.path) !== key)]
}

/** Recent entries that are not open in any tab, in recent order. Compared by
 *  canonical path, so `/work/app/` is not listed beside an open `/work/app`. */
export function recentNotOpen(recent: RepoRef[] | undefined, openPaths: string[]): RepoRef[] {
  const open = new Set(openPaths.map(canonicalRepoPath))
  return (recent ?? []).filter((r) => !open.has(canonicalRepoPath(r.path)))
}

/** Prepend several. The first of `repos` ends up most recent. */
export function touchRecentReposMany(list: RepoRef[] | undefined, repos: RepoRef[]): RepoRef[] {
  let next = list ?? []
  for (const repo of [...repos].reverse()) next = touchRecentRepos(next, repo)
  return next
}
