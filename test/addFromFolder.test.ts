import { describe, expect, it } from 'vitest'
import { classifyDiscovered, selectablePaths } from '../src/renderer/src/lib/addFromFolder'

describe('classifyDiscovered', () => {
  const found = [
    { path: '/code/github/zeta', name: 'zeta' },
    { path: '/code/github/alpha', name: 'alpha' },
    { path: '/code/github/alpha/', name: 'alpha-again' },
    { path: '/code/github/org/beta', name: 'beta' }
  ]

  it('marks paths Gitcito already knows and drops duplicates', () => {
    const rows = classifyDiscovered(found, ['/code/github/alpha/', '/elsewhere/beta'])
    expect(rows.map((r) => [r.name, r.alreadyAdded])).toEqual([
      ['alpha', true],
      ['beta', false],
      ['zeta', false]
    ])
    expect(selectablePaths(rows)).toEqual(['/code/github/org/beta', '/code/github/zeta'])
  })

  it('treats a different slash as the same folder', () => {
    const rows = classifyDiscovered([{ path: 'C:/work/app', name: 'app' }], ['c:\\work\\app\\'])
    expect(rows).toEqual([{ path: 'C:/work/app', name: 'app', alreadyAdded: true }])
    expect(selectablePaths(rows)).toEqual([])
  })
})
