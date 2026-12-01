import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * One missing `}` turns every rule after it into garbage the browser drops —
 * and nothing else notices: typecheck, lint and build all pass while whole
 * screens lose their styles. A merge that resolves two appended blocks is the
 * usual way it happens.
 */
describe('styles.css', () => {
  it('has balanced braces', () => {
    const css = readFileSync(join(__dirname, '../src/renderer/src/styles.css'), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '') // comments
      .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""') // strings may hold braces
    let depth = 0
    let line = 1
    for (const ch of css) {
      if (ch === '\n') line++
      if (ch === '{') depth++
      if (ch === '}' && --depth < 0) throw new Error(`stray "}" near line ${line}`)
    }
    expect(depth, 'a block is never closed').toBe(0)
  })

  /**
   * The squeezed-tab contract, pinned rule by rule. Three regressions live
   * here: flex shrink spreads across every item of a tab in proportion to
   * its width, so an unprotected 13px icon and the hover ✕ were crushed down
   * right along with the name; fit mode's floor has to leave room for a run
   * of text once the ✕ slides open, or a crowded strip shows tabs that are
   * all icon and no label; and the slack that floor leaves on a short-named
   * tab has to land in the name, or the ✕ floats beside the text instead of
   * pinning to the tab's right edge. Changing the numbers is fine — change
   * them deliberately, with the reasoning above in mind, not by accident.
   */
  it('protects fixed-size tab parts and keeps a squeezed tab readable', () => {
    const css = readFileSync(join(__dirname, '../src/renderer/src/styles.css'), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
    // Fit mode's floor must hold the padding, the icon, the hover-open ✕ and
    // still leave a run of text — 84px fit the fixed parts and a letter or two.
    expect(css).toMatch(/\.tabs\.fit \.tab\s*\{[^}]*min-width: 110px/)
    // A group's chips keep the tighter floor: the group scrolls them, so they
    // only need the icon, the ✕ and a few letters.
    expect(css).toMatch(/\.tabs\.fit \.tab\.in-group\s*\{[^}]*min-width: 84px/)
    // The floor's slack lands in the name, so the ✕ opens at the tab's right
    // edge on a short-named tab rather than floating beside the text.
    expect(css).toMatch(/\.tabs\.fit \.tab-name\s*\{[^}]*flex: 1 1 auto/)
    // The icon, the ✕ and the group's hover buttons never join a squeeze;
    // the name is the only part that gives. All three must stay in this rule.
    expect(css).toMatch(/\.tab > svg,[^{}]*\.tab-close,[^{}]*\.tab-group-sync\s*\{[^}]*flex: none/)
    // Fixed mode promises no tab changes width — groups, folders and the +
    // button included — so none of them may be left shrinkable.
    expect(css).toMatch(/\.tab-group-wrap\s*\{[^}]*flex: none/)
    expect(css).toMatch(/\.tab-folder\s*\{[^}]*flex: none/)
    expect(css).toMatch(/\.tab-add\s*\{[^}]*flex: none/)
  })
})
