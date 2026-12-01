import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  GitBranch,
  GitCommit,
  FileText,
  Zap,
  Download,
  Upload,
  ArrowDownToLine,
  Archive,
  TerminalSquare,
  Settings,
  History,
  Bug,
  Webhook,
  Boxes,
  FolderTree,
  GitPullRequest,
  GitPullRequestArrow,
  SunMoon,
  Plus,
  Search,
  Bell,
  Layers,
  BarChart3,
  Camera,
  CheckSquare,
  KeyRound,
  Lock,
  Keyboard,
  CircleDot,
  Sparkles,
  ArrowLeftRight,
  FolderGit2,
  BookOpen,
  LifeBuoy,
  Radar,
  Magnet,
  Clock,
  Film,
  Gauge,
  SquarePen,
  GitMerge,
  Eraser,
  FolderInput,
  Trash2,
  Package,
  HardDrive,
  FileCog,
  GitGraph,
  Scale,
  Users,
  FlaskConical,
  TriangleAlert,
  ListTodo
} from 'lucide-react'
import { useUIStore } from '../stores/ui'
import { startAddFromFolder } from '../addFromFolder'
import { useProblemsStore } from '../stores/problems'
import { useRepoStore, repoActions, type RepoData } from '../stores/repo'
import { useSettingsStore } from '../stores/settings'
import { gitApi, cliApi } from '../infrastructure/api'
import { tabActiveRepoPath } from '../../../shared/types'
import { getFrecency, frecencyScore, bumpFrecency } from '../lib/frecency'
import { repoHasIssueTracker } from '../lib/hosting'
import { openInEditor } from '../lib/editorOpen'
import { useT, interp, type TranslationKey } from '../i18n'
import { fuzzyScore } from '../lib/fuzzy'

// Display label for a group id (groups stay English internally for sorting).
const GROUP_KEYS: Record<string, TranslationKey> = {
  Recent: 'cmdp.group.recent',
  Repos: 'cmdp.group.repos',
  Actions: 'cmdp.group.actions',
  Branches: 'cmdp.group.branches',
  Commits: 'cmdp.group.commits',
  Files: 'cmdp.group.files'
}

interface Command {
  id: string
  title: string
  subtitle?: string
  group: string
  keywords?: string
  icon: ReactNode
  run: () => void
}

const GROUP_ORDER = ['Recent', 'Repos', 'Actions', 'Branches', 'Commits', 'Files']

export function CommandPalette(): React.JSX.Element {
  const t = useT()
  const open = useUIStore((s) => s.commandPaletteOpen)
  const setOpen = useUIStore((s) => s.setCommandPalette)
  const repos = useRepoStore((s) => s.repos)
  const tabs = useSettingsStore((s) => s.settings.tabs)
  const activeTabId = useSettingsStore((s) => s.settings.activeTabId)
  const aiEnabled = useSettingsStore((s) => s.activeProfile().ai.enabled !== false)
  const analyzerMode = useSettingsStore((s) => s.settings.analyzerMode ?? 'onOpen')
  const editor = useSettingsStore((s) => s.settings.editor)

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? null
  const repoPath = activeTab ? tabActiveRepoPath(activeTab) : null
  const repo = repoPath ? repos[repoPath] : null

  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [files, setFiles] = useState<string[]>([])
  const [cliInstalled, setCliInstalled] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Reset + focus on open; load the tracked-file list lazily (only when a repo
  // is open) so file commands are available without paying the cost up front.
  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    const id = requestAnimationFrame(() => inputRef.current?.focus())
    if (repo) gitApi.listFiles(repo.path).then(setFiles).catch(() => setFiles([]))
    else setFiles([])
    if (window.api.platform === 'darwin') cliApi.isInstalled().then(setCliInstalled).catch(() => setCliInstalled(false))
    return () => cancelAnimationFrame(id)
  }, [open, repo?.path])

  const commands = useMemo<Command[]>(() => {
    const close = (): void => setOpen(false)
    const act = (fn: () => void): (() => void) => () => {
      close()
      fn()
    }
    const ui = useUIStore.getState()
    const list: Command[] = []

    // ── Global (available with no repo open) ──
    if (window.api.platform === 'darwin') {
      list.push(
        cliInstalled
          ? {
              id: 'cli-uninstall',
              title: t('cmd.cliUninstall'),
              group: 'Actions',
              keywords: 'terminal shell path command line',
              icon: <TerminalSquare size={15} />,
              run: act(() => {
                void cliApi.uninstall().then((res) => {
                  if (res.ok) {
                    setCliInstalled(false)
                    ui.toast('success', t('cmd.cliUninstalled'))
                  } else ui.toast('error', res.error ?? t('cmd.cliFailed'))
                })
              })
            }
          : {
              id: 'cli-install',
              title: t('cmd.cliInstall'),
              group: 'Actions',
              keywords: 'terminal shell path command line open gitcito',
              icon: <TerminalSquare size={15} />,
              run: act(() => {
                void cliApi.install().then((res) => {
                  if (res.ok) {
                    setCliInstalled(true)
                    ui.toast('success', t('cmd.cliInstalled'))
                  } else ui.toast('error', res.error ?? t('cmd.cliFailed'))
                })
              })
            }
      )
    }

    // ── Repos ── (jump to any open repo across every tab/group)
    const settings = useSettingsStore.getState()
    for (const tab of tabs) {
      if (tab.kind === 'page') continue
      for (const r of tab.repos) {
        if (r.path === repoPath) continue // already the active repo
        list.push({
          id: `jump:${tab.id}:${r.path}`,
          title: r.name,
          subtitle: tab.kind === 'group' ? tab.name : r.path,
          group: 'Repos',
          keywords: r.path,
          icon: <FolderGit2 size={15} />,
          run: act(() => {
            settings.setActiveTab(tab.id)
            if (tab.kind === 'group') settings.setGroupActiveRepo(tab.id, r.path)
          })
        })
      }
    }

    // Above the early return on purpose: finding a repository that is *not*
    // open is the whole point of this page, so it has to be reachable when
    // nothing is open. Nothing in the entry depends on the active repo.
    list.push(
      { id: 'repositories', title: t('cmd.repositories'), group: 'Actions', keywords: 'repositories repos all known registry favourites recent browse find open workspace', icon: <FolderGit2 size={15} />, run: act(() => useSettingsStore.getState().openPageTab({ type: 'repositories' })) },
      { id: 'add-from-folder', title: t('cmd.addFromFolder'), group: 'Actions', keywords: 'add folder parent import multiple repositories scan directory github', icon: <FolderGit2 size={15} />, run: act(() => void startAddFromFolder()) },
      { id: 'repo-switcher', title: t('cmd.goToRepository'), group: 'Actions', keywords: 'go to jump switch open tabs repositories quick switcher', icon: <FolderGit2 size={15} />, run: act(() => useUIStore.getState().setRepoSwitcher(true)) }
    )

    if (!repo) return list
    const path = repo.path

    // ── Actions ──
    list.push(
      { id: 'fetch', title: t('cmd.fetch'), group: 'Actions', keywords: 'sync remote prune', icon: <Download size={15} />, run: act(() => void repoActions.fetchAll(path)) },
      { id: 'pull', title: t('cmd.pull'), group: 'Actions', keywords: 'sync merge', icon: <ArrowDownToLine size={15} />, run: act(() => void repoActions.pull(path, 'default')) },
      { id: 'push', title: t('cmd.push'), group: 'Actions', keywords: 'sync upload', icon: <Upload size={15} />, run: act(() => void repoActions.push(path)) },
      { id: 'commit', title: t('cmd.commit'), group: 'Actions', keywords: 'wip staging compose', icon: <GitCommit size={15} />, run: act(() => useRepoStore.getState().select(path, { type: 'wip' })) },
      { id: 'stash', title: t('cmd.stash'), group: 'Actions', keywords: 'save shelve', icon: <Archive size={15} />, run: act(() => void repoActions.stash(path)) },
      { id: 'stash-partial', title: t('cmd.stashSelected'), group: 'Actions', keywords: 'partial stash selected files keep-index shelve', icon: <Archive size={15} />, run: act(() => ui.openModal({ kind: 'stash-partial', repoPath: path })) },
      { id: 'create-branch', title: t('cmd.createBranch'), group: 'Actions', keywords: 'new', icon: <Plus size={15} />, run: act(() => ui.openModal({ kind: 'create-branch', path, currentBranch: repo.branches.current })) },
      ...(repo?.remotes.some((r) => /dev\.azure\.com|\.visualstudio\.com/i.test(r.url)) ? [{ id: 'work-item-branch', title: t('cmd.workItemBranch'), group: 'Actions', keywords: 'azure boards work item ab# task bug user story branch from', icon: <Plus size={15} />, run: act(() => ui.openModal({ kind: 'work-item-branch', path, remoteUrl: (repo.remotes.find((r) => r.name === 'origin' && /dev\.azure\.com|\.visualstudio\.com/i.test(r.url)) ?? repo.remotes.find((r) => /dev\.azure\.com|\.visualstudio\.com/i.test(r.url)))!.url })) } as Command] : []),
      // Renaming the checked-out branch is the one branch edit you reach for
      // without first hunting the branch down in the sidebar.
      ...((): Command[] => {
        const cur = repo.branches.current
        if (!cur) return []
        const ask = (): void => ui.openModal({
          kind: 'input',
          title: t('sidebar.renameBranchTitle'),
          label: t('sidebar.renameBranchLabel'),
          initial: cur,
          submitLabel: t('sidebar.renameBranchSubmit'),
          onSubmit: (name) => {
            const next = name.trim()
            if (next && next !== cur) void repoActions.renameBranch(path, cur, next)
          }
        })
        return [{ id: 'rename-branch', title: t('sidebar.renameBranchTitle'), subtitle: cur, group: 'Actions', keywords: 'rename branch move current head -m', icon: <SquarePen size={15} />, run: act(ask) } as Command]
      })(),
      { id: 'create-pr', title: t('cmd.createPr'), group: 'Actions', keywords: 'pr github merge request', icon: <GitPullRequest size={15} />, run: act(() => ui.openModal({ kind: 'create-pr', repoPath: path, source: repo.branches.current })) },
      ...((): Command[] => {
        const origin = repo.remotes.find((r) => r.name === 'origin') ?? repo.remotes[0]
        const forgejoUrls = useSettingsStore.getState().settings.profiles.map((p) => p.forgejoUrl)
        return origin && repoHasIssueTracker(repo.remotes, forgejoUrls)
          ? [{ id: 'create-issue', title: t('cmd.createIssue'), group: 'Actions', keywords: 'github forgejo issue new bug report', icon: <CircleDot size={15} />, run: act(() => ui.openModal({ kind: 'create-issue', repoPath: path, remoteUrl: origin.url })) } as Command]
          : []
      })(),
      { id: 'subtree', title: t('cmd.subtree'), group: 'Actions', keywords: 'subtree vendor library embed prefix split monorepo submodule alternative', icon: <FolderInput size={15} />, run: act(() => ui.openModal({ kind: 'subtree', repoPath: path })) },
      { id: 'replace', title: t('cmd.replace'), group: 'Actions', keywords: 'replace graft shallow truncate history archive refs/replace parents rewrite alternative smaller clone', icon: <GitGraph size={15} />, run: act(() => ui.openModal({ kind: 'replace', repoPath: path })) },
      { id: 'credentials', title: t('cmd.credentials'), group: 'Actions', keywords: 'credential helper password https asks again osxkeychain manager libsecret store cache git-credentials forget', icon: <KeyRound size={15} />, run: act(() => ui.openModal({ kind: 'credentials', repoPath: path })) },
      { id: 'attributes', title: t('cmd.attributes'), group: 'Actions', keywords: 'gitattributes attributes diff driver textconv merge union binary export-ignore eol line endings crlf lf filter clean smudge linguist', icon: <FileCog size={15} />, run: act(() => ui.openModal({ kind: 'attributes', repoPath: path })) },
      { id: 'objects', title: t('cmd.objects'), group: 'Actions', keywords: 'objects explorer blob tree commit tag refs plumbing cat-file ls-tree sha internals low level database', icon: <Boxes size={15} />, run: act(() => ui.openModal({ kind: 'objects', repoPath: path })) },
      { id: 'merge-options', title: t('cmd.mergeOptions'), group: 'Actions', keywords: 'merge options strategy ours theirs whitespace ignore space squash no-ff ff-only subtree advanced', icon: <GitMerge size={15} />, run: act(() => ui.openModal({ kind: 'merge-options', repoPath: path })) },
      { id: 'maintenance', title: t('cmd.maintenance'), group: 'Actions', keywords: 'maintenance gc garbage collect repack prune fsck size disk space objects loose pack optimise optimize count-objects', icon: <HardDrive size={15} />, run: act(() => ui.openModal({ kind: 'maintenance', repoPath: path })) },
      { id: 'bundle', title: t('cmd.bundle'), group: 'Actions', keywords: 'bundle git bundle export offline air gap usb email transfer clone from file import', icon: <Package size={15} />, run: act(() => ui.openModal({ kind: 'export', repoPath: path, tab: 'bundle' })) },
      { id: 'archive', title: t('cmd.archive'), group: 'Actions', keywords: 'archive zip tarball tar gz export snapshot release source export-ignore', icon: <Archive size={15} />, run: act(() => ui.openModal({ kind: 'export', repoPath: path, tab: 'archive' })) },
      { id: 'clean', title: t('cmd.clean'), group: 'Actions', keywords: 'clean untracked remove delete build output junk ignored dry run trash tidy', icon: <Trash2 size={15} />, run: act(() => ui.openModal({ kind: 'clean', repoPath: path })) },
      { id: 'history-purge', title: t('cmd.historyPurge'), group: 'Actions', keywords: 'remove file history secret leak purge filter-branch rewrite big file bfg scrub', icon: <Eraser size={15} />, run: act(() => ui.openModal({ kind: 'history-purge', repoPath: path })) },
      { id: 'gitflow', title: t('cmd.gitflow'), group: 'Actions', keywords: 'git flow feature release hotfix develop branch prefix start finish', icon: <GitMerge size={15} />, run: act(() => ui.openModal({ kind: 'gitflow', repoPath: path })) },
      { id: 'stack', title: t('cmd.stack'), group: 'Actions', keywords: 'stacked branches graphite restack dependent', icon: <Layers size={15} />, run: act(() => ui.openModal({ kind: 'stack', repoPath: path })) },
      { id: 'help', title: t('help.open'), group: 'Actions', keywords: 'help handbook docs manual guide wiki how to learn', icon: <LifeBuoy size={15} />, run: act(() => useSettingsStore.getState().openPageTab({ type: 'help' })) },
      { id: 'mission-control', title: t('mission.open'), group: 'Actions', keywords: 'mission control dashboard all repos overview status dirty unpushed behind', icon: <Gauge size={15} />, run: act(() => ui.setMissionOpen(true)) },
      { id: 'timelapse', title: t('timelapse.open'), group: 'Actions', keywords: 'timelapse video animation history replay gource export webm movie', icon: <Film size={15} />, run: act(() => ui.openModal({ kind: 'timelapse', repoPath: path })) },
      { id: 'time-machine', title: t('timeMachine.open'), group: 'Actions', keywords: 'time machine scrub history slider past tree browse rewind', icon: <Clock size={15} />, run: act(() => ui.openModal({ kind: 'time-machine', repoPath: path })) },
      { id: 'absorb', title: t('absorb.open'), group: 'Actions', keywords: 'absorb fixup autosquash amend staged hunks blame route', icon: <Magnet size={15} />, run: act(() => ui.openModal({ kind: 'absorb', repoPath: path })) },
      { id: 'range-diff', title: t('rangeDiff.open'), group: 'Actions', keywords: 'range diff force push rebase rewritten review interdiff reflog', icon: <History size={15} />, run: act(() => ui.openModal({ kind: 'range-diff', repoPath: path, branch: repo.branches.current || 'HEAD' })) },
      { id: 'pr-preview', title: t('prPreview.open'), group: 'Actions', keywords: 'preview pull request merge request pr mr fork check out locally test try refs/pull', icon: <GitPullRequestArrow size={15} />, run: act(() => ui.openModal({ kind: 'pr-preview', repoPath: path })) },
      { id: 'conflict-radar', title: t('radar.open'), group: 'Actions', keywords: 'conflict radar merge preview predict clash risk branches', icon: <Radar size={15} />, run: act(() => ui.openModal({ kind: 'conflict-radar', repoPath: path, base: repo.branches.current || 'HEAD' })) },
      { id: 'teammate-radar', title: t('teamRadar.open'), group: 'Actions', keywords: 'teammate radar remote activity upstream overlap dirty files collision who touched awareness', icon: <Users size={15} />, run: act(() => ui.openModal({ kind: 'teammate-radar', repoPath: path })) },
      { id: 'local-ci', title: t('localCi.open'), group: 'Actions', keywords: 'local ci act actions workflow run test docker pipeline before push', icon: <FlaskConical size={15} />, run: act(() => ui.openModal({ kind: 'local-ci', repoPath: path })) },
      { id: 'compare-refs', title: t('cmd.compareRefs'), group: 'Actions', keywords: 'compare diff branches refs tags ahead behind range', icon: <ArrowLeftRight size={15} />, run: act(() => {
        const cur = repo.branches.current || 'HEAD'
        const base = repo.branches.locals.find((bb) => /^(main|master)$/.test(bb.name) && bb.name !== cur)?.name
          ?? repo.branches.locals.find((bb) => bb.name !== cur)?.name ?? cur
        ui.openModal({ kind: 'branch-compare', repoPath: path, branchA: cur, branchB: base })
      }) },
      { id: 'insights', title: t('cmd.insights'), group: 'Actions', keywords: 'stats churn hotspots authors contributors graph analytics repo settings', icon: <BarChart3 size={15} />, run: act(() => ui.openModal({ kind: 'repo-settings', repoPath: path, tab: 'insights' })) },
      { id: 'wiki', title: t('cmd.wiki'), group: 'Actions', keywords: 'wiki docs documentation deepwiki overview architecture ai generated', icon: <BookOpen size={15} />, run: act(() => useSettingsStore.getState().openPageTab({ type: 'wiki', repoPath: path })) },
      { id: 'changelog-gen', title: t('cmd.changelogGen'), group: 'Actions', keywords: 'conventional commits release notes changelog', icon: <FileText size={15} />, run: act(() => ui.openModal({ kind: 'changelog-gen', repoPath: path })) },
      { id: 'vault', title: t('cmd.vault'), group: 'Actions', keywords: 'secrets vault credentials keychain env password store', icon: <KeyRound size={15} />, run: act(() => useSettingsStore.getState().openPageTab({ type: 'vault' })) },
      { id: 'secure-export', title: t('cmd.secureExport'), group: 'Actions', keywords: 'share export env secrets encrypted bundle gitcito file send', icon: <Lock size={15} />, run: act(() => ui.openModal({ kind: 'secure-share', repoPath: path, initialMode: 'export' })) },
      { id: 'secure-import', title: t('cmd.secureImport'), group: 'Actions', keywords: 'share import env secrets encrypted bundle gitcito file receive', icon: <Lock size={15} />, run: act(() => ui.openModal({ kind: 'secure-share', repoPath: path, initialMode: 'import' })) },
      { id: 'ws-secure-export', title: t('cmd.wsSecureExport'), group: 'Actions', keywords: 'workspace share export multi repo vault secrets encrypted bundle gitcito global', icon: <Lock size={15} />, run: act(() => ui.openModal({ kind: 'secure-workspace', initialMode: 'export' })) },
      { id: 'ws-secure-import', title: t('cmd.wsSecureImport'), group: 'Actions', keywords: 'workspace share import multi repo vault secrets encrypted bundle gitcito global', icon: <Lock size={15} />, run: act(() => ui.openModal({ kind: 'secure-workspace', initialMode: 'import' })) },
      { id: 'code-search', title: t('cmd.codeSearch'), group: 'Actions', keywords: 'grep find text content history pickaxe', icon: <Search size={15} />, run: act(() => ui.openModal({ kind: 'code-search', repoPath: path })) },
      { id: 'filter-path', title: t('cmd.filterPath'), group: 'Actions', keywords: 'path file folder history touched commits filter', icon: <FolderTree size={15} />, run: act(() => ui.openModal({ kind: 'input', title: t('cmdp.filterTitle'), label: t('cmdp.filterLabel'), placeholder: 'src/main', submitLabel: t('cmdp.filterSubmit'), onSubmit: (v) => ui.setPathFilter(v.trim() || null) })) },
      ...(aiEnabled ? [{ id: 'ai-assistant', title: t('aiWizard.configTitle'), group: 'Actions', keywords: 'ai config wizard generate claude cursor copilot instructions', icon: <Sparkles size={15} />, run: act(() => ui.openModal({ kind: 'ai-config-wizard', repoPath: path, repoName: repo.name })) } as Command] : []),
      { id: 'terminal', title: t('cmd.terminal'), group: 'Actions', keywords: 'shell console pty', icon: <TerminalSquare size={15} />, run: act(() => { if (repoPath) ui.toggleTerminal(repoPath) }) },
      ...(analyzerMode === 'off' ? [] : [{ id: 'problems', title: t('cmd.problems'), group: 'Actions', keywords: 'analyzer analyzers diagnostics errors warnings lint tsc eslint dart clippy vet ruff', icon: <TriangleAlert size={15} />, run: act(() => { if (repoPath) { if (!ui.problemsOpenByRepo[repoPath]) useProblemsStore.getState().setMode('problems'); ui.toggleProblems(repoPath) } }) } as Command]),
      ...(repoPath
        ? [{ id: 'run-tests', title: t('cmd.runTests'), group: 'Actions', keywords: 'tests test suite vitest jest run unit spec failing', icon: <FlaskConical size={15} />, run: act(() => {
            const problems = useProblemsStore.getState()
            problems.setMode('tests')
            ui.setProblemsOpen(repoPath, true)
            void problems.runTests(repoPath)
          }) } as Command]
        : []),
      { id: 'code-todos', title: t('cmd.codeTodos'), group: 'Actions', keywords: 'todo todos fixme hack xxx note marker markers comment comments backlog owner tag', icon: <ListTodo size={15} />, run: act(() => { if (repoPath) { useProblemsStore.getState().setMode('todos'); ui.setProblemsOpen(repoPath, true) } }) },
      ...(editor?.command ? [{ id: 'open-in-editor', title: interp(t('cmd.openInEditor'), { app: editor.name }), group: 'Actions', keywords: 'editor vscode code cursor zed sublime jetbrains open folder workspace', icon: <SquarePen size={15} />, run: act(() => void openInEditor(editor, { path, isDir: true, repo: path })) } as Command] : []),
      { id: 'reflog', title: t('cmd.reflog'), group: 'Actions', keywords: 'recovery undo history head', icon: <History size={15} />, run: act(() => ui.openModal({ kind: 'reflog', repoPath: path })) },
      { id: 'todos', title: t('cmd.todos'), group: 'Actions', keywords: 'todo task checklist note reminder chore', icon: <CheckSquare size={15} />, run: act(() => ui.openModal({ kind: 'todos', repoPath: path })) },
      { id: 'snapshots', title: t('cmd.snapshots'), group: 'Actions', keywords: 'safety net stash backup auto save recover', icon: <Camera size={15} />, run: act(() => ui.openModal({ kind: 'snapshots', repoPath: path })) },
      { id: 'bisect', title: t('cmd.bisect'), group: 'Actions', keywords: 'debug find bug', icon: <Bug size={15} />, run: act(() => ui.openModal({ kind: 'bisect', repoPath: path })) },
      { id: 'hooks', title: t('cmd.hooks'), group: 'Actions', keywords: 'pre-commit', icon: <Webhook size={15} />, run: act(() => ui.openModal({ kind: 'hooks', repoPath: path })) },
      { id: 'lfs', title: t('cmd.lfs'), group: 'Actions', keywords: 'large file storage', icon: <Boxes size={15} />, run: act(() => ui.openModal({ kind: 'lfs', repoPath: path })) },
      { id: 'sparse', title: t('cmd.sparse'), group: 'Actions', keywords: 'cone partial', icon: <FolderTree size={15} />, run: act(() => ui.openModal({ kind: 'sparse', repoPath: path })) },
      { id: 'theme', title: t('cmd.theme'), group: 'Actions', keywords: 'appearance dark light mode', icon: <SunMoon size={15} />, run: act(() => useSettingsStore.getState().update((s) => ({ ...s, themeMode: s.themeMode === 'dark' ? 'light' : 'dark' }))) },
      { id: 'notifications', title: t('cmd.notifications'), group: 'Actions', keywords: 'inbox review mention github bell', icon: <Bell size={15} />, run: act(() => useSettingsStore.getState().openPageTab({ type: 'notifications' })) },
      { id: 'changelog', title: t('cmd.changelog'), group: 'Actions', keywords: 'release notes version', icon: <FileText size={15} />, run: act(() => useSettingsStore.getState().openPageTab({ type: 'changelog' })) },
      { id: 'licenses', title: t('cmd.licenses'), group: 'Actions', keywords: 'open source third party attribution notices mit apache', icon: <Scale size={15} />, run: act(() => useSettingsStore.getState().openPageTab({ type: 'licenses' })) },
      { id: 'settings', title: t('cmd.settings'), group: 'Actions', keywords: 'preferences config', icon: <Settings size={15} />, run: act(() => ui.openModal({ kind: 'settings' })) },
      { id: 'ssh-keys', title: t('cmd.sshKeys'), group: 'Actions', keywords: 'ssh key agent ssh-add publickey permission denied git@ remote fingerprint', icon: <KeyRound size={15} />, run: act(() => ui.openModal({ kind: 'settings', page: 'security' })) },
      { id: 'settings-security', title: t('cmd.settingsSecurity'), group: 'Actions', keywords: 'preferences mask secrets large file protected branch vault', icon: <Settings size={15} />, run: act(() => ui.openModal({ kind: 'settings', page: 'security' })) },
      ...(repoPath ? [{ id: 'remote-auth', title: t('cmd.remoteAuth'), group: 'Actions', keywords: 'remote sign in login account credential token scopes workflow permission push auth who', icon: <Settings size={15} />, run: act(() => ui.openModal({ kind: 'remoteAuth', path: repoPath })) } as Command] : []),
      { id: 'settings-environment', title: t('cmd.settingsEnvironment'), group: 'Actions', keywords: 'environment doctor diagnostics health git version lfs node-pty terminal credential helper gh scopes workflow inotify watches', icon: <Settings size={15} />, run: act(() => ui.openModal({ kind: 'settings', page: 'environment' })) },
      { id: 'settings-shortcuts', title: t('cmd.settingsShortcuts'), group: 'Actions', keywords: 'preferences keybindings rebind keys', icon: <Settings size={15} />, run: act(() => ui.openModal({ kind: 'settings', page: 'shortcuts' })) },
      { id: 'settings-ai', title: t('cmd.settingsAi'), group: 'Actions', keywords: 'preferences openai model provider', icon: <Settings size={15} />, run: act(() => ui.openModal({ kind: 'settings', page: 'ai' })) },
      { id: 'settings-themes', title: t('cmd.settingsThemes'), group: 'Actions', keywords: 'preferences appearance colors', icon: <Settings size={15} />, run: act(() => ui.openModal({ kind: 'settings', page: 'themes' })) },
      { id: 'cheatsheet', title: t('cmd.cheatsheet'), group: 'Actions', keywords: 'shortcuts keys cheatsheet rebind hotkeys', icon: <Keyboard size={15} />, run: act(() => ui.openModal({ kind: 'cheatsheet' })) }
    )

    // ── Branches ── (checkout)
    for (const b of repo.branches.locals) {
      if (b.isCurrent) continue
      list.push({
        id: `branch:${b.name}`,
        title: b.name,
        subtitle: t('cmdp.checkoutBranch'),
        group: 'Branches',
        keywords: 'checkout switch',
        icon: <GitBranch size={15} />,
        run: act(() => void repoActions.checkout(path, b.name))
      })
    }

    // ── Commits ── (jump to in graph)
    for (const c of repo.commits.slice(0, 300)) {
      list.push({
        id: `commit:${c.hash}`,
        title: c.subject,
        subtitle: `${c.hash.slice(0, 7)} · ${c.author}`,
        group: 'Commits',
        keywords: c.hash,
        icon: <GitCommit size={15} />,
        run: act(() => {
          useUIStore.getState().setFileView(null)
          useRepoStore.getState().select(path, { type: 'commit', hash: c.hash })
          useUIStore.getState().requestScrollTo(c.hash)
        })
      })
    }

    // ── Files ── (open in working tree)
    for (const f of files) {
      list.push({
        id: `file:${f}`,
        title: f.split('/').pop() ?? f,
        subtitle: f,
        group: 'Files',
        keywords: f,
        icon: <FileText size={15} />,
        run: act(() => useUIStore.getState().setFileView({ repoPath: path, file: f, source: { type: 'tree' }, mode: 'file' }))
      })
    }

    return list
  }, [repo, repoPath, tabs, files, setOpen, aiEnabled, t, cliInstalled])

  // Usage stats, refreshed each time the palette opens.
  const frec = useMemo(() => (open ? getFrecency() : {}), [open])

  // Filter + rank. With no query, show a Recent group (most-used) then
  // actions/branches; commits & files only appear once the user types.
  const results = useMemo(() => {
    if (!query.trim()) {
      const recents = commands
        .map((c) => ({ c, f: frecencyScore(frec[c.id]) }))
        .filter((x) => x.f > 0)
        .sort((a, b) => b.f - a.f)
        .slice(0, 6)
        .map((x) => ({ ...x.c, group: 'Recent' }))
      const recentIds = new Set(recents.map((r) => r.id))
      const base = commands.filter(
        (c) => (c.group === 'Repos' || c.group === 'Actions' || c.group === 'Branches') && !recentIds.has(c.id)
      )
      return [...recents, ...base].slice(0, 60)
    }
    const scored: { cmd: Command; score: number }[] = []
    for (const cmd of commands) {
      const hay = `${cmd.title} ${cmd.subtitle ?? ''} ${cmd.keywords ?? ''}`
      const s = fuzzyScore(query.trim(), hay)
      // Nudge frequently-used commands up within their group.
      if (s !== null) scored.push({ cmd, score: s + frecencyScore(frec[cmd.id]) })
    }
    // Keep groups contiguous (so each header renders once) — rank by group
    // order first, then by (score + frecency) within the group.
    scored.sort((a, b) => {
      const ga = GROUP_ORDER.indexOf(a.cmd.group)
      const gb = GROUP_ORDER.indexOf(b.cmd.group)
      if (ga !== gb) return ga - gb
      return b.score - a.score
    })
    return scored.slice(0, 60).map((s) => s.cmd)
  }, [commands, query, frec])

  useEffect(() => setActive(0), [query])

  // Keep the active row scrolled into view.
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${active}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [active])

  // Record usage (frecency), then run.
  const fire = (cmd: Command | undefined): void => {
    if (!cmd) return
    bumpFrecency(cmd.id)
    cmd.run()
  }

  const onKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      fire(results[active])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
    }
  }

  // Render rows with a group header whenever the group changes.
  let lastGroup = ''
  const rows: ReactNode[] = []
  results.forEach((cmd, idx) => {
    if (cmd.group !== lastGroup) {
      lastGroup = cmd.group
      rows.push(
        <div key={`h:${cmd.group}`} className="cmdp-group">
          {GROUP_KEYS[cmd.group] ? t(GROUP_KEYS[cmd.group]) : cmd.group}
        </div>
      )
    }
    rows.push(
      <button
        key={cmd.id}
        id={`cmdp-opt-${idx}`}
        data-idx={idx}
        role="option"
        aria-selected={idx === active}
        className={`cmdp-row ${idx === active ? 'active' : ''}`}
        onMouseMove={() => setActive(idx)}
        onClick={() => fire(cmd)}
      >
        <span className="cmdp-icon">{cmd.icon}</span>
        <span className="cmdp-text">
          <span className="cmdp-title">{cmd.title}</span>
          {cmd.subtitle && <span className="cmdp-sub">{cmd.subtitle}</span>}
        </span>
      </button>
    )
  })

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmdp-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false)
          }}
        >
          <motion.div
            className="cmdp"
            role="dialog"
            aria-modal="true"
            aria-label={repo ? t('cmdp.placeholder') : t('cmdp.placeholderNoRepo')}
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          >
            <div className="cmdp-input-row">
              <Search size={16} className="cmdp-search-icon" />
              <input
                ref={inputRef}
                className="cmdp-input"
                role="combobox"
                aria-expanded={rows.length > 0}
                aria-controls="cmdp-listbox"
                aria-activedescendant={rows.length > 0 ? `cmdp-opt-${active}` : undefined}
                placeholder={repo ? t('cmdp.placeholder') : t('cmdp.placeholderNoRepo')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                disabled={!repo && commands.length === 0}
              />
              <kbd className="cmdp-kbd">esc</kbd>
            </div>
            <div className="cmdp-list" id="cmdp-listbox" role="listbox" ref={listRef}>
              {rows.length > 0 ? (
                rows
              ) : (
                <div className="cmdp-empty">
                  <Zap size={18} />
                  <span>{repo || commands.length > 0 ? t('cmdp.noMatches') : t('cmdp.noRepo')}</span>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
