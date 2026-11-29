import { basename, join } from 'path'
import { readdir, stat } from 'fs/promises'
import { ADD_FROM_FOLDER_DEPTH, type RepoDiscoverResult } from '../shared/types'
import { gitDirOf } from './repoMeta'

// Walking a developer's home directory naively means a million files. Three
// rules keep a scan to a fraction of a second: stop at a repository (its own
// contents are never interesting), never enter a dot-directory, and skip the
// dependency folders that dwarf everything else.

const SKIP = new Set(['node_modules', 'vendor', 'Pods', 'target', 'dist', 'build', 'out'])

// The renderer's depth input clamps to this range too, but a renderer is not
// a trustworthy source of limits — an unbounded depth here is an unbounded
// recursive filesystem walk, so the ceiling is enforced again at the source.
const MAX_SCAN_DEPTH = 10

/** Absolute paths of every repository under `root`, to `depth` levels. */
export async function scanForRepos(root: string, depth: number): Promise<string[]> {
  const found: string[] = []
  await walk(root, Math.min(MAX_SCAN_DEPTH, Math.max(0, depth)), found)
  return found
}

async function walk(dir: string, depth: number, found: string[]): Promise<void> {
  if (await gitDirOf(dir)) {
    found.push(dir)
    return
  }
  if (depth === 0) return

  let entries: string[]
  try {
    const dirents = await readdir(dir, { withFileTypes: true })
    entries = dirents.filter((d) => d.isDirectory()).map((d) => d.name)
  } catch {
    return
  }

  for (const name of entries) {
    if (name.startsWith('.') || SKIP.has(name)) continue
    await walk(join(dir, name), depth - 1, found)
  }
}

function discoverError(err: unknown): RepoDiscoverResult['error'] {
  const code = (err as NodeJS.ErrnoException).code
  if (code === 'EACCES' || code === 'EPERM') return 'denied'
  return 'missing'
}

/**
 * Repositories under `root` for the add-from-folder picker.
 *
 * Unlike `scanRoots`, this does not touch the registry: the user still has to
 * choose which paths to keep. A folder that cannot be read is an error rather
 * than an empty result, so "permission denied" is not reported as "no repos".
 * Unreadable folders *inside* the tree are skipped, the same way a scan skips
 * them — one locked directory must not hide the siblings that can be read.
 */
export async function discoverRepos(root: string, depth = ADD_FROM_FOLDER_DEPTH): Promise<RepoDiscoverResult> {
  const limited = Math.min(MAX_SCAN_DEPTH, Math.max(0, depth))
  try {
    const info = await stat(root)
    if (!info.isDirectory()) return { repos: [], error: 'not-directory' }
  } catch (err) {
    return { repos: [], error: discoverError(err) }
  }
  try {
    await readdir(root)
  } catch (err) {
    return { repos: [], error: discoverError(err) }
  }
  const paths = await scanForRepos(root, limited)
  const repos = paths
    .map((path) => ({ path, name: basename(path) }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path))
  return { repos, error: null }
}
