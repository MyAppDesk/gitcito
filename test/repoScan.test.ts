import { describe, it, expect, afterAll } from 'vitest'
import { chmodSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ADD_FROM_FOLDER_DEPTH } from '../src/shared/types'
import { discoverRepos, scanForRepos } from '../src/main/repoScan'

const roots: string[] = []

/** A tree of fake repos: a .git directory is all the scanner looks for. */
function tree(): string {
  const root = mkdtempSync(join(tmpdir(), 'gitcito-scan-'))
  roots.push(root)
  const repo = (rel: string): void => {
    mkdirSync(join(root, rel, '.git'), { recursive: true })
    writeFileSync(join(root, rel, '.git', 'HEAD'), 'ref: refs/heads/main\n')
  }
  repo('alpha')
  repo('client/beta')
  repo('client/gamma')
  repo('too/deep/for/us/delta')
  repo('alpha/vendor/nested')
  repo('node_modules/evil')
  mkdirSync(join(root, 'plain-folder'), { recursive: true })
  return root
}

afterAll(() => {
  for (const r of roots) rmSync(r, { recursive: true, force: true })
})

describe('scanForRepos', () => {
  it('finds repos down to the given depth', async () => {
    const root = tree()
    const found = await scanForRepos(root, 3)
    expect(found).toContain(join(root, 'alpha'))
    expect(found).toContain(join(root, 'client', 'beta'))
    expect(found).toContain(join(root, 'client', 'gamma'))
  })

  it('does not descend past the depth limit', async () => {
    const root = tree()
    const found = await scanForRepos(root, 3)
    expect(found).not.toContain(join(root, 'too', 'deep', 'for', 'us', 'delta'))
  })

  it('stops at a repository rather than walking into it', async () => {
    const root = tree()
    const found = await scanForRepos(root, 5)
    expect(found).not.toContain(join(root, 'alpha', 'vendor', 'nested'))
  })

  it('skips node_modules', async () => {
    const root = tree()
    const found = await scanForRepos(root, 5)
    expect(found).not.toContain(join(root, 'node_modules', 'evil'))
  })

  it('returns nothing for a root that does not exist', async () => {
    expect(await scanForRepos('/definitely/not/here', 3)).toEqual([])
  })
})

describe('discoverRepos', () => {
  it('looks two levels down and sorts by folder name', async () => {
    const root = tree()
    const result = await discoverRepos(root)
    expect(ADD_FROM_FOLDER_DEPTH).toBe(2)
    expect(result.error).toBeNull()
    expect(result.repos.map((r) => r.name)).toEqual(['alpha', 'beta', 'gamma'])
    expect(result.repos.map((r) => r.path)).toEqual([
      join(root, 'alpha'),
      join(root, 'client', 'beta'),
      join(root, 'client', 'gamma')
    ])
  })

  it('reports an empty folder instead of inventing repositories', async () => {
    const root = mkdtempSync(join(tmpdir(), 'gitcito-scan-empty-'))
    roots.push(root)
    expect(await discoverRepos(root)).toEqual({ repos: [], error: null })
  })

  it('reports a missing path and a file', async () => {
    expect(await discoverRepos(join(tmpdir(), 'gitcito-scan-missing-nope'))).toEqual({
      repos: [],
      error: 'missing'
    })
    const file = join(mkdtempSync(join(tmpdir(), 'gitcito-scan-file-')), 'note.txt')
    const parent = join(file, '..')
    roots.push(parent)
    writeFileSync(file, 'nope')
    expect(await discoverRepos(file)).toEqual({ repos: [], error: 'not-directory' })
  })

  it.skipIf(process.platform === 'win32')(
    'reports a folder it cannot read, and still lists a readable sibling',
    async () => {
      if (typeof process.getuid === 'function' && process.getuid() === 0) return
      const root = mkdtempSync(join(tmpdir(), 'gitcito-scan-deny-'))
      roots.push(root)
      const locked = join(root, 'locked')
      const open = join(root, 'open-repo')
      mkdirSync(locked)
      mkdirSync(join(open, '.git'), { recursive: true })
      writeFileSync(join(open, '.git', 'HEAD'), 'ref: refs/heads/main\n')
      chmodSync(locked, 0)
      try {
        expect(await discoverRepos(locked)).toEqual({ repos: [], error: 'denied' })
        const result = await discoverRepos(root)
        expect(result.error).toBeNull()
        expect(result.repos.map((r) => r.path)).toEqual([open])
      } finally {
        chmodSync(locked, 0o700)
      }
    }
  )
})
