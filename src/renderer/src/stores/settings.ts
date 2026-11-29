import { create } from 'zustand'
import { GROUP_COLORS, pickGroupColor } from '../lib/groupColors'
import { migrateAIConfig, needsAccountsNotice, resolveAI } from '../../../shared/aiAccounts'
import {
  defaultProfile,
  defaultSettings,
  defaultGraphStyle,
  type AIConfig,
  type AIFeature,
  type AppSettings,
  type GroupTab,
  type PageContent,
  type Profile,
  type RepoFolder,
  type RepoLayout,
  type RepoRef,
  type RepoTab,
  type RepoBookmark,
  type RepoTodo,
  type TodoStatus,
  type TabState,
  type Workspace
} from '../../../shared/types'
import {
  deleteFolder,
  detachPath,
  flattenFolders,
  insertFolder,
  movePathToFolder,
  moveFolder,
  pruneFolders,
  updateFolder
} from '../lib/repoFolders'
import { gitApi, reposApi, settingsApi } from '../infrastructure/api'
import { repathRepoSettings, repathRepoTabs } from '../lib/repoRepath'
import type { WorkspaceCandidate } from '../lib/workspacePlan'
import { useUIStore } from './ui'
import { useProfileAvatarsStore } from './profileAvatars'
import { focusOpenRepo } from '../lib/tabLookup'
import { planWorktreeGroup } from '../lib/worktrees'
import { applyRepoAlias, canonicalRepoPath, migrateRepoAliases, repoDisplayName } from '../lib/repoAlias'
import { RECENT_REPO_LIMIT, touchRecentRepos, touchRecentReposMany } from '../lib/recentRepos'
import { sortBookmarks } from '../lib/bookmarks'
import { prRemoteIdentity } from '../lib/hosting'
import { planAttach, planClose } from '../lib/tabPages'
import {
  clearDoneTodos,
  createTodo,
  moveTodo,
  patchTodo,
  removeTodo,
  reorderTodos,
  setTodoStatus,
  sortTodos,
  toggleTodo,
  type TodoScope
} from '../lib/todos'

const uid = (): string => Math.random().toString(36).slice(2, 10)

// Mission control is a full-body overlay, not a tab: anything that focuses a
// tab has to dismiss it, including re-focusing the tab that is already active
// (an unchanged `activeTabId` renders no effect, so the click looks dead).
const leaveMission = (): void => useUIStore.getState().setMissionOpen(false)

/** Canonical paths proven not to be linked worktrees — see openRepoTab. */
const resolvedNonWorktrees = new Set<string>()

export { GROUP_COLORS }

const groupColors = (tabs: TabState[]): (string | undefined)[] =>
  tabs.map((t) => (t.kind === 'group' ? t.color : undefined))

// Map pre-dynamic-theme ids onto the new merged light/dark theme ids.
const LEGACY_APP_THEME_IDS: Record<string, string> = {
  'gitcito-light': 'gitcito',
  'gitcito-contrast': 'contrast',
  'solarized-dark': 'solarized',
  'github-light': 'github'
}
const LEGACY_CODE_THEME_IDS: Record<string, string> = {
  'gitcito-dark': 'gitcito',
  'gitcito-light-code': 'gitcito',
  'dracula-code': 'dracula',
  'github-code': 'github',
  'monokai-code': 'monokai',
  'nord-code': 'nord'
}

/** Edit one group tab's folder tree, then prune it against that group's repo
 *  list so a folder can never claim a repo the group no longer holds. */
function withGroupFolders(
  s: AppSettings,
  tabId: string,
  fn: (folders: RepoFolder[], tab: GroupTab) => RepoFolder[]
): AppSettings {
  return {
    ...s,
    tabs: s.tabs.map((t) => {
      if (t.id !== tabId || t.kind !== 'group') return t
      return { ...t, folders: pruneFolders(fn(t.folders ?? [], t), t.repos) }
    })
  }
}

/** Edit one repository's todo list by canonical path, dropping the entry once
 *  the list empties so settings do not grow a key per repo ever visited. */
function withTodos(
  update: (mut: (s: AppSettings) => AppSettings) => void,
  path: string,
  fn: (list: RepoTodo[]) => RepoTodo[]
): void {
  const key = canonicalRepoPath(path)
  update((s) => {
    const all = { ...(s.repoTodos ?? {}) }
    const next = fn(all[key] ?? [])
    if (next.length) all[key] = next
    else delete all[key]
    return { ...s, repoTodos: all }
  })
}

/** Same shape as `withTodos`: keyed by canonical path, and an empty list is
 *  removed rather than stored as an empty array. */
function withBookmarks(
  update: (mut: (s: AppSettings) => AppSettings) => void,
  path: string,
  fn: (list: RepoBookmark[]) => RepoBookmark[]
): void {
  const key = canonicalRepoPath(path)
  update((s) => {
    const all = { ...(s.repoBookmarks ?? {}) }
    const next = fn(all[key] ?? [])
    if (next.length) all[key] = next
    else delete all[key]
    return { ...s, repoBookmarks: all }
  })
}

/** Reorder helper. A drag or an arrow press is also the moment the list stops
 *  sorting itself, so the order currently on screen is frozen into storage and
 *  `todosManualOrder` flips in the same write — otherwise the first nudge would
 *  be undone by the next re-sort. */
function withTodoOrder(
  update: (mut: (s: AppSettings) => AppSettings) => void,
  path: string,
  fn: (list: RepoTodo[]) => RepoTodo[]
): void {
  const key = canonicalRepoPath(path)
  update((s) => {
    const cur = s.repoTodos?.[key] ?? []
    if (!cur.length) return s
    const next = fn(s.todosManualOrder ? cur : sortTodos(cur))
    return { ...s, repoTodos: { ...(s.repoTodos ?? {}), [key]: next }, todosManualOrder: true }
  })
}

let saveTimer: ReturnType<typeof setTimeout> | null = null
function persist(settings: AppSettings): void {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => void settingsApi.set(settings), 250)
}

/** Mirror the live `tabs`/`activeTabId` into the active workspace record so a
 *  workspace switch (or the next app launch) restores the exact tab strip.
 *  Runs on every settings mutation — cheap, and keeps the two in lockstep
 *  without every tab action needing to know about workspaces. */
function syncActiveWorkspace(s: AppSettings): AppSettings {
  if (!s.workspaces?.length) return s
  return {
    ...s,
    workspaces: s.workspaces.map((w) =>
      w.id === s.activeWorkspaceId ? { ...w, tabs: s.tabs, activeTabId: s.activeTabId } : w
    )
  }
}

interface SettingsState {
  settings: AppSettings
  loaded: boolean

  load(opts?: { unlock?: boolean }): Promise<void>
  update(mut: (s: AppSettings) => AppSettings): void

  activeProfile(): Profile
  /**
   * The active profile's AI config with the connection for `feature` resolved
   * onto it. Every AI call site uses this instead of `activeProfile().ai`, so
   * pointing one feature at a different account is a settings change and not a
   * code change.
   */
  aiFor(feature?: AIFeature): AIConfig
  setActiveProfile(id: string): void
  saveProfile(profile: Profile): void
  addProfile(name: string): void
  deleteProfile(id: string): void
  /** Bind a repo path to a profile (or clear with null). Drives auto-switch
   *  when that repo becomes active. */
  setRepoProfile(path: string, profileId: string | null): void
  /** Patch a repo's per-repo layout override (graph columns + sidebar sections),
   *  keyed by repo path. */
  updateRepoLayout(path: string, mut: (layout: RepoLayout) => RepoLayout): void

  /** This repository's bookmarks — remembered places in the code, newest first. */
  bookmarksFor(path: string): RepoBookmark[]
  /** Mark a line. `snippet` is what makes it findable after the file changes. */
  addBookmark(path: string, entry: { file: string; line: number; snippet: string; note?: string; branch?: string }): void
  patchBookmark(path: string, id: string, patch: Partial<Omit<RepoBookmark, 'id'>>): void
  deleteBookmark(path: string, id: string): void

  /** This repository's todo list, in storage order. Empty for a repo nobody has
   *  written one for; never undefined, so callers can map straight away. */
  todosFor(path: string): RepoTodo[]
  /** Append a todo. No-op on an empty title, so an accidental Enter is free. */
  addTodo(
    path: string,
    title: string,
    opts?: { notes?: string; priority?: RepoTodo['priority']; branch?: string; parentId?: string }
  ): void
  patchTodo(path: string, id: string, patch: Partial<Omit<RepoTodo, 'id'>>): void
  /** Tick / untick, stamping `doneAt` on the way in. */
  toggleTodo(path: string, id: string): void
  deleteTodo(path: string, id: string): void
  clearDoneTodos(path: string): void
  /** Move a todo to a board column, keeping its checkbox in step. */
  setTodoStatus(path: string, id: string, status: TodoStatus): void
  /** Nudge an open todo one slot (-1 up, 1 down), switching the list to manual
   *  order if it was still sorting itself. `scope` picks the run: sibling
   *  todos, or one board column. */
  moveTodo(path: string, id: string, dir: -1 | 1, scope?: TodoScope): void
  /** Drop one open todo in front of another, or at the end when `toId` is
   *  null. Same manual-order switch as moveTodo. */
  reorderTodos(path: string, fromId: string, toId: string | null, scope?: TodoScope): void
  /** Turn hand ordering on or off. Turning it on freezes the order currently
   *  displayed for `path`, so nothing jumps as the switch flips. */
  setTodosManualOrder(path: string, on: boolean): void

  /** Move a repository to the front of the persisted recent list. */
  noteRecentRepo(repo: RepoRef): void
  /** Same, for several. The first ends up most recent. No-op when nothing changes. */
  noteRecentRepos(repos: RepoRef[]): void

  openRepoTab(repo: RepoRef): void
  /** Open a linked worktree. When `worktreeAutoGroup` is on and its family
   *  (the root repo or a sibling worktree) is already open, this prompts to
   *  group instead of landing as a standalone tab — see `planWorktreeGroup`. */
  openWorktreeRepo(repo: RepoRef, rootPath: string, groupName?: string): void
  /** Open (or focus) a repo requested by the `gitcito` CLI shim. Unlike
   *  openRepoTab, this can target/create a named group and inserts brand-new
   *  standalone tabs at the front (leftmost) since a CLI-opened repo is the
   *  thing the user just asked for. */
  openFromCli(payload: { path: string; name?: string; group?: string }): void
  /** Open (or focus the existing) non-repo page tab, e.g. the changelog. */
  /** Open a page. A repo-scoped page rides on its repository's tab unless
   *  `ownTab` asks for a tab of its own. */
  openPageTab(page: PageContent, opts?: { ownTab?: boolean }): void
  /** Show one of a repo tab's attached pages, or the repository itself (null). */
  setRepoPage(tabId: string, index: number | null): void
  /** Detach a page from a repo tab. */
  closeRepoPage(tabId: string, index: number): void
  /** Replace an existing page tab's content in place (e.g. prev/next release). */
  navigatePageTab(tabId: string, page: PageContent): void
  createGroupTab(name: string, color?: string): void
  addRepoToGroup(tabId: string, repo: RepoRef): void
  removeRepoFromGroup(tabId: string, path: string): void
  renameRepoInGroup(tabId: string, path: string, newName: string): void
  /** Set or clear a path-keyed display alias. Empty / canonical name removes it. */
  setRepoAlias(path: string, alias: string | null): void
  toggleFavouriteRepo(path: string): void
  /** Tint one Repositories-page section, or clear it with `null`. Cleared
   *  colours are deleted rather than stored as empty, so `in` is enough to ask
   *  whether a section has one. */
  setRepoSectionColor(key: string, color: string | null): void
  /** A repo that moved keeps its tabs, alias, profile binding and star: all are
   *  keyed by path, so re-pointing the registry has to re-key them too. */
  repathRepo(oldPath: string, newPath: string): void
  reorderReposInGroup(tabId: string, fromPath: string, toPath: string | null): void
  setGroupActiveRepo(tabId: string, path: string | null): void
  closeTab(tabId: string): void
  /** Close every tab holding repositories. Page tabs are left alone — the
   *  Repositories page is one, and closing the surface the button sits on
   *  would be a surprise. */
  closeAllRepoTabs(): void
  /** Close every tab but this one, pages and groups included, and make it active. */
  closeOtherTabs(keepTabId: string): void
  reopenClosedTab(): void
  setActiveTab(tabId: string): void
  renameTab(tabId: string, name: string): void
  setTabColor(tabId: string, color: string): void
  reorderTabs(fromId: string, toId: string, before: boolean): void
  moveTabIntoGroup(fromTabId: string, toGroupTabId: string): void
  /** Turn a standalone repo tab into a new group holding it, in place. */
  groupRepoTab(tabId: string, name: string, color?: string): void
  ejectRepoFromGroup(tabId: string, repoPath: string, insertBeforeTabId: string | null): void
  /** Dissolve a group where it stands into one repo tab per repository. */
  ungroupTab(tabId: string): void
  moveRepoBetweenGroups(fromTabId: string, repoPath: string, toTabId: string, insertBeforeRepoPath: string | null): void
  toggleTabCollapsed(tabId: string): void

  /** Create a folder inside a group. `parentFolderId` null puts it at the
   *  group root; any folder id nests it, to any depth. */
  createFolder(tabId: string, name: string, parentFolderId: string | null): void
  renameFolder(tabId: string, folderId: string, name: string): void
  setFolderColor(tabId: string, folderId: string, color: string): void
  /** Delete a folder — its repos and subfolders move up to its parent, so no
   *  repository leaves the group. */
  removeFolder(tabId: string, folderId: string): void
  toggleFolderCollapsed(tabId: string, folderId: string): void
  /** File a repo into a folder (null = group root), optionally before another
   *  repo already in that folder. */
  moveRepoToFolder(tabId: string, repoPath: string, folderId: string | null, beforePath?: string | null): void
  /** Re-parent a folder. Moving into its own subtree is a no-op. */
  moveFolderToFolder(tabId: string, folderId: string, parentFolderId: string | null, beforeFolderId?: string | null): void

  /** Create a fresh, empty workspace and switch to it. */
  createWorkspace(name: string): void
  /** Create or extend workspaces from a scan plan. Appends without switching:
   *  the active workspace and its live tab strip are left exactly as they are,
   *  which `createWorkspace` cannot do — it switches and clears. */
  applyWorkspacePlan(candidates: WorkspaceCandidate[]): { created: number; merged: number; repos: number }
  renameWorkspace(id: string, name: string): void
  /** Reorder the workspace list (drag & drop in the switcher menu). */
  reorderWorkspaces(fromId: string, toId: string, before: boolean): void
  /** Delete a workspace; no-op on the last one. If it was active, falls back
   *  to a neighbour and loads its tabs. */
  deleteWorkspace(id: string): void
  /** Swap the whole tab strip to another saved workspace. */
  switchWorkspace(id: string): void
  /** Move a tab/group out of the live strip and into another workspace's tabs. */
  moveTabToWorkspace(tabId: string, workspaceId: string): void

  activeTab(): TabState | null
  activeRepo(): RepoRef | null
}

/**
 * Set during `load` when a pre-accounts AI config was migrated and the user has
 * not been told yet. App reads it once after loading and opens the notice —
 * kept out of the store's state so it cannot re-trigger on an unrelated update.
 */
let pendingAccountsNotice = false

export function takeAccountsNotice(): boolean {
  const pending = pendingAccountsNotice
  pendingAccountsNotice = false
  return pending
}

/** Session-only stack of recently closed tabs, for reopen (⌘⇧T). */
const closedTabStack: { tab: TabState; idx: number }[] = []

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: defaultSettings(),
  loaded: false,

  load: async (opts) => {
    // `unlock` decrypts the stored tokens on the way — used when the user opens
    // Settings, never on start-up (that would pop the OS keychain dialog before
    // the window has even painted).
    const settings = opts?.unlock ? await settingsApi.unlock() : await settingsApi.get()
    if (!settings.profiles.length) settings.profiles = [defaultProfile()]
    // Backwards compatibility: merge in newly added fields. `migrateAIConfig`
    // also folds a pre-accounts provider/key into the first AI account, so a
    // settings file written by an older build keeps working untouched.
    const defaults = defaultProfile()
    // Checked before migrating, since migration is what makes the old shape
    // disappear — this is the only moment the upgrade is still visible.
    const upgraded = settings.profiles.some((p) => needsAccountsNotice(p.ai))
    settings.profiles = settings.profiles.map((p) => ({
      ...defaults,
      ...p,
      ai: migrateAIConfig({ ...defaults.ai, ...p.ai, accounts: p.ai?.accounts })
    }))
    if (upgraded && !settings.aiAccountsNoticeSeen) pendingAccountsNotice = true
    const sd = defaultSettings()
    settings.appThemeId = settings.appThemeId ?? sd.appThemeId
    settings.codeThemeId = settings.codeThemeId ?? sd.codeThemeId
    settings.themeMode = settings.themeMode ?? sd.themeMode
    // Migrate legacy single-mode theme ids to the new dynamic theme ids.
    settings.appThemeId = LEGACY_APP_THEME_IDS[settings.appThemeId] ?? settings.appThemeId
    settings.codeThemeId = LEGACY_CODE_THEME_IDS[settings.codeThemeId] ?? settings.codeThemeId
    settings.codeFontSize = settings.codeFontSize ?? sd.codeFontSize
    settings.terminalThemeId = settings.terminalThemeId ?? sd.terminalThemeId
    settings.terminalFontSize = settings.terminalFontSize ?? sd.terminalFontSize
    settings.terminalFontFamily = settings.terminalFontFamily ?? sd.terminalFontFamily
    settings.terminalShell = settings.terminalShell ?? sd.terminalShell
    settings.customAppThemes = settings.customAppThemes ?? []
    settings.customCodeThemes = settings.customCodeThemes ?? []
    settings.language = settings.language ?? sd.language
    settings.initialCommitCount = settings.initialCommitCount ?? sd.initialCommitCount
    settings.loadMoreCount = settings.loadMoreCount ?? sd.loadMoreCount
    settings.autoLoadOnScroll = settings.autoLoadOnScroll ?? sd.autoLoadOnScroll
    settings.relativeDates = settings.relativeDates ?? sd.relativeDates
    settings.commitAvatars = settings.commitAvatars ?? sd.commitAvatars
    settings.avatarMotion = settings.avatarMotion ?? sd.avatarMotion
    settings.fileListView = settings.fileListView ?? sd.fileListView
    settings.groupBranches = settings.groupBranches ?? sd.groupBranches
    settings.graphColumns = { ...sd.graphColumns, ...(settings.graphColumns ?? {}) }
    settings.graphStyle = { ...defaultGraphStyle(), ...(settings.graphStyle ?? {}) }
    // Keep the order list complete: drop unknown ids, append any newly-added
    // columns (e.g. `deployment`) that an older saved order is missing.
    {
      const valid = new Set(sd.graphColumnOrder)
      const saved = (settings.graphColumnOrder ?? []).filter((id) => valid.has(id))
      const seen = new Set(saved)
      settings.graphColumnOrder = [...saved, ...sd.graphColumnOrder.filter((id) => !seen.has(id))]
    }
    settings.autoFetchMinutes = settings.autoFetchMinutes ?? sd.autoFetchMinutes
    settings.confirmForcePush = settings.confirmForcePush ?? sd.confirmForcePush
    settings.mergeCommit = settings.mergeCommit ?? sd.mergeCommit
    settings.sidebarOrder =
      settings.sidebarOrder && settings.sidebarOrder.length ? settings.sidebarOrder : sd.sidebarOrder
    settings.sidebarHidden = settings.sidebarHidden ?? sd.sidebarHidden
    settings.autoOpenChangelog = settings.autoOpenChangelog ?? sd.autoOpenChangelog
    settings.wipSnapshotMinutes = settings.wipSnapshotMinutes ?? sd.wipSnapshotMinutes
    settings.maskSecrets = settings.maskSecrets ?? sd.maskSecrets
    settings.shortcuts = settings.shortcuts ?? sd.shortcuts
    settings.largeFileKb = settings.largeFileKb ?? sd.largeFileKb
    settings.warnOnClose = settings.warnOnClose ?? sd.warnOnClose
    settings.terminalPlacement = settings.terminalPlacement ?? sd.terminalPlacement
    settings.sidebarSide = settings.sidebarSide ?? sd.sidebarSide
    settings.rightPanelFullHeight = settings.rightPanelFullHeight ?? sd.rightPanelFullHeight
    settings.repoProfiles = settings.repoProfiles ?? sd.repoProfiles
    settings.repoAliases = settings.repoAliases ?? sd.repoAliases
    settings.repoLayouts = settings.repoLayouts ?? {}
    // Workspaces: wrap a pre-workspaces install's existing tabs into a default
    // workspace, then load the active workspace's tabs into the live view.
    // `defaultSettings()` (merged in by the main process on read) seeds an empty
    // `default` workspace, so a genuinely un-migrated file — one with live `tabs`
    // but no real workspace — shows up here as that pristine empty default. Treat
    // it the same as a missing `workspaces` and wrap the live tabs, or they'd be
    // discarded at the `settings.tabs = aw.tabs` step below.
    const pristineDefaultWs =
      settings.workspaces?.length === 1 &&
      settings.workspaces[0].id === 'default' &&
      !settings.workspaces[0].tabs?.length
    if (!settings.workspaces?.length || (pristineDefaultWs && settings.tabs?.length)) {
      settings.workspaces = [{ id: 'default', name: 'Gitcito', tabs: settings.tabs, activeTabId: settings.activeTabId }]
    } else if (
      settings.workspaces.length === 1 &&
      settings.workspaces[0].id === 'default' &&
      settings.workspaces[0].name === 'Default'
    ) {
      // Legacy auto-created workspace was named "Default". The logo now doubles
      // as the workspace switcher, so rebrand the lone default to the app name.
      settings.workspaces[0].name = 'Gitcito'
    }
    settings.activeWorkspaceId =
      settings.activeWorkspaceId && settings.workspaces.some((w) => w.id === settings.activeWorkspaceId)
        ? settings.activeWorkspaceId
        : settings.workspaces[0].id
    {
      const aw = settings.workspaces.find((w) => w.id === settings.activeWorkspaceId)!
      settings.tabs = aw.tabs
      settings.activeTabId = aw.activeTabId
    }
    // Group folders are organisation-only, so reconcile every tree with its
    // group's repo list on load: a repo removed by another build (or a
    // hand-edited settings file) must not leave a dangling folder entry.
    const normalizeTabs = (tabs: TabState[]): TabState[] =>
      tabs.map((t) =>
        t.kind === 'group' && t.folders?.length ? { ...t, folders: pruneFolders(t.folders, t.repos) } : t
      )
    settings.workspaces = settings.workspaces.map((w) => ({ ...w, tabs: normalizeTabs(w.tabs ?? []) }))
    settings.tabs = normalizeTabs(settings.tabs)
    if ((settings.recentRepos?.length ?? 0) > RECENT_REPO_LIMIT) {
      settings.recentRepos = settings.recentRepos.slice(0, RECENT_REPO_LIMIT)
    }
    settings.recentRepos = settings.recentRepos ?? []
    set({ settings: migrateRepoAliases(settings), loaded: true })
  },

  update: (mut) => {
    const settings = syncActiveWorkspace(mut(get().settings))
    set({ settings })
    persist(settings)
  },

  activeProfile: () => {
    const { settings } = get()
    return settings.profiles.find((p) => p.id === settings.activeProfileId) ?? settings.profiles[0] ?? defaultProfile()
  },

  aiFor: (feature) => resolveAI(get().activeProfile().ai, feature),

  setActiveProfile: (id) => get().update((s) => ({ ...s, activeProfileId: id })),

  saveProfile: (profile) =>
    get().update((s) => ({
      ...s,
      profiles: s.profiles.map((p) => (p.id === profile.id ? profile : p))
    })),

  addProfile: (name) =>
    get().update((s) => {
      const profile: Profile = { ...defaultProfile(), id: uid(), name }
      return { ...s, profiles: [...s.profiles, profile], activeProfileId: profile.id }
    }),

  deleteProfile: (id) => {
    // Its stored picture goes too: nothing would ever read that file again.
    void useProfileAvatarsStore.getState().removeProfileImage(id).catch(() => undefined)
    return get().update((s) => {
      const profiles = s.profiles.filter((p) => p.id !== id)
      if (!profiles.length) profiles.push(defaultProfile())
      // Drop repo bindings that pointed at the deleted profile so they don't
      // resolve to a stale id on the next auto-switch.
      const repoProfiles = Object.fromEntries(
        Object.entries(s.repoProfiles).filter(([, pid]) => pid !== id)
      )
      return {
        ...s,
        profiles,
        repoProfiles,
        activeProfileId: s.activeProfileId === id ? profiles[0].id : s.activeProfileId
      }
    })
  },

  setRepoProfile: (path, profileId) =>
    get().update((s) => {
      const repoProfiles = { ...s.repoProfiles }
      if (profileId === null) delete repoProfiles[path]
      else repoProfiles[path] = profileId
      return { ...s, repoProfiles }
    }),

  updateRepoLayout: (path, mut) =>
    get().update((s) => ({
      ...s,
      repoLayouts: { ...(s.repoLayouts ?? {}), [path]: mut(s.repoLayouts?.[path] ?? {}) }
    })),

  bookmarksFor: (path) => sortBookmarks(get().settings.repoBookmarks?.[canonicalRepoPath(path)] ?? []),

  addBookmark: (path, entry) =>
    withBookmarks(get().update, path, (list) => [
      ...list,
      { id: uid(), createdAt: Date.now(), ...entry }
    ]),

  patchBookmark: (path, id, patch) =>
    withBookmarks(get().update, path, (list) => list.map((b) => (b.id === id ? { ...b, ...patch } : b))),

  deleteBookmark: (path, id) => withBookmarks(get().update, path, (list) => list.filter((b) => b.id !== id)),

  todosFor: (path) => get().settings.repoTodos?.[canonicalRepoPath(path)] ?? [],

  addTodo: (path, title, opts) => {
    if (!title.trim()) return
    withTodos(get().update, path, (list) => [...list, createTodo(title, Date.now(), opts)])
  },

  patchTodo: (path, id, patch) => withTodos(get().update, path, (list) => patchTodo(list, id, patch)),

  toggleTodo: (path, id) => withTodos(get().update, path, (list) => toggleTodo(list, id, Date.now())),

  deleteTodo: (path, id) => withTodos(get().update, path, (list) => removeTodo(list, id)),

  clearDoneTodos: (path) => withTodos(get().update, path, (list) => clearDoneTodos(list)),

  setTodoStatus: (path, id, status) =>
    withTodos(get().update, path, (list) => setTodoStatus(list, id, status, Date.now())),

  moveTodo: (path, id, dir, scope) =>
    withTodoOrder(get().update, path, (list) => moveTodo(list, id, dir, scope)),

  reorderTodos: (path, fromId, toId, scope) =>
    withTodoOrder(get().update, path, (list) => reorderTodos(list, fromId, toId, scope)),

  setTodosManualOrder: (path, on) => {
    const key = canonicalRepoPath(path)
    get().update((s) => {
      const cur = s.repoTodos?.[key] ?? []
      const repoTodos = on && cur.length ? { ...(s.repoTodos ?? {}), [key]: sortTodos(cur) } : s.repoTodos
      return { ...s, repoTodos, todosManualOrder: on }
    })
  },

  noteRecentRepo: (repo) => {
    const recentRepos = touchRecentRepos(get().settings.recentRepos, repo)
    if (recentRepos === get().settings.recentRepos) return
    get().update((s) => ({ ...s, recentRepos }))
  },

  noteRecentRepos: (repos) => {
    if (repos.length === 0) return
    const recentRepos = touchRecentReposMany(get().settings.recentRepos, repos)
    if (recentRepos === get().settings.recentRepos) return
    get().update((s) => ({ ...s, recentRepos }))
  },

  openRepoTab: (repo) => {
    // Auto-group on: with no caller-supplied worktree hint, resolve the repo's
    // main worktree first so a linked worktree can offer to join its family
    // rather than landing as a standalone tab it doesn't belong on.
    // `resolvedNonWorktrees` remembers the negative — a repo's common dir does
    // not change, so each path costs one rev-parse at most.
    if (
      get().settings.worktreeAutoGroup &&
      repo.worktreeRoot === undefined &&
      !resolvedNonWorktrees.has(canonicalRepoPath(repo.path))
    ) {
      void gitApi.worktreeRoot(repo.path).then((root) => {
        if (root && canonicalRepoPath(root) !== canonicalRepoPath(repo.path)) {
          get().openWorktreeRepo(repo, root)
        } else {
          resolvedNonWorktrees.add(canonicalRepoPath(repo.path))
          get().openRepoTab(repo)
        }
      })
      return
    }
    leaveMission()
    get().update((s) => {
      const name = repoDisplayName(repo.path, s.repoAliases, repo.name)
      const named = { ...repo, name }
      const recentRepos = touchRecentRepos(s.recentRepos, named)
      const open = focusOpenRepo(s.tabs, repo.path)
      if (open) return { ...s, ...open, recentRepos }
      const tab: TabState = { id: uid(), kind: 'repo', name, repos: [named], activeRepoPath: repo.path }
      return { ...s, tabs: [...s.tabs, tab], activeTabId: tab.id, recentRepos }
    })
    // Indexing must never delay opening a tab.
    void reposApi.remember(repo.path)
  },

  openWorktreeRepo: (repo, rootPath, groupName) => {
    const repoRef: RepoRef = { ...repo, worktreeRoot: rootPath }
    const s = get().settings
    const plan = s.worktreeAutoGroup ? planWorktreeGroup(s.tabs, rootPath) : null
    if (!plan) {
      get().openRepoTab(repoRef)
      return
    }
    // The caller already asked for the group's name (add-worktree dialog) —
    // apply it directly instead of asking again.
    const chosen = groupName?.trim()
    if (chosen) {
      if (plan.kind === 'convert') get().groupRepoTab(plan.tabId, chosen)
      get().addRepoToGroup(plan.tabId, repoRef)
      return
    }
    useUIStore.getState().openModal({
      kind: 'worktree-group',
      repo: repoRef,
      plan,
      onResolve: (choice, name) => {
        if (choice !== 'group') {
          get().openRepoTab(repoRef)
          return
        }
        if (plan.kind === 'convert') get().groupRepoTab(plan.tabId, name.trim() || plan.defaultName)
        get().addRepoToGroup(plan.tabId, repoRef)
      }
    })
  },

  openFromCli: (payload) => {
    leaveMission()
    return get().update((s) => {
      const path = payload.path
      const displayName =
        payload.name?.trim() || repoDisplayName(path, s.repoAliases) || path.split('/').pop() || path
      const groupName = payload.group?.trim()

      // Already open somewhere (standalone or inside a group) — just focus it,
      // matching by path since a repo can be renamed/moved independently.
      const open = focusOpenRepo(s.tabs, path)
      if (open) return { ...s, ...open }

      const repo: RepoRef = { path, name: displayName }
      const recentRepos = touchRecentRepos(s.recentRepos, repo)

      if (groupName) {
        // Same-named group already open → drop the repo into it. Otherwise
        // spin up a fresh group tab (a new project name doesn't reuse another
        // path's tab, same as the no-group case below).
        const existingGroup = s.tabs.find(
          (t): t is Extract<TabState, { kind: 'group' }> =>
            t.kind === 'group' && t.name.toLowerCase() === groupName.toLowerCase()
        )
        if (existingGroup) {
          const tabs = s.tabs.map((t) =>
            t.id === existingGroup.id && t.kind === 'group'
              ? { ...t, repos: [...t.repos, repo], activeRepoPath: path }
              : t
          )
          return { ...s, tabs, activeTabId: existingGroup.id, recentRepos }
        }
        const color = pickGroupColor(groupColors(s.tabs))
        const tab: TabState = { id: uid(), kind: 'group', name: groupName, repos: [repo], activeRepoPath: path, color }
        return { ...s, tabs: [tab, ...s.tabs], activeTabId: tab.id, recentRepos }
      }

      // New standalone tab — inserted at the front so the repo the user just
      // asked to open is immediately visible, not buried after existing tabs.
      const tab: TabState = { id: uid(), kind: 'repo', name: displayName, repos: [repo], activeRepoPath: path }
      return { ...s, tabs: [tab, ...s.tabs], activeTabId: tab.id, recentRepos }
    })
    // Indexing must never delay opening a tab.
    void reposApi.remember(payload.path)
  },

  setRepoPage: (tabId, index) =>
    get().update((s) => ({
      ...s,
      tabs: s.tabs.map((t) =>
        t.id === tabId && (t.kind === 'repo' || t.kind === 'group') ? { ...t, activePage: index } : t
      )
    })),

  closeRepoPage: (tabId, index) =>
    get().update((s) => ({
      ...s,
      tabs: s.tabs.map((t) =>
        t.id === tabId && (t.kind === 'repo' || t.kind === 'group')
          ? { ...t, ...planClose(t.pages ?? [], t.activePage, index) }
          : t
      )
    })),

  openPageTab: (page, opts) => {
    if (page.type === 'pr') page = { ...page, remoteUrl: prRemoteIdentity(page.remoteUrl) }
    leaveMission()
    // A repo-scoped page rides on its repository's tab rather than taking one of
    // its own. When there is no such tab — the repo lives in a group, or is not
    // open — it falls back to a tab, because opening something must open
    // something.
    const plan = opts?.ownTab ? null : planAttach(get().settings.tabs, get().settings.activeTabId, page)
    if (plan) {
      return get().update((s) => ({
        ...s,
        activeTabId: plan.tabId,
        tabs: s.tabs.map((t) => {
          if (t.id !== plan.tabId || (t.kind !== 'repo' && t.kind !== 'group')) return t
          return {
            ...t,
            pages: plan.pages,
            activePage: plan.index,
            // In a group, the page shows on its repository's chip — so that
            // repository has to be the selected one.
            ...(plan.activeRepoPath ? { activeRepoPath: plan.activeRepoPath } : {})
          }
        })
      }))
    }
    return get().update((s) => {
      // One tab per page identity — focus it if already open. Changelog is a
      // singleton; releases are keyed by release id so each opens its own tab.
      const existing = s.tabs.find(
        (t) =>
          t.kind === 'page' &&
          t.page.type === page.type &&
          (page.type !== 'release' || (t.page.type === 'release' && t.page.release.id === page.release.id)) &&
          (page.type !== 'issue' || (t.page.type === 'issue' && t.page.issue.number === page.issue.number)) &&
          // A PR is one tab per remote + number: two repos can both have a #12.
          (page.type !== 'pr' ||
            (t.page.type === 'pr' && t.page.number === page.number && t.page.remoteUrl === page.remoteUrl)) &&
          (page.type !== 'milestone' ||
            (t.page.type === 'milestone' && t.page.milestone.number === page.milestone.number)) &&
          // A wiki belongs to one repo, so each repo gets its own tab.
          (page.type !== 'wiki' || (t.page.type === 'wiki' && t.page.repoPath === page.repoPath)) &&
          // DevTools belongs to one launch session, not to the repo: two apps
          // running at once are two DevTools.
          (page.type !== 'devtools' || (t.page.type === 'devtools' && t.page.launchId === page.launchId))
      )
      if (existing) return { ...s, activeTabId: existing.id }
      // No name is stored: page tabs label themselves at render time, in the
      // language the user is reading right now (see `pageTabLabel`).
      const tab: TabState = { id: uid(), kind: 'page', name: '', page }
      return { ...s, tabs: [...s.tabs, tab], activeTabId: tab.id }
    })
  },

  navigatePageTab: (tabId, page) =>
    get().update((s) => ({
      ...s,
      tabs: s.tabs.map((t) =>
        t.id === tabId && t.kind === 'page' ? { ...t, page } : t
      )
    })),

  createGroupTab: (name, color) => {
    leaveMission()
    return get().update((s) => {
      color ??= pickGroupColor(groupColors(s.tabs))
      const tab: TabState = { id: uid(), kind: 'group', name, repos: [], activeRepoPath: null, color }
      return { ...s, tabs: [...s.tabs, tab], activeTabId: tab.id }
    })
  },

  addRepoToGroup: (tabId, repo) => {
    get().update((s) => {
      // Already open in another tab or group: don't list it twice, show it.
      const elsewhere = s.tabs.find(
        (t) => t.id !== tabId && t.kind !== 'page' && t.repos.some((r) => r.path === repo.path)
      )
      if (elsewhere) return { ...s, ...focusOpenRepo(s.tabs, repo.path) }
      const named = { ...repo, name: repoDisplayName(repo.path, s.repoAliases, repo.name) }
      return {
        ...s,
        recentRepos: touchRecentRepos(s.recentRepos, named),
        tabs: s.tabs.map((t) =>
          t.id === tabId && t.kind !== 'page' && !t.repos.some((r) => r.path === repo.path)
            ? { ...t, repos: [...t.repos, named], activeRepoPath: t.activeRepoPath ?? named.path }
            : t
        )
      }
    })
    void reposApi.remember(repo.path)
  },

  removeRepoFromGroup: (tabId, path) =>
    get().update((s) => {
      const mapped = s.tabs.map((t) => {
        if (t.id !== tabId || t.kind === 'page') return t
        const repos = t.repos.filter((r) => r.path !== path)
        const activeRepoPath = t.activeRepoPath === path ? (repos[0]?.path ?? null) : t.activeRepoPath
        if (t.kind !== 'group') return { ...t, repos, activeRepoPath }
        return { ...t, repos, activeRepoPath, folders: detachPath(t.folders ?? [], path) }
      })
      const found = mapped.find((t) => t.id === tabId)
      const isEmpty = found != null && found.kind !== 'page' && found.repos.length === 0
      if (!isEmpty) return { ...s, tabs: mapped }
      const idx = mapped.findIndex((t) => t.id === tabId)
      const tabs = mapped.filter((t) => t.id !== tabId)
      const activeTabId =
        s.activeTabId === tabId ? (tabs[Math.min(idx, tabs.length - 1)]?.id ?? null) : s.activeTabId
      return { ...s, tabs, activeTabId }
    }),

  renameRepoInGroup: (_tabId, path, newName) =>
    get().update((s) => applyRepoAlias(s, path, newName)),

  setRepoAlias: (path, alias) => get().update((s) => applyRepoAlias(s, path, alias)),

  toggleFavouriteRepo: (path) =>
    get().update((s) => {
      const current = s.favouriteRepos ?? []
      const next = current.includes(path) ? current.filter((p) => p !== path) : [...current, path]
      return { ...s, favouriteRepos: next }
    }),

  setRepoSectionColor: (key, color) =>
    get().update((s) => {
      const next = { ...(s.repoSectionColors ?? {}) }
      if (color) next[key] = color
      else delete next[key]
      return { ...s, repoSectionColors: next }
    }),

  repathRepo: (oldPath, newPath) =>
    get().update((s) => ({
      ...s,
      tabs: repathRepoTabs(s.tabs, oldPath, newPath),
      workspaces: s.workspaces.map((w) => ({ ...w, tabs: repathRepoTabs(w.tabs, oldPath, newPath) })),
      ...repathRepoSettings(
        {
          repoAliases: s.repoAliases,
          repoProfiles: s.repoProfiles,
          favouriteRepos: s.favouriteRepos ?? [],
          repoImages: s.repoImages
        },
        oldPath,
        newPath
      )
    })),

  reorderReposInGroup: (tabId, fromPath, toPath) =>
    get().update((s) => ({
      ...s,
      tabs: s.tabs.map((t) => {
        if (t.id !== tabId || t.kind === 'page') return t
        const repos = [...t.repos]
        const fromIdx = repos.findIndex((r) => r.path === fromPath)
        if (fromIdx < 0) return t
        const [item] = repos.splice(fromIdx, 1)
        if (toPath === null) {
          repos.push(item)
        } else {
          const toIdx = repos.findIndex((r) => r.path === toPath)
          if (toIdx < 0) { repos.push(item) } else { repos.splice(toIdx, 0, item) }
        }
        return { ...t, repos }
      })
    })),

  setGroupActiveRepo: (tabId, path) =>
    get().update((s) => ({
      ...s,
      tabs: s.tabs.map((t) => (t.id === tabId && t.kind !== 'page' ? { ...t, activeRepoPath: path } : t))
    })),

  closeTab: (tabId) =>
    // Closing a tab does not drop it from recentRepos. The recent list is how
    // a repository stays reachable after its tab is gone.
    get().update((s) => {
      const idx = s.tabs.findIndex((t) => t.id === tabId)
      const closed = s.tabs[idx]
      if (closed) closedTabStack.push({ tab: closed, idx }) // for ⌘⇧T
      if (closedTabStack.length > 10) closedTabStack.shift()
      const tabs = s.tabs.filter((t) => t.id !== tabId)
      const activeTabId =
        s.activeTabId === tabId ? (tabs[Math.min(idx, tabs.length - 1)]?.id ?? null) : s.activeTabId
      return { ...s, tabs, activeTabId }
    }),

  closeAllRepoTabs: () =>
    get().update((s) => {
      const keep = s.tabs.filter((tab) => tab.kind === 'page')
      if (keep.length === s.tabs.length) return s
      // Pushed right to left so popping with ⌘⇧T brings them back in the order
      // they sat in the strip. Same ten-deep stack a single close uses.
      for (let i = s.tabs.length - 1; i >= 0; i--) {
        const tab = s.tabs[i]
        if (tab.kind !== 'page') closedTabStack.push({ tab, idx: i })
      }
      while (closedTabStack.length > 10) closedTabStack.shift()
      const stillOpen = keep.some((tab) => tab.id === s.activeTabId)
      return { ...s, tabs: keep, activeTabId: stillOpen ? s.activeTabId : (keep[0]?.id ?? null) }
    }),

  closeOtherTabs: (keepTabId) =>
    get().update((s) => {
      if (!s.tabs.some((tab) => tab.id === keepTabId) || s.tabs.length < 2) return s
      // Right to left, as Close all does, so ⌘⇧T restores strip order. The stack
      // stretches to hold the whole batch, so none of it falls off the bottom.
      let closed = 0
      for (let i = s.tabs.length - 1; i >= 0; i--) {
        const tab = s.tabs[i]
        if (tab.id === keepTabId) continue
        closedTabStack.push({ tab, idx: i })
        closed++
      }
      while (closedTabStack.length > Math.max(10, closed)) closedTabStack.shift()
      return { ...s, tabs: s.tabs.filter((tab) => tab.id === keepTabId), activeTabId: keepTabId }
    }),

  reopenClosedTab: () => {
    const last = closedTabStack.pop()
    if (!last) return
    get().update((s) => {
      // Skip if a tab with that id somehow already exists.
      if (s.tabs.some((t) => t.id === last.tab.id)) return { ...s, activeTabId: last.tab.id }
      const tabs = [...s.tabs]
      tabs.splice(Math.min(last.idx, tabs.length), 0, last.tab)
      return { ...s, tabs, activeTabId: last.tab.id }
    })
  },

  setActiveTab: (tabId) => {
    leaveMission()
    get().update((s) => ({ ...s, activeTabId: tabId }))
  },

  renameTab: (tabId, name) =>
    get().update((s) => ({
      ...s,
      // Renaming a page tab pins the name: from then on it is the user's, not a
      // label we derive.
      tabs: s.tabs.map((t) => (t.id === tabId ? { ...t, name, ...(t.kind === 'page' ? { renamed: true } : {}) } : t))
    })),

  setTabColor: (tabId, color) =>
    get().update((s) => ({ ...s, tabs: s.tabs.map((t) => (t.id === tabId ? { ...t, color } : t)) })),

  toggleTabCollapsed: (tabId) =>
    get().update((s) => ({ ...s, tabs: s.tabs.map((t) => (t.id === tabId && t.kind === 'group' ? { ...t, collapsed: !t.collapsed } : t)) })),

  reorderTabs: (fromId, toId, before) =>
    get().update((s) => {
      if (fromId === toId) return s
      const from = s.tabs.find((t) => t.id === fromId)
      if (!from) return s
      const tabs = s.tabs.filter((t) => t.id !== fromId)
      const toIdx = tabs.findIndex((t) => t.id === toId)
      if (toIdx < 0) return s
      tabs.splice(before ? toIdx : toIdx + 1, 0, from)
      return { ...s, tabs }
    }),

  moveTabIntoGroup: (fromTabId, toGroupTabId) =>
    get().update((s) => {
      const from = s.tabs.find((t) => t.id === fromTabId)
      const toGroup = s.tabs.find((t) => t.id === toGroupTabId)
      if (!from || from.kind !== 'repo' || !toGroup || toGroup.kind !== 'group') return s
      const repo = from.repos[0]
      if (!repo) return s
      const alreadyThere = toGroup.repos.some((r) => r.path === repo.path)
      const tabs = s.tabs
        .filter((t) => t.id !== fromTabId)
        .map((t) =>
          t.id === toGroupTabId && t.kind === 'group' && !alreadyThere
            ? { ...t, repos: [...t.repos, repo], activeRepoPath: t.activeRepoPath ?? repo.path }
            : t
        )
      const activeTabId = s.activeTabId === fromTabId ? toGroupTabId : s.activeTabId
      return { ...s, tabs, activeTabId }
    }),

  // Converted where it stands, keeping the tab id and its open pages, so the
  // repo does not jump to the end of the strip or lose its DevTools/wiki.
  groupRepoTab: (tabId, name, color) =>
    get().update((s) => {
      color ??= pickGroupColor(groupColors(s.tabs))
      const tabs = s.tabs.map((t): TabState =>
        t.id === tabId && t.kind === 'repo'
          ? { ...t, kind: 'group', name, color, activeRepoPath: t.repos[0]?.path ?? null }
          : t
      )
      return { ...s, tabs }
    }),

  // Each repository keeps its own open pages, and the one in view stays in view.
  ungroupTab: (tabId) => {
    const group = get().settings.tabs.find((t): t is GroupTab => t.id === tabId && t.kind === 'group')
    if (!group || group.repos.length === 0) return
    const active = group.activePage != null ? group.pages?.[group.activePage] : undefined
    const repoTabs = group.repos.map((repo): RepoTab => {
      const pages = (group.pages ?? []).filter((p) => 'repoPath' in p && p.repoPath === repo.path)
      const showing = active && pages.includes(active) && group.activeRepoPath === repo.path ? pages.indexOf(active) : null
      return { id: uid(), kind: 'repo', name: repo.name, repos: [repo], activeRepoPath: repo.path, pages, activePage: showing }
    })
    const focus = repoTabs.find((t) => t.activeRepoPath === group.activeRepoPath) ?? repoTabs[0]
    get().update((s) => ({
      ...s,
      tabs: s.tabs.flatMap((t) => (t.id === tabId ? repoTabs : [t])),
      activeTabId: s.activeTabId === tabId ? focus.id : s.activeTabId
    }))
  },

  ejectRepoFromGroup: (tabId, repoPath, insertBeforeTabId) =>
    get().update((s) => {
      const group = s.tabs.find((t) => t.id === tabId)
      if (!group || group.kind !== 'group') return s
      const repo = group.repos.find((r) => r.path === repoPath)
      if (!repo) return s
      const repos = group.repos.filter((r) => r.path !== repoPath)
      const activeRepoPath = group.activeRepoPath === repoPath ? (repos[0]?.path ?? null) : group.activeRepoPath
      const updatedGroup =
        repos.length > 0 ? { ...group, repos, activeRepoPath, folders: detachPath(group.folders ?? [], repoPath) } : null
      const newTab: TabState = { id: uid(), kind: 'repo', name: repo.name, repos: [repo], activeRepoPath: repo.path }
      let tabs = s.tabs.map((t) => (t.id === tabId ? updatedGroup : t)).filter(Boolean) as TabState[]
      const insertIdx = insertBeforeTabId ? tabs.findIndex((t) => t.id === insertBeforeTabId) : -1
      if (insertIdx >= 0) tabs.splice(insertIdx, 0, newTab)
      else tabs.push(newTab)
      return { ...s, tabs }
    }),

  moveRepoBetweenGroups: (fromTabId, repoPath, toTabId, insertBeforeRepoPath) =>
    get().update((s) => {
      const fromGroup = s.tabs.find((t) => t.id === fromTabId)
      if (!fromGroup || fromGroup.kind !== 'group') return s
      const repo = fromGroup.repos.find((r) => r.path === repoPath)
      if (!repo) return s
      const fromRepos = fromGroup.repos.filter((r) => r.path !== repoPath)
      const fromActiveRepoPath = fromGroup.activeRepoPath === repoPath ? (fromRepos[0]?.path ?? null) : fromGroup.activeRepoPath
      const tabs = s.tabs
        .map((t) => {
          if (t.id === fromTabId)
            return fromRepos.length > 0
              ? {
                  ...t,
                  repos: fromRepos,
                  activeRepoPath: fromActiveRepoPath,
                  ...(t.kind === 'group' ? { folders: detachPath(t.folders ?? [], repoPath) } : {})
                }
              : null
          if (t.id === toTabId && t.kind === 'group') {
            const toRepos = [...t.repos]
            const insertIdx = insertBeforeRepoPath ? toRepos.findIndex((r) => r.path === insertBeforeRepoPath) : -1
            if (insertIdx >= 0) toRepos.splice(insertIdx, 0, repo)
            else toRepos.push(repo)
            return { ...t, repos: toRepos, activeRepoPath: t.activeRepoPath ?? repo.path }
          }
          return t
        })
        .filter(Boolean) as TabState[]
      return { ...s, tabs }
    }),

  createFolder: (tabId, name, parentFolderId) =>
    get().update((s) =>
      withGroupFolders(s, tabId, (folders) => {
        // Give each folder its own colour up front — inheriting the group's
        // would make every level look the same in the tab strip.
        const used = flattenFolders(folders).length
        const color = GROUP_COLORS[(used + 1) % GROUP_COLORS.length]
        const folder: RepoFolder = { id: uid(), name, color, paths: [], folders: [] }
        return insertFolder(folders, parentFolderId, folder)
      })
    ),

  renameFolder: (tabId, folderId, name) =>
    get().update((s) => withGroupFolders(s, tabId, (f) => updateFolder(f, folderId, (x) => ({ ...x, name })))),

  setFolderColor: (tabId, folderId, color) =>
    get().update((s) => withGroupFolders(s, tabId, (f) => updateFolder(f, folderId, (x) => ({ ...x, color })))),

  removeFolder: (tabId, folderId) =>
    get().update((s) => withGroupFolders(s, tabId, (f) => deleteFolder(f, folderId))),

  toggleFolderCollapsed: (tabId, folderId) =>
    get().update((s) =>
      withGroupFolders(s, tabId, (f) => updateFolder(f, folderId, (x) => ({ ...x, collapsed: !x.collapsed })))
    ),

  moveRepoToFolder: (tabId, repoPath, folderId, beforePath = null) =>
    get().update((s) => withGroupFolders(s, tabId, (f) => movePathToFolder(f, repoPath, folderId, beforePath))),

  moveFolderToFolder: (tabId, folderId, parentFolderId, beforeFolderId = null) =>
    get().update((s) => withGroupFolders(s, tabId, (f) => moveFolder(f, folderId, parentFolderId, beforeFolderId))),

  createWorkspace: (name) =>
    get().update((s) => {
      // Outgoing workspace is already mirrored (syncActiveWorkspace runs on
      // every update), so we only need to add the new one and clear the live
      // tab strip for a clean slate.
      const ws: Workspace = { id: uid(), name, tabs: [], activeTabId: null }
      return { ...s, workspaces: [...s.workspaces, ws], activeWorkspaceId: ws.id, tabs: [], activeTabId: null }
    }),

  applyWorkspacePlan: (candidates) => {
    let created = 0
    let merged = 0
    let repos = 0
    // One update for the whole plan, not one per workspace: a plan of a dozen
    // folders would otherwise write the settings file a dozen times.
    get().update((s) => {
      const workspaces = [...s.workspaces]
      for (const candidate of candidates) {
        // Generated tabs are ordinary repo tabs — nothing about a workspace
        // built this way is special once it exists.
        const tabs: TabState[] = candidate.newRepoPaths.map((path) => {
          const name = repoDisplayName(path, s.repoAliases)
          return { id: uid(), kind: 'repo', name, repos: [{ path, name }], activeRepoPath: path }
        })
        if (tabs.length === 0) continue
        repos += tabs.length
        const idx = workspaces.findIndex((w) => w.id === candidate.existingWorkspaceId)
        if (idx >= 0) {
          const existing = workspaces[idx]
          // Order, name, colour and the active tab are the user's; only append.
          workspaces[idx] = { ...existing, tabs: [...existing.tabs, ...tabs] }
          merged += 1
        } else {
          workspaces.push({
            id: uid(),
            name: candidate.name,
            tabs,
            activeTabId: tabs[0].id,
            sourcePath: candidate.path
          })
          created += 1
        }
      }
      // `activeWorkspaceId`, `tabs` and `activeTabId` are deliberately absent:
      // building workspaces in the background must not move the user.
      return { ...s, workspaces }
    })
    return { created, merged, repos }
  },

  renameWorkspace: (id, name) =>
    get().update((s) => ({
      ...s,
      workspaces: s.workspaces.map((w) => (w.id === id ? { ...w, name } : w))
    })),

  reorderWorkspaces: (fromId, toId, before) =>
    get().update((s) => {
      if (fromId === toId) return s
      const from = s.workspaces.find((w) => w.id === fromId)
      if (!from) return s
      const workspaces = s.workspaces.filter((w) => w.id !== fromId)
      const toIdx = workspaces.findIndex((w) => w.id === toId)
      if (toIdx < 0) return s
      workspaces.splice(before ? toIdx : toIdx + 1, 0, from)
      return { ...s, workspaces }
    }),

  deleteWorkspace: (id) =>
    get().update((s) => {
      if (s.workspaces.length <= 1) return s
      const idx = s.workspaces.findIndex((w) => w.id === id)
      if (idx < 0) return s
      const workspaces = s.workspaces.filter((w) => w.id !== id)
      if (id !== s.activeWorkspaceId) return { ...s, workspaces }
      const next = workspaces[Math.min(idx, workspaces.length - 1)]
      return { ...s, workspaces, activeWorkspaceId: next.id, tabs: next.tabs, activeTabId: next.activeTabId }
    }),

  switchWorkspace: (id) =>
    get().update((s) => {
      if (id === s.activeWorkspaceId) return s
      const target = s.workspaces.find((w) => w.id === id)
      if (!target) return s
      return { ...s, activeWorkspaceId: id, tabs: target.tabs, activeTabId: target.activeTabId }
    }),

  moveTabToWorkspace: (tabId, workspaceId) =>
    get().update((s) => {
      if (workspaceId === s.activeWorkspaceId) return s
      const target = s.workspaces.find((w) => w.id === workspaceId)
      const tab = s.tabs.find((t) => t.id === tabId)
      if (!target || !tab) return s
      const wasActive = s.activeTabId === tabId
      const srcTabs = s.tabs.filter((t) => t.id !== tabId)
      const targetTabs = [...target.tabs, tab]
      // Mirror BOTH workspaces explicitly. syncActiveWorkspace only mirrors the
      // active workspace, and when we follow the moved tab we flip which one that
      // is — so the outgoing workspace's tab strip must be persisted here.
      const workspaces = s.workspaces.map((w) => {
        if (w.id === s.activeWorkspaceId)
          return { ...w, tabs: srcTabs, activeTabId: wasActive ? (srcTabs[0]?.id ?? null) : s.activeTabId }
        if (w.id === workspaceId)
          return { ...w, tabs: targetTabs, activeTabId: wasActive ? tabId : w.activeTabId }
        return w
      })
      // If the moved tab was selected, follow it into the target workspace and
      // land on it. Otherwise stay put in the current workspace.
      if (wasActive) {
        return { ...s, workspaces, activeWorkspaceId: workspaceId, tabs: targetTabs, activeTabId: tabId }
      }
      return { ...s, workspaces, tabs: srcTabs }
    }),

  activeTab: () => {
    const { settings } = get()
    return settings.tabs.find((t) => t.id === settings.activeTabId) ?? null
  },

  activeRepo: () => {
    const tab = get().activeTab()
    if (!tab || tab.kind === 'page' || !tab.activeRepoPath) return null
    return tab.repos.find((r) => r.path === tab.activeRepoPath) ?? null
  }
}))
