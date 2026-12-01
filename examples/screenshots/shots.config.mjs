// Declarative screenshot manifest.
//
// Each entry describes ONE feature shot: which playground repo(s) to load, an
// optional `prepare` step that mutates the repo on disk before launch (e.g.
// start a merge so there are live conflicts), and a `drive` step that puts the
// running UI into the exact state to capture via the `__shot` store bridge.
//
// `themes` controls output: a single theme writes `<out>.webp`; multiple themes
// write `<out>-<theme>.webp` (matching the README's graph-light / graph-dark).
//
// Add a feature → add an entry here. `npm run screenshots <name>` regenerates
// just that one; `npm run screenshots` regenerates all.

import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeFile, mkdir, rm, chmod } from 'node:fs/promises'
import { chmodSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), 'assets')

/** Throwaway SSH keys for the ssh-keys shot. Outside the repository on purpose:
 *  disposable or not, these are real private key files. */
const DEMO_SSH = join(tmpdir(), 'gitcito-demo-ssh')

/** A neutral shell for terminal shots. The real one runs the machine's profile,
 *  whose prompt prints the user, the host name and often the LAN address.
 *  `bash --noprofile --norc` reads none of it; the prompt is a bare `$ `. */
const DEMO_SHELL = join(tmpdir(), 'gitcito-demo-shell.sh')
/** Its own HOME, not DEMO_HOME: the credential shot wipes that one in `prepare`,
 *  which under --jobs would pull it from under a running terminal. */
const DEMO_SHELL_HOME = join(tmpdir(), 'gitcito-demo-shell-home')
const neutralShell = () => {
  writeFileSync(DEMO_SHELL, '#!/bin/sh\nexport PS1="$ "\nexec bash --noprofile --norc\n')
  chmodSync(DEMO_SHELL, 0o755)
  mkdirSync(DEMO_SHELL_HOME, { recursive: true })
  return { SHELL: DEMO_SHELL, HOME: DEMO_SHELL_HOME }
}

/** A throwaway HOME for the credential-helper shot: the real one holds this
 *  machine's global git config and possibly live passwords. */
const DEMO_HOME = join(tmpdir(), 'gitcito-demo-home')
// Stand-in SDK CLIs for the run-target shot — see the launch-device entry.
const DEMO_SDK = join(tmpdir(), 'gitcito-demo-sdk')

/**
 * Expand sidebar sections by their title (as rendered: 'WORKTREES').
 *
 * Every section renders the same `.sb-section` / `.sb-header` markup and keeps
 * `open` in local component state, so there is nothing to set through the store
 * and no per-section selector to aim at — the visible title is the only thing
 * that tells them apart. A single click is right because each shot launches
 * with a fresh userData dir, so these sections are always at their collapsed
 * default.
 */
async function openSections(page, titles) {
  await page.evaluate((wanted) => {
    for (const header of document.querySelectorAll('.sb-header')) {
      const title = header.querySelector('.sb-title')?.textContent?.trim()
      if (title && wanted.includes(title)) header.click()
    }
  }, titles)
}

/**
 * Seed a repository's todo list through the settings store.
 *
 * Written straight into `repoTodos` rather than through `addTodo` so the ages
 * are fixed offsets from launch: "2 days ago" instead of "just now" for every
 * row, which is what makes the sort order legible in a still.
 */
async function seedTodos(page, repoPath) {
  await page.evaluate((p) => {
    const day = 86400000
    const now = Date.now()
    window.__shot.settings.getState().update((cur) => ({
      ...cur,
      repoTodos: {
        ...(cur.repoTodos ?? {}),
        [p]: [
          {
            id: 'shot1',
            title: 'Retry limit is hard-coded to 3 — make it configurable',
            done: false,
            priority: 'high',
            createdAt: now - 3 * day,
            branch: 'main',
            notes: 'src/net/client.ts, the loop at the bottom of send(). Config lives in settings.ts already, so this is one field plus a default. Ask whether 0 should mean "never retry" or "retry forever" before shipping.'
          },
          { id: 'shot2', title: 'Rename `tmp2` in the parser before the PR goes up', done: false, priority: 'normal', createdAt: now - 2 * day, branch: 'main' },
          { id: 'shot3', title: 'Fixture path is wrong on Windows', done: false, priority: 'normal', createdAt: now - day, branch: 'feature/report-export' },
          { id: 'shot4', title: 'Drop the dead flag in the CLI help text', done: false, priority: 'low', createdAt: now - 4 * day, branch: 'main' },
          { id: 'shot5', title: 'Write the migration note for the schema change', done: true, priority: 'normal', createdAt: now - 5 * day, doneAt: now - 4 * 3600000, branch: 'main' }
        ]
      }
    }))
  }, repoPath)
}

/**
 * @typedef {Object} Shot
 * @property {string}   out      Output basename under docs/screenshots.
 * @property {string[]} repos    Playground repo dir names; first is active.
 * @property {'repo'|'group'} [kind]  Tab kind (default 'repo').
 * @property {boolean}  [groupLanding]  Show the group landing page (no active repo).
 * @property {('light'|'dark')[]} [themes]  Themes to emit (default ['dark']).
 * @property {boolean} [keychain]  Grant keychain consent for this shot. Only for
 *   shots that need a readable vault — granting makes macOS raise its own
 *   dialog, which Playwright cannot dismiss. Everything else runs declined.
 * @property {Record<string,string>} [env]  Extra env for the launched app. For
 *   redirecting something machine-specific (e.g. GITCITO_SSH_DIR) at a fake.
 * @property {string} [clipTo]  CSS selector to crop the shot to. For a detail too
 *   small to read in a 1440px window (a title-bar control, a single badge).
 * @property {number} [clipPad]  Padding around `clipTo`, in px (default 12).
 * @property {(ctx: {repoPaths: Record<string,string>, run: Function}) => Promise<void>} [prepare]
 * @property {(page: import('playwright').Page, repoPaths: Record<string,string>) => Promise<void>} [drive]
 * @property {{name: string, durationMs: number, drive: Function}} [gif]  Optional motion clip.
 */

/** @type {Shot[]} */
export const shots = [
  {
    out: 'repo-groups',
    kind: 'group',
    repos: ['octopus-merge', 'merge-conflict', 'tags-and-releases', 'deep-history-monorepo'],
    groupLanding: true,
    themes: ['light'],
    recents: ['multi-remote', 'collaborators', 'reflog-recovery']
  },
  {
    // The Open repository window's search field, mid-query. 'merge' keeps two
    // of the six recents — matched on the name only, since the seeded paths
    // all share /tmp/gitcito-demo/, and 'merge' is not a fragment of that.
    out: 'open-repo-search',
    repos: ['octopus-merge'],
    themes: ['dark'],
    recents: ['octopus-merge', 'merge-conflict', 'tags-and-releases', 'deep-history-monorepo', 'multi-remote', 'code-search'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'launcher' }))
      await page.waitForSelector('.launcher-search-input', { timeout: 10000 })
      await page.fill('.launcher-search-input', 'merge')
      await page.waitForTimeout(400)
    }
  },
  {
    out: 'graph',
    repos: ['octopus-merge'],
    themes: ['light', 'dark']
  },
  {
    out: 'add-from-folder',
    repos: ['octopus-merge'],
    themes: ['dark'],
    // The folder chooser is a native dialog, so the still opens the list the
    // chooser would have produced. Paths are a throwaway demo tree.
    drive: async (page) => {
      await page.evaluate(() => {
        window.__shot.ui.getState().openModal({
          kind: 'add-repos-from-folder',
          root: '/demo/github',
          rows: [
            { path: '/demo/github/alpha', name: 'alpha', alreadyAdded: false },
            { path: '/demo/github/beta', name: 'beta', alreadyAdded: false },
            { path: '/demo/github/org/gamma', name: 'gamma', alreadyAdded: true },
            { path: '/demo/github/zeta', name: 'zeta', alreadyAdded: false }
          ],
          onConfirm: () => {}
        })
      })
      await page.waitForSelector('.add-folder-row', { timeout: 10000 })
      await page.waitForTimeout(400)
    }
  },
  {
    out: 'reset-to-commit',
    repos: ['octopus-merge'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['octopus-merge']
      await page.evaluate((p) => {
        window.__shot.ui.getState().openModal({
          kind: 'reset-to-commit',
          repoPath: p,
          sha: '0123456789abcdef',
          shortSha: '0123456',
          branch: 'main',
          dirty: true,
          onReset: () => {}
        })
      }, repo)
      await page.waitForTimeout(500)
    }
  },
  {
    out: 'conflict-resolver',
    repos: ['merge-conflict'],
    themes: ['light'],
    // The scenario leaves the repo on main; start the merge so conflicts exist.
    // Reset first so re-runs (which leave the repo mid-merge) stay idempotent.
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['merge-conflict']
      await run('git', ['-C', repo, 'merge', '--abort'], { allowFail: true })
      await run('git', ['-C', repo, 'checkout', '-f', 'main'], { allowFail: true })
      await run('git', ['-C', repo, 'merge', 'feature'], { allowFail: true })
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['merge-conflict']
      await page.evaluate(async (repoPath) => {
        const s = window.__shot
        // Pick the first conflicted file and open the resolver on it.
        const data = s.repo.getState().repos[repoPath]
        const file = data?.status?.conflicted?.[0]?.path
        s.repo.getState().select(repoPath, { type: 'wip' })
        if (file) s.ui.getState().setConflictView({ repoPath, file })
      }, repo)
    }
  },
  {
    out: 'conflict-lockfile',
    repos: ['xcode-project'],
    themes: ['light'],
    // `pods` bumps Alamofire, main bumps SnapKit — a Podfile.lock collision.
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['xcode-project']
      await run('git', ['-C', repo, 'merge', '--abort'], { allowFail: true })
      await run('git', ['-C', repo, 'checkout', '-f', 'main'], { allowFail: true })
      await run('git', ['-C', repo, 'merge', 'pods'], { allowFail: true })
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['xcode-project']
      await page.evaluate(async (repoPath) => {
        const s = window.__shot
        s.repo.getState().select(repoPath, { type: 'wip' })
        s.ui.getState().setConflictView({ repoPath, file: 'Podfile.lock' })
      }, repo)
    }
  },
  {
    out: 'preview-plist',
    repos: ['xcode-project'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['xcode-project']
      await page.evaluate(async (repoPath) => {
        const s = window.__shot
        s.repo.getState().select(repoPath, { type: 'wip' })
        s.ui.getState().setFileView({
          repoPath,
          file: 'Demo/Info.plist',
          source: { type: 'tree' },
          mode: 'preview'
        })
      }, repo)
    }
  },
  {
    out: 'preview-xcodeproj',
    repos: ['xcode-project'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['xcode-project']
      await page.evaluate(async (repoPath) => {
        const s = window.__shot
        s.repo.getState().select(repoPath, { type: 'wip' })
        s.ui.getState().setFileView({
          repoPath,
          file: 'Demo.xcodeproj/project.pbxproj',
          source: { type: 'tree' },
          mode: 'preview'
        })
      }, repo)
    }
  },
  {
    out: 'conflict-pbxproj',
    repos: ['xcode-project'],
    themes: ['light'],
    // Merge `feature` into main so the project.pbxproj conflicts. Reset first so
    // re-runs (which leave the repo mid-merge) stay idempotent.
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['xcode-project']
      await run('git', ['-C', repo, 'merge', '--abort'], { allowFail: true })
      await run('git', ['-C', repo, 'checkout', '-f', 'main'], { allowFail: true })
      await run('git', ['-C', repo, 'merge', 'feature'], { allowFail: true })
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['xcode-project']
      await page.evaluate(async (repoPath) => {
        const s = window.__shot
        s.repo.getState().select(repoPath, { type: 'wip' })
        s.ui.getState().setConflictView({ repoPath, file: 'Demo.xcodeproj/project.pbxproj' })
      }, repo)
    }
  },
  {
    out: 'image-diff',
    // A throwaway repo with two commits of the same image, so the diff shows a
    // real before/after (the mascot illustrations in ./assets) instead of a
    // tiny generated swatch.
    repos: ['image-showcase'],
    themes: ['light'],
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['image-showcase']
      await run('rm', ['-rf', repo])
      await run('git', ['init', '-q', repo])
      await run('git', ['-C', repo, 'config', 'user.email', 'team@gitcito.dev'])
      await run('git', ['-C', repo, 'config', 'user.name', 'Gitcito'])
      await run('cp', [join(ASSETS, 'hero-before.png'), join(repo, 'mascot.png')])
      await run('git', ['-C', repo, 'add', '-A'])
      await run('git', ['-C', repo, 'commit', '-qm', 'feat: add mascot illustration'])
      await run('cp', [join(ASSETS, 'hero-after.png'), join(repo, 'mascot.png')])
      await run('git', ['-C', repo, 'add', '-A'])
      await run('git', ['-C', repo, 'commit', '-qm', 'design: summer-vibes mascot redesign'])
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['image-showcase']
      await page.evaluate((repoPath) => {
        const s = window.__shot
        const head = s.repo.getState().repos[repoPath].commits[0] // the redesign commit
        s.ui.getState().setFileView({
          repoPath,
          file: 'mascot.png',
          source: { type: 'commit', hash: head.hash },
          mode: 'diff'
        })
      }, repo)
    }
  },
  {
    out: 'markdown-preview',
    repos: ['binary-images-unicode'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['binary-images-unicode']
      await page.evaluate(async (repoPath) => {
        const s = window.__shot
        const head = s.repo.getState().repos[repoPath]?.commits?.[0]
        s.ui.getState().setFileView({
          repoPath,
          file: 'README.md',
          source: { type: 'commit', hash: head.hash },
          mode: 'preview'
        })
      }, repo)
    }
  },
  {
    // The size-cap refusal: a file past the in-memory cap shows its size and
    // an opt-in "Load anyway" instead of silently allocating hundreds of MB.
    out: 'file-too-large',
    repos: ['binary-images-unicode'],
    themes: ['dark'],
    prepare: async ({ repoPaths }) => {
      // ~20MB of plausible log text, untracked — past the 16MB text cap.
      const line = '2026-08-20T10:00:00Z info request handled in 12ms path=/api/health status=200\n'
      await writeFile(join(repoPaths['binary-images-unicode'], 'server.log'), line.repeat(260000))
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['binary-images-unicode']
      await page.evaluate(async (repoPath) => {
        const s = window.__shot
        await s.waitForRepo(repoPath)
        s.ui.getState().setFileView({ repoPath, file: 'server.log', source: { type: 'tree' }, mode: 'file' })
      }, repo)
      await page.waitForTimeout(600)
    }
  },
  {
    // Empty repository chat: the example-request chips and the config-wizard
    // wand in the header, before anything has been asked.
    out: 'repo-chat-empty',
    repos: ['deep-history-monorepo'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['deep-history-monorepo']
      await page.evaluate(async (path) => {
        const shot = window.__shot
        await shot.waitForRepo(path)
        shot.ui.getState().openChatPanel()
      }, repo)
      await page.waitForSelector('.ai-ask-chip')
      await page.waitForTimeout(300)
    }
  },
  {
    // Repository chat with a finished exchange and pinned context. The reply is
    // seeded through the store on purpose: a shot must never call a provider,
    // and a screenshot of a real answer would change on every capture.
    out: 'repo-chat',
    repos: ['deep-history-monorepo'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['deep-history-monorepo']
      await page.evaluate(async (path) => {
        const shot = window.__shot
        await shot.waitForRepo(path)
        const head = shot.repo.getState().repos[path]?.commits?.[0]
        shot.chat.setState({
          threads: {
            [path]: {
              pending: false,
              error: null,
              skipped: [],
              attachments: [
                { kind: 'file', path: 'packages/api/src/index.ts' },
                ...(head ? [{ kind: 'commit', hash: head.hash }] : [])
              ],
              messages: [
                {
                  id: 1,
                  role: 'user',
                  content: 'Where does the API service read its configuration, and what did the last commit change?',
                  attachments: [{ kind: 'file', path: 'packages/api/src/index.ts' }]
                },
                {
                  id: 2,
                  role: 'assistant',
                  content:
                    'The API reads its configuration at start-up in `packages/api/src/index.ts`, before the server is bound — so a missing value fails fast rather than on the first request.\n\nThe last commit only touched `infra/docker-compose.yml`; it does not change how the value is read.',
                  sources: [
                    { id: 'E1', path: 'packages/api/src/index.ts', startLine: 1, endLine: 24 },
                    { id: 'E2', path: 'infra/docker-compose.yml', startLine: 1, endLine: 18 }
                  ]
                }
              ]
            }
          }
        })
        shot.ui.getState().openChatPanel()
      }, repo)
      await page.waitForTimeout(500)
    }
  },
  {
    // A chat reply proposing git actions, waiting for approval: the card with
    // its Run/Dismiss footer. Seeded through the store — a shot never calls a
    // provider, and the proposal must be byte-stable.
    out: 'repo-chat-actions',
    repos: ['deep-history-monorepo'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['deep-history-monorepo']
      await page.evaluate(async (path) => {
        const shot = window.__shot
        await shot.waitForRepo(path)
        shot.chat.setState({
          threads: {
            [path]: {
              pending: false,
              error: null,
              skipped: [],
              attachments: [],
              messages: [
                { id: 1, role: 'user', content: 'Stage the docs changes and commit them as a docs fix.' },
                {
                  id: 2,
                  role: 'assistant',
                  content:
                    'Two steps: stage the changed documentation files, then commit them with a conventional message. Review and run below.',
                  sources: [],
                  actions: [
                    {
                      type: 'stage',
                      files: ['docs/guide.md', 'docs/setup.md'],
                      description: 'Stage the two changed documentation files'
                    },
                    {
                      type: 'commit',
                      message: 'docs: clarify setup guide',
                      description: 'Commit the staged documentation changes'
                    }
                  ],
                  actionsState: 'pending'
                }
              ]
            }
          }
        })
        shot.ui.getState().openChatPanel()
      }, repo)
      await page.waitForSelector('.repo-chat-actions')
      await page.waitForTimeout(400)
    }
  },
  {
    // A plan that reaches the network: the push and pull-request widgets under
    // their action rows. Seeded like the card above — the widgets read the
    // repository's own branches and remote, so the picture is real even though
    // the proposal is planted.
    out: 'repo-chat-remote-actions',
    repos: ['pr-ready-branch'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['pr-ready-branch']
      await page.evaluate(async (path) => {
        const shot = window.__shot
        await shot.waitForRepo(path)
        shot.chat.setState({
          threads: {
            [path]: {
              pending: false,
              error: null,
              skipped: [],
              attachments: [],
              messages: [
                { id: 1, role: 'user', content: 'Push this branch and open a pull request against main.' },
                {
                  id: 2,
                  role: 'assistant',
                  content:
                    'Two steps: publish the branch to origin, then open a pull request onto main. Review and run below.',
                  sources: [],
                  actions: [
                    {
                      type: 'push',
                      remote: 'origin',
                      description: 'Publish the feature branch to origin'
                    },
                    {
                      type: 'open_pr',
                      title: 'feat: add the awesome helper',
                      body: 'Adds the helper and its call site.',
                      target: 'main',
                      draft: true,
                      description: 'Open a draft pull request onto main'
                    }
                  ],
                  actionsState: 'pending'
                }
              ]
            }
          }
        })
        shot.ui.getState().openChatPanel()
      }, repo)
      await page.waitForSelector('.action-widget-pr')
      await page.waitForTimeout(400)
    }
  },
  {
    // The chat image hover preview: an answer that mentions a committed image
    // (mascot.png in the image-showcase repo), with the popup open over it.
    out: 'repo-chat-image-hover',
    repos: ['image-showcase'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['image-showcase']
      await page.evaluate(async (path) => {
        const shot = window.__shot
        await shot.waitForRepo(path)
        shot.chat.setState({
          threads: {
            [path]: {
              pending: false,
              error: null,
              skipped: [],
              attachments: [],
              messages: [
                { id: 1, role: 'user', content: 'Which file holds the mascot illustration?' },
                {
                  id: 2,
                  role: 'assistant',
                  content:
                    'The mascot lives in mascot.png at the repository root — the last commit replaced it with the summer-vibes redesign.',
                  sources: []
                }
              ]
            }
          }
        })
        shot.ui.getState().openChatPanel()
      }, repo)
      await page.hover('.repo-chat-img-ref')
      await page.waitForSelector('.repo-chat-img-pop img')
      await page.waitForTimeout(400)
    }
  },
  {
    out: 'ai-subscription',
    clipTo: '.subscription-setup',
    clipPad: 0,
    repos: ['octopus-merge'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'ai' }))
      await page.getByRole('button', { name: 'Use my subscription' }).click()
      await page.getByRole('button', { name: 'Test connection' }).waitFor()
    }
  },
  {
    out: 'settings-ai',
    repos: ['octopus-merge'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'ai' }))
    }
  },
  {
    // The one-time notice an upgraded install sees, explaining that the single
    // provider and key it had is now the first AI account.
    out: 'ai-accounts-notice',
    repos: ['octopus-merge'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'ai-accounts-notice' }))
      await page.waitForTimeout(400)
    }
  },
  {
    // Settings → AI, scrolled to the Repository chat block: the enable switch,
    // the chat-only model, and the committed-content-only guard.
    out: 'settings-repo-chat',
    repos: ['octopus-merge'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'ai' }))
      await page.waitForTimeout(400)
      await page.evaluate(() => {
        // The section has no id of its own — its heading is the only handle.
        const heading = [...document.querySelectorAll('h4')].find((el) =>
          /repository chat/i.test(el.textContent ?? '')
        )
        heading?.scrollIntoView({ block: 'center' })
      })
      await page.waitForTimeout(400)
    }
  },
  {
    out: 'settings-themes',
    repos: ['octopus-merge'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'themes' }))
    }
  },
  {
    // Settings → Themes → Graph tab: lane palette, line corners, density,
    // thickness, with the live mini-graph preview.
    out: 'settings-graph',
    repos: ['octopus-merge'],
    themes: ['dark'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'themes' }))
      await page.waitForTimeout(300)
      await page.click('.theme-tabs .theme-tab:nth-child(2)').catch(() => {})
      await page.waitForTimeout(400)
    }
  },

  {
    // The title-bar profile avatar wearing its cross face. Cropped, because the
    // whole point is a 26px control: in a full 1440px window it is a speck, and
    // a shot nobody can read is worse than no shot.
    out: 'avatar-mood',
    repos: ['merge-conflict'],
    themes: ['dark'],
    clipTo: '.profile-switcher',
    clipPad: 14,
    // Same dance as the conflict resolver: the scenario leaves the repo on main,
    // so start the merge to get live conflicts, and reset first so re-runs (which
    // leave it mid-merge) stay idempotent.
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['merge-conflict']
      await run('git', ['-C', repo, 'merge', '--abort'], { allowFail: true })
      await run('git', ['-C', repo, 'checkout', '-f', 'main'], { allowFail: true })
      await run('git', ['-C', repo, 'merge', 'feature'], { allowFail: true })
    },
    drive: async (page) => {
      await page.evaluate(() => {
        window.__shot.settings.getState().update((s) => ({
          ...s,
          // Never photograph the machine. The default profile carries this
          // computer's git identity, and a Gravatar hit on it would bake a real
          // person's face and address into a committed screenshot. Off means the
          // generated blob, offline, every time — which is the subject anyway.
          commitAvatars: false,
          // Stills disable animations, but a static blob is also the cheaper DOM
          // and one less thing to differ between runs.
          avatarMotion: false,
          profiles: s.profiles.map((p, i) =>
            i === 0 ? { ...p, name: 'Ada Lovelace', gitEmail: 'ada@example.com' } : p
          )
        }))
      })
      await page.waitForTimeout(300)
    }
  },

  {
    // Settings → General with the language dropdown open, so the shot shows the
    // flags and the endonyms rather than one closed field.
    out: 'languages',
    repos: ['octopus-merge'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() =>
        window.__shot.ui.getState().openModal({ kind: 'settings', page: 'general' })
      )
      await page.waitForTimeout(400)
      await page.click('.langpick-btn').catch(() => {})
      await page.waitForTimeout(400)
    }
  },
  {
    // The whole window in Arabic: sidebar on the right, toolbar reversed — and
    // the graph, the shas and the paths still reading left-to-right, which is
    // the part of RTL support that is easy to get wrong and hard to describe.
    out: 'rtl',
    repos: ['octopus-merge'],
    themes: ['dark'],
    drive: async (page) => {
      await page.evaluate(() =>
        window.__shot.settings.getState().update((s) => ({ ...s, language: 'ar' }))
      )
      await page.waitForTimeout(600)
    }
  },
  {
    // The licences tab with one package expanded: the list alone looks like a
    // manifest, and the point of the page is the text underneath a row.
    out: 'licenses',
    repos: ['octopus-merge'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.settings.getState().openPageTab({ type: 'licenses' }))
      await page.waitForTimeout(500)
      await page.click('.licenses-row-btn').catch(() => {})
      await page.waitForTimeout(400)
    }
  },
  {
    out: 'pull-request-page',
    repos: ['octopus-merge'],
    drive: async (page, repos, app) => {
      await app.evaluate(({ ipcMain }) => {
        for (const method of ['prDetail', 'prChecks', 'prFiles']) ipcMain.removeHandler('hosting:' + method)
        ipcMain.handle('hosting:prDetail', () => ({
          number: 42, title: 'Add workspace search', author: 'sam', source: 'workspace-search', target: 'main',
          body: 'Search filenames across open repositories from the command palette.',
          state: 'open', draft: false, merged: false, mergeable: true, url: 'https://github.com/example/workspace/pull/42',
          comments: [], reviews: [], reviewThreads: [], requestedReviewers: [{ login: 'alex' }],
          labels: [{ name: 'enhancement', color: '84c5dd' }], commits: 3, changedFiles: 2, additions: 84, deletions: 12
        }))
        ipcMain.handle('hosting:prChecks', () => [])
        ipcMain.handle('hosting:prFiles', () => [])
      })
      await page.evaluate((repoPath) => window.__shot.settings.getState().openPageTab({
        type: 'pr', repoPath, remoteUrl: 'https://github.com/example/workspace.git', number: 42, title: 'Add workspace search'
      }), repos['octopus-merge'])
      await page.locator('.prp-head h2').waitFor()
    }
  },
  {
    out: 'settings-environment',
    repos: ['octopus-merge'],
    themes: ['light'],
    drive: async (page, _repos, app) => {
      await app.evaluate(({ ipcMain }) => {
        ipcMain.removeHandler('env:check')
        ipcMain.removeHandler('env:checkNetwork')
        ipcMain.handle('env:check', () => [
          { id: 'git', status: 'ok', actual: '2.51.0' },
          { id: 'lfs', status: 'ok', actual: '3.7.0' },
          { id: 'terminal', status: 'ok' },
          { id: 'credentialHelper', status: 'ok', actual: 'libsecret' }
        ])
        ipcMain.handle('env:checkNetwork', () => [
          { id: 'gh', status: 'warn', actual: 'repo', fix: 'gh auth refresh -h github.com -s workflow' }
        ])
      })
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'environment' }))
      await page.locator('.env-check-row').nth(4).waitFor()
    }
  },
  {
    // Settings → Shortcuts tab (rebindable shortcut editor).
    out: 'settings-shortcuts',
    repos: ['octopus-merge'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'shortcuts' }))
      await page.waitForTimeout(400)
    }
  },
  {
    // Settings → Security tab (mask secrets, large-file guard, vault entry).
    out: 'settings-security',
    repos: ['octopus-merge'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'security' }))
      await page.waitForTimeout(400)
    }
  },
  {
    out: 'remote-sign-in',
    repos: ['octopus-merge'],
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['octopus-merge']
      await run('git', ['-C', repo, 'remote', 'remove', 'origin'], { allowFail: true })
      await run('git', ['-C', repo, 'remote', 'add', 'origin', 'git@forge.example.org:studio/catalog.git'])
    },
    drive: async (page, repos) => {
      await page.evaluate((path) => window.__shot.ui.getState().openModal({ kind: 'remoteAuth', path }), repos['octopus-merge'])
      await page.locator('.remote-auth-card').waitFor()
    }
  },
  {
    out: 'forgejo-integration',
    repos: ['octopus-merge'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'integrations' }))
      await page.getByRole('button', { name: 'Forgejo', exact: true }).click()
      await page.locator('input[aria-required="true"]').fill('https://forge.example.org')
    }
  },
  {
    // Integrations with the keychain off — the default every shot launches with
    // (`keychain` unset) — so the notice under the token field says the token
    // lasts until quit, with its Enable button.
    out: 'token-keychain-notice',
    repos: ['octopus-merge'],
    themes: ['dark'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'integrations' }))
      await page.waitForTimeout(500)
    }
  },

  // ── Features added since v0.12 ──────────────────────────────────────────────
  {
    // Signature column + verified/unverified/unsigned badges in the graph.
    out: 'signed-commits',
    repos: ['signed-commits'],
    themes: ['light', 'dark']
  },
  {
    // Reflog recovery modal — checkout / branch / reset from any past HEAD move.
    out: 'reflog',
    repos: ['reflog-recovery'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['reflog-recovery']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'reflog', repoPath: p }), repo)
      await page.waitForTimeout(700)
    }
  },
  {
    // Guided git bisect.
    out: 'bisect',
    repos: ['bisect-bug'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['bisect-bug']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'bisect', repoPath: p }), repo)
      await page.waitForTimeout(500)
    }
  },
  {
    // Git hooks manager (active / disabled / sample + framework banner).
    out: 'hooks',
    repos: ['hooks'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['hooks']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'hooks', repoPath: p }), repo)
      await page.waitForTimeout(700)
    }
  },
  {
    // Git LFS manager — tracked patterns + LFS files.
    out: 'lfs',
    repos: ['lfs-assets'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['lfs-assets']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'lfs', repoPath: p }), repo)
      await page.waitForTimeout(800)
    }
  },
  {
    // Cone-mode sparse-checkout editor.
    out: 'sparse-checkout',
    repos: ['deep-history-monorepo'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['deep-history-monorepo']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'sparse', repoPath: p }), repo)
      await page.waitForTimeout(700)
    }
  },
  {
    // Create-PR form, prefilled from a branch's commits.
    out: 'create-pr',
    repos: ['pr-ready-branch'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['pr-ready-branch']
      await page.evaluate((p) => {
        const s = window.__shot
        const r = s.repo.getState().repos[p]
        const origin = r.remotes.find((x) => x.name === 'origin') ?? r.remotes[0]
        s.ui.getState().openModal({
          kind: 'create-pr',
          repoPath: p,
          remoteUrl: origin && origin.url,
          source: 'feat/awesome-feature',
          target: 'main',
          defaultTitle: 'feat: add awesome feature',
          defaultBody: '- add awesome() helper\n- wire awesome() into app\n- document awesome feature'
        })
      }, repo)
      await page.waitForTimeout(500)
    }
  },
  {
    // .gitignore chooser — pattern type × which .gitignore.
    out: 'gitignore-chooser',
    repos: ['gitignore-untrack'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['gitignore-untrack']
      await page.evaluate(
        (p) =>
          window.__shot.ui
            .getState()
            .openModal({ kind: 'ignore', repoPath: p, targetPath: 'build/bundle.js', isFolder: false }),
        repo
      )
      await page.waitForTimeout(300)
    }
  },
  {
    // Discard everything, asking over a mixed tree that includes a staged new
    // file — the confirm now says new files go too, and that Undo brings it back.
    out: 'discard-all-undo',
    repos: ['change-summary'],
    themes: ['light'],
    prepare: async ({ repoPaths, run }) => {
      await run('git', ['-C', repoPaths['change-summary'], 'add', 'src/http/cache.js'])
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['change-summary']
      await page.evaluate((p) => window.__shot.repo.getState().select(p, { type: 'wip' }), repo)
      await page.waitForSelector('.composer .discard-btn:not([disabled])', { timeout: 10000 })
      await page.click('.composer .discard-btn')
      await page.waitForTimeout(500)
    }
  },
  {
    // Commit composer prefilled from commit.template (.gitmessage).
    out: 'commit-template',
    repos: ['commit-template'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['commit-template']
      await page.evaluate((p) => window.__shot.repo.getState().select(p, { type: 'wip' }), repo)
      await page.waitForTimeout(500)
    }
  },
  {
    // Gitmoji + Conventional: the subject carries both, and the picker beside it
    // is open on a search, so the shot shows the style and the 75-entry list.
    out: 'gitmoji-picker',
    repos: ['commit-template'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['commit-template']
      await page.evaluate(() => {
        window.__shot.settings.getState().update((s) => ({
          ...s,
          profiles: s.profiles.map((p) =>
            p.id === s.activeProfileId ? { ...p, ai: { ...p.ai, commitStyle: 'gitmoji-conventional' } } : p
          )
        }))
      })
      await page.evaluate((p) => window.__shot.repo.getState().select(p, { type: 'wip' }), repo)
      await page.waitForTimeout(500)
      await page.fill('.commit-summary', '🐛 fix(graph): keep the commits below a signed one')
      await page.click('.commit-gitmoji')
      await page.waitForTimeout(200)
      await page.fill('.gitmoji-search', 'fix')
      await page.waitForTimeout(300)
    }
  },
  {
    // Integrated terminal — a real PTY (xterm + node-pty) docked under the repo.
    out: 'terminal',
    repos: ['deep-history-monorepo'],
    themes: ['dark'],
    appTheme: 'midnight',
    env: neutralShell(),
    drive: async (page, repoPaths) => {
      const repo = repoPaths['deep-history-monorepo']
      await page.evaluate((p) => window.__shot.repo.getState().select(p, { type: 'wip' }), repo)
      await page.waitForTimeout(300)
      // Open the terminal pane for this repo (per-repo flag; toggles, so guard).
      await page.evaluate((p) => {
        const ui = window.__shot.ui.getState()
        if (!ui.terminalOpenByRepo[p]) ui.toggleTerminal(p)
      }, repo)
      await page.waitForTimeout(1200)
      // Type a command so the shot shows real output, not a bare prompt.
      await page.click('.xterm').catch(() => {})
      await page.keyboard.type('git log --oneline -8')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(900)
    }
  },
  {
    // Files tab — the working-tree project browser (FolderTree) beside a preview.
    out: 'file-tree',
    repos: ['project-tree'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['project-tree']
      // Switch the sidebar to its Files tab (local state → click the tab button).
      await page.click('.sb-tabs .sb-tab:nth-child(2)').catch(() => {})
      await page.waitForTimeout(300)
      // Open a source file in the preview pane so the right side isn't empty.
      await page.evaluate((p) => {
        window.__shot.ui.getState().setFileView({
          repoPath: p,
          file: 'src/app.ts',
          source: { type: 'tree' },
          mode: 'file'
        })
      }, repo)
      await page.waitForTimeout(500)
    }
  },
  {
    // Interactive rebase — drag to reorder, squash, fixup, reword or drop.
    out: 'interactive-rebase',
    repos: ['interactive-rebase'],
    themes: ['dark'],
    appTheme: 'solarized',
    drive: async (page, repoPaths) => {
      const repo = repoPaths['interactive-rebase']
      await page.evaluate(
        (p) =>
          window.__shot.ui.getState().openModal({
            kind: 'interactive-rebase',
            repoPath: p,
            base: 'main',
            baseSubject: 'initial commit'
          }),
        repo
      )
      await page.waitForTimeout(800)
    }
  },
  {
    // Command palette (⌘K) — fuzzy jump to branches / commits / files / actions.
    out: 'command-palette',
    repos: ['command-palette'],
    themes: ['dark'],
    appTheme: 'nord',
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().toggleCommandPalette())
      await page.waitForTimeout(300)
      await page.fill('.cmdp-input', 'feat').catch(() => {})
      await page.waitForTimeout(400)
    }
  },
  {
    // Repository switcher (⌘J). Opens several tabs and visits them so the list
    // shows its real order: most recently used first, the current one dimmed.
    out: 'repo-switcher',
    repos: ['merge-conflict'],
    recents: ['line-staging', 'octopus-merge', 'tags-and-releases', 'deep-history-monorepo', 'code-search', 'insights'],
    themes: ['light'],
    drive: async (page, paths) => {
      const order = ['insights', 'code-search', 'deep-history-monorepo', 'tags-and-releases', 'octopus-merge', 'line-staging']
      await page.evaluate(async ({ paths, order }) => {
        const s = window.__shot
        for (const name of order) s.settings.getState().openRepoTab({ path: paths[name], name })
        // Visit them oldest first, ending on merge-conflict, to build the recency list.
        const tabs = s.settings.getState().settings.tabs
        for (const name of [...order, 'merge-conflict']) {
          const tab = tabs.find((t) => t.kind === 'repo' && t.activeRepoPath === paths[name])
          s.settings.getState().setActiveTab(tab.id)
          await s.waitForRepo(paths[name]).catch(() => {})
          await new Promise((r) => setTimeout(r, 150))
        }
      }, { paths, order })
      await page.waitForTimeout(600)
      await page.evaluate(() => window.__shot.ui.getState().setRepoSwitcher(true))
      await page.locator('.repo-switcher-row').first().waitFor()
      await page.waitForTimeout(400)
    }
  },
  {
    // In-app code search (⌘⇧F) — git grep across the working tree.
    out: 'code-search',
    repos: ['code-search'],
    themes: ['dark'],
    appTheme: 'dracula',
    drive: async (page, repoPaths) => {
      const repo = repoPaths['code-search']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'code-search', repoPath: p }), repo)
      await page.waitForTimeout(300)
      await page.fill('.codesearch-input', 'TODO').catch(() => {})
      await page.waitForTimeout(600)
    }
  },
  {
    // Branch stack — dependent branches with restack.
    // The sidebar's pull-request list with a stack in it. A real host cannot be
    // reached from a shot, so the PRs are seeded straight into the store — the
    // grouping and the rail are what is being photographed, and both are pure
    // renderer work over that list.
    out: 'pr-stack-list',
    repos: ['stacked-branches'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['stacked-branches']
      await page.evaluate((p) => {
        const pr = (id, head, base, title, extra = {}) => ({
          id,
          title,
          author: 'you',
          sourceBranch: head,
          targetBranch: base,
          url: `https://github.com/acme/app/pull/${id}`,
          isDraft: false,
          stackNumber: 12,
          state: 'open',
          ...extra
        })
        window.__shot.repo.getState().patch(p, {
          prs: [
            pr(16, 'chore-4', 'chore-3', 'chore: polish the empty state', {
              ci: 'pending',
              ciSummary: '2 passed · 1 running'
            }),
            pr(15, 'chore-3', 'chore-2', 'chore: extract the row component', {
              ci: 'failure',
              ciSummary: '2 passed · 1 failing'
            }),
            pr(14, 'chore-2', 'chore-1', 'chore: type the api client', { ci: 'success', ciSummary: '3 passed' }),
            pr(13, 'chore-1', 'choremain', 'chore: scaffold the settings page', {
              state: 'closed',
              ci: 'success',
              ciSummary: '3 passed'
            }),
            {
              ...pr(9, 'docs/readme', 'main', 'docs: rewrite the getting started page', {
                ci: 'success',
                ciSummary: '1 passed'
              }),
              stackNumber: undefined
            }
          ]
        })
      }, repo)
      await page.waitForTimeout(300)
      const section = page.locator('.sb-header', { hasText: 'PULL REQUESTS' }).first()
      if (await section.count()) {
        await section.click()
        await page.waitForTimeout(250)
      }
      const stackRow = page.locator('.pr-stack-head').first()
      if (await stackRow.count()) {
        await stackRow.click()
        await page.waitForTimeout(400)
      }
    }
  },
  {
    // A fork's pull requests on its parent. The checkout gets an origin (the
    // fork) and an upstream (the parent) on GitHub; neither can be reached from
    // a shot, so the two lists are seeded straight into the store.
    out: 'fork-upstream-prs',
    repos: ['pr-ready-branch'],
    themes: ['light'],
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['pr-ready-branch']
      await run('git', ['-C', repo, 'remote', 'set-url', 'origin', 'https://github.com/you/pr-ready-branch.git'])
      await run('git', ['-C', repo, 'remote', 'remove', 'upstream'], { allowFail: true })
      await run('git', ['-C', repo, 'remote', 'add', 'upstream', 'https://github.com/example/pr-ready-branch.git'])
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['pr-ready-branch']
      // Let the load's own PR refresh fail against the unreachable host first,
      // so it cannot clear the seeded lists afterwards.
      await page.waitForTimeout(1500)
      await page.evaluate((p) => {
        const pr = (id, owner, head, title, extra = {}) => ({
          id,
          title,
          author: 'you',
          sourceBranch: head,
          targetBranch: 'main',
          url: `https://github.com/${owner}/pr-ready-branch/pull/${id}`,
          isDraft: false,
          state: 'open',
          headRepo: 'you/pr-ready-branch',
          ...extra
        })
        window.__shot.repo.getState().patch(p, {
          prs: [pr(3, 'you', 'try/experiment', 'wip: try the new parser on my fork', { isDraft: true })],
          upstreamPrs: [
            pr(128, 'example', 'feat/awesome-feature', 'feat: add the awesome feature', {
              ci: 'success',
              ciSummary: '4 passed'
            }),
            pr(131, 'example', 'fix/typo', 'docs: fix a typo in the README', {
              ci: 'pending',
              ciSummary: '3 passed · 1 running'
            })
          ]
        })
      }, repo)
      await page.waitForTimeout(300)
      const section = page.locator('.sb-header', { hasText: 'PULL REQUESTS' }).first()
      if (await section.count()) {
        await section.click()
        await page.waitForTimeout(400)
      }
    }
  },
  {
    // The submit screen, on its plan step: what a submit is about to open, and
    // against what. The result step needs a live host, so this is the half that
    // can be photographed deterministically.
    out: 'stack-submit',
    repos: ['stacked-branches'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['stacked-branches']
      await page.evaluate(
        (p) =>
          window.__shot.ui.getState().openModal({
            kind: 'stack-submit',
            repoPath: p,
            create: 2,
            retarget: 0,
            lines: ['feature/ui → feature/api', 'feature/api → main']
          }),
        repo
      )
      await page.waitForTimeout(600)
    }
  },
  {
    out: 'branch-stack',
    repos: ['stacked-branches'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['stacked-branches']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'stack', repoPath: p }), repo)
      await page.waitForTimeout(700)
      // Open one stop's picker: the list is what the route is edited with, and
      // it escapes the dialog, which a closed field cannot show.
      const pick = page.locator('.stack-row .refpick-toggle').first()
      if (await pick.count()) {
        await pick.click()
        await page.waitForTimeout(400)
      }
    }
  },
  {
    // Branch dropdown — right-click a local branch for rename / copy / worktree /
    // merge / delete. The picker stays open behind the menu on purpose.
    out: 'branch-dropdown-local-context-menu',
    repos: ['force-push'],
    themes: ['dark'],
    drive: async (page) => {
      await page.click('.repo-pill[aria-haspopup="menu"]')
      await page.waitForSelector('.branch-picker-popover')
      await page.click('.branch-picker-item:has(.branch-picker-name:text-is("feature/login"))', {
        button: 'right'
      })
      await page.waitForSelector('.context-menu')
      await page.waitForTimeout(400)
    }
  },
  {
    // The repository and branch pickers with names too long for the toolbar:
    // each value truncates with an ellipsis and the chevron stays beside it.
    // Cropped, because the detail is a few pixels in a 1440px window.
    out: 'toolbar-picker-chevron',
    repos: ['pr-ready-branch'],
    themes: ['light'],
    clipTo: '.toolbar-left',
    clipPad: 10
  },
  {
    // The same menu on a remote branch — rename drops out and delete targets
    // the remote after its own confirmation.
    out: 'branch-dropdown-remote-context-menu',
    repos: ['force-push'],
    themes: ['dark'],
    drive: async (page) => {
      await page.click('.repo-pill[aria-haspopup="menu"]')
      await page.waitForSelector('.branch-picker-popover')
      await page.click('.branch-picker-item:has(.branch-picker-name:text-is("origin/feature/login"))', {
        button: 'right'
      })
      await page.waitForSelector('.context-menu')
      await page.waitForTimeout(400)
    }
  },
  {
    // WIP snapshots — uncommitted-work safety net. Select a snapshot and a
    // file so the shot shows the whole story: list, kinds, file list, diff.
    out: 'snapshots',
    repos: ['snapshots'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['snapshots']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'snapshots', repoPath: p }), repo)
      await page.waitForTimeout(700)
      await page.locator('.snapshot-row').first().click()
      await page.waitForTimeout(400)
      await page.locator('.snapshot-file-row').first().click()
      await page.waitForTimeout(600)
    }
  },
  {
    // Local CI — the guided-setup state is the honest shot: enabled, act not
    // installed, the dialog walking the user through it. Workflows listed, and
    // the range section previewed (Preview is pure git, so it needs no act).
    out: 'local-ci',
    repos: ['local-ci'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['local-ci']
      await page.evaluate(() => {
        const s = window.__shot.settings.getState()
        s.update((cur) => ({ ...cur, localCiEnabled: true }))
      })
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'local-ci', repoPath: p }), repo)
      await page.waitForTimeout(900)
      await page.fill('input[placeholder="main..HEAD"]', 'HEAD~1..')
      await page.click('button:has-text("Preview")')
      await page.waitForTimeout(600)
      await page.evaluate(() => {
        document.querySelector('.localci-range')?.scrollIntoView({ block: 'center' })
      })
      await page.waitForTimeout(300)
    }
  },
  {
    // Local-CI verdicts pinned to commits — seeded git notes make the flask
    // badges real without act installed. No modal: the graph is the shot.
    out: 'local-ci-verdicts',
    repos: ['local-ci'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => {
        const s = window.__shot.settings.getState()
        s.update((cur) => ({ ...cur, localCiEnabled: true }))
      })
      await page.waitForTimeout(1500)
    }
  },
  {
    // Edit any commit — pick the README commit mid-history, edit its file,
    // and run the cascade preview so the shot shows the whole promise.
    out: 'commit-edit',
    repos: ['bisect-bug'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['bisect-bug']
      await page.waitForFunction((p) => (window.__shot.repo.getState().repos[p]?.commits ?? []).length > 0, repo)
      await page.evaluate((p) => {
        const commits = window.__shot.repo.getState().repos[p].commits
        const c = commits.find((x) => x.subject.toLowerCase().includes('readme')) ?? commits[Math.floor(commits.length / 2)]
        window.__shot.ui.getState().openModal({ kind: 'commit-edit', repoPath: p, sha: c.hash, subject: c.subject })
      }, repo)
      await page.waitForTimeout(900)
      await page.locator('.commitedit-files .snapshot-file-row').first().click()
      await page.waitForTimeout(500)
      await page.locator('.commitedit-textarea').fill(
        (await page.locator('.commitedit-textarea').inputValue()) + '\nEdited three weeks later.\n'
      )
      await page.locator('.commitedit-cascade-head button').first().click()
      await page.waitForTimeout(1500)
    }
  },
  {
    // Commit editing across merges: the oldest commit of a history that
    // carries real merge commits, previewed so the shot shows the merges
    // banner and the merge steps replaying with their recorded resolutions.
    out: 'commit-edit-merges',
    repos: ['collaborators'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['collaborators']
      await page.waitForFunction((p) => (window.__shot.repo.getState().repos[p]?.commits ?? []).length > 0, repo)
      await page.evaluate((p) => {
        const commits = window.__shot.repo.getState().repos[p].commits
        const c = commits[commits.length - 1] // the root — every merge sits above it
        window.__shot.ui.getState().openModal({ kind: 'commit-edit', repoPath: p, sha: c.hash, subject: c.subject })
      }, repo)
      await page.waitForTimeout(900)
      // Preview arms only once something changed — a reword is enough.
      await page.locator('.commitedit-message').fill(
        (await page.locator('.commitedit-message').inputValue()) + ' (reworded)'
      )
      await page.locator('.commitedit-cascade-head button').first().click()
      await page.waitForTimeout(1500)
    }
  },
  {
    // Teammate radar — remote activity crossed with local dirty files.
    // Expand the overlapping row so the shot shows the file-level detail.
    out: 'teammate-radar',
    repos: ['teammate-radar'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['teammate-radar']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'teammate-radar', repoPath: p }), repo)
      await page.waitForTimeout(1400)
      await page.locator('.radar-row').first().click()
      await page.waitForTimeout(500)
    }
  },
  {
    // Conventional-commit changelog generator.
    out: 'changelog-gen',
    repos: ['changelog'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['changelog']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'changelog-gen', repoPath: p }), repo)
      await page.waitForTimeout(1200)
    }
  },
  {
    // Keyboard shortcut cheatsheet (rebindable).
    out: 'cheatsheet',
    repos: ['command-palette'],
    themes: ['dark'],
    appTheme: 'monokai',
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'cheatsheet' }))
      await page.waitForTimeout(500)
    }
  },
  {
    // Graph filtered by a path — non-matching commits dimmed.
    out: 'graph-path-filter',
    repos: ['insights'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().setPathFilter('src/core.js'))
      await page.waitForTimeout(700)
    }
  },
  {
    // Repository settings — tabbed (general / analytics / history / logs).
    out: 'repo-settings',
    repos: ['deep-history-monorepo'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['deep-history-monorepo']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'repo-settings', repoPath: p }), repo)
      await page.waitForTimeout(400)
      // Click the Insights tab to show the relocated repo-insights dashboard.
      await page.evaluate(() => {
        const btn = [...document.querySelectorAll('.repo-settings-tabs button')].find((b) => /Insights|Métricas/.test(b.textContent || ''))
        if (btn) btn.click()
      })
      await page.waitForTimeout(500)
      await page.waitForTimeout(700)
    }
  },
  {
    // Side-by-side (split) diff with word-level highlighting.
    out: 'split-diff',
    repos: ['word-diff'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['word-diff']
      await page.evaluate((p) => {
        window.__shot.ui.getState().setFileView({ repoPath: p, file: 'config.ts', source: { type: 'wip', staged: false, untracked: false }, mode: 'diff' })
      }, repo)
      await page.waitForTimeout(500)
      // By label, not by position: the first toggle is Whitespace, and this shot
      // spent a while photographing a unified diff because of it.
      await page.click('.diff-toggles button:has-text("Split")').catch(() => {})
      await page.waitForTimeout(500)
    }
  },
  {
    // Moved code: parseConfig cut from the top of utils.ts and pasted at the
    // bottom, tinted blue at both ends with arrows pointing at each other,
    // beside an ordinary one-line edit that stays red and green.
    out: 'moved-code',
    repos: ['moved-code'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['moved-code']
      await page.evaluate((p) => {
        window.__shot.ui.getState().setFileView({ repoPath: p, file: 'utils.ts', source: { type: 'wip', staged: false, untracked: false }, mode: 'diff' })
      }, repo)
      await page.locator('.diff-line.moved').first().waitFor()
      await page.waitForTimeout(500)
    }
  },
  {
    // A one-word edit inside a ~118,000-character minified line. Word-level
    // marking used to exhaust the renderer's memory here and leave a black window.
    out: 'huge-line-diff',
    repos: ['huge-line'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['huge-line']
      await page.evaluate((p) => {
        window.__shot.ui.getState().setFileView({ repoPath: p, file: 'index.min.html', source: { type: 'wip', staged: false, untracked: false }, mode: 'diff' })
      }, repo)
      await page.waitForSelector('mark.word-add', { timeout: 15000 }).catch(() => {})
      await page.waitForTimeout(500)
    }
  },
  {
    // The same minified line in the unified view with Wrap on: it folds under
    // itself inside the pane instead of running off to the right.
    out: 'diff-wrap',
    repos: ['huge-line'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['huge-line']
      await page.evaluate((p) => {
        window.__shot.ui.getState().setFileView({ repoPath: p, file: 'index.min.html', source: { type: 'wip', staged: false, untracked: false }, mode: 'diff' })
      }, repo)
      await page.waitForSelector('mark.word-add', { timeout: 15000 }).catch(() => {})
      // By label, as the split shot does: the toggles' order changes with the diff.
      await page.click('.diff-toggles button:has-text("Wrap")').catch(() => {})
      await page.waitForTimeout(500)
    }
  },
  {
    // File view's change gutter (colored bars next to edited lines) plus the
    // minimap toggle, opened on the same modified file the word-diff shot uses.
    out: 'change-gutter',
    repos: ['word-diff'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['word-diff']
      await page.evaluate(() => {
        window.__shot.settings.getState().update((s) => ({ ...s, showMinimap: true }))
      })
      await page.evaluate((p) => {
        window.__shot.ui.getState().setFileView({ repoPath: p, file: 'config.ts', source: { type: 'wip', staged: false, untracked: false }, mode: 'file' })
      }, repo)
      await page.waitForTimeout(500)
      await page.locator('.code-gutter.mod').first().click()
      await page.waitForTimeout(400)
    }
  },
  {
    // An open diff keeping up with git: config.ts is opened on its Unstaged
    // diff, then staged from outside the app, as a terminal or an agent would.
    // The viewer follows it to the Staged side instead of reporting no changes.
    out: 'file-follows-git',
    repos: ['word-diff'],
    themes: ['light'],
    // Start from the unstaged edit even if an earlier run left it staged.
    prepare: async ({ repoPaths, run }) => {
      await run('git', ['-C', repoPaths['word-diff'], 'reset', '-q', '--', 'config.ts'], { allowFail: true })
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['word-diff']
      await page.evaluate((p) => {
        window.__shot.ui.getState().setFileView({ repoPath: p, file: 'config.ts', source: { type: 'wip', staged: false, untracked: false }, mode: 'diff' })
      }, repo)
      await page.waitForTimeout(600)
      execFileSync('git', ['-C', repo, 'add', '--', 'config.ts'])
      await page.evaluate((p) => window.__shot.repo.getState().refresh(p), repo)
      await page.waitForTimeout(800)
      // Coming back to the window from the terminal re-reads the open file.
      await page.evaluate(() => window.dispatchEvent(new Event('focus')))
      await page.waitForTimeout(1000)
    }
  },
  {
    // Local vault — OS-keychain-encrypted secrets, per-repo + global.
    out: 'vault',
    repos: ['secrets'],
    themes: ['light'],
    // Writes and reads real vault entries, so this one needs the keychain.
    keychain: true,
    drive: async (page, repoPaths) => {
      const repo = repoPaths['secrets']
      await page.evaluate(async (r) => {
        await window.api.vault.upsert('global', '', { key: 'OPENAI_API_KEY', value: 'sk-demo-abc123def456', note: 'shared across repos' })
        await window.api.vault.upsert('global', '', { key: 'NPM_TOKEN', value: 'npm_demoTokenValue', note: '' })
        await window.api.vault.upsert('repo', r, { key: 'DATABASE_URL', value: 'postgres://user:pass@db/app', note: 'staging' })
        await window.api.vault.upsert('repo', r, { key: 'STRIPE_SECRET', value: 'sk_test_demo', note: '' })
        window.__shot.settings.getState().openPageTab({ type: 'vault', repoPath: r })
      }, repo)
      await page.waitForTimeout(900)
    }
  },
  {
    // Repository insights — churn, hotspots, contributors.
    out: 'insights',
    repos: ['insights'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['insights']
      await page.evaluate((p) => window.__shot.settings.getState().openPageTab({ type: 'insights', repoPath: p }), repo)
      await page.waitForTimeout(1800)
    }
  },
  {
    // LAUNCH picker — runs a .vscode/launch.json config in the integrated
    // terminal, with the floating debug toolbar (pause / restart / stop).
    out: 'launch-configs',
    repos: ['launch-configs'],
    themes: ['dark'],
    appTheme: 'midnight',
    drive: async (page, repoPaths) => {
      const repo = repoPaths['launch-configs']
      await page.evaluate(async (p) => {
        const s = window.__shot
        s.repo.getState().select(p, { type: 'wip' })
        const launch = s.launch.getState()
        await launch.discover(p)
        const groups = s.launch.getState().groupsByRepo[p] ?? []
        const root = groups.find((g) => g.isRoot) ?? groups[0]
        const watch = root?.configs.find((c) => /watch/i.test(c.name)) ?? root?.configs[0]
        if (root && watch) await launch.run(p, root, watch)
      }, repo)
      // Let the watcher stream a few ticks into the terminal.
      await page.waitForTimeout(2600)
      // Surface the launch picker so both the dropdown and a live run are shown.
      await page.click('.sb-tab-launch').catch(() => {})
      await page.waitForTimeout(500)
    }
  },
  {
    // Bookmarks in the sidebar. Seeded through the store bridge, because a
    // bookmark is a per-machine note and the playground repos carry none.
    out: 'bookmarks',
    repos: ['analyzer-problems'],
    themes: ['dark'],
    appTheme: 'midnight',
    drive: async (page, repoPaths) => {
      const repo = repoPaths['analyzer-problems']
      await page.evaluate((p) => {
        const s = window.__shot
        s.repo.getState().select(p, { type: 'wip' })
        const settings = s.settings.getState()
        settings.addBookmark(p, {
          file: 'src/cart.ts',
          line: 8,
          snippet: '  const discount = COUPONS[code]',
          note: 'COUPONS is never defined — start here'
        })
        settings.addBookmark(p, {
          file: 'src/checkout.ts',
          line: 5,
          snippet: '  if (amount == 0) return { ok: false }'
        })
        settings.addBookmark(p, {
          file: 'src/index.ts',
          line: 3,
          snippet: "const unused = 'left over from the refactor'",
          note: 'delete once the refactor lands'
        })
      }, repo)
      // Open one of them, so the shot carries the gutter mark as well as the list.
      await page.waitForTimeout(700)
      await page.evaluate((p) => {
        window.__shot.ui.getState().setFileView({
          repoPath: p,
          file: 'src/cart.ts',
          source: { type: 'tree' },
          mode: 'file',
          line: 8
        })
      }, repo)
      await page.waitForTimeout(1200)
    }
  },
  {
    // The Problems dock: what the project's own analyzers said, grouped by
    // file. The playground repo ships stand-in tsc / eslint binaries in
    // node_modules/.bin, so the shot exercises the real detect → run → parse
    // path and prints the same diagnostics every time.
    out: 'problems',
    repos: ['analyzer-problems'],
    themes: ['dark'],
    appTheme: 'midnight',
    drive: async (page, repoPaths) => {
      const repo = repoPaths['analyzer-problems']
      await page.evaluate((p) => {
        const s = window.__shot
        s.repo.getState().select(p, { type: 'wip' })
        s.ui.getState().setProblemsOpen(p, true)
      }, repo)
      // The sweep spawns both analyzers; give them a moment to answer.
      await page.waitForTimeout(2600)
    }
  },
  {
    // The TODOs tab of the same dock, grouped by owner — the shot has to show
    // that `TODO(cgm)` and `todo (ana)` land in named piles, which a grouping
    // by file would hide.
    out: 'code-todos',
    repos: ['analyzer-problems'],
    themes: ['dark'],
    appTheme: 'midnight',
    drive: async (page, repoPaths) => {
      const repo = repoPaths['analyzer-problems']
      await page.evaluate((p) => {
        const s = window.__shot
        s.repo.getState().select(p, { type: 'wip' })
        s.problems.getState().setMode('todos')
        s.problems.getState().setGroupBy('owner')
        s.ui.getState().setProblemsOpen(p, true)
        // Taller than the default dock: the shot exists to show three named
        // piles, and two of them below the fold proves nothing.
        s.ui.getState().setLayout({ problemsHeight: 330 })
      }, repo)
      // One `git grep`, but it is still a process.
      await page.waitForTimeout(1400)
    }
  },
  {
    // Run target — the device picker next to the LAUNCH tab.
    //
    // Driven by a fake SDK tree rather than the real `flutter` / `adb` /
    // `simctl`: a documentation shot must not photograph whichever phone is
    // plugged into the machine that captured it, and the list has to be the
    // same every time. GITCITO_DEVICE_BIN is only honoured under --shot.
    out: 'launch-device',
    repos: ['launch-configs'],
    themes: ['dark'],
    appTheme: 'midnight',
    env: { GITCITO_DEVICE_BIN: DEMO_SDK },
    prepare: async ({ repoPaths }) => {
      // A pubspec.yaml is what makes Gitcito ask the (fake) Flutter CLI at all.
      await writeFile(join(repoPaths['launch-configs'], 'pubspec.yaml'), 'name: demo_app\n')
      await rm(DEMO_SDK, { recursive: true, force: true })
      await mkdir(DEMO_SDK, { recursive: true })
      const devices = [
        { name: 'iPhone 16 Pro', id: 'A1B2C3D4-1111-2222-3333-444455556666', targetPlatform: 'ios', emulator: true, sdk: 'iOS 18.0' },
        { name: 'Pixel 8', id: '39121FDJG0018Z', targetPlatform: 'android-arm64', emulator: false, sdk: 'Android 14 (API 34)' },
        { name: 'macOS', id: 'macos', targetPlatform: 'darwin', emulator: false, sdk: 'macOS 15.0' },
        { name: 'Chrome', id: 'chrome', targetPlatform: 'web-javascript', emulator: false, sdk: 'Google Chrome 129' }
      ]
      const flutter = [
        '#!/usr/bin/env node',
        `const devices = ${JSON.stringify(devices)}`,
        "const emulators = ['apple_ios_simulator • iOS Simulator • Apple • ios', 'Pixel_7_API_34 • Pixel 7 API 34 • Google • android']",
        "if (process.argv[2] === 'devices') console.log(JSON.stringify(devices, null, 2))",
        "else if (process.argv[2] === 'emulators') console.log('2 available emulators:\\n\\n' + emulators.join('\\n'))",
        ''
      ].join('\n')
      // The real adb / emulator / xcrun must be shadowed too, or the machine's
      // own devices would leak into the shot.
      const silent = '#!/usr/bin/env node\n'
      for (const [name, body] of [['flutter', flutter], ['adb', silent], ['emulator', silent], ['xcrun', silent]]) {
        await writeFile(join(DEMO_SDK, name), body)
        await chmod(join(DEMO_SDK, name), 0o755)
      }
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['launch-configs']
      await page.evaluate((p) => {
        const s = window.__shot
        s.repo.getState().select(p, { type: 'wip' })
        void s.launch.getState().discover(p)
      }, repo)
      // The SDK sweep is async; give it a moment before opening the menu.
      await page.waitForTimeout(2500)
      await page.click('.sb-tab-device').catch(() => {})
      await page.waitForTimeout(600)
    }
  },
  {
    // DevTools embedded in a page tab. The playground's stand-in `flutter`
    // serves a placeholder that says so and announces it the way the real CLI
    // does — the shot is of Gitcito's panel, not a fabricated product page.
    out: 'devtools',
    repos: ['launch-configs'],
    themes: ['dark'],
    appTheme: 'midnight',
    drive: async (page, repoPaths) => {
      const repo = repoPaths['launch-configs']
      await page.evaluate(async (p) => {
        const s = window.__shot
        s.repo.getState().select(p, { type: 'wip' })
        const launch = s.launch.getState()
        await launch.discover(p)
        const groups = s.launch.getState().groupsByRepo[p] ?? []
        const root = groups.find((g) => g.isRoot) ?? groups[0]
        const flutter = root?.configs.find((c) => /flutter/i.test(c.name))
        if (root && flutter) await launch.run(p, root, flutter)
      }, repo)
      // Wait for the session to announce its DevTools address, then open it.
      await page.waitForTimeout(2600)
      await page.evaluate((p) => {
        const s = window.__shot
        const session = s.launch.getState().sessions.find((x) => x.repoPath === p && x.devToolsUrl)
        if (session) {
          s.settings.getState().openPageTab({
            type: 'devtools',
            repoPath: p,
            launchId: session.launchId,
            url: session.devToolsUrl,
            label: session.configName
          })
        }
      }, repo)
      await page.waitForTimeout(2200)
    }
  },
  {
    // Hot actions — the toolbar reads `flutter run` off the command line and
    // offers the keys that CLI already listens for. The shot is taken right
    // after a hot reload, so the button flash and the reload line line up.
    out: 'launch-hot',
    repos: ['launch-configs'],
    themes: ['dark'],
    appTheme: 'midnight',
    drive: async (page, repoPaths) => {
      const repo = repoPaths['launch-configs']
      await page.evaluate(async (p) => {
        const s = window.__shot
        s.repo.getState().select(p, { type: 'wip' })
        const launch = s.launch.getState()
        await launch.discover(p)
        const groups = s.launch.getState().groupsByRepo[p] ?? []
        const root = groups.find((g) => g.isRoot) ?? groups[0]
        const flutter = root?.configs.find((c) => /flutter/i.test(c.name))
        if (root && flutter) await launch.run(p, root, flutter)
      }, repo)
      // Let the fake `flutter run` print its key-command banner.
      await page.waitForTimeout(2200)
      // Hot reload: the first hot button is `r`.
      await page.click('.debug-btn.hot')
      // Long enough for the reload line, short enough that the flash is still on.
      await page.waitForTimeout(300)
    }
  },
  {
    // Compound launch — one click spawns both member configs as *parallel*
    // sessions (VS Code parity), each with its own terminal; the debug toolbar
    // shows "compound › member" and Stop takes all of them down (stopAll).
    out: 'launch-compound',
    repos: ['launch-configs'],
    themes: ['dark'],
    appTheme: 'midnight',
    drive: async (page, repoPaths) => {
      const repo = repoPaths['launch-configs']
      await page.evaluate(async (p) => {
        const s = window.__shot
        s.repo.getState().select(p, { type: 'wip' })
        const launch = s.launch.getState()
        await launch.discover(p)
        const groups = s.launch.getState().groupsByRepo[p] ?? []
        const root = groups.find((g) => g.isRoot) ?? groups[0]
        const compound = root?.configs.find((c) => Array.isArray(c.compound))
        if (root && compound) await launch.run(p, root, compound)
      }, repo)
      // Both services stream a few heartbeats into their own terminals.
      await page.waitForTimeout(3200)
      // Open the session switcher so the two parallel sessions are visible.
      await page.click('.debug-switcher').catch(() => {})
      await page.waitForTimeout(400)
    }
  },
  {
    // ${input:…} prompt — a pickString renders as a real picker (default
    // preselected, arrow keys, click to choose), VS Code-style.
    out: 'launch-input',
    repos: ['launch-configs'],
    themes: ['dark'],
    appTheme: 'midnight',
    clipTo: '.modal',
    clipPad: 28,
    drive: async (page, repoPaths) => {
      const repo = repoPaths['launch-configs']
      await page.evaluate(async (p) => {
        const s = window.__shot
        s.repo.getState().select(p, { type: 'wip' })
        const launch = s.launch.getState()
        await launch.discover(p)
        const groups = s.launch.getState().groupsByRepo[p] ?? []
        const root = groups.find((g) => g.isRoot) ?? groups[0]
        const def = root?.inputs.find((i) => i.type === 'pickString')
        if (def) {
          s.ui.getState().openModal({ kind: 'launch-input', input: def, step: 2, total: 2, onSubmit: () => {} })
        }
      }, repo)
      await page.waitForSelector('.launch-input-options', { timeout: 5000 }).catch(() => {})
      await page.waitForTimeout(400)
    }
  },
  {
    out: 'conflict-radar',
    repos: ['conflict-radar'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['conflict-radar']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'conflict-radar', repoPath: p, base: 'main' }), repo)
      // The radar scans on open: one merge-tree per branch, plus a single-ref
      // retry for the orphan branch git refuses. Wait for verdicts, not layout.
      await page.waitForSelector('.radar-row', { timeout: 15000 }).catch(() => {})
      await page.waitForTimeout(1200)
    }
  },
  {
    out: 'semantic-diff',
    repos: ['semantic-diff'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['semantic-diff']
      await page.evaluate((p) => {
        const s = window.__shot
        // The refactor commit is the tip: rename + signature change + move.
        const commit = s.repo.getState().repos[p].commits[0]
        s.repo.getState().select(p, { type: 'commit', hash: commit.hash })
        s.ui.getState().setFileView({
          repoPath: p,
          file: 'src/app.ts',
          source: { type: 'commit', hash: commit.hash },
          mode: 'diff'
        })
      }, repo)
      // tree-sitter parses both sides before the strip appears.
      await page.waitForSelector('.sem-row', { timeout: 15000 }).catch(() => {})
      await page.waitForTimeout(600)
    }
  },
  {
    out: 'range-diff',
    repos: ['force-push'],
    themes: ['dark'],
    // The fixture is deliberately left un-fetched so the app can demo the
    // discovery; fetching here is what puts the rewrite in the tracking ref's
    // reflog, which is where the comparison reads its "before" from.
    prepare: async ({ repoPaths, run }) => {
      await run('git', ['-C', repoPaths['force-push'], 'fetch', '--all', '--prune'], { allowFail: true })
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['force-push']
      await page.evaluate(
        (p) => window.__shot.ui.getState().openModal({ kind: 'range-diff', repoPath: p, branch: 'origin/feature/login' }),
        repo
      )
      await page.waitForSelector('.rd-row', { timeout: 15000 }).catch(() => {})
      // Expand the rewritten commit so the interdiff — the point of the whole
      // feature — is what the screenshot shows.
      await page.click('.rd-row-wrap.modified .rd-row').catch(() => {})
      await page.waitForTimeout(500)
    }
  },
  {
    out: 'absorb',
    repos: ['absorb'],
    themes: ['dark'],
    // Absorb works on the index, so the review fixes have to be staged first.
    prepare: async ({ repoPaths, run }) => {
      await run('git', ['-C', repoPaths['absorb'], 'add', '-A'], { allowFail: true })
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['absorb']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'absorb', repoPath: p }), repo)
      await page.waitForSelector('.ab-target', { timeout: 15000 }).catch(() => {})
      await page.waitForTimeout(600)
    }
  },
  {
    out: 'time-machine',
    repos: ['time-machine'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['time-machine']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'time-machine', repoPath: p }), repo)
      await page.waitForSelector('.tm-entry', { timeout: 15000 }).catch(() => {})
      // Scrub back to when the entry point still lived at the repo root, then
      // open a file so the shot shows both panes doing their job.
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('ArrowLeft')
        await page.waitForTimeout(180)
      }
      await page.click('.tm-entry:not(.dir)').catch(() => {})
      await page.waitForTimeout(700)
    }
  },
  {
    out: 'timelapse',
    repos: ['deep-history-monorepo'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['deep-history-monorepo']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'timelapse', repoPath: p }), repo)
      // Let it play far enough in that the canvas has a world on it rather
      // than three lonely dots.
      await page.waitForTimeout(4500)
    }
  },
  {
    out: 'mission-control',
    kind: 'group',
    repos: ['absorb', 'merge-conflict', 'time-machine', 'force-push', 'deep-history-monorepo'],
    themes: ['dark'],
    // One repo mid-merge and one with staged work, so the dashboard shows the
    // ordering it exists for instead of five identical clean rows.
    prepare: async ({ repoPaths, run }) => {
      const conflict = repoPaths['merge-conflict']
      await run('git', ['-C', conflict, 'merge', '--abort'], { allowFail: true })
      await run('git', ['-C', conflict, 'checkout', '-f', 'main'], { allowFail: true })
      await run('git', ['-C', conflict, 'merge', 'feature'], { allowFail: true })
      await run('git', ['-C', repoPaths['absorb'], 'add', '-A'], { allowFail: true })
    },
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().setMissionOpen(true))
      await page.waitForSelector('.mc-row', { timeout: 15000 }).catch(() => {})
      // Expand the busiest row: the pending commits and dirty files are the
      // part a screenshot can actually teach.
      await page.click('.mc-row-wrap:first-child .mc-expand').catch(() => {})
      await page.waitForTimeout(900)
    }
  },
  {
    // Blame — the collaborators repo has several authors, so the gutter shows
    // real name/date variety instead of one block of the same commit.
    out: 'blame',
    repos: ['collaborators'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['collaborators']
      await page.evaluate((p) => {
        window.__shot.ui.getState().setFileView({ repoPath: p, file: 'auth.js', source: { type: 'tree' }, mode: 'blame' })
      }, repo)
      await page.waitForTimeout(1200)
    }
  },
  {
    // File history — the same file's commits over time, the other half of the
    // blame page.
    out: 'file-history',
    repos: ['collaborators'],
    themes: ['dark'],
    appTheme: 'nord',
    drive: async (page, repoPaths) => {
      const repo = repoPaths['collaborators']
      await page.evaluate((p) => {
        window.__shot.ui.getState().setFileView({ repoPath: p, file: 'api.js', source: { type: 'tree' }, mode: 'history' })
      }, repo)
      await page.waitForTimeout(1200)
    }
  },
  {
    // Line staging — an unstaged diff with the per-line gutter controls visible.
    out: 'line-staging',
    repos: ['line-staging'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['line-staging']
      await page.evaluate((p) => {
        const s = window.__shot
        s.repo.getState().select(p, { type: 'wip' })
        s.ui.getState().setFileView({
          repoPath: p,
          file: 'config.js',
          source: { type: 'wip', staged: false, untracked: false },
          mode: 'diff'
        })
      }, repo)
      await page.waitForTimeout(800)
      // Hover a changed line so its stage-this-line affordance is in the frame.
      await page.hover('.diff-line.add').catch(() => {})
      await page.waitForTimeout(400)
    }
  },
  {
    // Hunk and line actions — two lines selected (the bar offers Stage and
    // Discard for just those), Stage hunk + Discard hunk on the hunk bar, and
    // the right-click menu on a selected line.
    out: 'hunk-line-actions',
    repos: ['line-staging'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['line-staging']
      await page.evaluate((p) => {
        const s = window.__shot
        s.repo.getState().select(p, { type: 'wip' })
        s.ui.getState().setFileView({
          repoPath: p,
          file: 'config.js',
          source: { type: 'wip', staged: false, untracked: false },
          mode: 'diff'
        })
      }, repo)
      await page.locator('.diff-hunk-actions').first().waitFor()
      await page.waitForTimeout(400)
      await page.locator('.diff-line.add', { hasText: 'debug' }).click()
      await page.locator('.diff-line.add', { hasText: 'tls' }).click()
      await page.locator('.diff-select-bar').waitFor()
      await page.locator('.diff-line.add', { hasText: 'tls' }).click({ button: 'right' })
      await page.waitForTimeout(400)
    }
  },
  {
    // Partial stash — pick which files go into the stash.
    out: 'stash-partial',
    repos: ['stash-picking'],
    themes: ['light'],
    // The scenario ends by stashing everything, so the tree it leaves behind is
    // clean and the modal would render "nothing to stash". Dirty it again, with
    // a mix of edits and a new file, so there is something to pick from.
    prepare: async ({ repoPaths }) => {
      const repo = repoPaths['stash-picking']
      await writeFile(join(repo, 'alpha.txt'), 'alpha v3 — a fix worth keeping out of the stash\n')
      await writeFile(join(repo, 'beta.txt'), 'beta v3 — half-finished, stash this one\n')
      await writeFile(join(repo, 'src/gamma.txt'), 'gamma v3 — experiment, stash it\n')
      await writeFile(join(repo, 'epsilon-untracked.txt'), 'a brand new file the stash can capture\n')
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['stash-picking']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'stash-partial', repoPath: p }), repo)
      await page.waitForTimeout(800)
    }
  },
  {
    // Tag creation — lightweight / annotated / signed, and whether to push.
    out: 'create-tag',
    repos: ['tags-and-releases'],
    themes: ['dark'],
    appTheme: 'dracula',
    drive: async (page, repoPaths) => {
      const repo = repoPaths['tags-and-releases']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'create-tag', repoPath: p }), repo)
      await page.waitForTimeout(700)
    }
  },
  {
    // Branch comparison — ahead/behind plus the commits on each side. Branch
    // names come from the loaded repo so the shot survives scenario edits.
    out: 'branch-compare',
    repos: ['octopus-merge'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['octopus-merge']
      await page.evaluate((p) => {
        const s = window.__shot
        // branches is a BranchesPayload ({ current, locals, remotes, tags }),
        // not an array — the locals carry the names.
        const names = (s.repo.getState().repos[p]?.branches?.locals ?? []).map((b) => b.name)
        // The combined diff is computed as branchB...branchA, so the branch that
        // is ahead has to go first — with main first the panel reads "No
        // differences" and the shot teaches nothing.
        const branchB = names.find((n) => n === 'main') ?? names[0]
        const branchA = names.find((n) => n !== branchB) ?? names[1]
        if (branchA && branchB) s.ui.getState().openModal({ kind: 'branch-compare', repoPath: p, branchA, branchB })
      }, repo)
      await page.waitForTimeout(1200)
    }
  },
  {
    // Preview a pull request locally — the modal that resolves a PR ref on any
    // host, forks included.
    out: 'pr-preview',
    repos: ['pr-ready-branch'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['pr-ready-branch']
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'pr-preview', repoPath: p }), repo)
      await page.waitForTimeout(900)
    }
  },
  {
    // The diverged-branch guard: the dialog that appears instead of silently
    // picking a strategy when local and remote have both moved.
    out: 'diverged-checkout',
    repos: ['diverged-checkout'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => {
        window.__shot.ui.getState().openModal({
          kind: 'diverged-checkout',
          localName: 'feature/pricing',
          fullName: 'origin/feature/pricing',
          ahead: 3,
          behind: 5,
          onResolve: () => {}
        })
      })
      await page.waitForTimeout(600)
    }
  },
  {
    // The ahead-only guard: asked for the remote branch, but the local copy
    // carries commits the remote has never seen.
    out: 'ahead-checkout',
    repos: ['diverged-checkout'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => {
        window.__shot.ui.getState().openModal({
          kind: 'ahead-checkout',
          localName: 'feature/pricing',
          fullName: 'origin/feature/pricing',
          ahead: 3,
          onKeepLocal: () => {},
          onReset: () => {}
        })
      })
      await page.waitForTimeout(600)
    }
  },
  {
    // Profiles — separate identity and tokens for work vs everything else.
    out: 'settings-profiles',
    repos: ['octopus-merge'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'profile' }))
      await page.waitForTimeout(600)
    }
  },
  {
    // Profile avatar — an icon picked over the generated face, so the shot shows
    // the source switch, the icon grid and the colours. The seeded profile has
    // no integration, so "From integration" is the disabled one, as it should be.
    out: 'profile-avatar',
    repos: ['octopus-merge'],
    themes: ['dark'],
    drive: async (page) => {
      await page.evaluate(() =>
        window.__shot.settings.getState().update((s) => ({
          ...s,
          profiles: s.profiles.map((p, i) => (i === 0 ? { ...p, avatar: { source: 'icon', icon: 'rocket', color: '#0ea5e9' } } : p))
        }))
      )
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'profile' }))
      await page.waitForTimeout(600)
    }
  },
  {
    // Secure share — an encrypted bundle of settings/vault entries for another
    // machine.
    out: 'secure-share',
    repos: ['secure-share'],
    themes: ['dark'],
    appTheme: 'midnight',
    // The export lists the vault section it can pack, which needs the keychain.
    keychain: true,
    drive: async (page, repoPaths) => {
      const repo = repoPaths['secure-share']
      await page.evaluate(
        (p) => window.__shot.ui.getState().openModal({ kind: 'secure-share', repoPath: p, initialMode: 'export' }),
        repo
      )
      await page.waitForTimeout(700)
    }
  },
  {
    // The whole-workspace variant of the same bundle.
    out: 'secure-workspace',
    repos: ['workspace-share'],
    themes: ['light'],
    keychain: true,
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'secure-workspace', initialMode: 'export' }))
      await page.waitForTimeout(700)
    }
  },
  {
    // Pinned branches — the sidebar with favourites held at the top.
    out: 'pinned-branches',
    repos: ['pinned-branches'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['pinned-branches']
      await page.evaluate((p) => window.__shot.repo.getState().select(p, { type: 'wip' }), repo)
      await page.waitForTimeout(700)
    }
  },
  {
    // An empty repository — what Getting started actually opens on.
    out: 'empty-repo',
    repos: ['empty-repo'],
    themes: ['light'],
    drive: async (page) => {
      await page.waitForTimeout(800)
    }
  },
  {
    // Split terminals — two panels side by side in one group, which is the part
    // a single-pane terminal shot cannot show.
    out: 'terminal-split',
    repos: ['deep-history-monorepo'],
    themes: ['dark'],
    appTheme: 'midnight',
    env: neutralShell(),
    drive: async (page, repoPaths) => {
      const repo = repoPaths['deep-history-monorepo']
      await page.evaluate((p) => {
        const ui = window.__shot.ui.getState()
        if (!ui.terminalOpenByRepo[p]) ui.toggleTerminal(p)
      }, repo)
      await page.waitForTimeout(1400)
      await page.evaluate((p) => {
        const t = window.__shot.terminals.getState()
        const active = t.byRepo[p]?.activeGroupId
        if (active) t.splitGroup(p, active, p)
      }, repo)
      await page.waitForTimeout(1600)
      await page.click('.xterm').catch(() => {})
      await page.keyboard.type('git status -sb')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(900)
    }
  },
  {
    // Secret masking — a .env previewed with its values hidden, which is the
    // security page's central claim.
    out: 'secret-masking',
    repos: ['secrets'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['secrets']
      await page.evaluate((p) => {
        window.__shot.ui.getState().setFileView({ repoPath: p, file: '.env', source: { type: 'tree' }, mode: 'file' })
      }, repo)
      await page.waitForTimeout(900)
    }
  },
  {
    // Worktrees and submodules — the two sidebar sections that only have
    // something in them in a repo set up for it.
    out: 'worktrees',
    repos: ['submodules-worktrees'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['submodules-worktrees']
      await page.evaluate((p) => window.__shot.repo.getState().select(p, { type: 'wip' }), repo)
      // Both sections are defaultOpen={false} and their open state is local
      // component state, so it has to be clicked open. Sections share one class
      // — the title is what tells them apart.
      await openSections(page, ['WORKTREES', 'SUBMODULES'])
      await page.waitForTimeout(900)
    }
  },
  {
    // Worktree care — uncommitted work and commits ahead, a lock, a missing
    // folder with the "forget" eraser in the header. Each row's counts come
    // from a git status inside that worktree, so give them time to land.
    out: 'worktree-care',
    repos: ['worktree-care'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['worktree-care']
      await page.evaluate((p) => window.__shot.repo.getState().select(p, { type: 'wip' }), repo)
      await openSections(page, ['WORKTREES'])
      await page.waitForTimeout(1200)
    }
  },
  {
    // Submodule states — behind, modified, uninitialised, each with its badge.
    out: 'submodule-states',
    repos: ['submodule-states'],
    themes: ['dark'],
    appTheme: 'nord',
    drive: async (page, repoPaths) => {
      const repo = repoPaths['submodule-states']
      await page.evaluate((p) => window.__shot.repo.getState().select(p, { type: 'wip' }), repo)
      await openSections(page, ['SUBMODULES'])
      await page.waitForTimeout(900)
    }
  },
  {
    // Subfolders inside a group tab: repositories filed into nested folders
    // rather than one flat list.
    out: 'nested-folders',
    kind: 'group',
    repos: ['nested-folders', 'octopus-merge', 'merge-conflict', 'code-search', 'insights'],
    groupLanding: true,
    themes: ['light'],
    drive: async (page, repoPaths) => {
      await page.evaluate((paths) => {
        const store = window.__shot.settings
        // The zustand state wraps the settings object — tabs live under
        // `.settings`, not at the top level.
        const tabs = () => store.getState().settings.tabs ?? []
        const foldersOf = (id) => tabs().find((t) => t.id === id)?.folders ?? []
        const tab = tabs().find((t) => t.kind === 'group')
        if (!tab) return

        // Build a small tree, then file the repos into it — the point of the
        // shot is the nesting, which empty folders cannot show. `update` sets
        // state synchronously, so each folder is readable straight after.
        store.getState().createFolder(tab.id, 'Services', null)
        store.getState().createFolder(tab.id, 'Frontend', null)
        const services = foldersOf(tab.id).find((f) => f.name === 'Services')
        const frontend = foldersOf(tab.id).find((f) => f.name === 'Frontend')
        if (services) {
          store.getState().createFolder(tab.id, 'Internal', services.id)
          store.getState().moveRepoToFolder(tab.id, paths['octopus-merge'], services.id)
          store.getState().moveRepoToFolder(tab.id, paths['merge-conflict'], services.id)
        }
        if (frontend) store.getState().moveRepoToFolder(tab.id, paths['code-search'], frontend.id)
      }, repoPaths)
      await page.waitForTimeout(1000)
    }
  },
  {
    // New group dialog: name and colour asked together, colour preselected.
    out: 'new-group-dialog',
    repos: ['octopus-merge'],
    themes: ['dark'],
    drive: async (page) => {
      await page.evaluate(() =>
        window.__shot.ui.getState().openModal({ kind: 'new-group', onCreate: () => {} })
      )
      await page.waitForSelector('.group-color-swatches')
      await page.keyboard.type('Services')
      await page.waitForTimeout(400)
    }
  },
  {
    // Group chip menu: the colour row sits in the menu, Ungroup below it.
    out: 'group-color-menu',
    kind: 'group',
    repos: ['octopus-merge', 'merge-conflict'],
    themes: ['dark'],
    drive: async (page) => {
      await page.click('.tab-group-chip', { button: 'right' })
      await page.waitForSelector('.context-menu')
      await page.waitForTimeout(400)
    }
  },
  {
    // Repository-scoped context menu — same entries on a grouped chip as on a
    // standalone tab. Alias, worktrees, copy, GitHub, terminal, reveal, editor,
    // remove.
    out: 'repo-context-menu',
    kind: 'group',
    repos: ['octopus-merge', 'merge-conflict'],
    themes: ['dark'],
    drive: async (page) => {
      await page.click('.tab.in-group', { button: 'right' })
      await page.waitForSelector('.context-menu')
      await page.waitForTimeout(400)
    }
  },
  {
    // A standalone repository tab's menu ends in Close this repo and Close
    // others instead of Remove. Three tabs, so Close others has work to do.
    out: 'repo-tab-close-others',
    repos: ['octopus-merge', 'merge-conflict', 'code-search'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      await page.evaluate((paths) => {
        const extra = ['merge-conflict', 'code-search'].map((name) => ({
          id: `shot-${name}`,
          kind: 'repo',
          name,
          repos: [{ path: paths[name], name }],
          activeRepoPath: paths[name]
        }))
        window.__shot.settings.getState().update((s) => ({ ...s, tabs: [...s.tabs, ...extra] }))
      }, repoPaths)
      await page.waitForTimeout(1200)
      await page.click('.tab:has-text("merge-conflict")', { button: 'right' })
      await page.waitForSelector('.context-menu')
      await page.waitForTimeout(400)
    }
  },
  {
    // Toolbar repository dropdown — right-click a row for the same repository
    // menu as a tab chip. The picker stays open behind the menu on purpose.
    out: 'repo-dropdown-context-menu',
    kind: 'group',
    repos: ['octopus-merge', 'merge-conflict'],
    themes: ['dark'],
    drive: async (page) => {
      await page.click('.repo-pill[aria-haspopup="listbox"]')
      await page.waitForSelector('.repo-picker-popover')
      await page.click('.repo-picker-popover .branch-picker-item', { button: 'right' })
      await page.waitForSelector('.context-menu')
      await page.waitForTimeout(400)
    }
  },
  {
    // Toolbar repository dropdown — recent repositories that are not open,
    // listed under the open ones.
    out: 'repo-dropdown-recent',
    kind: 'group',
    repos: ['octopus-merge', 'merge-conflict'],
    recents: ['multi-remote', 'collaborators', 'reflog-recovery', 'tags-and-releases'],
    themes: ['dark'],
    drive: async (page) => {
      await page.click('.repo-pill[aria-haspopup="listbox"]')
      await page.waitForSelector('.repo-picker-popover')
      await page.waitForTimeout(400)
    }
  },
  {
    // Branch grouping — slash-separated prefixes folded into a tree.
    out: 'branch-grouping',
    repos: ['branch-grouping'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['branch-grouping']
      await page.evaluate((p) => window.__shot.repo.getState().select(p, { type: 'wip' }), repo)
      await page.waitForTimeout(900)
    }
  },
  {
    // Status badges on the project tree: which files are modified, added or
    // ignored, without leaving the file browser.
    out: 'tree-badges',
    repos: ['tree-badges'],
    themes: ['light'],
    drive: async (page) => {
      // Files tab — the tree lives beside the preview pane.
      await page.click('.sb-tabs .sb-tab:nth-child(2)').catch(() => {})
      await page.waitForTimeout(900)
    }
  },
  {
    // A force-push that would rewrite what the remote has: the guard fires
    // before anything leaves the machine.
    out: 'force-push-guard',
    repos: ['force-push'],
    themes: ['dark'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['force-push']
      await page.evaluate((p) => window.__shot.repo.getState().select(p, { type: 'wip' }), repo)
      await page.waitForTimeout(600)
      // The copy here is the reference locale's real guard text
      // (`confirm.protectedForcePush.*` / `confirm.forcePush.ok`) with {branch}
      // filled in. Inventing wording would put a dialog in the handbook that
      // nobody can find in the app.
      await page.evaluate(() => {
        window.__shot.ui.getState().openModal({
          kind: 'confirm',
          title: 'Force-push a protected branch?',
          message:
            '"main" is a protected branch. Force-pushing rewrites history others may have pulled. Continue?',
          confirmLabel: 'Force push',
          danger: true,
          onConfirm: () => {}
        })
      })
      await page.waitForTimeout(600)
    }
  },
  {
    // Git flow: the layout, starting a branch, and finishing the release branch.
    out: 'gitflow',
    repos: ['gitflow'],
    themes: ['light'],
    prepare: async ({ repoPaths, run }) => {
      // Sit on the release branch, so the dialog shows the finish half too.
      await run('git', ['-C', repoPaths['gitflow'], 'checkout', '-q', 'release/1.1.0'])
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['gitflow']
      await page.evaluate((r) => window.__shot.ui.getState().openModal({ kind: 'gitflow', repoPath: r }), repo)
      await page.waitForTimeout(800)
    }
  },
  {
    // Subtrees: a vendored directory, discovered from history.
    out: 'subtree',
    repos: ['subtree'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['subtree']
      await page.evaluate((r) => window.__shot.ui.getState().openModal({ kind: 'subtree', repoPath: r }), repo)
      await page.waitForTimeout(800)
    }
  },
  {
    // The Tools menu, open: everything ⌘K reaches that belongs to a repository,
    // with the long tail folded into groups.
    out: 'tools-menu',
    repos: ['deep-history-monorepo'],
    themes: ['light'],
    drive: async (page) => {
      // The button is the one carrying the tools label; click it and let the
      // context menu settle before the shot.
      await page.locator('.tool-btn.split').last().click()
      await page.waitForTimeout(700)
    }
  },
  {
    // Replace & graft: an existing graft, and the form that made it.
    out: 'replace',
    repos: ['deep-history-monorepo'],
    themes: ['light'],
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['deep-history-monorepo']
      // Idempotent: re-runs would otherwise stack replacements.
      await run('bash', ['-c', `cd "${repo}" && git replace -l | xargs -r git replace -d`], { allowFail: true })
      await run('bash', ['-c', `cd "${repo}" && git replace --graft HEAD~5`], { allowFail: true })
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['deep-history-monorepo']
      await page.evaluate((r) => window.__shot.ui.getState().openModal({ kind: 'replace', repoPath: r }), repo)
      await page.waitForTimeout(1200)
    }
  },
  {
    // Credential helpers. Points git at a throwaway HOME: the real one holds
    // this machine's global config and, possibly, a live ~/.git-credentials —
    // neither belongs in a screenshot.
    out: 'credentials',
    repos: ['multi-remote'],
    themes: ['light'],
    env: { HOME: DEMO_HOME },
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['multi-remote']
      await rm(DEMO_HOME, { recursive: true, force: true })
      await mkdir(DEMO_HOME, { recursive: true })
      await writeFile(
        join(DEMO_HOME, '.gitconfig'),
        ['[user]', '\tname = Octocat', '\temail = octocat@example.com', '[credential]', '\thelper = osxkeychain', ''].join('\n')
      )
      // Two fake entries, so the plaintext warning has something to count.
      await writeFile(
        join(DEMO_HOME, '.git-credentials'),
        'https://octocat:not-a-real-token@example.com\nhttps://octocat:also-fake@git.example.org\n'
      )
      await run('git', ['-C', repo, 'remote', 'set-url', 'origin', 'https://github.com/example/demo.git'], {
        allowFail: true
      })
      await run('git', ['-C', repo, 'config', '--local', 'credential.https://github.com.username', 'octocat'], {
        allowFail: true
      })
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['multi-remote']
      await page.evaluate((r) => window.__shot.ui.getState().openModal({ kind: 'credentials', repoPath: r }), repo)
      await page.waitForTimeout(1200)
    }
  },
  {
    // .gitattributes: the rules a repository already carries, the presets, and
    // the clean/smudge filter dry run. Points git at a throwaway HOME so this
    // machine's global config (a real git-lfs filter, say) stays out of frame.
    out: 'attributes',
    repos: ['attributes'],
    themes: ['light'],
    env: { HOME: DEMO_HOME },
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['attributes']
      await rm(DEMO_HOME, { recursive: true, force: true })
      await mkdir(DEMO_HOME, { recursive: true })
      // A tracked secret-looking file gives the filter dry run something real
      // to test against.
      await writeFile(join(repo, 'deploy.secret'), 'api_key=demo-not-a-real-key\n')
      await run('git', ['-C', repo, 'add', 'deploy.secret'])
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['attributes']
      await page.evaluate((r) => window.__shot.ui.getState().openModal({ kind: 'attributes', repoPath: r }), repo)
      await page.waitForTimeout(1200)
      // Fill the filter form and run the dry run, so the shot shows the
      // roundtrip verdict — the point of the feature.
      await page.fill('input[placeholder="*.secret"]', '*.secret')
      await page.fill('input[placeholder="vault"]', 'vault')
      await page.fill('input[placeholder*="clean command"]', "sed 's/api_key=.*/api_key=REDACTED/'")
      await page.click('button:has-text("Dry run")')
      await page.waitForTimeout(900)
      await page.evaluate(() => {
        document.querySelector('.attrs-check')?.scrollIntoView({ block: 'center' })
      })
      await page.waitForTimeout(300)
    }
  },
  {
    // Automated bisect: the command box mid-run, with git's output streaming.
    out: 'bisect-run',
    repos: ['bisect-bug'],
    themes: ['light'],
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['bisect-bug']
      await run('git', ['-C', repo, 'bisect', 'reset'], { allowFail: true })
      // Seed the range so the dialog opens on the narrowing step, where the
      // automation lives. The last-known-good commit is found by its subject,
      // since fixture shas change every time the playground is regenerated.
      await run('bash', [
        '-c',
        `cd "${repo}" && git bisect start && git bisect bad && ` +
          `git bisect good "$(git log --format=%H -1 --grep='feat: discount function')"`
      ])
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['bisect-bug']
      await page.evaluate((r) => window.__shot.ui.getState().openModal({ kind: 'bisect', repoPath: r }), repo)
      await page.waitForTimeout(900)
      await page.locator('.bisect-auto-row .modal-input').fill('npm test')
      await page.waitForTimeout(600)
    }
  },
  {
    // Object explorer: a commit, its fields linked, beside the ref list.
    out: 'objects',
    repos: ['tags-and-releases'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['tags-and-releases']
      await page.evaluate((r) => window.__shot.ui.getState().openModal({ kind: 'objects', repoPath: r }), repo)
      await page.waitForTimeout(1200)
    }
  },
  {
    // Merge options: the switches, with the git command they build underneath.
    out: 'merge-options',
    repos: ['merge-conflict'],
    themes: ['light'],
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['merge-conflict']
      await run('git', ['-C', repo, 'merge', '--abort'], { allowFail: true })
      await run('git', ['-C', repo, 'checkout', '-f', 'main'], { allowFail: true })
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['merge-conflict']
      await page.evaluate(
        (r) => window.__shot.ui.getState().openModal({ kind: 'merge-options', repoPath: r, source: 'feature' }),
        repo
      )
      await page.waitForTimeout(500)
      // Set the two options the page is really about, so the command line below
      // shows something worth reading.
      await page.selectOption('.mergeopt-modal select >> nth=1', 'ours')
      await page.selectOption('.mergeopt-modal select >> nth=2', 'change')
      await page.waitForTimeout(600)
    }
  },
  {
    // The commits behind a conflict — `git log --merge`, per side.
    out: 'conflict-why',
    repos: ['merge-conflict'],
    themes: ['light'],
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['merge-conflict']
      await run('git', ['-C', repo, 'merge', '--abort'], { allowFail: true })
      await run('git', ['-C', repo, 'checkout', '-f', 'main'], { allowFail: true })
      await run('git', ['-C', repo, 'merge', 'feature'], { allowFail: true })
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['merge-conflict']
      await page.evaluate((repoPath) => {
        const s = window.__shot
        const file = s.repo.getState().repos[repoPath]?.status?.conflicted?.[0]?.path
        s.repo.getState().select(repoPath, { type: 'wip' })
        if (file) s.ui.getState().setConflictView({ repoPath, file })
      }, repo)
      // A background refresh remounts the resolver and closes the strip again,
      // so keep asking until it stays open rather than guessing at a delay.
      await page.waitForTimeout(1500)
      await page.locator('.conflict-global-actions .btn.tiny').first().click()
      await page.waitForSelector('.conflict-why', { timeout: 5000 }).catch(() => {})
      await page.waitForTimeout(1600)

    }
  },
  {
    // Maintenance: the size readout only says something with all three kinds of
    // object present, so the prepare step abandons a commit and expires the
    // reflog to make some genuinely unreachable.
    out: 'maintenance',
    repos: ['deep-history-monorepo'],
    themes: ['light'],
    prepare: async ({ repoPaths, run }) => {
      const repo = repoPaths['deep-history-monorepo']
      await run('git', ['-C', repo, 'reset', '--hard'], { allowFail: true })
      await run('bash', ['-c', `echo "abandoned work" > "${repo}/abandoned.txt"`])
      await run('git', ['-C', repo, 'add', '-A'])
      await run('git', ['-C', repo, 'commit', '-m', 'work that gets abandoned'], { allowFail: true })
      await run('git', ['-C', repo, 'reset', '--hard', 'HEAD~1'], { allowFail: true })
      await run('git', ['-C', repo, 'reflog', 'expire', '--expire=now', '--all'], { allowFail: true })
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['deep-history-monorepo']
      await page.evaluate((r) => window.__shot.ui.getState().openModal({ kind: 'maintenance', repoPath: r }), repo)
      // Counting unreachable objects is a reachability walk; give it time.
      await page.waitForTimeout(2000)
    }
  },
  {
    // Bundling a repository into one file — shown on the range scope, which is
    // the option that needs explaining.
    out: 'export',
    repos: ['tags-and-releases'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['tags-and-releases']
      await page.evaluate(
        (r) => window.__shot.ui.getState().openModal({ kind: 'export', repoPath: r, tab: 'bundle' }),
        repo
      )
      await page.waitForTimeout(500)
      // Pick "A range of commits" — the third radio — so both ref fields show.
      await page.evaluate(() => {
        const radios = document.querySelectorAll('.export-scope input[type=radio]')
        radios[2]?.click()
      })
      await page.waitForTimeout(300)
      // Fill the starting ref, so the shot shows a bundle ready to write rather
      // than a disabled button over an empty field.
      await page.locator('.export-field .refpick-input').first().fill('v1.0.0')
      await page.locator('.export-modal h3').click()
      await page.waitForTimeout(600)
    }
  },
  {
    // Removing untracked files: the dry run, with ignored paths kept apart.
    out: 'clean',
    repos: ['untracked-mess'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['untracked-mess']
      await page.evaluate((r) => window.__shot.ui.getState().openModal({ kind: 'clean', repoPath: r }), repo)
      // The dialog scans and sizes on open; wait for the list rather than the sizes.
      await page.waitForTimeout(1200)
    }
  },
  {
    // Removing a file from history, measured: the damage before agreeing to it.
    out: 'history-purge',
    repos: ['leaked-secret'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['leaked-secret']
      await page.evaluate(
        (r) =>
          window.__shot.ui
            .getState()
            .openModal({ kind: 'history-purge', repoPath: r, initialPath: 'config/credentials.env' }),
        repo
      )
      // The dialog measures on open; give the preview time to land.
      await page.waitForTimeout(1400)
    }
  },
  {
    // The path picker: every path ever committed, heaviest first, deleted ones
    // marked — the thing a file dialog cannot show.
    out: 'history-purge-browse',
    repos: ['leaked-secret'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['leaked-secret']
      await page.evaluate(
        (r) => window.__shot.ui.getState().openModal({ kind: 'history-purge', repoPath: r }),
        repo
      )
      await page.waitForTimeout(500)
      // Press "Browse history" by its label, since the list is loaded on demand.
      await page.evaluate(() => {
        const button = [...document.querySelectorAll('.purge-modal button')].find((b) =>
          /browse|explorar/i.test(b.textContent ?? '')
        )
        button?.click()
      })
      await page.waitForTimeout(1500)
    }
  },
  {
    // SSH keys: the list, and whether the agent is holding each one.
    //
    // Generated into a throwaway directory rather than photographing the real
    // ~/.ssh: a fingerprint and the email in a key comment are exactly the kind
    // of thing that should not end up in documentation. GITCITO_SSH_DIR is only
    // honoured under --shot.
    out: 'ssh-keys',
    repos: ['multi-remote'],
    themes: ['light'],
    env: { GITCITO_SSH_DIR: DEMO_SSH },
    prepare: async ({ run }) => {
      const dir = DEMO_SSH
      await rm(dir, { recursive: true, force: true })
      await mkdir(dir, { recursive: true, mode: 0o700 })
      // -N '' → no passphrase, so generation never waits on a prompt.
      await run('ssh-keygen', ['-q', '-t', 'ed25519', '-C', 'you@example.com', '-N', '', '-f', join(dir, 'id_ed25519')])
      await run('ssh-keygen', ['-q', '-t', 'rsa', '-b', '4096', '-C', 'old-laptop', '-N', '', '-f', join(dir, 'id_rsa')])
    },
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'security' }))
      await page.waitForTimeout(1200)
      await page.evaluate(() => {
        document.querySelector('.ssh-list')?.scrollIntoView({ block: 'center' })
      })
      await page.waitForTimeout(400)
    }
  },
  {
    // Clone with the Advanced section open: shallow, partial, branch picker.
    out: 'clone-advanced',
    repos: ['merge-conflict'],
    themes: ['light'],
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'clone', onClone: () => {} }))
      await page.waitForTimeout(500)
      await page.evaluate(() => {
        document.querySelector('.clone-advanced-toggle')?.click()
      })
      await page.waitForTimeout(600)
    }
  },
  {
    // The repository's own rules — `.gitcito.json` and the doctor that checks
    // them. Written in `prepare` rather than shipped in a scenario so the shot
    // shows a mixed verdict on purpose: Node passing, a hooks path and a
    // missing `.env` failing with a repair offered.
    out: 'repo-config',
    repos: ['deep-history-monorepo'],
    themes: ['light'],
    prepare: async ({ repoPaths }) => {
      const repo = repoPaths['deep-history-monorepo']
      await writeFile(join(repo, '.env.example'), 'API_URL=https://staging.example.com\nAPI_TOKEN=replace-me\n')
      await writeFile(
        join(repo, '.gitcito.json'),
        `${JSON.stringify(
          {
            version: 1,
            protect: ['main', 'release/*'],
            links: {
              tickets: [
                { match: '\\b[A-Z][A-Z0-9]+-\\d+\\b', url: 'https://tracker.example.com/browse/$0', label: 'Jira' }
              ]
            },
            commit: { scopes: ['api', 'web', 'infra'], ticketFromBranch: true, trailers: ['Refs: {ticket}'] },
            requires: {
              node: '>=20',
              hooksPath: '.husky',
              files: [{ path: '.env', from: '.env.example', why: 'API base URL and a dev token' }]
            },
            checklist: { push: ['Run the integration suite against staging'] }
          },
          null,
          2
        )}\n`
      )
    },
    drive: async (page, repoPaths) => {
      const repo = repoPaths['deep-history-monorepo']
      await page.evaluate(
        (p) => window.__shot.ui.getState().openModal({ kind: 'repo-settings', repoPath: p, tab: 'config' }),
        repo
      )
      await page.waitForSelector('.rc-section', { timeout: 10000 })
      // The link preview defaults to a real commit subject from this repo, which
      // carries no ticket key — type one so the preview shows what it is for.
      await page.locator('.rc-preview .rc-input').fill('ABC-451: retry budget is per-request, not per-batch')
      await page.waitForTimeout(900)
    }
  },
  {
    // Todos — the private per-repository checklist. The list with one todo
    // open: this is where a todo is written, filtered and given its detail.
    out: 'todos',
    repos: ['untracked-mess'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['untracked-mess']
      await seedTodos(page, repo)
      await page.waitForTimeout(300)
      await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'todos', repoPath: p }), repo)
      await page.waitForSelector('.todo-row', { timeout: 10000 })
      await page.locator('.todo-row').first().click()
      await page.waitForTimeout(500)
    }
  },
  {
    // `gitcito --wait` — what git gets instead of vim. Driven through the same
    // IPC payload the shim sends, with a realistic COMMIT_EDITMSG (subject,
    // body, and git's own comment block) so the counter and hints have
    // something true to say.
    out: 'cli-edit',
    repos: ['untracked-mess'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['untracked-mess']
      await page.evaluate((p) => {
        const content = [
          'feat(api): return a typed error for an unknown revision.',
          '',
          'Callers were parsing the message to tell "no such commit" from a real',
          'failure. Return null instead so the difference survives the boundary.',
          '',
          '# Please enter the commit message for your changes. Lines starting',
          "# with '#' will be ignored, and an empty message aborts the commit.",
          '#',
          '# On branch main',
          '# Changes to be committed:',
          '#\tmodified:   src/main/git.ts',
          ''
        ].join('\n')
        window.__shot.ui.getState().openModal({
          kind: 'cli-edit',
          file: `${p}/.git/COMMIT_EDITMSG`,
          sentinel: '/tmp/gitcito-wait.example',
          content
        })
      }, repo)
      await page.waitForSelector('.cliedit-area', { timeout: 10000 })
      await page.waitForTimeout(500)
    }
  },
  {
    // The same repo with nothing open: the three markers that carry the feature
    // when you are not looking for it — tab ring, sidebar section, status chip.
    // A dirty working tree on purpose, so the todo ring reads as *different*
    // from the uncommitted-changes dot sitting next to it.
    out: 'todos-markers',
    repos: ['untracked-mess'],
    themes: ['light'],
    drive: async (page, repoPaths) => {
      const repo = repoPaths['untracked-mess']
      await seedTodos(page, repo)
      // Expand through the store rather than clicking the header: the section's
      // open state is persisted per repo, so this holds whatever it defaulted to.
      await page.evaluate(
        (p) =>
          window.__shot.settings
            .getState()
            .updateRepoLayout(p, (l) => ({ ...l, sidebarExpanded: { ...(l.sidebarExpanded ?? {}), todos: true } })),
        repo
      )
      await page.waitForTimeout(600)
    }
  },
  {
    // A restored tab whose folder has gone. 'my-project' is not a playground
    // repo, so its demo path never exists — the tab opens straight onto the
    // "not found" card with Locate… and Retry, no repo moved on disk.
    out: 'missing-repository',
    repos: ['my-project'],
    themes: ['light'],
    drive: async (page) => {
      await page.waitForSelector('.missing-repository', { timeout: 10000 })
      await page.waitForTimeout(300)
    }
  },
  {
    // Settings → General with a value below the range still being typed: the
    // field is flagged, not clamped, until it is left. Typed for real and never
    // blurred — leaving the field would snap it to 50 and lose the state.
    out: 'number-field-range',
    repos: ['octopus-merge'],
    themes: ['light'],
    clipTo: '.modal',
    drive: async (page) => {
      await page.evaluate(() => window.__shot.ui.getState().openModal({ kind: 'settings', page: 'general' }))
      await page.waitForTimeout(400)
      const input = page
        .locator('.settings-field', { has: page.locator('.settings-field-label', { hasText: 'Initial commits loaded' }) })
        .locator('input')
      await input.scrollIntoViewIfNeeded()
      await input.click()
      await page.keyboard.press('ControlOrMeta+A')
      await page.keyboard.type('20')
      await page.waitForSelector('.number-field-error', { timeout: 5000 })
    }
  },
]
// ── Animated clips (GIF) ──────────────────────────────────────────────────────
// Captured by sampling screenshots at a steady fps, so GIF playback stays
// proportional to real time. Each clip loads a repo then runs `drive(page)`;
// `durationMs` is the total clip length (drive + hold on the final frame).
/** @type {Shot[]} */
export const clips = [
  {
    // Writing a commit note, start to finish: the affordance, the typing, and
    // the note landing beside the commit. A still of this only ever catches one
    // of the three, which is why the first attempt showed an empty panel.
    out: 'clip-commit-note',
    repos: ['cherry-pick'],
    themes: ['light'],
    gif: {
      durationMs: 9000,
      drive: async (page, repoPaths) => {
        const repo = repoPaths['cherry-pick']
        // Annotate whatever the graph is showing first — no repo mutation, so
        // the note and the commit it lands on cannot drift apart.
        const hash = await page.evaluate((r) => window.__shot.repo.getState().repos[r].commits[0].hash, repo)
        await page.evaluate(
          ({ r, hash }) => window.__shot.repo.getState().select(r, { type: 'commit', hash }),
          { r: repo, hash }
        )
        await page.waitForTimeout(1200)

        await page.click('.commit-note-add')
        await page.waitForTimeout(600)
        // Typed rather than set: the point of a clip is the act, not the result.
        await page.type('.commit-note-input', 'Reviewed by Ana on the release call.', { delay: 45 })
        await page.waitForTimeout(400)
        await page.keyboard.press('Enter')
        await page.type('.commit-note-input', 'Shipped in build 412 — see the incident doc.', { delay: 45 })
        await page.waitForTimeout(700)

        await page.click('.commit-note-actions .btn.primary')
        // Hold on the saved note: that is the frame people will scrub back to.
        await page.waitForTimeout(2200)
      }
    }
  },
  {
    // Dragging one ref onto another: the gesture a still cannot show. Playwright
    // drives real mouse events so the drop target's highlight is captured too.
    out: 'clip-branch-drop',
    repos: ['merge-conflict'],
    themes: ['light'],
    gif: {
      durationMs: 5200,
      drive: async (page) => {
        const rowOf = async (name) =>
          page.evaluate((wanted) => {
            const row = [...document.querySelectorAll('.sb-item')].find(
              (el) => el.querySelector('.sb-name')?.textContent?.trim() === wanted
            )
            if (!row) return null
            const r = row.getBoundingClientRect()
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
          }, name)

        const from = await rowOf('feature')
        const to = await rowOf('main')
        if (!from || !to) return
        await page.mouse.move(from.x, from.y)
        await page.mouse.down()
        // Move in steps: a single jump gives the drop target no time to light up.
        for (let i = 1; i <= 12; i++) {
          await page.mouse.move(from.x + ((to.x - from.x) * i) / 12, from.y + ((to.y - from.y) * i) / 12)
          await page.waitForTimeout(60)
        }
        await page.waitForTimeout(700)
        await page.mouse.up()
        // The drop opens the menu of what it could mean — that is the payoff frame.
        await page.waitForTimeout(1600)
      }
    }
  },
  {
    out: 'clip-commit-details',
    repos: ['octopus-merge'],
    themes: ['light'],
    gif: {
      durationMs: 4200,
      drive: async (page, repoPaths) => {
        const repo = repoPaths['octopus-merge']
        // Walk down a few commits so the details panel animates in and updates.
        const hashes = await page.evaluate(
          (p) => window.__shot.repo.getState().repos[p].commits.slice(0, 5).map((c) => c.hash),
          repo
        )
        for (const hash of hashes) {
          await page.evaluate(
            ({ p, hash }) => window.__shot.repo.getState().select(p, { type: 'commit', hash }),
            { p: repo, hash }
          )
          await page.waitForTimeout(700)
        }
      }
    }
  },
  {
    out: 'clip-themes',
    repos: ['octopus-merge'],
    themes: ['light'],
    gif: {
      durationMs: 5000,
      // Start on Gitcito light, swap to Nord dark, then back — shows both the
      // light/dark switch and a different built-in theme in one clip.
      drive: async (page) => {
        const steps = [
          { appThemeId: 'gitcito', codeThemeId: 'gitcito', themeMode: 'light' },
          { appThemeId: 'nord', codeThemeId: 'nord', themeMode: 'dark' },
          { appThemeId: 'gitcito', codeThemeId: 'gitcito', themeMode: 'light' }
        ]
        for (const patch of steps) {
          await page.evaluate(
            (p) => window.__shot.settings.getState().update((s) => ({ ...s, ...p })),
            patch
          )
          await page.waitForTimeout(1300)
        }
      }
    }
  },
  {
    out: 'clip-time-machine',
    repos: ['time-machine'],
    themes: ['dark'],
    gif: {
      durationMs: 6000,
      // The whole point is motion: the file tree rebuilding itself commit by
      // commit as the slider walks backwards, then forwards again.
      drive: async (page, repoPaths) => {
        const repo = repoPaths['time-machine']
        await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'time-machine', repoPath: p }), repo)
        await page.waitForSelector('.tm-entry', { timeout: 15000 }).catch(() => {})
        await page.waitForTimeout(500)
        for (let i = 0; i < 9; i++) {
          await page.keyboard.press('ArrowLeft')
          await page.waitForTimeout(320)
        }
        await page.waitForTimeout(400)
        for (let i = 0; i < 5; i++) {
          await page.keyboard.press('ArrowRight')
          await page.waitForTimeout(320)
        }
      }
    }
  },
  {
    out: 'clip-timelapse',
    repos: ['deep-history-monorepo'],
    themes: ['dark'],
    gif: {
      durationMs: 7000,
      // Opens playing at the default speed; the clip is simply the animation.
      drive: async (page, repoPaths) => {
        const repo = repoPaths['deep-history-monorepo']
        await page.evaluate((p) => window.__shot.ui.getState().openModal({ kind: 'timelapse', repoPath: p }), repo)
        await page.waitForTimeout(6500)
      }
    }
  },
  {
    out: 'clip-conflict-radar',
    repos: ['conflict-radar'],
    themes: ['dark'],
    gif: {
      durationMs: 5500,
      // Shows the scan landing verdict by verdict, then the contested files.
      drive: async (page, repoPaths) => {
        const repo = repoPaths['conflict-radar']
        await page.waitForTimeout(600)
        await page.evaluate(
          (p) => window.__shot.ui.getState().openModal({ kind: 'conflict-radar', repoPath: p, base: 'main' }),
          repo
        )
        await page.waitForSelector('.radar-row', { timeout: 15000 }).catch(() => {})
        await page.waitForTimeout(1500)
        // Open the worst offender to reveal its conflicting paths.
        await page.click('.radar-row-wrap.conflict .radar-row').catch(() => {})
        await page.waitForTimeout(1800)
      }
    }
  }
]
