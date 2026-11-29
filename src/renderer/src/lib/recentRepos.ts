import type { RepoRef } from '../../../shared/types'
import { canonicalRepoName, canonicalRepoPath } from './repoAlias'

/**
 * How many repositories the launcher, the welcome screen and File → Open recent
 * keep. The Repositories page has its own uncapped Recent section, fed by the
 * registry; this list is the short one a menu can still show.
 *
 * Stored on `settings.recentRepos`, which is written with the rest of the
 * settings file. It is not the open tabs, and closing a tab does not remove
 * an entry. Paths and display names only — never tokens or file contents.
 */
export const RECENT_REPO_LIMIT = 20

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
  if (current[0] && sameRecent(current[0], next)) {
    return current.length <= RECENT_REPO_LIMIT ? current : current.slice(0, RECENT_REPO_LIMIT)
  }
  return [next, ...current.filter((r) => canonicalRepoPath(r.path) !== key)].slice(0, RECENT_REPO_LIMIT)
}

/** Prepend several. The first of `repos` ends up most recent. */
export function touchRecentReposMany(list: RepoRef[] | undefined, repos: RepoRef[]): RepoRef[] {
  let next = list ?? []
  for (const repo of [...repos].reverse()) next = touchRecentRepos(next, repo)
  return next
}
