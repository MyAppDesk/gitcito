import { describe, it, expect } from 'vitest'
import { filterLauncherItems } from '../src/renderer/src/lib/launcherSearch'

const item = (name: string, path = `/demo/${name}`) => ({ name, path })
const names = (items: { name: string }[]): string[] => items.map((i) => i.name)

const recents = [
  item('gitcito-app'),
  item('my-site', '/work/clients/my-site'),
  item('work-api'),
  item('octopus-merge'),
  item('dotfiles', '/Users/demo/.dotfiles')
]

describe('filterLauncherItems', () => {
  it('returns the same list untouched without a query', () => {
    expect(filterLauncherItems(recents, '')).toBe(recents)
    expect(filterLauncherItems(recents, '   ')).toBe(recents)
  })

  it('trims the query before matching', () => {
    expect(names(filterLauncherItems(recents, '  work  '))).toEqual(['my-site', 'work-api'])
  })

  it('matches the name case-insensitively', () => {
    expect(names(filterLauncherItems(recents, 'GITCITO'))).toEqual(['gitcito-app'])
  })

  it('falls back to the path when the name says nothing', () => {
    expect(names(filterLauncherItems(recents, 'clients'))).toEqual(['my-site'])
    expect(names(filterLauncherItems(recents, 'demo'))).toEqual([
      'gitcito-app',
      'work-api',
      'octopus-merge',
      'dotfiles'
    ])
  })

  it('matches fragments in order, the way the switcher does', () => {
    expect(names(filterLauncherItems(recents, 'ocr'))).toEqual(['octopus-merge'])
    expect(names(filterLauncherItems(recents, 'wfapi'))).toEqual([]) // not a subsequence of 'work-api'
  })

  it('keeps recent-first order instead of ranking by score', () => {
    // 'site' hits both, but the list order decides — not how tight the match is.
    const ordered = [item('my-site'), item('website-redesign')]
    expect(names(filterLauncherItems(ordered, 'site'))).toEqual(['my-site', 'website-redesign'])
  })

  it('drops everything when nothing matches', () => {
    expect(filterLauncherItems(recents, 'zzz')).toEqual([])
  })

  it('carries the item properties through the filter', () => {
    const withProps = [{ name: 'api', path: '/r/api', onSelect: () => {} }]
    const kept = filterLauncherItems(withProps, 'api')
    expect(kept[0].onSelect).toBe(withProps[0].onSelect)
  })
})
