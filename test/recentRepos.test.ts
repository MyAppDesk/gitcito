import { describe, expect, it } from 'vitest'
import { recentNotOpen, touchRecentRepos, touchRecentReposMany } from '../src/renderer/src/lib/recentRepos'
import type { RepoRef } from '../src/shared/types'

const repo = (path: string, name = path.split('/').pop() ?? path): RepoRef => ({ path, name })

describe('touchRecentRepos', () => {
  it('moves a repository to the front and drops the duplicate', () => {
    const next = touchRecentRepos([repo('/a'), repo('/b'), repo('/c')], repo('/c', 'c'))
    expect(next.map((r) => r.path)).toEqual(['/c', '/a', '/b'])
  })

  it('keeps the same array when the repository is already first', () => {
    const list = [repo('/a', 'A'), repo('/b')]
    expect(touchRecentRepos(list, repo('/a', 'A'))).toBe(list)
  })

  it('updates the display name without forking the stored path', () => {
    const next = touchRecentRepos([repo('/work/app/', 'app')], { path: '/work/app', name: 'Work app' })
    expect(next).toEqual([{ path: '/work/app/', name: 'Work app' }])
  })

  it('keeps every entry, with no cap, and stores only a path and a name', () => {
    const list = Array.from({ length: 50 }, (_, i) => repo(`/r/${i}`))
    const next = touchRecentRepos(list, repo('/fresh'))
    expect(next).toHaveLength(51)
    expect(next[0]).toEqual({ path: '/fresh', name: 'fresh' })
    expect(next.some((r) => r.path === '/r/49')).toBe(true)
    expect(Object.keys(next[0]).sort()).toEqual(['name', 'path'])
  })

  it('puts the first of a batch at the front', () => {
    const next = touchRecentReposMany([repo('/old')], [repo('/one'), repo('/two')])
    expect(next.map((r) => r.path)).toEqual(['/one', '/two', '/old'])
  })
})

describe('recentNotOpen', () => {
  it('drops repositories open in a tab, matching by canonical path, and keeps the order', () => {
    const recent = [repo('/a'), repo('/b/'), repo('/c'), repo('/d')]
    expect(recentNotOpen(recent, ['/b', '/d']).map((r) => r.path)).toEqual(['/a', '/c'])
  })

  it('handles a missing list', () => {
    expect(recentNotOpen(undefined, ['/a'])).toEqual([])
  })
})
