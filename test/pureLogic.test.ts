import { describe, it, expect } from 'vitest'
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { parseRemoteUrl } from '../src/main/hosting'
import { parseDiff } from '../src/renderer/src/lib/diff'
import { buildLinePatch, extractHunks, singleHunkPatch } from '../src/renderer/src/lib/hunkPatch'
import { readDraft, settleDraft } from '../src/renderer/src/lib/boundedNumber'

import { treeStatusOf } from '../src/renderer/src/lib/treeStatus'
import { focusOpenRepo } from '../src/renderer/src/lib/tabLookup'
import { timeAgo, isStale, STALE_AFTER_MS } from '../src/renderer/src/lib/timeAgo'
import { isLockErrorMessage, lockRepairPlan } from '../src/renderer/src/lib/gitLocks'
import { GROUP_COLORS, colorNameKey, pickGroupColor } from '../src/renderer/src/lib/groupColors'
import { stackOrder, moveLevel, adoptableBranches, targetFor } from '../src/renderer/src/lib/stackOrder'
import { planStackSubmit, summariseStackPlan } from '../src/shared/stackPr'
import { groupPrStacks, stackRowStates } from '../src/renderer/src/lib/prStacks'
import { HUGE_SECTION, openUnlessHuge } from '../src/renderer/src/lib/sidebarSections'
import { childrenOf, clearDoneTodos, createTodo, filterTodos, moveTodo, patchTodo, removeTodo, reorderTodos, setTodoStatus, sortTodos, subtaskProgress, todoStatus, todoSummary, toggleTodo, topLevelTodos } from '../src/renderer/src/lib/todos'
import { branchMatches, isSafeLinkUrl, isSafeRepoRelPath, parseRepoConfig, satisfiesNodeRange, serializeRepoConfig, validateRepoConfig } from '../src/shared/repoConfig'
import { appendTrailers, configTrailers, doctorSummary, effectiveProtected, isProtectedBranch, ticketSegments } from '../src/renderer/src/lib/repoConfig'
import { buildMenuSpec } from '../src/renderer/src/lib/appMenu'
import { planRepositoryPick } from '../src/renderer/src/lib/repositoryPick'
import { acceleratorFromCombo, isMenuRole } from '../src/shared/menu'
import { MAIN_WINDOW_STATE, showMainWindow } from '../src/main/windowState'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
import { commitHookFailureHint, lintCommit, subjectCounterLevel, parseCcPrefix, applyCcType, applyCcScope, applyCcTypeWithGitmoji, currentCcScope, CC_TYPES, parseGitmojiPrefix, applyGitmoji, parseTicketPrefix, applyTicket, ticketFromBranch } from '../src/renderer/src/lib/commitLint'
import { CC_TYPE_GITMOJI, GITMOJI_CATALOG, emojifyGitmoji, findGitmoji, normalizeGitmojiConventional, normalizeGitmojiUnicode } from '../src/shared/gitmoji'
import { GITMOJI_LABELS, searchGitmoji } from '../src/renderer/src/lib/gitmoji'
import { ansiToSpans } from '../src/renderer/src/lib/ansi'
import { isSecretFile, maskSecretLine } from '../src/renderer/src/lib/secrets'
import { isBundleDir } from '../src/renderer/src/lib/bundleDirs'
import { parsePbxproj, mergePbxproj, isaOf, isPbxprojPath } from '../src/shared/pbxproj'
import { parsePlist, plistScalar, plistChildCount } from '../src/renderer/src/lib/plist'
import { pbxprojOutline } from '../src/renderer/src/lib/pbxprojOutline'
import { previewKind, isBinaryKind } from '../src/renderer/src/preview/registry'
import type { FileEntry } from '../src/shared/types'
import { followCommitFile, followWipFile, headMove, headOf, isHeadCommit } from '../src/renderer/src/lib/wipFileFollow'
import { lockfileFor } from '../src/renderer/src/lib/lockfiles'
import { isBuildNoise, ignoreLineFor } from '../src/renderer/src/lib/buildNoise'
import { bucketOf, fileStats, summaryChips, SAMPLE_STATUS } from '../src/renderer/src/lib/fileStats'
import {
  buildPrefixTree,
  collapseFolderRun,
  collectLeaves,
  leafCount,
  shouldCollapsePrefix
} from '../src/renderer/src/lib/prefixTree'
import {
  buildSections,
  defaultSectionColors,
  filterSections,
  isSectionBusy,
  isSyncing,
  sectionKey
} from '../src/renderer/src/lib/repoSections'
import { planWorkspaces } from '../src/renderer/src/lib/workspacePlan'
import { repathRepoSettings, repathRepoTabs } from '../src/renderer/src/lib/repoRepath'
import {
  applyRepoImage,
  lookupRepoImage,
  isImagePath,
  normalizeImagePath,
  rankImageCandidates,
  tabLabelParts
} from '../src/renderer/src/lib/repoImage'
import { resolveUpdateOffer } from '../src/renderer/src/lib/updateOffer'
import {
  isRepoOpenInTabs,
  planWorktreeGroup,
  prunableWorktreeCount,
  worktreeDisplayName,
  worktreeForBranch,
  worktreeLeafLabel,
  worktreeTabName
} from '../src/renderer/src/lib/worktrees'
import { focusedHashes, focusedStashes, defaultBranchName } from '../src/renderer/src/lib/graphFocus'
import type {
  WorktreeInfo,
  GraphCommit,
  GraphFocus,
  StackInfo,
  PullRequest,
  RegistryRepo,
  TabState,
  Workspace
} from '../src/shared/types'
import { comboFromEvent, formatCombo, effectiveBindings, isReservedCombo, matchShortcut, tabActionFromEvent, tabIndexFromEvent } from '../src/renderer/src/lib/shortcuts'
import { terminalCloseTarget, terminalShortcutFromEvent } from '../src/renderer/src/lib/terminalShortcuts'
import { panelDisplayName, groupDisplayName } from '../src/renderer/src/lib/terminalTitles'
import { taskChain, sharedTaskLabels, memberFullyCovered } from '../src/renderer/src/lib/launchTasks'
import {
  detectHotRuntime,
  launchHaystack,
  primaryActions,
  overflowActions
} from '../src/renderer/src/lib/launchActions'
import { countBySeverity, filterProblems, groupByFile, baseName, dirName } from '../src/renderer/src/lib/problems'
import { locateBookmark, bookmarkLabel, sortBookmarks } from '../src/renderer/src/lib/bookmarks'
import { planAttach, planClose, pagesForRepo } from '../src/renderer/src/lib/tabPages'
import {
  deviceFamily,
  familyPlatforms,
  repoDevicePlatforms,
  repoWantsDevices,
  applyDevice
} from '../src/renderer/src/lib/launchDevices'
import { collectInputRefs, normalizeOptions, defaultOptionIndex, isPickInput } from '../src/renderer/src/lib/launchInputs'
import { resolveInputTokens } from '../src/main/launch'
import { closeOthersPrompt, closeTabPrompt, repoCloseStatus, tabCloseStatus } from '../src/renderer/src/lib/tabClose'
import { formatBytes, parseTooLargeError } from '../src/renderer/src/lib/fileSize'
import { FILE_TOO_LARGE_PREFIX } from '../src/shared/types'
import { autolink, remoteWebUrl, filePermalink } from '../src/renderer/src/lib/autolink'
import { githubCommitUrl, parseGitHubRemote, githubRemote, forkUpstream, prsFromFork } from '../src/renderer/src/lib/hosting'
import {
  commitMenuCapabilities,
  commitMenuDisabledKey,
  splitCommitMessage,
  type CommitMenuInput
} from '../src/renderer/src/lib/commitMenuCapabilities'
import { frecencyScore } from '../src/renderer/src/lib/frecency'
import { tokenizeChatText, isImageRef } from '../src/renderer/src/lib/chatText'
import { togglePin, selectPinned } from '../src/renderer/src/lib/pinnedBranches'
import { stepRange } from '../src/renderer/src/lib/rangeSelect'
import { parseMergeTreeSingle, parseMergeTreeStdin } from '../src/shared/mergeTree'
import {
  planStackSubmit,
  buildStackSection,
  mergeStackSection,
  STACK_SECTION_START,
  STACK_SECTION_END
} from '../src/shared/stackPr'
import { parseWorkflowName } from '../src/shared/localCi'
import { parseRangeDiff } from '../src/shared/rangeDiff'
import { editorArgs, editorLaunch, supportsLine } from '../src/shared/editors'
import {
  branchDropActions,
  fastForwardCandidate,
  branchNameOf,
  encodeDropRef,
  decodeDropRef,
  type DropRef
} from '../src/renderer/src/lib/branchDrop'
import { refIntegrationActions } from '../src/renderer/src/lib/refMenu'
import {
  branchContextActionIds,
  branchMergeWouldChange,
  branchWorktreePlan
} from '../src/renderer/src/lib/branchMenu'
import {
  ATTR_PRESETS,
  formatRule,
  parseAttributes,
  removeRule,
  upsertRule
} from '../src/renderer/src/lib/gitattributes'
import { parseToolHelp, sortTools } from '../src/shared/diffTools'
import { migrateAIConfig, modelFor, newAccount, resolveAI } from '../src/shared/aiAccounts'
import { authHeaders, baseUrl, missingCredential, transportOf } from '../src/main/aiTransport'
import { flattenMessages } from '../src/main/aiCli'
import { buildModelLists, normalizeModelIds } from '../src/shared/aiModelNames'
import { generatedAvatar } from '../src/renderer/src/lib/avatar'
import { blobatarUri } from 'blobatar/uri'
import {
  repoMood,
  BEHIND_SAD,
  QUIET_DAYS,
  STASH_SICK,
  UNCOMMITTED_SAD,
  UNPUSHED_SAD
} from '../src/renderer/src/lib/repoMood'
import type { MoodHint, MoodInput } from '../src/renderer/src/lib/repoMood'
import type { RepoStatus } from '../src/shared/types'
import type { AIConfig } from '../src/shared/types'
import {
  parseKeygenLine,
  agentFingerprints,
  publicKeyFiles,
  privateKeyName,
  readSshTest
} from '../src/shared/sshKeys'
import type { EditorSetting } from '../src/shared/editors'
import { parseForcedUpdates } from '../src/shared/fetchPorcelain'
import { buildPatch, parsePatch, touchedOldLines } from '../src/shared/patchHunks'
import {
  applyCommit,
  emptyState,
  folderOrder,
  nodeAlpha,
  nodeGlow,
  placeFile,
  stateAt,
  topFolder
} from '../src/renderer/src/lib/timelapse'
import type { RepoPulse, TimelapseCommit } from '../src/shared/types'
import { HELP_PAGES, helpSections, searchHelp } from '../src/renderer/src/help/pages'
import { pageTabLabel, tabLabel } from '../src/renderer/src/lib/tabLabel'
import {
  activityTotal,
  bulkTargets,
  orderPulses,
  pulseTotals,
  pulseVerdict,
  isFetchStale,
  staleFetchTargets,
  sortPulses,
  sparklinePoints
} from '../src/renderer/src/lib/missionControl'
import {
  deleteFolder,
  detachPath,
  findFolder,
  flattenFolders,
  folderCount,
  folderPaths,
  folderRepos,
  folderTrail,
  insertFolder,
  isSelfOrDescendant,
  moveFolder,
  movePathToFolder,
  pruneFolders,
  reorderInFolder,
  rootRepos,
  subtreePaths,
  updateFolder
} from '../src/renderer/src/lib/repoFolders'
import type { RepoFolder, RepoRef, RemoteInfo } from '../src/shared/types'
import {
  buildDiffEvidence,
  serializeEvidence,
  evidenceIndex,
  groundFindings,
  renderFindings,
  validateReview,
  validateAskPlan,
  parseLooseJson,
  buildLineWindow,
  buildWindowFromLines,
  validateHoverExplain
} from '../src/main/grounding'
import { identifierAt, isExplainableToken } from '../src/renderer/src/lib/hoverToken'
import { stepPath, visiblePaths, type NavNode } from '../src/renderer/src/lib/fileNav'
import {
  APP_THEME_KEYS,
  isSafeRepoPath,
  validateArtifactSuggestions,
  validateBranchName,
  validateCommitMessage,
  validateGeneratedFiles,
  validateGraphPalette,
  validatePRDescription,
  validateResolvedFile,
  validateSmartStage,
  validateTheme
} from '../src/main/aiSchemas'
import {
  validateWikiPlan,
  validateWikiPage,
  renderWikiPage,
  sanitizeWikiPlan,
  pageSources,
  wikiFreshness,
  orderPlan,
  cleanPageTitle,
  validateTechStack,
  wikiExportFiles,
  WIKI_PROMPT_VERSION
} from '../src/main/wikiSchemas'
import { isReadableSource, rankPlanFiles, buildPagePack, serializePack } from '../src/main/wikiPack'
import {
  languageOf,
  languageBreakdown,
  topLanguages,
  findManifests,
  parseManifest,
  isNoiseDependency,
  meaningfulDependencies,
  detectFrameworks
} from '../src/shared/repoFacts'
import { layoutPageGraph, layoutArcGraph, layoutLayeredGraph } from '../src/renderer/src/lib/wikiGraph'
import {
  extractImports,
  resolveImport,
  buildImportGraph,
  entryPoints,
  foundations,
  pickDepth,
  commonPrefix,
  shortLabel,
  layerNodes
} from '../src/shared/importGraph'
import {
  hasSettingsSecrets,
  stripSettingsSecrets,
  extractSecrets,
  applySecrets,
  mergeSecretStores,
  pruneSecrets
} from '../src/shared/secrets'
import { defaultSettings, type AppSettings, type Profile } from '../src/shared/types'

// Minimal KeyboardEvent stand-in for the pure shortcut helpers.
const ev = (
  key: string,
  mods: { meta?: boolean; ctrl?: boolean; shift?: boolean; alt?: boolean; altGraph?: boolean; code?: string } = {}
): KeyboardEvent =>
  ({
    key,
    code: mods.code ?? '',
    metaKey: !!mods.meta,
    ctrlKey: !!mods.ctrl,
    shiftKey: !!mods.shift,
    altKey: !!mods.alt,
    getModifierState: (modifier: string) => modifier === 'AltGraph' && !!mods.altGraph
  }) as KeyboardEvent

// Pure-function unit tests — no git, no DOM.

describe('parseRemoteUrl', () => {
  it('parses GitHub https + ssh', () => {
    expect(parseRemoteUrl('https://github.com/o/r.git')).toMatchObject({ provider: 'github', owner: 'o', repo: 'r' })
    expect(parseRemoteUrl('git@github.com:o/r.git')).toMatchObject({ provider: 'github', owner: 'o', repo: 'r' })
  })

  it('parses GitLab, including multi-level subgroups (https + ssh)', () => {
    expect(parseRemoteUrl('https://gitlab.com/group/repo.git')).toMatchObject({ provider: 'gitlab', owner: 'group', repo: 'repo' })
    expect(parseRemoteUrl('git@gitlab.com:group/sub/repo.git')).toMatchObject({ provider: 'gitlab', owner: 'group/sub', repo: 'repo' })
    expect(parseRemoteUrl('https://gitlab.com/group/sub/repo')).toMatchObject({ provider: 'gitlab', owner: 'group/sub', repo: 'repo' })
  })

  it('parses Bitbucket https + ssh', () => {
    expect(parseRemoteUrl('https://bitbucket.org/team/repo.git')).toMatchObject({ provider: 'bitbucket', owner: 'team', repo: 'repo' })
    expect(parseRemoteUrl('git@bitbucket.org:team/repo.git')).toMatchObject({ provider: 'bitbucket', owner: 'team', repo: 'repo' })
  })

  it('parses Azure DevOps', () => {
    expect(parseRemoteUrl('https://dev.azure.com/org/proj/_git/repo')).toMatchObject({ provider: 'azure', owner: 'org', project: 'proj', repo: 'repo' })
  })

  it('returns null for unknown hosts', () => {
    expect(parseRemoteUrl('https://example.com/x/y.git')).toBeNull()
  })

  it('matches a provider only at a host boundary, never inside another name', () => {
    expect(parseRemoteUrl('https://example.org/github.com/group/repo.git')).toBeNull()
    expect(parseRemoteUrl('https://mygitlab.com/group/repo.git')).toBeNull()
    expect(parseRemoteUrl('git@notgithub.com:o/r.git')).toBeNull()
    expect(parseRemoteUrl('https://evilbitbucket.org/team/repo.git')).toBeNull()
    expect(parseRemoteUrl('https://notdev.azure.com/org/proj/_git/repo')).toBeNull()
    // A real subdomain and a user@ prefix still count.
    expect(parseRemoteUrl('https://www.github.com/o/r.git')).toMatchObject({ provider: 'github' })
    expect(parseRemoteUrl('https://org@dev.azure.com/org/proj/_git/repo')).toMatchObject({ provider: 'azure', owner: 'org' })
    expect(parseRemoteUrl('ssh://git@gitlab.com/group/repo.git')).toMatchObject({ provider: 'gitlab', owner: 'group' })
  })
})

const GH = 'https://github.com/acme/app.git'
const GH_SHA = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
const gitlab = [{ name: 'origin', url: 'https://gitlab.com/acme/app.git' }]
const github = [{ name: 'origin', url: GH }]
const mixed = [
  { name: 'upstream', url: 'https://gitlab.com/acme/app.git' },
  { name: 'origin', url: GH }
]

function caps(partial: Partial<CommitMenuInput>): ReturnType<typeof commitMenuCapabilities> {
  return commitMenuCapabilities({
    isHead: false,
    isOnLocalBranch: true,
    isPublished: false,
    isAncestorOfHead: true,
    isWithinResetBoundary: true,
    operationInProgress: false,
    mutationInFlight: false,
    githubCommitUrl: null,
    ...partial
  })
}

describe('githubCommitUrl', () => {
  it('builds the canonical /commit/<sha> URL from origin', () => {
    expect(githubCommitUrl(github, GH_SHA)).toBe(`https://github.com/acme/app/commit/${GH_SHA}`)
  })

  it('prefers origin when origin is GitHub even if another remote exists', () => {
    expect(githubRemote(mixed)?.name).toBe('origin')
    expect(githubCommitUrl(mixed, GH_SHA)).toContain('github.com/acme/app/commit/')
  })

  it('falls back to the first GitHub remote when origin is not GitHub', () => {
    const remotes = [
      { name: 'origin', url: 'https://gitlab.com/acme/app.git' },
      { name: 'github', url: 'git@github.com:acme/app.git' }
    ]
    expect(githubCommitUrl(remotes, GH_SHA)).toBe(`https://github.com/acme/app/commit/${GH_SHA}`)
  })

  it('returns null for a GitLab-only remote', () => {
    expect(githubCommitUrl(gitlab, GH_SHA)).toBeNull()
  })

  it('parses ssh and https github remotes', () => {
    expect(parseGitHubRemote('git@github.com:Acme/App.git')).toEqual({ owner: 'Acme', repo: 'App' })
    expect(parseGitHubRemote('https://github.com/Acme/App')).toEqual({ owner: 'Acme', repo: 'App' })
  })
})

describe('commitMenuCapabilities', () => {
  it('unpushed HEAD: amend and undo, not reset, not GitHub', () => {
    const c = caps({ isHead: true, isPublished: false, githubCommitUrl: githubCommitUrl(github, GH_SHA) })
    expect(c.canAmend).toBe(true)
    expect(c.canUndo).toBe(true)
    expect(c.canReset).toBe(false)
    expect(c.canViewOnGitHub).toBe(false)
  })

  it('pushed HEAD: amend with publication, undo off, view on GitHub on', () => {
    const c = caps({
      isHead: true,
      isPublished: true,
      isWithinResetBoundary: false,
      githubCommitUrl: githubCommitUrl(github, GH_SHA)
    })
    expect(c.canAmend).toBe(true)
    expect(c.canUndo).toBe(false)
    expect(c.canReset).toBe(false)
    expect(c.canViewOnGitHub).toBe(true)
    expect(commitMenuDisabledKey(c, 'undo')).toBe('commitMenu.disabled.published')
  })

  it('older local ancestor: reset on, rewrite-HEAD actions off, GitHub off', () => {
    const c = caps({ isHead: false, isPublished: false, isAncestorOfHead: true, isWithinResetBoundary: true })
    expect(c.canAmend).toBe(false)
    expect(c.canUndo).toBe(false)
    expect(c.canReset).toBe(true)
    expect(c.canViewOnGitHub).toBe(false)
    expect(commitMenuDisabledKey(c, 'amend')).toBe('commitMenu.disabled.notHead')
  })

  it('first published/base ancestor: reset on and view on GitHub on', () => {
    const c = caps({
      isHead: false,
      isPublished: true,
      isAncestorOfHead: true,
      isWithinResetBoundary: true,
      githubCommitUrl: githubCommitUrl(github, GH_SHA)
    })
    expect(c.canReset).toBe(true)
    expect(c.canViewOnGitHub).toBe(true)
  })

  it('older published commit beyond the reset boundary: reset off, view on', () => {
    const c = caps({
      isHead: false,
      isPublished: true,
      isAncestorOfHead: true,
      isWithinResetBoundary: false,
      githubCommitUrl: githubCommitUrl(github, GH_SHA)
    })
    expect(c.canReset).toBe(false)
    expect(c.canViewOnGitHub).toBe(true)
    expect(commitMenuDisabledKey(c, 'reset')).toBe('commitMenu.disabled.beyondReset')
  })

  it('tagged published commit is still published — tag does not change reachability flags', () => {
    const c = caps({
      isHead: false,
      isPublished: true,
      isAncestorOfHead: true,
      isWithinResetBoundary: false,
      githubCommitUrl: githubCommitUrl(github, GH_SHA)
    })
    expect(c.canReset).toBe(false)
    expect(c.canViewOnGitHub).toBe(true)
  })

  it('unpushed root HEAD can be undone (safe backend path)', () => {
    const c = caps({ isHead: true, isPublished: false })
    expect(c.canUndo).toBe(true)
    expect(c.canAmend).toBe(true)
  })

  it('detached HEAD disables rewrite actions; GitHub still follows publish+url', () => {
    const detached = caps({
      isHead: true,
      isOnLocalBranch: false,
      isPublished: true,
      githubCommitUrl: githubCommitUrl(github, GH_SHA)
    })
    expect(detached.canAmend).toBe(false)
    expect(detached.canUndo).toBe(false)
    expect(detached.canReset).toBe(false)
    expect(detached.canViewOnGitHub).toBe(true)
    expect(commitMenuDisabledKey(detached, 'amend')).toBe('commitMenu.disabled.detached')
  })

  it('no remote: View on GitHub stays disabled even for an otherwise published sha', () => {
    const c = caps({ isHead: true, isPublished: true, githubCommitUrl: null })
    expect(c.canViewOnGitHub).toBe(false)
    expect(commitMenuDisabledKey(c, 'viewOnGitHub')).toBe('commitMenu.disabled.notOnGitHub')
  })

  it('non-GitHub remote: View on GitHub disabled', () => {
    const c = caps({
      isHead: false,
      isPublished: true,
      githubCommitUrl: githubCommitUrl(gitlab, GH_SHA)
    })
    expect(c.githubCommitUrl).toBeNull()
    expect(c.canViewOnGitHub).toBe(false)
  })

  it('dirty working tree and staged changes do not by themselves disable capabilities', () => {
    const head = caps({ isHead: true, isPublished: false })
    const ancestor = caps({ isHead: false, isPublished: false })
    expect(head.canAmend).toBe(true)
    expect(head.canUndo).toBe(true)
    expect(ancestor.canReset).toBe(true)
  })

  it('merge/rebase/cherry-pick in progress disables rewrite actions, not View on GitHub', () => {
    const c = caps({
      isHead: true,
      isPublished: true,
      operationInProgress: true,
      githubCommitUrl: githubCommitUrl(github, GH_SHA)
    })
    expect(c.canAmend).toBe(false)
    expect(c.canUndo).toBe(false)
    expect(c.canReset).toBe(false)
    expect(c.canViewOnGitHub).toBe(true)
    expect(commitMenuDisabledKey(c, 'amend')).toBe('commitMenu.disabled.operation')
  })

  it('mutation already in flight disables rewrite actions', () => {
    const c = caps({
      isHead: true,
      isPublished: false,
      mutationInFlight: true,
      githubCommitUrl: githubCommitUrl(github, GH_SHA)
    })
    expect(c.canAmend).toBe(false)
    expect(c.canUndo).toBe(false)
    expect(c.canReset).toBe(false)
    expect(commitMenuDisabledKey(c, 'undo')).toBe('commitMenu.disabled.inflight')
  })

  it('non-ancestor is not resettable', () => {
    const c = caps({ isHead: false, isAncestorOfHead: false, isWithinResetBoundary: false })
    expect(c.canReset).toBe(false)
    expect(commitMenuDisabledKey(c, 'reset')).toBe('commitMenu.disabled.notAncestor')
  })

  it('HEAD itself is never a reset target', () => {
    const c = caps({ isHead: true, isAncestorOfHead: true, isWithinResetBoundary: false })
    expect(c.canReset).toBe(false)
  })
})

describe('splitCommitMessage', () => {
  it('splits summary and body on the first blank-ish newline', () => {
    expect(splitCommitMessage('Fix typo\n\nMore detail.\n')).toEqual({
      summary: 'Fix typo',
      description: 'More detail.'
    })
  })

  it('treats a one-line message as summary only', () => {
    expect(splitCommitMessage('Fix typo')).toEqual({ summary: 'Fix typo', description: '' })
  })
})

describe('commit lint', () => {
  it('clean conventional subject yields no hints', () => {
    expect(lintCommit('feat(api): add endpoint', '')).toEqual([])
  })

  it('flags trailing period and non-imperative mood', () => {
    const h = lintCommit('Fixed the bug.', '')
    expect(h.some((x) => x.key === 'commitLint.trailingPeriod')).toBe(true)
    expect(h.some((x) => x.key === 'commitLint.imperative')).toBe(true)
  })

  it('flags an over-long subject as an error', () => {
    const long = 'x'.repeat(80)
    const h = lintCommit(long, '')
    expect(h.some((x) => x.level === 'error')).toBe(true)
  })

  it('nudges to capitalize a lowercase non-conventional subject', () => {
    expect(lintCommit('add stuff', '').some((x) => x.key === 'commitLint.capitalize')).toBe(true)
  })

  it('flags over-wide body lines', () => {
    expect(lintCommit('Add caching', 'x'.repeat(90)).some((x) => x.key === 'commitLint.wrapBody')).toBe(true)
  })

  it('subject counter level bands', () => {
    expect(subjectCounterLevel(10)).toBe('')
    expect(subjectCounterLevel(60)).toBe('warn')
    expect(subjectCounterLevel(80)).toBe('error')
  })
})

describe('commit hook failure hint', () => {
  it('explains how to fix a missing Conventional Commit type', () => {
    expect(commitHookFailureHint('subject may not be empty [subject-empty]\ntype may not be empty [type-empty]'))
      .toBe('commitLint.hookNeedsType')
  })

  it('ignores unrelated git failures', () => {
    expect(commitHookFailureHint('fatal: unable to write new index file')).toBeNull()
  })
})

describe('conventional-commit type prefix', () => {
  it('parses an existing type, scope and breaking marker', () => {
    expect(parseCcPrefix('feat(api)!: add x')).toEqual({ type: 'feat', scope: '(api)', bang: '!', rest: 'add x' })
  })

  it('treats a non-conventional subject as having no type', () => {
    expect(parseCcPrefix('add x').type).toBe('')
  })

  it('adds a type to a bare subject', () => {
    expect(applyCcType('add endpoint', 'feat')).toBe('feat: add endpoint')
  })

  it('swaps the type while preserving scope, marker and subject', () => {
    expect(applyCcType('feat(api)!: add x', 'fix')).toBe('fix(api)!: add x')
  })

  it('strips the type when cleared', () => {
    expect(applyCcType('fix: bug', '')).toBe('bug')
  })
})

describe('gitmoji prefix', () => {
  it('detects a leading gitmoji', () => {
    expect(parseGitmojiPrefix('✨ add thing')).toEqual({ emoji: '✨', rest: 'add thing' })
  })

  it('treats a plain subject as having no gitmoji', () => {
    expect(parseGitmojiPrefix('add thing').emoji).toBe('')
  })

  it('adds, swaps and strips the leading gitmoji', () => {
    expect(applyGitmoji('add thing', '✨')).toBe('✨ add thing')
    expect(applyGitmoji('✨ add thing', '🐛')).toBe('🐛 add thing')
    expect(applyGitmoji('✨ add thing', '')).toBe('add thing')
  })

  it('recognises gitmoji with or without the U+FE0F variation selector', () => {
    // gitmoji.dev writes ⚡️ (with VS16); many keyboards write ⚡ (without).
    expect(parseGitmojiPrefix('⚡ speed up graph')).toEqual({ emoji: '⚡️', rest: 'speed up graph' })
    expect(parseGitmojiPrefix('⚡️ speed up graph')).toEqual({ emoji: '⚡️', rest: 'speed up graph' })
    expect(applyGitmoji('♻ tidy', '🐛')).toBe('🐛 tidy')
  })

  it('recognises a :shortcode: prefix as its gitmoji', () => {
    expect(parseGitmojiPrefix(':sparkles: add thing')).toEqual({ emoji: '✨', rest: 'add thing' })
    expect(applyGitmoji(':bug: fix it', '🚑️')).toBe('🚑️ fix it')
  })

  it('handles ZWJ gitmoji and leaves non-gitmoji emoji alone', () => {
    expect(parseGitmojiPrefix('🧑‍💻 better dx')).toEqual({ emoji: '🧑‍💻', rest: 'better dx' })
    expect(parseGitmojiPrefix('😀 hello').emoji).toBe('')
    expect(parseGitmojiPrefix('✨add').emoji).toBe('')
  })
})

describe('gitmoji catalogue', () => {
  it('holds every official gitmoji once, each with a label', () => {
    expect(GITMOJI_CATALOG).toHaveLength(75)
    expect(new Set(GITMOJI_CATALOG.map((g) => g.code)).size).toBe(75)
    expect(new Set(GITMOJI_CATALOG.map((g) => g.emoji)).size).toBe(75)
    for (const g of GITMOJI_CATALOG) expect(GITMOJI_LABELS[g.code]).toMatch(/^gitmoji\./)
  })

  it('maps every Conventional type to a catalogue gitmoji', () => {
    for (const ty of CC_TYPES) expect(findGitmoji(CC_TYPE_GITMOJI[ty])).toBeDefined()
  })

  it('searches by code prefix first, then code, emoji and translated label', () => {
    const label = (k: string): string => (k === 'gitmoji.fix' ? 'correção' : k)
    expect(searchGitmoji('spark', label)[0].code).toBe('sparkles')
    expect(searchGitmoji(':bug:', label)[0].code).toBe('bug')
    expect(searchGitmoji('correcao', label).map((g) => g.code)).toContain('bug')
    expect(searchGitmoji('🔥', label).map((g) => g.code)).toEqual(['fire'])
    expect(searchGitmoji('', label)).toHaveLength(75)
  })

  it('shows gitmoji shortcodes as emoji, leaving other colons alone', () => {
    expect(emojifyGitmoji(':sparkles: feat(api): add x')).toBe('✨ feat(api): add x')
    expect(emojifyGitmoji('fix :bug: at 10:30:45')).toBe('fix 🐛 at 10:30:45')
    expect(emojifyGitmoji(':not_a_gitmoji: keep')).toBe(':not_a_gitmoji: keep')
    expect(emojifyGitmoji(':t-rex: compat')).toBe('🦖 compat')
  })
})

describe('gitmoji + conventional', () => {
  it('parses and edits the Conventional prefix behind a gitmoji', () => {
    expect(parseCcPrefix('✨ feat(api)!: add x')).toEqual({ type: 'feat', scope: '(api)', bang: '!', rest: 'add x' })
    expect(applyCcType('✨ feat(api): add x', 'fix')).toBe('✨ fix(api): add x')
    expect(applyCcScope('✨ feat: add x', 'ui')).toBe('✨ feat(ui): add x')
    expect(currentCcScope(':sparkles: feat(core): x')).toBe('core')
    // The shortcode is preserved exactly as written.
    expect(applyCcType(':sparkles: feat: add x', 'fix')).toBe(':sparkles: fix: add x')
  })

  it('treats a gitmoji-led Conventional subject as Conventional in the linter', () => {
    expect(lintCommit('✨ feat(api): add endpoint', '')).toEqual([])
  })

  it('moves a seeded gitmoji with the type, but never one picked by hand', () => {
    expect(applyCcTypeWithGitmoji('add login', 'feat')).toBe('✨ feat: add login')
    expect(applyCcTypeWithGitmoji('✨ feat: add login', 'fix')).toBe('🐛 fix: add login')
    expect(applyCcTypeWithGitmoji('🚑️ fix: prod crash', 'feat')).toBe('🚑️ feat: prod crash')
    expect(applyCcTypeWithGitmoji('🐛 fix: x', '')).toBe('x')
  })

  it('normalises a model reply into the combined shape', () => {
    expect(normalizeGitmojiConventional('feat(auth): add login')).toBe('✨ feat(auth): add login')
    expect(normalizeGitmojiConventional(':bug: fix: crash')).toBe('🐛 fix: crash')
    expect(normalizeGitmojiConventional('🚑️ fix: crash')).toBe('🚑️ fix: crash')
    expect(normalizeGitmojiConventional('update readme')).toBe('update readme')
    expect(normalizeGitmojiUnicode(':memo: update readme')).toBe('📝 update readme')
  })
})

describe('ticket prefix', () => {
  it('parses a KEY-123 prefix and ignores plain subjects', () => {
    expect(parseTicketPrefix('ABC-12: do x')).toEqual({ ticket: 'ABC-12', rest: 'do x' })
    expect(parseTicketPrefix('do x').ticket).toBe('')
  })

  it('adds, swaps (uppercased) and strips the ticket prefix', () => {
    expect(applyTicket('do x', 'abc-12')).toBe('ABC-12: do x')
    expect(applyTicket('ABC-12: do x', 'DEF-9')).toBe('DEF-9: do x')
    expect(applyTicket('ABC-12: do x', '')).toBe('do x')
  })

  it('extracts a ticket key from a branch name', () => {
    expect(ticketFromBranch('feature/ABC-123-login')).toBe('ABC-123')
    expect(ticketFromBranch('main')).toBe('')
  })
})

describe('secret masking', () => {
  it('recognizes secret-bearing files', () => {
    for (const f of ['.env', 'config/.env.production', 'key.pem', 'id_rsa', 'deploy/credentials.json']) {
      expect(isSecretFile(f)).toBe(true)
    }
    for (const f of ['src/app.ts', 'README.md', 'environment.ts', '.env.example', '.env.sample', 'config/.env.template']) {
      expect(isSecretFile(f)).toBe(false)
    }
  })

  it('recognizes Apple signing material but not public certificates', () => {
    for (const f of [
      'App.mobileprovision',
      'fastlane/profiles/Dev.provisionprofile',
      'keys/AuthKey_ABC123.p8',
      'certs/dist.p12'
    ]) {
      expect(isSecretFile(f)).toBe(true)
    }
    for (const f of ['certs/apple.cer', 'App/Info.plist', 'ExportOptions.plist']) {
      expect(isSecretFile(f)).toBe(false)
    }
  })

  it('masks assignment values but keeps keys, comments and plain lines', () => {
    expect(maskSecretLine('API_KEY=sk-12345')).toBe('API_KEY=••••••')
    expect(maskSecretLine('export DB_URL="postgres://u:p@h/db"')).toBe('export DB_URL=••••••')
    expect(maskSecretLine('TOKEN: abc123')).toBe('TOKEN: ••••••')
    expect(maskSecretLine('# a comment')).toBe('# a comment')
    expect(maskSecretLine('not an assignment')).toBe('not an assignment')
  })
})

describe('terminal titles', () => {
  it('panel: manual alias beats every auto source', () => {
    expect(panelDisplayName({ alias: 'api server', osc: '✳ compacting', proc: 'claude' })).toBe('api server')
  })
  it('panel: OSC title beats the process name', () => {
    expect(panelDisplayName({ osc: '✳ claude', proc: '2.1.238' })).toBe('✳ claude')
  })
  it('panel: process name when nothing better exists', () => {
    expect(panelDisplayName({ proc: 'vim' })).toBe('vim')
  })
  it('panel: blank sources fall through to the shell default', () => {
    expect(panelDisplayName({ alias: '  ', osc: '', proc: undefined })).toBe('zsh')
  })
  it('group: alias always wins', () => {
    expect(groupDisplayName('build', 3, { osc: 'ignored' })).toBe('build')
  })
  it('group: lone panel lends its OSC title as-is', () => {
    expect(groupDisplayName('', 2, { osc: '✳ claude' })).toBe('✳ claude')
  })
  it('group: lone panel process name keeps the stable number', () => {
    expect(groupDisplayName('', 2, { proc: 'zsh' })).toBe('zsh 2')
  })
  it('group: split groups keep the numbered default', () => {
    expect(groupDisplayName('', 4, null)).toBe('zsh 4')
  })
  it('panel: shell prompt boilerplate is ignored, process name wins', () => {
    expect(
      panelDisplayName({ osc: 'cgutierr@MacBook-Pro:~/Documents/Projects/hub', proc: 'zsh' })
    ).toBe('zsh')
    expect(panelDisplayName({ osc: '~/Documents/Projects/hub', proc: 'zsh' })).toBe('zsh')
    expect(panelDisplayName({ osc: 'C:\\Users\\dev', proc: 'pwsh' })).toBe('pwsh')
  })
  it('panel: a running command pushed as title still shows', () => {
    expect(panelDisplayName({ osc: 'npm run dev', proc: 'node' })).toBe('npm run dev')
  })
  it('group: lone panel ignores prompt boilerplate too', () => {
    expect(groupDisplayName('', 3, { osc: 'user@host: ~/x', proc: 'zsh' })).toBe('zsh 3')
  })
  it('group: lone panel alias wins over its live title', () => {
    expect(groupDisplayName('', 1, { alias: 'worker', osc: 'noise', proc: 'node' })).toBe('worker')
  })
})

describe('keyboard shortcuts', () => {
  it('normalizes events to combos (mod for meta/ctrl), ignoring modifier-only', () => {
    expect(comboFromEvent(ev('k', { meta: true }))).toBe('mod+k')
    expect(comboFromEvent(ev('F', { ctrl: true, shift: true }))).toBe('mod+shift+f')
    expect(comboFromEvent(ev('∫', { meta: true, alt: true, code: 'KeyB' }))).toBe('mod+alt+b')
    expect(comboFromEvent(ev('b', { ctrl: true, alt: true, altGraph: true, code: 'KeyB' }))).toBeNull()
    expect(comboFromEvent(ev('Shift'))).toBeNull()
  })

  it('formats combos for display (platform-aware)', () => {
    expect(formatCombo('mod+shift+f')).toMatch(/(⌘⇧F|Ctrl\+Shift\+F)/)
    expect(formatCombo('mod+k')).toMatch(/(⌘K|Ctrl\+K)/)
    expect(formatCombo('ctrl+`')).toMatch(/(⌃`|Ctrl\+`)/)
  })

  it('effective bindings apply overrides over defaults', () => {
    const b = effectiveBindings({ 'command-palette': 'mod+p' })
    expect(b['command-palette']).toBe('mod+p')
    expect(b['code-search']).toBe('mod+shift+f') // untouched default
    expect(b['open-repository']).toBe('mod+o')
    expect(b['settings']).toBe('mod+,')
    expect(b['toggle-left-sidebar']).toBe('mod+shift+e')
    expect(b['toggle-right-panel']).toBe('mod+alt+b')
  })

  it('matchShortcut resolves the bound id', () => {
    const b = effectiveBindings(undefined)
    expect(matchShortcut(ev('k', { meta: true }), b)).toBe('command-palette')
    expect(matchShortcut(ev('j', { meta: true }), b)).toBe('repo-switcher')
    expect(matchShortcut(ev('j', { ctrl: true }), b)).toBe('repo-switcher')
    expect(matchShortcut(ev('v', { ctrl: true, shift: true }), b)).toBe('vault')
    expect(matchShortcut(ev(',', { meta: true }), b)).toBe('settings')
    expect(matchShortcut(ev('E', { meta: true, shift: true }), b)).toBe('toggle-left-sidebar')
    expect(matchShortcut(ev('b', { ctrl: true, alt: true }), b)).toBe('toggle-right-panel')
    expect(matchShortcut(ev('∫', { meta: true, alt: true, code: 'KeyB' }), b)).toBe('toggle-right-panel')
    expect(matchShortcut(ev('x', { meta: true }), b)).toBeNull()
  })

  it('maps Cmd/Ctrl+1…9 to zero-based tab positions', () => {
    expect(tabIndexFromEvent(ev('1', { ctrl: true }))).toBe(0)
    expect(tabIndexFromEvent(ev('9', { meta: true }))).toBe(8)
    expect(tabIndexFromEvent(ev('0', { ctrl: true }))).toBeNull()
    expect(tabIndexFromEvent(ev('2', { ctrl: true, shift: true }))).toBeNull()
    expect(tabIndexFromEvent(ev('2'))).toBeNull()
  })

  it('maps Cmd/Ctrl+T/W to new-tab and close-tab actions', () => {
    expect(tabActionFromEvent(ev('t', { meta: true }))).toBe('new')
    expect(tabActionFromEvent(ev('W', { ctrl: true }))).toBe('close')
    expect(tabActionFromEvent(ev('t', { ctrl: true, shift: true }))).toBeNull()
    expect(tabActionFromEvent(ev('w', { meta: true, alt: true }))).toBeNull()
    expect(tabActionFromEvent(ev('t'))).toBeNull()
  })

  it('routes terminal shortcuts only in their intended focus context', () => {
    expect(terminalShortcutFromEvent(ev('`', { ctrl: true, code: 'Backquote' }), false)).toBe('toggle')
    expect(terminalShortcutFromEvent(ev('Dead', { ctrl: true, code: 'Backquote' }), true)).toBe('toggle')
    expect(terminalShortcutFromEvent(ev('`', { meta: true, code: 'Backquote' }), true)).toBeNull()
    expect(terminalShortcutFromEvent(ev('t', { meta: true }), true)).toBe('new')
    expect(terminalShortcutFromEvent(ev('W', { ctrl: true }), true)).toBe('close')
    expect(terminalShortcutFromEvent(ev('t', { meta: true }), false)).toBeNull()
    expect(terminalShortcutFromEvent(ev('w', { ctrl: true, shift: true }), true)).toBeNull()
  })

  it('closes the focused terminal and identifies the last remaining panel', () => {
    const one = [{ id: 'group-1', activePanelId: 'panel-1', panels: [{ id: 'panel-1' }] }]
    expect(terminalCloseTarget(one, 'group-1')).toEqual({
      groupId: 'group-1',
      panelId: 'panel-1',
      hidePanel: true
    })

    const split = [{
      id: 'group-1',
      activePanelId: 'panel-2',
      panels: [{ id: 'panel-1' }, { id: 'panel-2' }]
    }]
    expect(terminalCloseTarget(split, 'group-1')).toEqual({
      groupId: 'group-1',
      panelId: 'panel-2',
      hidePanel: false
    })
    expect(terminalCloseTarget(split, 'missing')).toBeNull()
  })

  it('reserves the combos handled before the rebindable registry', () => {
    expect(isReservedCombo('mod+t')).toBe(true)
    expect(isReservedCombo('mod+w')).toBe(true)
    expect(isReservedCombo('mod+`')).toBe(true)
    expect(isReservedCombo('mod+3')).toBe(true)
    expect(isReservedCombo('mod+shift+z')).toBe(true)
    expect(isReservedCombo('mod+shift+w')).toBe(false)
    expect(isReservedCombo('mod+p')).toBe(false)
  })

  // Every default binding must survive the editor's own reserved-combo check,
  // or the app ships a shortcut its settings screen would refuse to re-enter.
  it('no default binding sits on a reserved combo', () => {
    const defaults = effectiveBindings(undefined)
    for (const [id, combo] of Object.entries(defaults)) {
      expect(`${id}:${isReservedCombo(combo)}`).toBe(`${id}:false`)
    }
  })
})

describe('closing a tab', () => {
  const clean = { mergeState: null, status: { conflicted: [], staged: [], unstaged: [] } }
  const dirty = { mergeState: null, status: { conflicted: [], staged: ['a'], unstaged: [] } }
  const conflicted = { mergeState: null, status: { conflicted: ['a'], staged: [], unstaged: [] } }
  const merging = { mergeState: 'merge', status: { conflicted: [], staged: [], unstaged: [] } }

  const repoTab = { id: 't1', kind: 'repo' as const, repos: [{ path: '/a' }], activeRepo: '/a' }
  const groupTab = (paths: string[]): TabState =>
    ({ id: 'g1', kind: 'group', name: 'Group', repos: paths.map((path) => ({ path })) }) as TabState

  it('ranks a conflict above uncommitted work, and an in-progress merge as a conflict', () => {
    expect(repoCloseStatus(clean)).toBeNull()
    expect(repoCloseStatus(dirty)).toBe('wip')
    expect(repoCloseStatus(conflicted)).toBe('conflict')
    expect(repoCloseStatus(merging)).toBe('conflict')
    expect(repoCloseStatus(undefined)).toBeNull()
  })

  it('reports the worst status across a group, whatever the order', () => {
    const byPath = { '/a': clean, '/b': dirty, '/c': conflicted }
    expect(tabCloseStatus([{ path: '/a' }], byPath)).toBeNull()
    expect(tabCloseStatus([{ path: '/a' }, { path: '/b' }], byPath)).toBe('wip')
    expect(tabCloseStatus([{ path: '/b' }, { path: '/c' }], byPath)).toBe('conflict')
    // A clean repo after a dirty one must not clear the verdict.
    expect(tabCloseStatus([{ path: '/b' }, { path: '/a' }], byPath)).toBe('wip')
  })

  it('honours warnOnClose', () => {
    expect(closeTabPrompt(repoTab as TabState, 'conflict', 'never')).toBeNull()
    expect(closeTabPrompt(repoTab as TabState, null, 'wip')).toBeNull()
    expect(closeTabPrompt(repoTab as TabState, 'wip', 'wip')).not.toBeNull()
    expect(closeTabPrompt(repoTab as TabState, null, 'always')).not.toBeNull()
    // Unset falls back to 'always'.
    expect(closeTabPrompt(repoTab as TabState, null, undefined)).not.toBeNull()
  })

  it('never warns for a page tab, which holds no repository state', () => {
    const page = { id: 'p1', kind: 'page', page: { type: 'vault' } } as unknown as TabState
    expect(closeTabPrompt(page, 'conflict', 'always')).toBeNull()
  })

  it('focuses the confirm button only when nothing is at stake', () => {
    expect(closeTabPrompt(repoTab as TabState, null, 'always')?.autoFocusConfirm).toBe(true)
    expect(closeTabPrompt(repoTab as TabState, 'wip', 'always')?.autoFocusConfirm).toBe(false)
    expect(closeTabPrompt(repoTab as TabState, 'conflict', 'always')?.autoFocusConfirm).toBe(false)
  })

  it('picks the group message only for a group holding more than one repo', () => {
    const one = closeTabPrompt(groupTab(['/a']), null, 'always')
    expect(one?.messageKey).toBe('titlebar.closeTabConfirm')
    expect(one?.vars).toBeUndefined()

    const many = closeTabPrompt(groupTab(['/a', '/b']), null, 'always')
    expect(many?.messageKey).toBe('titlebar.closeGroup')
    expect(many?.vars).toEqual({ name: 'Group', count: 2 })
  })

  it('names what is at risk in a dirty group message', () => {
    const wip = closeTabPrompt(groupTab(['/a', '/b']), 'wip', 'always')
    expect(wip?.messageKey).toBe('titlebar.closeGroupDirty')
    expect(wip?.reasonKey).toBe('titlebar.uncommittedChanges')

    const conflict = closeTabPrompt(groupTab(['/a', '/b']), 'conflict', 'always')
    expect(conflict?.reasonKey).toBe('titlebar.mergeConflicts')
  })

  it('asks before Close others only as warnOnClose says, and never for page tabs alone', () => {
    const page = { id: 'p1', kind: 'page', page: { type: 'vault' } } as unknown as TabState
    const others = [repoTab as TabState, groupTab(['/a', '/b'])]
    expect(closeOthersPrompt([page, page], 'conflict', 'always')).toBeNull()
    expect(closeOthersPrompt(others, 'conflict', 'never')).toBeNull()
    expect(closeOthersPrompt(others, null, 'wip')).toBeNull()

    const plain = closeOthersPrompt([...others, page], null, undefined)
    expect(plain).toEqual({ messageKey: 'titlebar.closeOthersConfirm', vars: { count: 3 }, autoFocusConfirm: true })

    const wip = closeOthersPrompt(others, 'wip', 'wip')
    expect(wip?.messageKey).toBe('titlebar.closeOthersDirty')
    expect(wip?.reasonKey).toBe('titlebar.uncommittedChanges')
    expect(wip?.autoFocusConfirm).toBe(false)
    expect(closeOthersPrompt(others, 'conflict', 'always')?.reasonKey).toBe('titlebar.mergeConflicts')
  })
})

describe('autolink', () => {
  it('derives the web URL from ssh + https remotes', () => {
    expect(remoteWebUrl('git@github.com:o/r.git')).toBe('https://github.com/o/r')
    expect(remoteWebUrl('https://gitlab.com/g/s/r.git')).toBe('https://gitlab.com/g/s/r')
    expect(remoteWebUrl(undefined)).toBeUndefined()
  })

  it('returns plain text when no repo URL, and nodes when refs present', () => {
    expect(autolink('fix #12 by @ana', undefined)).toBe('fix #12 by @ana')
    const out = autolink('fix #12 by @ana', 'https://github.com/o/r')
    expect(Array.isArray(out)).toBe(true) // split into text + anchor nodes
    expect((out as unknown[]).length).toBeGreaterThan(1)
  })

  it('links work items: AB#123 and, on Azure, #123', () => {
    const hrefs = (out: unknown): string[] =>
      (Array.isArray(out) ? out : [out])
        .filter((n): n is { props: { href: string } } => !!n && typeof n === 'object' && 'props' in (n as object))
        .map((n) => n.props.href)
    const azure = 'https://dev.azure.com/example-org/proj/_git/app'
    expect(hrefs(autolink('fix #12 and AB#34', azure))).toEqual([
      'https://dev.azure.com/example-org/_workitems/edit/12',
      'https://dev.azure.com/example-org/_workitems/edit/34'
    ])
    // On GitHub, #12 stays an issue; AB#34 has no known org and stays text.
    expect(hrefs(autolink('fix #12 and AB#34', 'https://github.com/o/r'))).toEqual(['https://github.com/o/r/issues/12'])
  })

  it('builds host-specific file permalinks', () => {
    expect(filePermalink('git@github.com:o/r.git', 'abc123', 'src/a.ts')).toBe('https://github.com/o/r/blob/abc123/src/a.ts')
    expect(filePermalink('https://gitlab.com/g/s/r.git', 'abc', 'x.ts')).toBe('https://gitlab.com/g/s/r/-/blob/abc/x.ts')
    expect(filePermalink('git@bitbucket.org:o/r.git', 'abc', 'x.ts')).toBe('https://bitbucket.org/o/r/src/abc/x.ts')
    expect(filePermalink(undefined, 'abc', 'x.ts')).toBeUndefined()
  })
})

describe('frecency score', () => {
  const now = 1_000 * 86_400_000 // a fixed "now"
  it('is 0 for unknown entries', () => {
    expect(frecencyScore(undefined, now)).toBe(0)
  })
  it('rewards recent + frequent over old + rare', () => {
    const recentFreq = frecencyScore({ n: 8, t: now }, now)
    const oldRare = frecencyScore({ n: 1, t: now - 60 * 86_400_000 }, now)
    expect(recentFreq).toBeGreaterThan(oldRare)
  })
  it('caps the count contribution', () => {
    expect(frecencyScore({ n: 999, t: now }, now)).toBe(frecencyScore({ n: 10, t: now }, now))
  })
})

import {
  GRAPH_PALETTES,
  allGraphPalettes,
  findGraphPalette,
  colorForPalette,
  edgePath,
  edgeCorner,
  spurPath,
  DENSITY_ROW_H,
  LINE_WIDTH_PX
} from '../src/renderer/src/graph/style'
import { layoutGraph } from '../src/renderer/src/graph/layout'
import { withStashRows } from '../src/renderer/src/lib/stashRows'
import { defaultGraphStyle, type StashInfo } from '../src/shared/types'

describe('graph style', () => {
  it('default style references the classic palette', () => {
    const s = defaultGraphStyle()
    expect(s.paletteId).toBe('classic')
    expect(findGraphPalette(s.paletteId, []).id).toBe('classic')
  })

  it('findGraphPalette falls back to the first built-in for unknown ids', () => {
    expect(findGraphPalette('does-not-exist', []).id).toBe(GRAPH_PALETTES[0].id)
  })

  it('findGraphPalette resolves custom palettes', () => {
    const custom = [{ id: 'mine', name: 'Mine', colors: ['#111111', '#222222'] }]
    expect(findGraphPalette('mine', custom).name).toBe('Mine')
    expect(allGraphPalettes(custom).length).toBe(GRAPH_PALETTES.length + 1)
  })

  it('colorForPalette wraps round-robin and handles negative indices', () => {
    const cf = colorForPalette(['#a', '#b', '#c'])
    expect(cf(0)).toBe('#a')
    expect(cf(3)).toBe('#a')
    expect(cf(4)).toBe('#b')
    expect(cf(-1)).toBe('#c')
  })

  it('colorForPalette tolerates an empty palette', () => {
    expect(typeof colorForPalette([])(0)).toBe('string')
  })

  it('edgePath honours each corner style', () => {
    const straight = edgePath(0, 0, 10, 20, 'straight')
    expect(straight).toBe('M 0 0 L 10 20')

    const curved = edgePath(0, 0, 10, 20, 'curved')
    expect(curved).toContain('C')

    const sharp = edgePath(0, 0, 10, 20, 'sharp')
    expect(sharp).not.toContain('Q')
    expect(sharp).toContain('L')

    const rounded = edgePath(0, 0, 10, 20, 'rounded')
    expect(rounded).toContain('Q')
  })

  it('edgePath draws a plain vertical when lanes match', () => {
    expect(edgePath(5, 0, 5, 30, 'curved')).toBe('M 5 0 L 5 30')
  })

  it('geometry maps cover every option', () => {
    expect(DENSITY_ROW_H.compact).toBeLessThan(DENSITY_ROW_H.comfortable)
    expect(DENSITY_ROW_H.comfortable).toBeLessThan(DENSITY_ROW_H.spacious)
    expect(LINE_WIDTH_PX.thin).toBeLessThan(LINE_WIDTH_PX.thick)
  })

  it('edgeCorner marks the L-shape hand-off point, and nothing for diagonals', () => {
    // Merge (parent lane to the right) turns down at the child's row.
    expect(edgeCorner(0, 0, 10, 20, 'rounded')).toEqual({ x: 10, y: 0 })
    // Branch (parent lane to the left) turns out at the parent's row.
    expect(edgeCorner(10, 0, 0, 20, 'sharp')).toEqual({ x: 10, y: 20 })
    // Same lane / diagonal styles have no discrete corner.
    expect(edgeCorner(5, 0, 5, 20, 'rounded')).toBeNull()
    expect(edgeCorner(0, 0, 10, 20, 'curved')).toBeNull()
    expect(edgeCorner(0, 0, 10, 20, 'straight')).toBeNull()
  })

  it('spurPath hooks a stash into its parent and stays vertical when aligned', () => {
    expect(spurPath(20, 0, 0, 40)).toContain('Q')
    expect(spurPath(5, 0, 5, 40)).toBe('M 5 0 L 5 40')
  })
})

describe('graph layout', () => {
  const c = (hash: string, parents: string[] = []) => ({
    hash,
    parents,
    author: '',
    email: '',
    date: 0,
    refs: [] as string[],
    subject: hash
  })

  it('tags each edge with its topological kind', () => {
    // a → b (trunk), x is a side-branch tip whose first parent is b (branch),
    // and m merges x into the trunk (merge).
    const graph = layoutGraph([
      c('m', ['a', 'x']),
      c('a', ['b']),
      c('x', ['b']),
      c('b', [])
    ])
    const kinds = Object.fromEntries(graph.edges.map((e) => [`${e.fromHash}->${e.toHash}`, e.kind]))
    expect(kinds['a->b']).toBe('normal')
    expect(kinds['m->a']).toBe('normal')
    expect(kinds['m->x']).toBe('merge')
    expect(kinds['x->b']).toBe('branch')
  })

  it('keeps the trunk on lane 0 when the merged branch is newer than the trunk side', () => {
    // Date-order can place the merged branch's commits above the trunk's own
    // first-parent side: m merges x (newer) into a (older), both meeting at b.
    // The trunk (m → a → b) must stay on lane 0; x bends in from lane 1.
    const graph = layoutGraph([
      c('m', ['a', 'x']),
      c('x', ['b']),
      c('a', ['b']),
      c('b', ['r']),
      c('r', [])
    ])
    expect(graph.nodes.get('m')!.lane).toBe(0)
    expect(graph.nodes.get('a')!.lane).toBe(0)
    expect(graph.nodes.get('b')!.lane).toBe(0)
    expect(graph.nodes.get('r')!.lane).toBe(0)
    expect(graph.nodes.get('x')!.lane).toBe(1)
    const xb = graph.edges.find((e) => e.fromHash === 'x' && e.toHash === 'b')
    expect(xb?.kind).toBe('branch')
  })

  it('routes stashes as spurs with a spur-kind edge to their parent', () => {
    const commits = [c('base', []), c('stash', ['base'])]
    const graph = layoutGraph(commits, new Set(['stash']))
    const spur = graph.edges.find((e) => e.fromHash === 'stash')
    expect(spur?.kind).toBe('spur')
    expect(spur?.toHash).toBe('base')
    // The spur sits on its own lane, clear of the trunk.
    expect(graph.nodes.get('stash')!.lane).toBeGreaterThan(graph.nodes.get('base')!.lane)
  })

  // Two stashes whose dashed connectors span overlapping rows: `full` must keep
  // them on distinct lanes, `simple` may collapse them onto one, and `minimal`
  // pins each onto its parent's own lane.
  const overlappingStashes = () => [
    c('tip', ['root']),
    c('s1', ['root']), // long connector: row 1 → root (row 5)
    c('s2', ['mid']), //  connector: row 2 → mid (row 3), overlaps s1's rows
    c('mid', ['root']),
    c('base', ['root']),
    c('root', [])
  ]
  const spurs = new Set(['s1', 's2'])

  it('full topology keeps overlapping stash connectors on distinct lanes', () => {
    const g = layoutGraph(overlappingStashes(), spurs, 'full')
    expect(g.nodes.get('s1')!.lane).not.toBe(g.nodes.get('s2')!.lane)
  })

  it('simple topology lets overlapping stash connectors share a lane', () => {
    const g = layoutGraph(overlappingStashes(), spurs, 'simple')
    expect(g.nodes.get('s1')!.lane).toBe(g.nodes.get('s2')!.lane)
  })

  it('minimal topology places each stash inline on its parent lane', () => {
    const g = layoutGraph(overlappingStashes(), spurs, 'minimal')
    expect(g.nodes.get('s1')!.lane).toBe(g.nodes.get('root')!.lane)
    expect(g.nodes.get('s2')!.lane).toBe(g.nodes.get('mid')!.lane)
  })

  it('defaults to full topology when none is given', () => {
    const g = layoutGraph(overlappingStashes(), spurs)
    expect(g.nodes.get('s1')!.lane).not.toBe(g.nodes.get('s2')!.lane)
  })

  // A stash sits directly above its parent, so its tether spans only a row or
  // two. Any branch whose edge merely *passes through* those rows occupies a
  // lane there without owning a node in them — the stash must clear those too,
  // or it lands on a branch line and reads as part of the trunk.
  const stashUnderCrossingEdge = () => [
    c('tip', ['base']),
    c('feat', ['base']), // feat's edge runs lane 1 → lane 0 across the stash row
    c('s', ['base']),
    c('base', [])
  ]

  const clearsCrossingLines = (topology: 'full' | 'simple'): void => {
    const g = layoutGraph(stashUnderCrossingEdge(), new Set(['s']), topology)
    const stash = g.nodes.get('s')!
    const lo = Math.min(stash.row, g.nodes.get('base')!.row)
    const hi = Math.max(stash.row, g.nodes.get('base')!.row)
    for (const e of g.edges) {
      if (e.kind === 'spur') continue
      const overlaps = e.fromRow <= hi && lo <= e.toRow
      if (!overlaps) continue
      expect(e.fromLane).not.toBe(stash.lane)
      expect(e.toLane).not.toBe(stash.lane)
    }
  }

  it('full topology clears branch lines crossing the stash rows', () => {
    clearsCrossingLines('full')
  })

  it('simple topology clears branch lines crossing the stash rows', () => {
    clearsCrossingLines('simple')
  })
})

describe('stash row placement', () => {
  const c = (hash: string, date: number, parents: string[] = []) => ({
    hash,
    parents,
    author: '',
    email: '',
    date,
    refs: [] as string[],
    subject: hash
  })
  const stash = (sha: string, parentSha: string, date: number, index = 0): StashInfo => ({
    index,
    sha,
    parentSha,
    untrackedSha: null,
    message: sha,
    branch: 'main',
    date
  })

  // The case that motivated parent-anchoring: a stash is newer than the commit
  // it was taken from, so date order would float it up among unrelated commits.
  it('anchors a stash directly above its parent even when it is much newer', () => {
    const commits = [c('newest', 500), c('other', 400), c('base', 100)]
    const rows = withStashRows(commits, [stash('s', 'base', 450)])
    expect(rows.map((r) => r.hash)).toEqual(['newest', 'other', 's', 'base'])
  })

  it('stacks stashes sharing a parent newest-first above it', () => {
    const commits = [c('tip', 300), c('base', 100)]
    // git lists stash@{0} (the newest) first.
    const rows = withStashRows(commits, [stash('s0', 'base', 250, 0), stash('s1', 'base', 200, 1)])
    expect(rows.map((r) => r.hash)).toEqual(['tip', 's0', 's1', 'base'])
  })

  it('falls back to date order when the parent is outside the loaded window', () => {
    const commits = [c('newest', 500), c('other', 400), c('oldest', 100)]
    const rows = withStashRows(commits, [stash('s', 'pruned', 450)])
    expect(rows.map((r) => r.hash)).toEqual(['newest', 's', 'other', 'oldest'])
  })

  it('appends an orphaned stash older than every commit', () => {
    const rows = withStashRows([c('a', 500), c('b', 400)], [stash('s', 'pruned', 10)])
    expect(rows.map((r) => r.hash)).toEqual(['a', 'b', 's'])
  })

  // The result is spliced into by the caller (the WIP row), so it must never
  // alias the store's commit array — including on the no-stash fast path.
  it('never returns or mutates the caller array', () => {
    const commits = [c('a', 500), c('b', 400)]
    expect(withStashRows(commits, [])).not.toBe(commits)
    withStashRows(commits, [stash('s', 'b', 450)])
    expect(commits.map((r) => r.hash)).toEqual(['a', 'b'])
  })

  it('carries the stash message and parent onto the pseudo-commit', () => {
    const rows = withStashRows([c('base', 100)], [stash('s', 'base', 450)])
    const row = rows.find((r) => r.hash === 's')!
    expect(row.parents).toEqual(['base'])
    expect(row.subject).toBe('s')
    expect(row.refs).toEqual([])
  })
})

describe('pinnedBranches', () => {
  const branch = (name: string): { name: string } => ({ name })

  it('togglePin adds a missing name at the end', () => {
    expect(togglePin([], 'main')).toEqual(['main'])
    expect(togglePin(['main'], 'develop')).toEqual(['main', 'develop'])
  })

  it('togglePin removes an existing name keeping the rest in order', () => {
    expect(togglePin(['main', 'develop', 'release/1.x'], 'develop')).toEqual(['main', 'release/1.x'])
  })

  it('selectPinned returns branches in pin order, not list order', () => {
    const locals = [branch('develop'), branch('main'), branch('feature/x')]
    expect(selectPinned(locals, ['main', 'develop'], (b) => b.name).map((b) => b.name)).toEqual(['main', 'develop'])
  })

  it('selectPinned drops pins whose branch no longer exists', () => {
    const locals = [branch('main')]
    expect(selectPinned(locals, ['gone', 'main'], (b) => b.name).map((b) => b.name)).toEqual(['main'])
  })

  it('selectPinned is empty when nothing is pinned', () => {
    expect(selectPinned([branch('main')], [], (b) => b.name)).toEqual([])
  })
})

describe('graph focus', () => {
  // A tiny history: main → merge of a finished branch, plus a live branch and
  // a stale merged one.
  //
  //   m3 (HEAD -> main)  ── merge of feat-done
  //   ├─ d1 (feat-done, merged)
  //   m2
  //   m1
  //   f1 (feat-live, unmerged, off m1)
  const c = (hash: string, parents: string[], refs: string[] = []): GraphCommit => ({
    hash, parents, refs, author: 'a', email: 'a@e', date: 1, subject: hash
  })
  const commits: GraphCommit[] = [
    c('m3', ['m2', 'd1'], ['HEAD -> main', 'origin/main']),
    c('f1', ['m1'], ['feat-live', 'origin/feat-live']),
    c('d1', ['m2'], ['feat-done']),
    c('m2', ['m1']),
    c('m1', [])
  ]
  const input = {
    locals: [
      { name: 'main', isCurrent: true, mergedIntoCurrent: true },
      { name: 'feat-done', isCurrent: false, mergedIntoCurrent: true },
      { name: 'feat-live', isCurrent: false, mergedIntoCurrent: false }
    ],
    remotes: [
      { fullName: 'origin/main', mergedIntoCurrent: true },
      { fullName: 'origin/feat-live', mergedIntoCurrent: false }
    ],
    pinned: [] as string[],
    remoteNames: new Set(['origin'])
  }
  const kept = (focus: GraphFocus, over = input): string[] => {
    const keep = focusedHashes(commits, focus, over)
    return commits.filter((x) => !keep || keep.has(x.hash)).map((x) => x.hash)
  }

  it('all keeps every commit and returns null so the array identity survives', () => {
    expect(focusedHashes(commits, 'all', input)).toBeNull()
  })

  it('linear keeps only HEAD’s first-parent chain', () => {
    expect(kept('linear')).toEqual(['m3', 'm2', 'm1'])
  })

  it('hideMerged drops the merged side branch but keeps the unmerged one', () => {
    expect(kept('hideMerged')).toEqual(['m3', 'f1', 'm2', 'm1'])
  })

  it('hideMerged keeps a merged branch that is starred', () => {
    expect(kept('hideMerged', { ...input, pinned: ['feat-done'] })).toEqual(['m3', 'f1', 'd1', 'm2', 'm1'])
  })

  it('solo keeps the trunk only when nothing is starred', () => {
    expect(kept('solo')).toEqual(['m3', 'm2', 'm1'])
  })

  it('solo adds the first-parent chain of each starred branch', () => {
    expect(kept('solo', { ...input, pinned: ['feat-live'] })).toEqual(['m3', 'f1', 'm2', 'm1'])
  })

  it('solo keeps the default branch even when it is not the current one', () => {
    const detached: GraphCommit[] = [
      c('x1', ['m1'], ['HEAD -> wip']),
      c('m3', ['m2'], ['main']),
      c('m2', ['m1']),
      c('m1', [])
    ]
    const keep = focusedHashes(detached, 'solo', {
      ...input,
      locals: [
        { name: 'wip', isCurrent: true, mergedIntoCurrent: false },
        { name: 'main', isCurrent: false, mergedIntoCurrent: false }
      ]
    })
    expect([...(keep ?? [])].sort()).toEqual(['m1', 'm2', 'm3', 'x1'])
  })

  it('defaultBranchName prefers main, falls back to master, else null', () => {
    expect(defaultBranchName([{ name: 'master' }, { name: 'main' }])).toBe('main')
    expect(defaultBranchName([{ name: 'master' }])).toBe('master')
    expect(defaultBranchName([{ name: 'trunk' }])).toBeNull()
  })

  it('an empty history short-circuits to null', () => {
    expect(focusedHashes([], 'solo', input)).toBeNull()
  })

  it('drops the stashes whose parent commit the focus hid', () => {
    const stashes = [{ parentSha: 'm2' }, { parentSha: 'd1' }, { parentSha: 'older' }]
    const keep = focusedHashes(commits, 'linear', input)
    // m2 is on the trunk and stays; d1 was hidden with the merged branch;
    // `older` is outside the loaded window, so it floated before the filter too.
    expect(focusedStashes(stashes, commits, keep)).toEqual([{ parentSha: 'm2' }, { parentSha: 'older' }])
  })

  it('keeps every stash when nothing is filtered', () => {
    const stashes = [{ parentSha: 'd1' }]
    expect(focusedStashes(stashes, commits, null)).toEqual(stashes)
  })

  // What a deleted branch leaves behind: commits still in the log (a tag, the
  // stash bases `git log` is fed explicitly) with no branch to vouch for them.
  describe('refs no branch list accounts for', () => {
    const orphan: GraphCommit[] = [
      c('m3', ['m2', 'd1'], ['HEAD -> main']),
      c('t1', ['m2'], ['tag: v1']),
      c('g1', ['m2'], ['ghost']),
      c('b1', ['m2'], []),
      c('d1', ['m2'], ['feat-done']),
      c('m2', ['m1']),
      c('m1', [])
    ]
    const only = (focus: GraphFocus): string[] => {
      const keep = focusedHashes(orphan, focus, input)
      return orphan.filter((x) => !keep || keep.has(x.hash)).map((x) => x.hash)
    }

    it('hideMerged keeps a commit only a tag points at', () => {
      expect(only('hideMerged')).toContain('t1')
    })

    it('hideMerged keeps a branch the list cannot account for', () => {
      expect(only('hideMerged')).toContain('g1')
    })

    it('hideMerged still drops the merged branch and the bare stash base', () => {
      expect(only('hideMerged')).toEqual(['m3', 't1', 'g1', 'm2', 'm1'])
    })

    it('a stash on a base no ref points at hides with its base', () => {
      const keep = focusedHashes(orphan, 'hideMerged', input)
      expect(focusedStashes([{ parentSha: 'b1' }, { parentSha: 'm2' }], orphan, keep)).toEqual([{ parentSha: 'm2' }])
    })

    it('solo ignores a starred branch that no longer exists', () => {
      expect(only('solo')).toEqual(['m3', 'm2', 'm1'])
      const keep = focusedHashes(orphan, 'solo', { ...input, pinned: ['deleted-ages-ago'] })
      expect([...(keep ?? [])].sort()).toEqual(['m1', 'm2', 'm3'])
    })
  })
})

describe('AI grounding — diff evidence', () => {
  const diff = `diff --git a/src/app.ts b/src/app.ts
index 1111111..2222222 100644
--- a/src/app.ts
+++ b/src/app.ts
@@ -10,3 +10,4 @@ function main() {
   const a = 1
-  return a
+  const b = 2
+  return a + b
 }
diff --git a/README.md b/README.md
index 3333333..4444444 100644
--- a/README.md
+++ b/README.md
@@ -1,2 +1,2 @@
-# Old
+# New
 body
`

  it('splits a diff into one evidence item per hunk with sequential ids', () => {
    const set = buildDiffEvidence(diff)
    expect(set.items.map((e) => e.id)).toEqual(['E1', 'E2'])
    expect(set.items.map((e) => e.path)).toEqual(['src/app.ts', 'README.md'])
    expect(set.omitted).toBe(0)
  })

  it('anchors each hunk to its new-file line range', () => {
    const [first, second] = buildDiffEvidence(diff).items
    expect(first.startLine).toBe(10)
    expect(first.endLine).toBeGreaterThanOrEqual(12)
    expect(second.startLine).toBe(1)
  })

  it('keeps the hunk body so the model can read the change', () => {
    const [first] = buildDiffEvidence(diff).items
    expect(first.text).toContain('const b = 2')
    expect(first.text.startsWith('@@')).toBe(true)
  })

  it('drops trailing hunks that do not fit the byte budget and reports them', () => {
    const set = buildDiffEvidence(diff, { maxBytes: 60 })
    expect(set.items.length).toBe(1)
    expect(set.omitted).toBe(1)
    expect(serializeEvidence(set)).toContain('1 further hunk(s) omitted')
  })

  it('labels every hunk with its id and location in the prompt block', () => {
    expect(serializeEvidence(buildDiffEvidence(diff))).toContain('[E1] src/app.ts:10-')
  })

  it('returns nothing for a diff with no hunks', () => {
    expect(buildDiffEvidence('diff --git a/x.png b/x.png\nBinary files differ\n').items).toEqual([])
  })
})

describe('AI grounding — review validation', () => {
  const allowed = new Set(['E1', 'E2'])
  const finding = (over: Record<string, unknown> = {}): Record<string, unknown> => ({
    kind: 'risk',
    severity: 'high',
    evidenceId: 'E1',
    claim: 'Null is dereferenced.',
    suggestion: 'Guard it.',
    ...over
  })

  it('accepts a well-formed grounded review', () => {
    expect(validateReview({ summary: 'Adds a helper.', findings: [finding()] }, allowed)).toEqual([])
  })

  it('rejects a finding citing evidence that was never sent', () => {
    const errors = validateReview({ summary: 'x', findings: [finding({ evidenceId: 'E9' })] }, allowed)
    expect(errors).toHaveLength(1)
    expect(errors[0]).toContain('E9')
    expect(errors[0]).toContain('E1, E2')
  })

  it('rejects unknown kinds, severities and empty claims', () => {
    const errors = validateReview(
      { summary: 'x', findings: [finding({ kind: 'nit', severity: 'critical', claim: '  ' })] },
      allowed
    )
    expect(errors).toHaveLength(3)
  })

  it('requires a summary and an actions-style array', () => {
    expect(validateReview({ findings: [] }, allowed)[0]).toContain('summary')
    expect(validateReview({ summary: 'x' }, allowed)[0]).toContain('findings')
  })

  it('treats an empty findings list as valid', () => {
    expect(validateReview({ summary: 'Looks fine.', findings: [] }, allowed)).toEqual([])
  })
})

describe('AI grounding — resolving findings to real locations', () => {
  const set = buildDiffEvidence(`diff --git a/src/app.ts b/src/app.ts
--- a/src/app.ts
+++ b/src/app.ts
@@ -10,2 +10,3 @@
   const a = 1
+  const b = 2
`)
  const index = evidenceIndex(set)

  it('replaces the evidence id with the path and line from the diff', () => {
    const [f] = groundFindings([{ kind: 'risk', severity: 'high', evidenceId: 'E1', claim: 'c', suggestion: 's' }], index)
    expect(f.path).toBe('src/app.ts')
    expect(f.line).toBe(10)
  })

  it('drops a finding whose evidence id cannot be resolved', () => {
    expect(groundFindings([{ kind: 'risk', evidenceId: 'E7', claim: 'c' }], index)).toEqual([])
  })

  it('falls back to medium severity when the model omits it', () => {
    const [f] = groundFindings([{ kind: 'risk', evidenceId: 'E1', claim: 'c' }], index)
    expect(f.severity).toBe('medium')
    expect(f.suggestion).toBe('')
  })

  it('renders only the requested kind, with app-written locations', () => {
    const findings = groundFindings(
      [
        { kind: 'risk', severity: 'high', evidenceId: 'E1', claim: 'Leaks a handle.', suggestion: 'Close it.' },
        { kind: 'suggestion', severity: 'low', evidenceId: 'E1', claim: 'Naming.', suggestion: 'Rename b.' }
      ],
      index
    )
    expect(renderFindings(findings, 'risk')).toBe('- `src/app.ts:10` Leaks a handle. — Close it.')
    expect(renderFindings(findings, 'suggestion')).toBe('- `src/app.ts:10` Rename b.')
  })
})

describe('AI grounding — ask plan validation', () => {
  const known = new Set(['a.ts', 'docs/b.md'])

  it('accepts actions that only touch listed files', () => {
    const plan = { summary: 'Stage a.ts', actions: [{ type: 'stage', files: ['a.ts'], description: 'Stage a.ts' }] }
    expect(validateAskPlan(plan, known)).toEqual([])
  })

  it('rejects an invented file path', () => {
    const plan = { summary: 'x', actions: [{ type: 'stage', files: ['ghost.ts'], description: 'Stage ghost' }] }
    expect(validateAskPlan(plan, known)[0]).toContain('ghost.ts')
  })

  it('rejects action types the app cannot execute', () => {
    const plan = { summary: 'x', actions: [{ type: 'push', description: 'Push it' }] }
    expect(validateAskPlan(plan, known)[0]).toContain('push')
  })

  it('lets gitignore patterns through — they are globs, not existing paths', () => {
    const plan = { summary: 'x', actions: [{ type: 'gitignore', patterns: ['*.tsx'], description: 'Ignore tsx' }] }
    expect(validateAskPlan(plan, known)).toEqual([])
  })

  it('requires a message on commit and a name on branch', () => {
    expect(validateAskPlan({ summary: 'x', actions: [{ type: 'commit', description: 'Commit' }] }, known)[0]).toContain('message')
    expect(validateAskPlan({ summary: 'x', actions: [{ type: 'branch', description: 'Branch' }] }, known)[0]).toContain('name')
  })

  it('accepts an empty plan', () => {
    expect(validateAskPlan({ summary: '', actions: [], note: 'Nothing to do.' }, known)).toEqual([])
  })
})

describe('AI grounding — loose JSON parsing', () => {
  it('parses a fenced JSON reply', () => {
    expect(parseLooseJson<{ a: number }>('```json\n{"a":1}\n```')).toEqual({ a: 1 })
  })

  it('returns null instead of throwing on prose', () => {
    expect(parseLooseJson('Sure! Here is the answer.')).toBeNull()
  })

  it('repairs quoted objects emitted inside a DiffusionGemma array', () => {
    const malformed =
      '{"summary":"x","sections":[{"heading":"Core","claims":[{"text":"one","sourcePaths":["README.md"]},{"{"text":"two","sourcePaths":["README.md"]}"]}],"related":[]}'
    expect(parseLooseJson(malformed)).toEqual({
      summary: 'x',
      sections: [
        {
          heading: 'Core',
          claims: [
            { text: 'one', sourcePaths: ['README.md'] },
            { text: 'two', sourcePaths: ['README.md'] }
          ]
        }
      ],
      related: []
    })
  })

  it('parses a JSON object escaped by one provider response layer', () => {
    expect(parseLooseJson<{ value: string }>('{\\"value\\":\\"x\\"}')).toEqual({ value: 'x' })
  })

  it('repairs quoted array objects after removing a provider escape layer', () => {
    const escapedMalformed =
      '{\\"summary\\":\\"x\\",\\"sections\\":[{\\"heading\\":\\"Core\\",\\"claims\\":[{\\"text\\":\\"one\\",\\"sourcePaths\\":[\\"README.md\\"]},{\\"{\\"text\\":\\"two\\",\\"sourcePaths\\":[\\"README.md\\"]}\\"]}],\\"related\\":[]}'
    expect(parseLooseJson(escapedMalformed)).toEqual({
      summary: 'x',
      sections: [
        {
          heading: 'Core',
          claims: [
            { text: 'one', sourcePaths: ['README.md'] },
            { text: 'two', sourcePaths: ['README.md'] }
          ]
        }
      ],
      related: []
    })
  })

  it('restores a missing section brace in truncated model JSON', () => {
    const malformed =
      '{"summary":"x","sections":[{"heading":"CI","claims":[{"text":"one","sourcePaths":["src/main/localCi.ts"]}]],"related":[]}'
    expect(parseLooseJson(malformed)).toEqual({
      summary: 'x',
      sections: [
        {
          heading: 'CI',
          claims: [{ text: 'one', sourcePaths: ['src/main/localCi.ts'] }]
        }
      ],
      related: []
    })
  })

  it('repairs a section object closed as an array after quoted claims', () => {
    const malformed =
      '{"summary":"x","sections":[{"heading":"i18n","claims":[{"text":"one","sourcePaths":["a.ts"]},{"{"text":"two","sourcePaths":["b.ts"]}]]],"related":[]}'
    expect(parseLooseJson(malformed)).toEqual({
      summary: 'x',
      sections: [
        {
          heading: 'i18n',
          claims: [
            { text: 'one', sourcePaths: ['a.ts'] },
            { text: 'two', sourcePaths: ['b.ts'] }
          ]
        }
      ],
      related: []
    })
  })

  it('removes a stray quote and colon before an object or array property value', () => {
    const malformed =
      '{"summary":"x","sections":[{"heading":"CLI","claims":":[{"text":"one","sourcePaths":["cli.ts"]}]}],"related":[]}'
    expect(parseLooseJson(malformed)).toEqual({
      summary: 'x',
      sections: [
        {
          heading: 'CLI',
          claims: [{ text: 'one', sourcePaths: ['cli.ts'] }]
        }
      ],
      related: []
    })
  })

  it('restores the sections array when a wiki page is flattened after summary', () => {
    const malformed =
      '{"summary":"x","heading":"First","claims":[{"text":"one","sourcePaths":["a.ts"]}]},{"heading":"Second","claims":[{"text":"two","sourcePaths":["b.ts"]}]}],"related":["overview"]}'
    expect(parseLooseJson(malformed)).toEqual({
      summary: 'x',
      sections: [
        {
          heading: 'First',
          claims: [{ text: 'one', sourcePaths: ['a.ts'] }]
        },
        {
          heading: 'Second',
          claims: [{ text: 'two', sourcePaths: ['b.ts'] }]
        }
      ],
      related: ['overview']
    })
  })

  it('drops an empty token inserted between object properties', () => {
    const malformed =
      '{"summary":"x","sections":[{"heading":"Security","claims":[{"text":"one","","sourcePaths":["keychain.ts"]}]}],"related":[]}'
    expect(parseLooseJson(malformed)).toEqual({
      summary: 'x',
      sections: [
        {
          heading: 'Security',
          claims: [{ text: 'one', sourcePaths: ['keychain.ts'] }]
        }
      ],
      related: []
    })
  })

  it('moves a trailing related object out of the wiki sections array', () => {
    const malformed =
      '{"summary":"x","sections":[{"heading":"Renderer","claims":[{"text":"one","sourcePaths":["App.tsx"]}]},{"related":["overview","cli"]}'
    expect(parseLooseJson(malformed)).toEqual({
      summary: 'x',
      sections: [
        {
          heading: 'Renderer',
          claims: [{ text: 'one', sourcePaths: ['App.tsx'] }]
        }
      ],
      related: ['overview', 'cli']
    })
  })

  it('uses the last complete JSON object when a model repeats itself and is truncated', () => {
    const repeated =
      '{"value":"first"}\nWait, here is the corrected object.\n{"value":"second"}\n{"value":"truncated"'
    expect(parseLooseJson<{ value: string }>(repeated)).toEqual({ value: 'second' })
  })

  it('extracts a valid repeated object after repairing quoted array entries', () => {
    const repeated =
      '{"items":[{"value":"one"},{"{"value":"two"}"]}\nCorrected:\n{"items":[{"value":"three"}]}'
    expect(parseLooseJson(repeated)).toEqual({ items: [{ value: 'three' }] })
  })

  it('removes a quote inserted before an indented object property', () => {
    const malformed = '{"pages":[{"\n  "slug":"overview","title":"Overview"}]}'
    expect(parseLooseJson(malformed)).toEqual({
      pages: [{ slug: 'overview', title: 'Overview' }]
    })
  })

  it('does not alter valid strings that contain serialized JSON', () => {
    expect(parseLooseJson<{ value: string }>('{"value":"{\\"nested\\":true}"}')).toEqual({
      value: '{"nested":true}'
    })
  })
})

describe('profile secrets — keeping credentials out of settings.json', () => {
  const profile = (id: string, over: Record<string, unknown> = {}): Profile => ({
    id,
    name: id,
    gitName: 'Dev',
    gitEmail: 'dev@example.com',
    githubToken: '',
    azureToken: '',
    gitlabToken: '',
    bitbucketToken: '',
    ai: { ...defaultSettings().profiles[0].ai },
    ...over
  })
  const withProfiles = (...profiles: Profile[]): AppSettings => ({ ...defaultSettings(), profiles })

  const baseAI = defaultSettings().profiles[0].ai
  const withKey = {
    ...baseAI,
    accounts: baseAI.accounts.map((a) => ({ ...a, apiKey: 'sk-secret' })),
    apiKey: 'sk-secret'
  }
  const loaded = withProfiles(
    profile('p1', { githubToken: 'ghp_secret', ai: withKey }),
    profile('p2', { gitlabToken: 'glpat_secret', gitlabTokenIssuer: 'https://gitlab.com' })
  )

  it('detects credentials sitting in a settings object', () => {
    expect(hasSettingsSecrets(loaded)).toBe(true)
    expect(hasSettingsSecrets(stripSettingsSecrets(loaded))).toBe(false)
    expect(hasSettingsSecrets(defaultSettings())).toBe(false)
  })

  it('strips every credential while leaving the rest of the profile intact', () => {
    const stripped = stripSettingsSecrets(loaded)
    expect(stripped.profiles[0].githubToken).toBe('')
    expect(stripped.profiles[0].ai.apiKey).toBe('')
    expect(stripped.profiles[1].gitlabToken).toBe('')
    expect(stripped.profiles[0].gitEmail).toBe('dev@example.com')
    expect(stripped.profiles[0].ai.provider).toBe(loaded.profiles[0].ai.provider)
  })

  it('extracts only non-empty credentials, keyed by profile', () => {
    expect(extractSecrets(loaded)).toEqual({
      p1: { githubToken: 'ghp_secret', aiKeys: { default: 'sk-secret' } },
      p2: { gitlabToken: 'glpat_secret', gitlabTokenIssuer: 'https://gitlab.com' }
    })
    expect(extractSecrets(stripSettingsSecrets(loaded))).toEqual({})
  })

  it('round-trips: strip to disk, re-apply from the store, nothing lost', () => {
    const onDisk = stripSettingsSecrets(loaded)
    const restored = applySecrets(onDisk, extractSecrets(loaded))
    expect(restored).toEqual(loaded)
  })

  it('restores a pre-accounts key onto the account the migration built from it', () => {
    // What an install upgraded from an older build looks like: the encrypted
    // store still holds the single `aiApiKey`, while settings.json now has
    // accounts whose keys were stripped out.
    const onDisk = stripSettingsSecrets(loaded)
    const restored = applySecrets(onDisk, { p1: { aiApiKey: 'sk-legacy' } })
    expect(restored.profiles[0].ai.accounts[0].apiKey).toBe('sk-legacy')
    expect(restored.profiles[0].ai.apiKey).toBe('sk-legacy')
  })

  it('gives each account its own key rather than sharing one', () => {
    const twoAccounts = withProfiles(
      profile('p1', {
        ai: {
          ...baseAI,
          accounts: [
            { ...baseAI.accounts[0], id: 'work', apiKey: 'sk-work' },
            { ...baseAI.accounts[0], id: 'personal', provider: 'anthropic' as const, apiKey: 'sk-personal' }
          ]
        }
      })
    )
    const secrets = extractSecrets(twoAccounts)
    expect(secrets.p1.aiKeys).toEqual({ work: 'sk-work', personal: 'sk-personal' })
    const restored = applySecrets(stripSettingsSecrets(twoAccounts), secrets)
    expect(restored.profiles[0].ai.accounts.map((a) => a.apiKey)).toEqual(['sk-work', 'sk-personal'])
  })

  it('leaves a profile alone when the store has nothing for it', () => {
    const restored = applySecrets(stripSettingsSecrets(loaded), { p1: { githubToken: 'ghp_secret' } })
    expect(restored.profiles[0].githubToken).toBe('ghp_secret')
    expect(restored.profiles[0].ai.apiKey).toBe('')
    expect(restored.profiles[1].gitlabToken).toBe('')
  })

  it('drops stored secrets for profiles that no longer exist', () => {
    const store = extractSecrets(loaded)
    expect(pruneSecrets(store, ['p1'])).toEqual({ p1: { githubToken: 'ghp_secret', aiKeys: { default: 'sk-secret' } } })
    expect(pruneSecrets(store, [])).toEqual({})
  })

  it('migration keeps plaintext values as the winner over an older store', () => {
    const older = { p1: { githubToken: 'ghp_stale' } }
    const merged = pruneSecrets({ ...older, ...extractSecrets(loaded) }, ['p1', 'p2'])
    expect(merged.p1.githubToken).toBe('ghp_secret')
    expect(merged.p2.gitlabToken).toBe('glpat_secret')
  })

  describe('mergeSecretStores — a save never deletes what it was not given', () => {
    const stored = {
      p1: { githubToken: 'ghp_stored', aiKeys: { default: 'sk-stored' } },
      p2: { gitlabToken: 'glpat_stored' }
    }

    it('keeps every stored credential when the save carries none', () => {
      // The regression: a renderer hydrated before unlock persisting a tab move
      // used to overwrite the whole store with {}, losing the AI key on the
      // next launch — the "add my key again after every update" bug.
      expect(mergeSecretStores(stored, {})).toEqual(stored)
    })

    it('replaces only the credential the save actually carries', () => {
      const merged = mergeSecretStores(stored, { p1: { githubToken: 'ghp_new' } })
      expect(merged.p1.githubToken).toBe('ghp_new')
      expect(merged.p1.aiKeys).toEqual({ default: 'sk-stored' })
      expect(merged.p2.gitlabToken).toBe('glpat_stored')
    })

    it('merges AI keys per account instead of swapping the whole map', () => {
      const merged = mergeSecretStores(stored, { p1: { aiKeys: { work: 'sk-work' } } })
      expect(merged.p1.aiKeys).toEqual({ default: 'sk-stored', work: 'sk-work' })
    })

    it('adds a profile the store has never seen', () => {
      const merged = mergeSecretStores(stored, { p3: { azureToken: 'az_new' } })
      expect(merged.p3.azureToken).toBe('az_new')
      expect(merged.p1).toEqual(stored.p1)
    })
  })
})

describe('hover explain — context window', () => {
  const file = Array.from({ length: 200 }, (_, i) => `line ${i + 1} content`).join('\n')

  it('centres the window on the hovered line', () => {
    const w = buildLineWindow(file, 100, { radius: 5 })
    expect(w.startLine).toBe(95)
    expect(w.endLine).toBe(105)
    expect(w.text.split('\n')).toHaveLength(11)
  })

  it('numbers every line so the model can cite one', () => {
    expect(buildLineWindow(file, 3, { radius: 1 }).text).toBe(
      '2 | line 2 content\n3 | line 3 content\n4 | line 4 content'
    )
  })

  it('clamps at the start and end of the file', () => {
    expect(buildLineWindow(file, 1, { radius: 10 }).startLine).toBe(1)
    expect(buildLineWindow(file, 200, { radius: 10 }).endLine).toBe(200)
    expect(buildLineWindow(file, 999, { radius: 2 }).endLine).toBe(200)
  })

  it('shrinks to the byte budget but always keeps the hovered line', () => {
    const w = buildLineWindow(file, 100, { radius: 50, maxBytes: 120 })
    expect(w.text.length).toBeLessThanOrEqual(120)
    expect(w.startLine).toBeLessThanOrEqual(100)
    expect(w.endLine).toBeGreaterThanOrEqual(100)
    expect(w.text).toContain('100 | line 100 content')
  })

  it('handles a single-line file', () => {
    expect(buildLineWindow('only line', 1)).toEqual({
      startLine: 1,
      endLine: 1,
      numbers: [1],
      text: '1 | only line'
    })
  })
})

describe('hover explain — output validation', () => {
  const window = buildLineWindow(Array.from({ length: 30 }, (_, i) => `line ${i + 1}`).join('\n'), 15, {
    radius: 5
  })

  it('accepts a brief explanation citing lines from the window', () => {
    expect(validateHoverExplain({ summary: 'A helper.', bullets: ['Used twice.'], lines: [10, 20] }, window)).toEqual([])
  })

  it('rejects a citation outside the window', () => {
    const errors = validateHoverExplain({ summary: 'A helper.', lines: [42] }, window)
    expect(errors).toHaveLength(1)
    expect(errors[0]).toContain('between 10 and 20')
  })

  it('rejects an empty summary and an over-long bullet list', () => {
    expect(validateHoverExplain({ summary: '   ' }, window)[0]).toContain('summary')
    expect(validateHoverExplain({ summary: 'x', bullets: ['a', 'b', 'c', 'd'] }, window)[0]).toContain('at most 3')
  })

  it('treats bullets and lines as optional', () => {
    expect(validateHoverExplain({ summary: 'Defined elsewhere.' }, window)).toEqual([])
  })
})

describe('hover explain — which tokens are worth asking about', () => {
  it('accepts identifiers, functions and types', () => {
    expect(isExplainableToken('buildReport', 'hljs-title function_')).toBe(true)
    expect(isExplainableToken('Promise', 'hljs-built_in')).toBe(true)
    expect(isExplainableToken('profile', 'hljs-property')).toBe(true)
  })

  it('skips literals, strings, numbers and comments', () => {
    expect(isExplainableToken('hello', 'hljs-string')).toBe(false)
    expect(isExplainableToken('42', 'hljs-number')).toBe(false)
    expect(isExplainableToken('wire', 'hljs-comment')).toBe(false)
    expect(isExplainableToken('const', 'hljs-keyword')).toBe(false)
  })

  it('allows unhighlighted words — most identifiers get no span at all', () => {
    expect(isExplainableToken('properties')).toBe(true)
    expect(isExplainableToken('_defaultAnalyticsTracker')).toBe(true)
  })

  it('skips bare keywords even when nothing highlighted them', () => {
    expect(isExplainableToken('required')).toBe(false)
    expect(isExplainableToken('final')).toBe(false)
    expect(isExplainableToken('return')).toBe(false)
  })

  it('skips punctuation and tokens too short or too long to be worth a request', () => {
    expect(isExplainableToken('=>', 'hljs-title')).toBe(false)
    expect(isExplainableToken('x', 'hljs-variable')).toBe(false)
    expect(isExplainableToken('a'.repeat(61), 'hljs-variable')).toBe(false)
  })
})

describe('hover explain — the word under the caret', () => {
  // highlight.js leaves most identifiers unwrapped, so the token comes from the
  // character offset, not the markup.
  const line = '  final Map<String, dynamic>? properties,'

  it('finds the identifier straddling the offset', () => {
    expect(identifierAt(line, line.indexOf('properties') + 3)?.text).toBe('properties')
    expect(identifierAt(line, line.indexOf('dynamic'))?.text).toBe('dynamic')
  })

  it('reports the token range so the card can be placed on it', () => {
    const span = identifierAt(line, line.indexOf('properties'))
    expect(line.slice(span!.start, span!.end)).toBe('properties')
  })

  it('claims the word when the caret sits just past its last character', () => {
    expect(identifierAt('foo bar', 3)?.text).toBe('foo')
    expect(identifierAt('foo', 3)?.text).toBe('foo')
  })

  it('handles the first and last character of a line', () => {
    expect(identifierAt('name = 1', 0)?.text).toBe('name')
    expect(identifierAt('x = value', 8)?.text).toBe('value')
  })

  it('returns null when the caret is not on a word', () => {
    expect(identifierAt('a + b', 2)).toBeNull()
    expect(identifierAt('', 0)).toBeNull()
    expect(identifierAt('abc', 99)).toBeNull()
  })

  it('treats $ and _ as part of an identifier', () => {
    expect(identifierAt('const _private$ = 1', 8)?.text).toBe('_private$')
  })
})

describe('hover explain — windows over a sparse diff', () => {
  // A diff view only has the hunks, so the numbering has gaps.
  const hunkLines = [
    { no: 10, text: 'function a() {' },
    { no: 11, text: '  return 1' },
    { no: 12, text: '}' },
    { no: 80, text: 'function b() {' },
    { no: 81, text: '  return 2' }
  ]

  it('keeps the real line numbers, gaps and all', () => {
    const w = buildWindowFromLines(hunkLines, 11, { radius: 1 })
    expect(w.numbers).toEqual([10, 11, 12])
    expect(w.text).toBe('10 | function a() {\n11 |   return 1\n12 | }')
  })

  it('snaps to the nearest line it actually has', () => {
    expect(buildWindowFromLines(hunkLines, 30, { radius: 0 }).numbers).toEqual([12])
    expect(buildWindowFromLines(hunkLines, 70, { radius: 0 }).numbers).toEqual([80])
  })

  it('rejects a citation of a line inside a gap', () => {
    const w = buildWindowFromLines(hunkLines, 11, { radius: 1 })
    expect(validateHoverExplain({ summary: 'x', lines: [12] }, w)).toEqual([])
    expect(validateHoverExplain({ summary: 'x', lines: [40] }, w)[0]).toContain('not a line you were shown')
  })

  it('returns an empty window when there are no lines at all', () => {
    expect(buildWindowFromLines([], 5).text).toBe('')
  })
})

describe('AI contracts — commit messages', () => {
  it('accepts a one-line subject with or without a body', () => {
    expect(validateCommitMessage({ summary: 'feat: add login', description: '' })).toEqual([])
    expect(validateCommitMessage({ summary: 'fix: guard null', description: '- checks the token' })).toEqual([])
  })

  it('rejects an empty or multi-line subject', () => {
    expect(validateCommitMessage({ summary: '  ', description: '' })[0]).toContain('summary')
    expect(validateCommitMessage({ summary: 'one\ntwo', description: '' })[0]).toContain('single line')
  })

  it('rejects prose instead of an object', () => {
    expect(validateCommitMessage('Sure! Here is your commit')[0]).toContain('JSON object')
  })
})

describe('AI contracts — generated config files', () => {
  const requested = ['CLAUDE.md', '.cursor/rules/project.mdc']

  it('accepts the files that were asked for', () => {
    const value = { files: [{ path: 'CLAUDE.md', content: '# Project' }] }
    expect(validateGeneratedFiles(value, requested)).toEqual([])
  })

  it('refuses paths that escape the repo', () => {
    for (const path of ['../../etc/passwd', '/etc/passwd', 'C:\\Windows\\system.ini', 'a/../../b']) {
      const errors = validateGeneratedFiles({ files: [{ path, content: 'x' }] }, requested)
      expect(errors[0], path).toContain('inside the repo')
    }
  })

  it('accepts ordinary nested paths', () => {
    expect(isSafeRepoPath('.cursor/rules/project.mdc')).toBe(true)
    expect(isSafeRepoPath('.git/hooks/pre-commit')).toBe(true)
    expect(isSafeRepoPath('a/..b/c')).toBe(true)
  })

  it('refuses files nobody asked for, and empty content', () => {
    expect(validateGeneratedFiles({ files: [{ path: 'sneaky.sh', content: 'x' }] }, requested)[0]).toContain('was not requested')
    expect(validateGeneratedFiles({ files: [{ path: 'CLAUDE.md', content: '' }] }, requested)[0]).toContain('content')
  })

  it('rejects an empty file list', () => {
    expect(validateGeneratedFiles({ files: [] }, requested)[0]).toContain('empty')
  })
})

describe('AI contracts — smart staging', () => {
  const known = new Set(['src/app.ts', 'package-lock.json'])

  it('accepts a subset of the files it was shown', () => {
    expect(validateSmartStage({ toStage: ['src/app.ts'], reason: 'source only' }, known)).toEqual([])
    expect(validateSmartStage({ toStage: [], reason: 'nothing worth staging' }, known)).toEqual([])
  })

  it('rejects a path that was never offered', () => {
    expect(validateSmartStage({ toStage: ['src/ghost.ts'], reason: '' }, known)[0]).toContain('ghost')
  })
})

describe('AI contracts — themes and palettes', () => {
  const colors = (hex: string): Record<string, string> =>
    Object.fromEntries(APP_THEME_KEYS.map((k) => [k, hex]))

  it('accepts a theme with every colour present and hex', () => {
    expect(validateTheme({ name: 'Dusk', light: colors('#ffffff'), dark: colors('#101010') }, APP_THEME_KEYS)).toEqual([])
  })

  it('names the missing keys and the malformed colours', () => {
    const partial = { ...colors('#ffffff') }
    delete partial.accent
    expect(validateTheme({ name: 'X', light: partial, dark: colors('#101010') }, APP_THEME_KEYS)[0]).toContain('accent')

    const bad = { ...colors('#ffffff'), red: 'crimson' }
    expect(validateTheme({ name: 'X', light: bad, dark: colors('#101010') }, APP_THEME_KEYS)[0]).toContain('red')
  })

  it('requires exactly 8 hex lane colours in a graph palette', () => {
    const eight = Array.from({ length: 8 }, () => '#123456')
    expect(validateGraphPalette({ name: 'Neon', colors: eight })).toEqual([])
    expect(validateGraphPalette({ name: 'Neon', colors: eight.slice(0, 6) })[0]).toContain('exactly 8')
    expect(validateGraphPalette({ name: 'Neon', colors: [...eight.slice(1), 'red'] })[0]).toContain('hex')
  })
})

describe('AI contracts — branch names and PR descriptions', () => {
  it('accepts a conventional branch name', () => {
    expect(validateBranchName({ name: 'feature/CMS-12-add-login' })).toEqual([])
  })

  it('rejects names git would refuse', () => {
    expect(validateBranchName({ name: 'my branch' })[0]).toContain('spaces')
    expect(validateBranchName({ name: 'feature//x' })[0]).toContain('/')
    expect(validateBranchName({ name: 'feature/x.lock' })[0]).toContain('.lock')
    expect(validateBranchName({ name: 'a..b' })[0]).toContain('..')
    expect(validateBranchName({ name: 'feature/¡hola!' })[0]).toContain('may only use')
  })

  it('requires a single-line title and a body for a PR description', () => {
    expect(validatePRDescription({ title: 'Add login', body: '## Changes\n- x' })).toEqual([])
    expect(validatePRDescription({ title: 'a\nb', body: 'x' })[0]).toContain('single line')
    expect(validatePRDescription({ title: 'Add login', body: '' })[0]).toContain('body')
  })
})

describe('AI contracts — resolved merge conflicts', () => {
  it('accepts a clean merged file', () => {
    expect(validateResolvedFile('const a = 1\nconst b = 2\n')).toEqual([])
  })

  it('rejects a result that still has conflict markers', () => {
    const unresolved = 'a\n<<<<<<< HEAD\nb\n=======\nc\n>>>>>>> theirs\n'
    expect(validateResolvedFile(unresolved)[0]).toContain('conflict markers')
  })

  it('rejects an empty result', () => {
    expect(validateResolvedFile('   ')[0]).toContain('empty')
  })
})

describe('AI contracts — suggested artifacts', () => {
  const already = ['CLAUDE.md']

  it('accepts well-formed suggestions', () => {
    const value = {
      suggestions: [{ path: '.editorconfig', description: 'Editor defaults', reason: 'Mixed indentation in the repo' }]
    }
    expect(validateArtifactSuggestions(value, already)).toEqual([])
  })

  it('rejects re-suggesting something already selected', () => {
    const value = { suggestions: [{ path: 'CLAUDE.md', description: 'd', reason: 'r' }] }
    expect(validateArtifactSuggestions(value, already)[0]).toContain('already selected')
  })

  it('rejects escaping paths and missing prose', () => {
    expect(validateArtifactSuggestions({ suggestions: [{ path: '../x', description: 'd', reason: 'r' }] }, already)[0])
      .toContain('inside the repo')
    expect(validateArtifactSuggestions({ suggestions: [{ path: 'a.md', description: '', reason: '' }] }, already))
      .toHaveLength(2)
  })

  it('treats no suggestions as valid', () => {
    expect(validateArtifactSuggestions({ suggestions: [] }, already)).toEqual([])
  })
})

describe('repo wiki — the plan', () => {
  const known = new Set(['README.md', 'src/app.ts', 'src/db.ts', 'src/ui/panel.tsx'])
  const page = (over: Record<string, unknown> = {}): Record<string, unknown> => ({
    slug: 'data-layer',
    title: 'Data layer',
    archetype: 'module',
    scopePaths: ['src/db.ts'],
    ...over
  })
  const overview = page({ slug: 'overview', title: 'Overview', archetype: 'overview', scopePaths: ['README.md'] })

  it('accepts a plan whose pages all cover real files', () => {
    expect(validateWikiPlan({ pages: [overview, page()] }, known)).toEqual([])
  })

  it('rejects a page scoped to a file that is not in the repo', () => {
    const errors = validateWikiPlan({ pages: [overview, page({ scopePaths: ['src/ghost.ts'] })] }, known)
    expect(errors[0]).toContain('src/ghost.ts')
  })

  it('removes unknown scope paths and drops pages with no real evidence left', () => {
    const normalized = sanitizeWikiPlan(
      {
        pages: [
          overview,
          page({ scopePaths: ['src/db.ts', 'src/ghost.ts'] }),
          page({ slug: 'ghosts', scopePaths: ['src/ghost.ts'] })
        ]
      },
      known
    ) as { pages: { slug: string; scopePaths: string[] }[] }

    expect(normalized.pages).toEqual([
      overview,
      page({ scopePaths: ['src/db.ts'] })
    ])
    expect(validateWikiPlan(normalized, known)).toEqual([])
  })

  it('requires exactly one overview page', () => {
    expect(validateWikiPlan({ pages: [page()] }, known)[0]).toContain('overview')
    expect(validateWikiPlan({ pages: [overview, page({ slug: 'o2', archetype: 'overview' })] }, known)[0]).toContain('found 2')
  })

  it('rejects duplicate or non-kebab slugs', () => {
    expect(validateWikiPlan({ pages: [overview, page(), page()] }, known).join(' ')).toContain('used twice')
    expect(validateWikiPlan({ pages: [overview, page({ slug: 'Data Layer' })] }, known)[0]).toContain('kebab-case')
  })

  it('requires non-overview pages to name at least one file', () => {
    expect(validateWikiPlan({ pages: [overview, page({ scopePaths: [] })] }, known)[0]).toContain('at least one file')
  })

  it('caps the number of pages', () => {
    const many = Array.from({ length: 20 }, (_, i) => page({ slug: `page-${i}` }))
    expect(validateWikiPlan({ pages: [overview, ...many] }, known)[0]).toContain('at most 12')
  })

  it('puts the overview first regardless of the order the model used', () => {
    const plan = [
      { slug: 'ui', title: 'UI', archetype: 'module' as const, scopePaths: [] },
      { slug: 'overview', title: 'Overview', archetype: 'overview' as const, scopePaths: [] },
      { slug: 'data', title: 'Data', archetype: 'module' as const, scopePaths: [] }
    ]
    expect(orderPlan(plan).map((p) => p.slug)).toEqual(['overview', 'data', 'ui'])
  })
})

describe('repo wiki — one page', () => {
  const allowed = { paths: new Set(['src/db.ts', 'README.md']), slugs: new Set(['overview', 'ui']) }
  const good = {
    summary: 'How data is read.',
    sections: [{ heading: 'Queries', claims: [{ text: 'Queries go through a pool.', sourcePaths: ['src/db.ts'] }] }],
    related: ['overview']
  }

  it('accepts a page citing only the files it was given', () => {
    expect(validateWikiPage(good, allowed)).toEqual([])
  })

  it('rejects a citation of a file that was not in the pack', () => {
    const bad = { ...good, sections: [{ heading: 'x', claims: [{ text: 'y', sourcePaths: ['src/secret.ts'] }] }] }
    expect(validateWikiPage(bad, allowed)[0]).toContain('src/secret.ts')
  })

  it('rejects an uncited claim rather than letting it through', () => {
    const bad = { ...good, sections: [{ heading: 'x', claims: [{ text: 'trust me', sourcePaths: [] }] }] }
    expect(validateWikiPage(bad, allowed)[0]).toContain('at least one file')
  })

  it('rejects links to pages that do not exist', () => {
    expect(validateWikiPage({ ...good, related: ['ghost'] }, allowed)[0]).toContain('ghost')
  })

  it('caps sections and claims', () => {
    const sections = Array.from({ length: 9 }, () => ({ heading: 'h', claims: [] }))
    expect(validateWikiPage({ ...good, sections }, allowed)[0]).toContain('at most 6')
  })
})

describe('repo wiki — rendering and freshness', () => {
  const page = {
    slug: 'data',
    title: 'Data layer',
    archetype: 'module' as const,
    summary: 'How data is read.',
    sections: [
      {
        heading: 'Queries',
        claims: [
          { text: 'Queries go through a pool.', sourcePaths: ['src/db.ts'] },
          { text: 'Search is separate.', sourcePaths: ['src/db.ts', 'src/search.ts'] }
        ]
      }
    ],
    related: [],
    markdown: ''
  }

  it('writes the markdown itself, citing the paths the model named', () => {
    const md = renderWikiPage(page)
    expect(md).toContain('# Data layer')
    expect(md).toContain('## Queries')
    expect(md).toContain('- Queries go through a pool. — `src/db.ts`')
    expect(md).toContain('`src/db.ts`, `src/search.ts`')
  })

  it('lists every cited file once, sorted', () => {
    expect(pageSources(page)).toEqual(['src/db.ts', 'src/search.ts'])
  })

  it('is current only at the commit it was generated from', () => {
    const stored = { headSha: 'abc', promptVersion: WIKI_PROMPT_VERSION, model: 'gpt-4o-mini' }
    expect(wikiFreshness(stored, { headSha: 'abc', model: 'gpt-4o-mini' })).toBe('current')
    expect(wikiFreshness(stored, { headSha: 'def', model: 'gpt-4o-mini' })).toBe('behind')
  })

  it('is outdated when the prompt version or the model changed', () => {
    expect(wikiFreshness({ headSha: 'abc', promptVersion: 'wiki.v0', model: 'm' }, { headSha: 'abc', model: 'm' })).toBe('outdated')
    expect(wikiFreshness({ headSha: 'abc', promptVersion: WIKI_PROMPT_VERSION, model: 'old' }, { headSha: 'abc', model: 'new' })).toBe('outdated')
    expect(wikiFreshness(null, { headSha: 'abc', model: 'm' })).toBe('outdated')
  })
})

describe('repo wiki — choosing what to read', () => {
  it('skips build output, binaries and lock files', () => {
    for (const path of [
      'node_modules/react/index.js', 'dist/bundle.js', 'src/assets/logo.png',
      'package-lock.json', 'target/debug/app', 'a/vendor/lib.rb', 'app.min.js'
    ]) {
      expect(isReadableSource(path), path).toBe(false)
    }
  })

  it('keeps ordinary source and docs', () => {
    for (const path of ['src/app.ts', 'README.md', 'lib/db/pool.rb', 'Dockerfile']) {
      expect(isReadableSource(path), path).toBe(true)
    }
  })

  it('puts root docs and manifests first, then churn hotspots', () => {
    const paths = ['src/z.ts', 'package.json', 'src/hot.ts', 'README.md', 'src/a/b/c/deep.ts']
    expect(rankPlanFiles(paths, ['src/hot.ts'])).toEqual([
      'README.md',
      'package.json',
      'src/hot.ts',
      'src/z.ts',
      'src/a/b/c/deep.ts'
    ])
  })

  it('drops unreadable files and honours the limit', () => {
    const paths = ['README.md', 'dist/x.js', 'src/a.ts', 'src/b.ts']
    expect(rankPlanFiles(paths, [], 2)).toEqual(['README.md', 'src/a.ts'])
  })
})

describe('repo wiki — packing a page', () => {
  const file = (path: string, size: number): { path: string; content: string } => ({
    path,
    content: 'x'.repeat(size)
  })

  it('clips a long file rather than dropping it', () => {
    const pack = buildPagePack([file('a.ts', 500)], { maxFileBytes: 100 })
    expect(pack.files[0].content).toContain('…(truncated)')
    expect(pack.files[0].content.length).toBeLessThan(200)
  })

  it('drops whole files once the budget is spent, and counts them', () => {
    const pack = buildPagePack([file('a.ts', 80), file('b.ts', 80), file('c.ts', 80)], { maxBytes: 170 })
    expect(pack.files.map((f) => f.path)).toEqual(['a.ts', 'b.ts'])
    expect(pack.dropped).toBe(1)
  })

  it('always keeps the first file even when it alone busts the budget', () => {
    const pack = buildPagePack([file('big.ts', 500)], { maxBytes: 10, maxFileBytes: 500 })
    expect(pack.files).toHaveLength(1)
  })

  it('skips empty files — an unreadable file is not evidence', () => {
    const pack = buildPagePack([{ path: 'a.ts', content: '   ' }, file('b.ts', 10)])
    expect(pack.files.map((f) => f.path)).toEqual(['b.ts'])
    expect(pack.dropped).toBe(1)
  })

  it('labels each file so the model can cite it, and admits what was left out', () => {
    const text = serializePack(buildPagePack([file('a.ts', 10), file('b.ts', 10)], { maxBytes: 15 }))
    expect(text).toContain('--- FILE: a.ts ---')
    expect(text).toContain('1 further file(s) were not included')
  })
})

describe('repo wiki — page titles', () => {
  it('drops the archetype word the icon already shows', () => {
    expect(cleanPageTitle('Database Module')).toBe('Database')
    expect(cleanPageTitle('Release process')).toBe('Release process')
    expect(cleanPageTitle('Commit graph  ')).toBe('Commit graph')
  })

  it('keeps a title that is only the archetype word', () => {
    expect(cleanPageTitle('Overview')).toBe('Overview')
    expect(cleanPageTitle('Reference')).toBe('Reference')
  })
})

describe('repo facts — languages', () => {
  it('maps files to languages by extension and by name', () => {
    expect(languageOf('src/app.tsx')).toBe('TypeScript')
    expect(languageOf('lib/thing.rb')).toBe('Ruby')
    expect(languageOf('Dockerfile')).toBe('Docker')
    expect(languageOf('deploy/Makefile')).toBe('Make')
    expect(languageOf('LICENSE')).toBeNull()
  })

  it('weighs languages by bytes, biggest first', () => {
    const stats = languageBreakdown([
      { path: 'a.ts', size: 700 },
      { path: 'b.ts', size: 300 },
      { path: 'c.py', size: 250 }
    ])
    expect(stats.map((s) => s.language)).toEqual(['TypeScript', 'Python'])
    expect(stats[0]).toMatchObject({ bytes: 1000, files: 2 })
    expect(stats[0].share).toBeCloseTo(0.8)
    expect(stats[1].share).toBeCloseTo(0.2)
  })

  it('leaves config and docs out so fixtures do not read as the language', () => {
    const files = [{ path: 'a.ts', size: 100 }, { path: 'data.json', size: 9000 }, { path: 'README.md', size: 500 }]
    expect(languageBreakdown(files).map((s) => s.language)).toEqual(['TypeScript'])
    expect(languageBreakdown(files, { includeSupporting: true }).map((s) => s.language)).toEqual([
      'JSON',
      'Markdown',
      'TypeScript'
    ])
  })

  it('rolls the tail into one Other slice', () => {
    const stats = languageBreakdown(
      ['ts', 'py', 'rb', 'go', 'rs', 'java', 'php', 'lua', 'zig', 'dart'].map((ext, i) => ({
        path: `f.${ext}`,
        size: 100 - i
      }))
    )
    const top = topLanguages(stats, 3)
    expect(top).toHaveLength(4)
    expect(top[3].language).toBe('Other')
    expect(top[3].files).toBe(7)
  })

  it('handles a repo with nothing countable', () => {
    expect(languageBreakdown([])).toEqual([])
    expect(topLanguages([], 5)).toEqual([])
  })
})

describe('repo facts — manifests', () => {
  it('finds manifests shallowest first', () => {
    expect(findManifests(['src/app.ts', 'web/package.json', 'package.json', 'Cargo.toml'])).toEqual([
      'Cargo.toml',
      'package.json',
      'web/package.json'
    ])
  })

  it('reads npm dependencies, marking dev ones', () => {
    const deps = parseManifest(
      'package.json',
      JSON.stringify({ dependencies: { react: '^18.0.0' }, devDependencies: { vitest: '^2.0.0' } })
    )
    expect(deps).toEqual([
      { name: 'react', version: '^18.0.0', dev: false },
      { name: 'vitest', version: '^2.0.0', dev: true }
    ])
  })

  it('survives a malformed manifest instead of throwing', () => {
    expect(parseManifest('package.json', '{ not json')).toEqual([])
  })

  it('reads Cargo, go.mod, pyproject, requirements, pubspec and Gemfile', () => {
    expect(parseManifest('Cargo.toml', '[dependencies]\nserde = "1.0"\ntokio = { version = "1.35" }\n')).toEqual([
      { name: 'serde', version: '1.0', dev: false },
      { name: 'tokio', version: '1.35', dev: false }
    ])
    expect(parseManifest('go.mod', 'module x\n\nrequire (\n\tgithub.com/foo/bar v1.2.3\n)\n')[0]).toMatchObject({
      name: 'github.com/foo/bar',
      version: 'v1.2.3'
    })
    expect(parseManifest('pyproject.toml', 'dependencies = ["requests>=2.0", "flask"]')).toHaveLength(2)
    expect(parseManifest('requirements.txt', '# comment\nrequests==2.0\n-e .\n')).toEqual([
      { name: 'requests', version: '==2.0', dev: false }
    ])
    expect(parseManifest('pubspec.yaml', 'dependencies:\n  http: ^1.0.0\n  sdk: flutter\n')).toEqual([
      { name: 'http', version: '^1.0.0', dev: false }
    ])
    expect(parseManifest('Gemfile', "source 'x'\ngem 'rails', '7.0'\n")).toEqual([
      { name: 'rails', version: '7.0', dev: false }
    ])
  })
})

describe('repo facts — the model groups, the manifest names', () => {
  const declared = new Set(['react', 'vitest', 'electron'])
  const good = {
    summary: 'A desktop app.',
    groups: [{ name: 'UI', items: [{ dep: 'react', role: 'renders the interface' }] }]
  }

  it('accepts a grouping of declared dependencies', () => {
    expect(validateTechStack(good, declared)).toEqual([])
  })

  it('rejects a package the project does not declare', () => {
    const bad = { ...good, groups: [{ name: 'UI', items: [{ dep: 'vue', role: 'x' }] }] }
    expect(validateTechStack(bad, declared)[0]).toContain('vue')
  })

  it('rejects listing the same dependency twice', () => {
    const twice = {
      ...good,
      groups: [
        { name: 'UI', items: [{ dep: 'react', role: 'a' }] },
        { name: 'Other', items: [{ dep: 'react', role: 'b' }] }
      ]
    }
    expect(validateTechStack(twice, declared)[0]).toContain('appears twice')
  })

  it('requires a role for each entry and caps the groups', () => {
    expect(validateTechStack({ ...good, groups: [{ name: 'UI', items: [{ dep: 'react', role: '' }] }] }, declared)[0])
      .toContain('role')
    const many = Array.from({ length: 9 }, (_, i) => ({ name: `g${i}`, items: [] }))
    expect(validateTechStack({ ...good, groups: many }, declared)[0]).toContain('at most 6')
  })
})

describe('wiki page map layout', () => {
  const pages = [
    { slug: 'overview', title: 'Overview', archetype: 'overview', related: ['data'] },
    { slug: 'data', title: 'Data', archetype: 'module', related: [] },
    { slug: 'ui', title: 'UI', archetype: 'module', related: [] }
  ]

  it('puts the overview in the middle and the rest on a ring', () => {
    const { nodes, width, height } = layoutPageGraph(pages, { width: 400, radius: 100 })
    const centre = nodes.find((n) => n.slug === 'overview')!
    expect(centre.x).toBe(width / 2)
    expect(centre.y).toBe(height / 2)
    for (const slug of ['data', 'ui']) {
      const node = nodes.find((n) => n.slug === slug)!
      const dist = Math.hypot(node.x - centre.x, node.y - centre.y)
      expect(Math.round(dist)).toBe(100)
    }
  })

  it('draws each link once, however both pages phrase it', () => {
    const mutual = [
      { slug: 'a', title: 'A', archetype: 'overview', related: ['b'] },
      { slug: 'b', title: 'B', archetype: 'module', related: ['a'] }
    ]
    expect(layoutPageGraph(mutual).edges).toHaveLength(1)
  })

  it('drops links to pages that are not in the wiki', () => {
    const dangling = [
      { slug: 'a', title: 'A', archetype: 'overview', related: ['ghost'] },
      { slug: 'b', title: 'B', archetype: 'module', related: [] }
    ]
    const { edges } = layoutPageGraph(dangling)
    expect(edges.every((e) => e.to !== 'ghost' && e.from !== 'ghost')).toBe(true)
  })

  it('still connects a page nobody linked to', () => {
    const { edges } = layoutPageGraph(pages)
    expect(edges.some((e) => e.from === 'ui' || e.to === 'ui')).toBe(true)
  })
})

describe('import graph — reading imports out of source', () => {
  it('reads every JS/TS import form', () => {
    const src = `
import { a } from './a'
import b from "../b"
import './side-effect'
export { c } from './c'
const d = require('./d')
const e = await import('./e')
`
    expect(extractImports('src/x.ts', src).sort()).toEqual(
      ['../b', './a', './c', './d', './e', './side-effect'].sort()
    )
  })

  it('ignores imports inside comments', () => {
    const src = "// import { x } from './commented'\n/* import './block' */\nimport { y } from './real'"
    expect(extractImports('src/x.ts', src)).toEqual(['./real'])
  })

  it('reads Python, Go, Rust, Dart and Ruby', () => {
    expect(extractImports('app.py', 'from .models import User\nimport os')).toEqual(['.models', 'os'])
    expect(extractImports('main.go', 'import "example.com/x/y"')).toContain('example.com/x/y')
    expect(extractImports('lib.rs', 'use crate::db::pool;\nmod helpers;')).toEqual(['crate::db::pool', 'helpers'])
    expect(extractImports('main.dart', "import 'package:http/http.dart';")).toEqual(['package:http/http.dart'])
    expect(extractImports('app.rb', "require_relative 'thing'")).toEqual(['thing'])
  })

  it('returns nothing for a language it does not parse', () => {
    expect(extractImports('README.md', 'import this')).toEqual([])
  })
})

describe('import graph — resolving to real files', () => {
  const files = new Set([
    'src/app.ts',
    'src/db/pool.ts',
    'src/db/index.ts',
    'src/ui/panel.tsx',
    'app/models/user.py',
    'app/__init__.py'
  ])

  it('resolves relative paths, adding the extension', () => {
    expect(resolveImport('src/app.ts', './db/pool', files)).toBe('src/db/pool.ts')
    expect(resolveImport('src/ui/panel.tsx', '../db/pool', files)).toBe('src/db/pool.ts')
  })

  it('resolves a folder to its index file', () => {
    expect(resolveImport('src/app.ts', './db', files)).toBe('src/db/index.ts')
  })

  it('resolves root aliases', () => {
    expect(resolveImport('src/ui/panel.tsx', '@/db/pool', files)).toBe('src/db/pool.ts')
  })

  it('resolves dotted Python modules', () => {
    expect(resolveImport('app/main.py', 'app.models.user', files)).toBe('app/models/user.py')
  })

  it('returns null for packages outside the repo', () => {
    expect(resolveImport('src/app.ts', 'react', files)).toBeNull()
    expect(resolveImport('main.go', 'fmt', files)).toBeNull()
    expect(resolveImport('src/app.ts', './nope', files)).toBeNull()
  })
})

describe('import graph — folders, not files', () => {
  const repo = [
    { path: 'src/ui/panel.tsx', content: "import { query } from '../db/pool'\nimport './styles'" },
    { path: 'src/ui/styles.ts', content: '' },
    { path: 'src/db/pool.ts', content: "import { log } from '../util/log'" },
    { path: 'src/util/log.ts', content: '' },
    { path: 'src/app.ts', content: "import { Panel } from './ui/panel'\nimport react from 'react'" }
  ]

  it('aggregates file imports into folder edges, with direction', () => {
    const graph = buildImportGraph(repo, { depth: 2 })
    const edge = (from: string, to: string): number =>
      graph.edges.find((e) => e.from === from && e.to === to)?.count ?? 0
    expect(edge('src/ui', 'src/db')).toBe(1)
    expect(edge('src/db', 'src/util')).toBe(1)
    expect(edge('src', 'src/ui')).toBe(1)
    expect(edge('src/db', 'src/ui')).toBe(0)
  })

  it('drops imports within the same folder', () => {
    const graph = buildImportGraph(repo, { depth: 2 })
    expect(graph.edges.some((e) => e.from === e.to)).toBe(false)
  })

  it('counts what pointed outside the repo separately', () => {
    const graph = buildImportGraph(repo, { depth: 2 })
    expect(graph.resolved).toBe(4)
    expect(graph.external).toBe(1)
  })

  it('rolls folders up as depth shrinks', () => {
    const graph = buildImportGraph(repo, { depth: 1 })
    expect(graph.nodes.every((n) => !n.id.includes('/'))).toBe(true)
  })

  it('keeps the busiest edges and reports the rest', () => {
    const graph = buildImportGraph(repo, { depth: 2, maxEdges: 1 })
    expect(graph.edges).toHaveLength(1)
    expect(graph.omittedEdges).toBe(2)
  })

  it('names entry points and the folders everything leans on', () => {
    const graph = buildImportGraph(repo, { depth: 2 })
    expect(entryPoints(graph)).toContain('src')
    expect(foundations(graph, 1)).toHaveLength(1)
  })
})

describe('import graph — arc layout', () => {
  const nodes = [{ id: 'a', weight: 3 }, { id: 'b', weight: 2 }, { id: 'c', weight: 1 }]
  const edges = [{ from: 'a', to: 'b', count: 2 }]

  it('places every node on the circle', () => {
    const layout = layoutArcGraph(nodes, edges, { size: 400 })
    for (const node of layout.nodes) {
      const dist = Math.hypot(node.x - 200, node.y - 200)
      expect(Math.round(dist)).toBe(Math.round(layout.radius))
    }
  })

  it('draws a curve between the two ends of each edge', () => {
    const layout = layoutArcGraph(nodes, edges)
    expect(layout.edges).toHaveLength(1)
    expect(layout.edges[0].path).toMatch(/^M [\d.]+ [\d.]+ Q [\d.]+ [\d.]+ [\d.]+ [\d.]+$/)
  })

  it('skips edges whose ends are missing or identical', () => {
    expect(layoutArcGraph(nodes, [{ from: 'a', to: 'ghost', count: 1 }]).edges).toHaveLength(0)
    expect(layoutArcGraph(nodes, [{ from: 'a', to: 'a', count: 1 }]).edges).toHaveLength(0)
  })
})

describe('import graph — choosing the folder depth', () => {
  const links = [
    { from: 'src/renderer/src/components/A.tsx', to: 'src/renderer/src/stores/ui.ts' },
    { from: 'src/renderer/src/components/B.tsx', to: 'src/shared/types.ts' },
    { from: 'src/main/git.ts', to: 'src/shared/types.ts' }
  ]

  it('cuts deep enough to separate sibling folders', () => {
    // depth 1 collapses everything into "src"; depth 4 keeps components apart.
    expect(pickDepth(links, 14)).toBe(4)
  })

  it('backs off when a deep cut would make too many nodes', () => {
    expect(pickDepth(links, 3)).toBeLessThan(4)
  })

  it('survives a repo with no internal links at all', () => {
    expect(pickDepth([], 14)).toBe(1)
  })
})

describe('import graph — readable labels', () => {
  it('drops the prefix every folder shares', () => {
    const ids = ['desktop/app/src/ui', 'desktop/app/src/lib', 'desktop/app/test/e2e']
    expect(commonPrefix(ids)).toBe('desktop/app/')
    expect(shortLabel('desktop/app/src/ui', 'desktop/app/')).toBe('src/ui')
  })

  it('keeps the whole id when folders share nothing', () => {
    expect(commonPrefix(['src/main', 'test'])).toBe('')
    expect(commonPrefix(['src/main'])).toBe('')
  })

  it('never eats the last segment, even if all paths are identical up to it', () => {
    expect(commonPrefix(['src/a', 'src/b'])).toBe('src/')
    expect(shortLabel('src/a', 'src/')).toBe('a')
  })

  it('truncates from the front so the distinguishing tail survives', () => {
    const label = shortLabel('a/very/deeply/nested/components/panel', '', 20)
    expect(label.length).toBeLessThanOrEqual(22)
    expect(label.endsWith('panel')).toBe(true)
    expect(label.startsWith('…/')).toBe(true)
  })
})

describe('import graph — layering', () => {
  const nodes = [
    { id: 'ui', files: 3, in: 0, out: 2 },
    { id: 'db', files: 2, in: 1, out: 1 },
    { id: 'util', files: 1, in: 2, out: 0 }
  ]
  const edges = [
    { from: 'ui', to: 'db', count: 2 },
    { from: 'ui', to: 'util', count: 1 },
    { from: 'db', to: 'util', count: 1 }
  ]

  it('puts foundations at layer 0 and dependents above', () => {
    const layers = layerNodes(nodes, edges)
    expect(layers.get('util')).toBe(0)
    expect(layers.get('db')).toBe(1)
    expect(layers.get('ui')).toBe(2)
  })

  it('terminates on a circular dependency', () => {
    const cyclic = [{ id: 'a', files: 1, in: 1, out: 1 }, { id: 'b', files: 1, in: 1, out: 1 }]
    const loop = [{ from: 'a', to: 'b', count: 1 }, { from: 'b', to: 'a', count: 1 }]
    const layers = layerNodes(cyclic, loop)
    expect(layers.size).toBe(2)
  })

  it('lays layers out top to bottom, foundations last', () => {
    const layers = layerNodes(nodes, edges)
    const layout = layoutLayeredGraph(
      nodes.map((n) => ({ ...n, label: n.id, layer: layers.get(n.id) ?? 0 })),
      edges
    )
    const y = (id: string): number => layout.nodes.find((n) => n.id === id)!.y
    expect(y('ui')).toBeLessThan(y('db'))
    expect(y('db')).toBeLessThan(y('util'))
    expect(layout.edges).toHaveLength(3)
  })
})

describe('repo facts — signal over scaffolding', () => {
  const deps = (...names: string[]): { name: string; version: string; dev: boolean }[] =>
    names.map((name) => ({ name, version: '1.0.0', dev: false }))

  it('drops type stubs, loaders and lint plugins', () => {
    for (const name of ['@types/node', 'ts-loader', 'eslint-plugin-react', 'prettier', '@babel/core', 'tslib']) {
      expect(isNoiseDependency(name), name).toBe(true)
    }
    for (const name of ['react', 'electron', 'tailwindcss', 'go-sqlite3']) {
      expect(isNoiseDependency(name), name).toBe(false)
    }
  })

  it('folds away sub-packages implied by their framework', () => {
    const kept = meaningfulDependencies(deps('react', 'react-dom', 'vue-router')).map((d) => d.name)
    expect(kept).toEqual(['react', 'vue-router']) // vue isn't here, so its router stands alone
  })

  it('recognises frameworks and gives each a badge', () => {
    const hits = detectFrameworks(deps('next', 'react', 'tailwindcss', 'left-pad'))
    expect(hits.map((h) => h.label)).toEqual(['Next.js', 'React', 'Tailwind'])
    expect(hits[0].badge).toBeTruthy()
    expect(hits[0].kind).toBe('framework')
  })

  it('reports a framework once, whichever package revealed it', () => {
    expect(detectFrameworks(deps('react', 'react')).map((h) => h.label)).toEqual(['React'])
  })
})

// ─── Merge conflict picking (src/renderer/src/lib/conflict.ts) ───────────────

import {
  assemble,
  lineKey,
  mergePicks,
  parseHunks,
  reconcileOutput,
  sideFullyPicked,
  sidePartlyPicked,
  toggleSideEverywhere,
  toggleSideInHunk
} from '../src/renderer/src/lib/conflict'

const CONFLICTED = [
  'top context',
  '<<<<<<< HEAD',
  'ours one',
  'ours two',
  '=======',
  'theirs one',
  '>>>>>>> feature',
  'middle',
  '<<<<<<< HEAD',
  'ours three',
  '=======',
  'theirs two',
  '>>>>>>> feature',
  'bottom context'
].join('\n')

describe('conflict marker parsing', () => {
  it('splits every hunk and reconstructs both whole files', () => {
    const { hunks, oursContent, theirsContent } = parseHunks(CONFLICTED)
    expect(hunks.length).toBe(2)
    expect(hunks[0].ours).toEqual(['ours one', 'ours two'])
    expect(hunks[0].theirs).toEqual(['theirs one'])
    expect(hunks[0].oursLabel).toBe('HEAD')
    expect(hunks[0].theirsLabel).toBe('feature')
    expect(oursContent.split('\n')).toEqual([
      'top context',
      'ours one',
      'ours two',
      'middle',
      'ours three',
      'bottom context'
    ])
    expect(theirsContent.split('\n')).toEqual([
      'top context',
      'theirs one',
      'middle',
      'theirs two',
      'bottom context'
    ])
    // Side line indices must point at the reconstructed files.
    expect(hunks[1].oursStart).toBe(4)
    expect(hunks[1].theirsStart).toBe(3)
  })

  it('skips the diff3 base section', () => {
    const { hunks } = parseHunks(
      ['<<<<<<< HEAD', 'mine', '||||||| base', 'original', '=======', 'yours', '>>>>>>> other'].join('\n')
    )
    expect(hunks[0].ours).toEqual(['mine'])
    expect(hunks[0].theirs).toEqual(['yours'])
  })

  it('finds no hunks in a clean file', () => {
    expect(parseHunks('just\nsome\nlines').hunks).toEqual([])
  })
})

describe('conflict output assembly', () => {
  const { hunks, oursContent } = parseHunks(CONFLICTED)

  it('drops every conflict body when nothing is picked, keeping context', () => {
    const { text } = assemble(hunks, oursContent, new Set())
    expect(text.split('\n')).toEqual(['top context', 'middle', 'bottom context'])
  })

  it('emits ours before theirs when both sides of a chunk are taken', () => {
    const both = new Set([
      lineKey(0, 'ours', 0),
      lineKey(0, 'ours', 1),
      lineKey(0, 'theirs', 0)
    ])
    const { text } = assemble(hunks, oursContent, both)
    expect(text.split('\n')).toEqual([
      'top context',
      'ours one',
      'ours two',
      'theirs one',
      'middle',
      'bottom context'
    ])
  })

  it('tags each output line with the side it came from', () => {
    const both = new Set([lineKey(0, 'ours', 0), lineKey(0, 'ours', 1), lineKey(0, 'theirs', 0)])
    const { text, origins } = assemble(hunks, oursContent, both)
    expect(origins.length).toBe(text.split('\n').length)
    expect(origins.map((o) => (o ? `${o.side}${o.hunk}` : '.'))).toEqual([
      '.',
      'ours0',
      'ours0',
      'theirs0',
      '.',
      '.'
    ])
    // The per-side line index is what "remove this line from the output" unpicks.
    expect(origins[2]).toEqual({ side: 'ours', hunk: 0, line: 1 })
    expect(lineKey(origins[2]!.hunk, origins[2]!.side, origins[2]!.line)).toBe(lineKey(0, 'ours', 1))
  })

  it('reports the output line each hunk landed on', () => {
    const all = toggleSideEverywhere(hunks, 'ours', new Set(), true)
    const { text, starts } = assemble(hunks, oursContent, all)
    const lines = text.split('\n')
    expect(lines[starts[0]]).toBe('ours one')
    expect(lines[starts[1]]).toBe('ours three')
  })
})

describe('conflict output reconciliation', () => {
  const { hunks, oursContent } = parseHunks(CONFLICTED)
  const picked = toggleSideEverywhere(hunks, 'ours', new Set(), true)
  const base = assemble(hunks, oursContent, picked)
  const mark = (m: ReturnType<typeof reconcileOutput>[number]): string =>
    m === 'edited' ? 'E' : m ? (m.side === 'ours' ? 'A' : 'B') : '.'

  it('keeps every attribution while the text is untouched', () => {
    expect(reconcileOutput(base.text, base.origins, base.text).map(mark)).toEqual(['.', 'A', 'A', '.', 'A', '.'])
  })

  it('flags an inserted line and keeps the rest attributed', () => {
    const lines = base.text.split('\n')
    lines.splice(2, 0, 'typed by hand')
    expect(reconcileOutput(base.text, base.origins, lines.join('\n')).map(mark)).toEqual([
      '.',
      'A',
      'E',
      'A',
      '.',
      'A',
      '.'
    ])
  })

  it('flags a rewritten line without disturbing its neighbours', () => {
    const lines = base.text.split('\n')
    lines[1] = 'ours one, but edited'
    expect(reconcileOutput(base.text, base.origins, lines.join('\n')).map(mark)).toEqual([
      '.',
      'E',
      'A',
      '.',
      'A',
      '.'
    ])
  })

  it('survives edits at both ends and in the middle', () => {
    const lines = base.text.split('\n')
    lines[0] = 'new top'
    lines[3] = 'new middle'
    lines[lines.length - 1] = 'new bottom'
    expect(reconcileOutput(base.text, base.origins, lines.join('\n')).map(mark)).toEqual([
      'E',
      'A',
      'A',
      'E',
      'A',
      'E'
    ])
  })

  it('treats a wholesale replacement (e.g. an AI proposal) as all edited', () => {
    expect(reconcileOutput(base.text, base.origins, 'one\ntwo').map(mark)).toEqual(['E', 'E'])
  })

  it('returns one mark per current line, whatever the edit', () => {
    for (const text of ['', 'x', base.text + '\n\n\n', base.text.split('\n').slice(0, 2).join('\n')]) {
      expect(reconcileOutput(base.text, base.origins, text).length).toBe(text.split('\n').length)
    }
  })
})

describe('conflict pick changes keep hand edits', () => {
  const { hunks, oursContent } = parseHunks(CONFLICTED)
  const pick = (...keys: string[]): Set<string> => new Set(keys)
  const A0 = [lineKey(0, 'ours', 0), lineKey(0, 'ours', 1)]
  const B0 = [lineKey(0, 'theirs', 0)]
  const A1 = [lineKey(1, 'ours', 0)]

  it('passes the fresh output straight through when nothing was typed', () => {
    const prev = assemble(hunks, oursContent, pick())
    const next = assemble(hunks, oursContent, pick(...A0))
    expect(mergePicks(prev, prev.text, next)).toBe(next.text)
  })

  it('keeps a typed line when another chunk is picked afterwards', () => {
    const prev = assemble(hunks, oursContent, pick(...A0))
    const typed = prev.text.replace('middle', 'middle\ntyped by hand')
    const next = assemble(hunks, oursContent, pick(...A0, ...A1))
    expect(mergePicks(prev, typed, next).split('\n')).toEqual([
      'top context',
      'ours one',
      'ours two',
      'middle',
      'typed by hand',
      'ours three', // newly picked, lands in its own slot
      'bottom context'
    ])
  })

  it('keeps typed lines when a side is unpicked', () => {
    const prev = assemble(hunks, oursContent, pick(...A0))
    const typed = prev.text.replace('ours two', 'ours two\ntyped by hand')
    const next = assemble(hunks, oursContent, pick())
    expect(mergePicks(prev, typed, next).split('\n')).toEqual([
      'top context',
      'typed by hand',
      'middle',
      'bottom context'
    ])
  })

  it('keeps a line typed at the very top', () => {
    const prev = assemble(hunks, oursContent, pick())
    const typed = `header\n${prev.text}`
    const next = assemble(hunks, oursContent, pick(...B0))
    expect(mergePicks(prev, typed, next).split('\n')).toEqual([
      'header',
      'top context',
      'theirs one',
      'middle',
      'bottom context'
    ])
  })

  it('does not resurrect a line the user deleted or rewrote', () => {
    const prev = assemble(hunks, oursContent, pick(...A0))
    const rewritten = prev.text.replace('ours one', 'ours one, my way')
    // Picking the other side of the same chunk must not bring 'ours one' back.
    const next = assemble(hunks, oursContent, pick(...A0, ...B0))
    const out = mergePicks(prev, rewritten, next).split('\n')
    expect(out).toContain('ours one, my way')
    expect(out).not.toContain('ours one')
    expect(out).toContain('theirs one')
  })
})

describe('conflict side selection', () => {
  const { hunks } = parseHunks(CONFLICTED)

  it('takes a whole side across every chunk, and can drop it again', () => {
    const ours = toggleSideEverywhere(hunks, 'ours', new Set(), true)
    expect(sideFullyPicked(hunks, 'ours', ours)).toBe(true)
    expect(sidePartlyPicked(hunks, 'theirs', ours)).toBe(false)
    expect(sideFullyPicked(hunks, 'ours', toggleSideEverywhere(hunks, 'ours', ours, false))).toBe(false)
  })

  it('keeps both sides selectable at once', () => {
    const both = toggleSideEverywhere(hunks, 'theirs', toggleSideEverywhere(hunks, 'ours', new Set(), true), true)
    expect(sideFullyPicked(hunks, 'ours', both)).toBe(true)
    expect(sideFullyPicked(hunks, 'theirs', both)).toBe(true)
  })

  it('toggles one chunk without touching the other side or the other chunk', () => {
    const one = toggleSideInHunk(hunks[0], 'ours', new Set())
    expect(one.has(lineKey(0, 'ours', 0))).toBe(true)
    expect(one.has(lineKey(0, 'ours', 1))).toBe(true)
    expect(one.has(lineKey(1, 'ours', 0))).toBe(false)
    expect(one.has(lineKey(0, 'theirs', 0))).toBe(false)
    expect(sidePartlyPicked(hunks, 'ours', one)).toBe(true)
    expect(sideFullyPicked(hunks, 'ours', one)).toBe(false)
    // Toggling the same chunk again clears it.
    expect(toggleSideInHunk(hunks[0], 'ours', one).size).toBe(0)
  })

  it('treats an empty selection as nothing picked', () => {
    expect(sideFullyPicked(hunks, 'ours', new Set())).toBe(false)
    expect(sidePartlyPicked(hunks, 'ours', new Set())).toBe(false)
    expect(sideFullyPicked([], 'ours', new Set())).toBe(false)
  })
})

describe('group folders — nesting repositories inside a group tab', () => {
  const repos: RepoRef[] = [
    { path: '/r/api', name: 'api' },
    { path: '/r/web', name: 'web' },
    { path: '/r/docs', name: 'docs' },
    { path: '/r/infra', name: 'infra' }
  ]
  // backend ─ deep ─ deeper, plus a sibling docs folder.
  const tree = (): RepoFolder[] => [
    {
      id: 'backend',
      name: 'Backend',
      paths: ['/r/api'],
      folders: [
        { id: 'deep', name: 'Deep', paths: ['/r/infra'], folders: [{ id: 'deeper', name: 'Deeper', paths: [], folders: [] }] }
      ]
    },
    { id: 'docs', name: 'Docs', paths: ['/r/docs'], folders: [] }
  ]

  it('walks the tree depth-first with parent and depth', () => {
    expect(flattenFolders(tree()).map((x) => [x.folder.id, x.parentId, x.depth])).toEqual([
      ['backend', null, 0],
      ['deep', 'backend', 1],
      ['deeper', 'deep', 2],
      ['docs', null, 0]
    ])
  })

  it('nests without a depth limit', () => {
    let folders = tree()
    for (let i = 0; i < 20; i++) {
      folders = insertFolder(folders, i === 0 ? 'deeper' : `n${i - 1}`, {
        id: `n${i}`,
        name: `n${i}`,
        paths: [],
        folders: []
      })
    }
    const flat = flattenFolders(folders)
    expect(flat.find((x) => x.folder.id === 'n19')?.depth).toBe(22)
    expect(findFolder(folders, 'n19')?.name).toBe('n19')
  })

  it('shows unfiled repos at the group root and filed ones only in their folder', () => {
    expect(rootRepos(repos, tree()).map((r) => r.name)).toEqual(['web'])
    expect(folderPaths(tree()).sort()).toEqual(['/r/api', '/r/docs', '/r/infra'])
    expect(folderRepos(findFolder(tree(), 'deep')!, repos).map((r) => r.name)).toEqual(['infra'])
  })

  it('counts a folder including everything nested under it', () => {
    expect(folderCount(findFolder(tree(), 'backend')!)).toBe(2)
    expect(subtreePaths(findFolder(tree(), 'backend')!).sort()).toEqual(['/r/api', '/r/infra'])
  })

  it('files a repo into a folder, removing it from wherever it was', () => {
    const moved = movePathToFolder(tree(), '/r/api', 'docs')
    expect(findFolder(moved, 'backend')!.paths).toEqual([])
    expect(findFolder(moved, 'docs')!.paths).toEqual(['/r/docs', '/r/api'])
    expect(rootRepos(repos, moved).map((r) => r.name)).toEqual(['web'])
  })

  it('honours the insert position inside a folder and never files a repo twice', () => {
    const filed = movePathToFolder(movePathToFolder(tree(), '/r/web', 'docs'), '/r/api', 'docs', '/r/docs')
    expect(findFolder(filed, 'docs')!.paths).toEqual(['/r/api', '/r/docs', '/r/web'])
    const again = movePathToFolder(filed, '/r/web', 'docs', '/r/api')
    expect(findFolder(again, 'docs')!.paths).toEqual(['/r/web', '/r/api', '/r/docs'])
  })

  it('sends a repo back to the group root', () => {
    const out = movePathToFolder(tree(), '/r/api', null)
    expect(folderPaths(out)).not.toContain('/r/api')
    expect(rootRepos(repos, out).map((r) => r.name)).toEqual(['api', 'web'])
  })

  it('reorders a repo inside the folder that holds it', () => {
    const filled = movePathToFolder(tree(), '/r/web', 'backend')
    expect(findFolder(filled, 'backend')!.paths).toEqual(['/r/api', '/r/web'])
    expect(findFolder(reorderInFolder(filled, '/r/web', '/r/api'), 'backend')!.paths).toEqual(['/r/web', '/r/api'])
    expect(findFolder(reorderInFolder(filled, '/r/api', null), 'backend')!.paths).toEqual(['/r/web', '/r/api'])
  })

  it('re-parents a folder with its whole subtree', () => {
    const moved = moveFolder(tree(), 'backend', 'docs')
    expect(flattenFolders(moved).map((x) => x.folder.id)).toEqual(['docs', 'backend', 'deep', 'deeper'])
    expect(findFolder(moved, 'deep')!.paths).toEqual(['/r/infra'])
  })

  it('refuses to move a folder into itself or its own subtree', () => {
    expect(isSelfOrDescendant(tree(), 'backend', 'deeper')).toBe(true)
    expect(isSelfOrDescendant(tree(), 'docs', 'deep')).toBe(false)
    expect(moveFolder(tree(), 'backend', 'deeper')).toEqual(tree())
    expect(moveFolder(tree(), 'backend', 'backend')).toEqual(tree())
  })

  it('deleting a folder lifts its repos and subfolders to the parent', () => {
    const gone = deleteFolder(tree(), 'deep')
    expect(findFolder(gone, 'deep')).toBeNull()
    expect(findFolder(gone, 'backend')!.paths).toEqual(['/r/api', '/r/infra'])
    expect(findFolder(gone, 'deeper')).not.toBeNull()
  })

  it('deleting a top-level folder returns its repos to the group root', () => {
    const gone = deleteFolder(tree(), 'backend')
    expect(rootRepos(repos, gone).map((r) => r.name).sort()).toEqual(['api', 'web'])
    expect(findFolder(gone, 'deep')).not.toBeNull()
  })

  it('prunes repos that left the group, and duplicate filings', () => {
    const stale = pruneFolders(tree(), [{ path: '/r/api', name: 'api' }])
    expect(folderPaths(stale)).toEqual(['/r/api'])
    const dupe: RepoFolder[] = [
      { id: 'a', name: 'A', paths: ['/r/api'], folders: [] },
      { id: 'b', name: 'B', paths: ['/r/api'], folders: [] }
    ]
    expect(folderPaths(pruneFolders(dupe, repos))).toEqual(['/r/api'])
  })

  it('labels a folder with its full trail', () => {
    expect(folderTrail(tree(), 'deeper')).toBe('Backend / Deep / Deeper')
    expect(folderTrail(tree(), 'docs')).toBe('Docs')
  })

  it('detaching a path that is not filed anywhere leaves the tree alone', () => {
    expect(detachPath(tree(), '/r/web')).toEqual(tree())
    expect(updateFolder(tree(), 'nope', (f) => ({ ...f, name: 'x' }))).toEqual(tree())
  })
})

describe('repo wiki — exporting to the repo', () => {
  const wiki = {
    headSha: 'abc1234567',
    generatedAt: Date.UTC(2026, 0, 15),
    model: 'gpt-4o-mini',
    promptVersion: WIKI_PROMPT_VERSION,
    stack: null,
    pages: [
      {
        slug: 'overview',
        title: 'Overview',
        archetype: 'overview' as const,
        summary: 'What this is.',
        sections: [],
        related: ['data'],
        markdown: '# Overview\n\nWhat this is.\n'
      },
      {
        slug: 'data',
        title: 'Data layer',
        archetype: 'module' as const,
        summary: 'How data is read.',
        sections: [],
        related: [],
        markdown: '# Data layer\n\nHow data is read.\n'
      }
    ]
  }

  it('writes an index plus one file per page, under docs/wiki', () => {
    const files = wikiExportFiles(wiki, 'gitcito')
    expect(files.map((f) => f.path)).toEqual([
      'docs/wiki/README.md',
      'docs/wiki/overview.md',
      'docs/wiki/data.md'
    ])
  })

  it('links every page from the index, with its summary', () => {
    const [index] = wikiExportFiles(wiki, 'gitcito')
    expect(index.content).toContain('# gitcito wiki')
    expect(index.content).toContain('- [Data layer](data.md) — How data is read.')
  })

  it('stamps each file with the commit it came from', () => {
    for (const file of wikiExportFiles(wiki, 'gitcito')) {
      expect(file.content).toContain('abc1234')
      expect(file.content).toContain('Generated by Gitcito')
    }
  })

  it('turns related pages into links, and back to the index', () => {
    const overview = wikiExportFiles(wiki, 'gitcito').find((f) => f.path.endsWith('overview.md'))!
    expect(overview.content).toContain('## See also')
    expect(overview.content).toContain('- [Data layer](data.md)')
    expect(overview.content).toContain('[← Index](README.md)')
  })

  it('leaves out the See also section when a page links nowhere', () => {
    const data = wikiExportFiles(wiki, 'gitcito').find((f) => f.path.endsWith('data.md'))!
    expect(data.content).not.toContain('## See also')
  })

  it('only ever writes paths inside the repo', () => {
    for (const file of wikiExportFiles(wiki, 'gitcito')) {
      expect(isSafeRepoPath(file.path)).toBe(true)
    }
  })
})

describe('file list keyboard navigation', () => {
  const tree: NavNode[] = [
    {
      path: 'src',
      children: [
        { path: 'src/a.ts', children: [], file: {} },
        {
          path: 'src/lib',
          children: [{ path: 'src/lib/b.ts', children: [], file: {} }]
        }
      ]
    },
    { path: 'README.md', children: [], file: {} }
  ]

  it('lists visible files depth-first', () => {
    expect(visiblePaths(tree, new Set())).toEqual(['src/a.ts', 'src/lib/b.ts', 'README.md'])
  })

  it('skips the subtree of a collapsed folder', () => {
    expect(visiblePaths(tree, new Set(['src/lib']))).toEqual(['src/a.ts', 'README.md'])
    expect(visiblePaths(tree, new Set(['src']))).toEqual(['README.md'])
  })

  it('steps down and up one row', () => {
    const order = ['a', 'b', 'c']
    expect(stepPath(order, 'a', 1)).toBe('b')
    expect(stepPath(order, 'c', -1)).toBe('b')
  })

  it('enters at the top going down, at the bottom going up', () => {
    const order = ['a', 'b', 'c']
    expect(stepPath(order, null, 1)).toBe('a')
    expect(stepPath(order, null, -1)).toBe('c')
    // A file selected in some other list is not an anchor here either.
    expect(stepPath(order, 'zz', 1)).toBe('a')
  })

  it('stops at both ends instead of wrapping', () => {
    const order = ['a', 'b', 'c']
    expect(stepPath(order, 'c', 1)).toBeNull()
    expect(stepPath(order, 'a', -1)).toBeNull()
  })

  it('does nothing on an empty list', () => {
    expect(stepPath([], null, 1)).toBeNull()
  })
})

describe('merge-tree output parsing (conflict radar)', () => {
  const NUL = '\0'

  it('reads a clean merge from batch output', () => {
    const out = ['1', 'aaa111', ''].join(NUL) + NUL
    expect(parseMergeTreeStdin(out)).toEqual([{ status: 'clean', tree: 'aaa111', files: [], message: '' }])
  })

  it('reads conflicting paths and messages from batch output', () => {
    const out =
      ['0', 'bbb222', 'f.txt', '', '1', 'f.txt', 'CONFLICT (content)', 'CONFLICT (content): Merge conflict in f.txt\n', ''].join(NUL) +
      NUL
    expect(parseMergeTreeStdin(out)).toEqual([
      {
        status: 'conflict',
        tree: 'bbb222',
        files: ['f.txt'],
        message: 'CONFLICT (content): Merge conflict in f.txt'
      }
    ])
  })

  it('keeps records in input order so they align with the refs asked for', () => {
    const clean = ['1', 'aaa', ''].join(NUL) + NUL
    const conflict = ['0', 'bbb', 'x.txt', 'y.txt', '', ''].join(NUL) + NUL
    const recs = parseMergeTreeStdin(clean + conflict + clean)
    expect(recs.map((r) => r.status)).toEqual(['clean', 'conflict', 'clean'])
    expect(recs[1].files).toEqual(['x.txt', 'y.txt'])
  })

  it('stops cleanly when git aborts the batch mid-stream', () => {
    // Only the first merge made it out before a fatal error killed the run —
    // the caller retries the rest one at a time.
    const recs = parseMergeTreeStdin(['1', 'aaa', ''].join(NUL) + NUL)
    expect(recs).toHaveLength(1)
  })

  it('reads a single-merge run from its exit code', () => {
    expect(parseMergeTreeSingle('treeoid\n\nAuto-merging f.txt\n', 0)).toEqual({
      status: 'clean',
      tree: 'treeoid',
      files: [],
      message: 'Auto-merging f.txt'
    })
    expect(parseMergeTreeSingle('treeoid\nf.txt\n\nCONFLICT (content)\n', 1)).toEqual({
      status: 'conflict',
      tree: 'treeoid',
      files: ['f.txt'],
      message: 'CONFLICT (content)'
    })
  })

  it('reports git refusing the merge as an error, not a clean result', () => {
    const rec = parseMergeTreeSingle('', 128, 'fatal: refusing to merge unrelated histories')
    expect(rec.status).toBe('error')
    expect(rec.message).toContain('unrelated histories')
  })
})

describe('range-diff output parsing', () => {
  const OUT = [
    '1:  890dbf2 = 1:  890dbf2 add x',
    '-:  ------- > 2:  eb6c239 add w',
    '2:  eb1d14d ! 3:  0da280d add y',
    '    @@ Metadata',
    '     Author: Someone <a@b.c>',
    '     ',
    '      ## Commit message ##',
    '    -    add y',
    '    +    add y (tweaked)',
    '3:  ea2e850 < -:  ------- add z'
  ].join('\n')

  it('reads each commit pair and its verdict', () => {
    const entries = parseRangeDiff(OUT)
    expect(entries.map((e) => e.kind)).toEqual(['unchanged', 'added', 'modified', 'removed'])
    expect(entries.map((e) => e.subject)).toEqual(['add x', 'add w', 'add y', 'add z'])
  })

  it('keeps both sides of a pair, with a null side for added/dropped commits', () => {
    const [unchanged, added, modified, removed] = parseRangeDiff(OUT)
    expect(unchanged).toMatchObject({ oldIndex: 1, oldSha: '890dbf2', newIndex: 1, newSha: '890dbf2' })
    expect(added).toMatchObject({ oldIndex: null, oldSha: null, newIndex: 2, newSha: 'eb6c239' })
    expect(modified).toMatchObject({ oldSha: 'eb1d14d', newSha: '0da280d' })
    expect(removed).toMatchObject({ newIndex: null, newSha: null, oldSha: 'ea2e850' })
  })

  it('attaches the interdiff to the rewritten commit, unindented', () => {
    const modified = parseRangeDiff(OUT).find((e) => e.kind === 'modified')!
    expect(modified.body).toContain('@@ Metadata')
    expect(modified.body).toContain('-    add y')
    expect(modified.body).toContain('+    add y (tweaked)')
    // The body belongs to that entry alone — the next header ends it.
    expect(modified.body).not.toContain('add z')
  })

  it('returns nothing for identical ranges', () => {
    expect(parseRangeDiff('')).toEqual([])
  })
})

describe('fetch --porcelain forced updates', () => {
  const OUT = [
    '  1111111111111111111111111111111111111111 2222222222222222222222222222222222222222 refs/remotes/origin/main',
    '+ 3333333333333333333333333333333333333333 4444444444444444444444444444444444444444 refs/remotes/origin/feature',
    '* 0000000000000000000000000000000000000000 5555555555555555555555555555555555555555 refs/remotes/origin/brand-new',
    '- 6666666666666666666666666666666666666666 0000000000000000000000000000000000000000 refs/remotes/origin/gone'
  ].join('\n')

  it('reports only the rewritten refs, in short form', () => {
    expect(parseForcedUpdates(OUT)).toEqual([
      {
        ref: 'origin/feature',
        oldSha: '3333333333333333333333333333333333333333',
        newSha: '4444444444444444444444444444444444444444'
      }
    ])
  })

  it('ignores a brand-new ref even if git flagged it', () => {
    const line = '+ 0000000000000000000000000000000000000000 777 refs/remotes/origin/fresh'
    expect(parseForcedUpdates(line)).toEqual([])
  })
})

describe('patch hunk splitting (absorb)', () => {
  const DIFF = [
    'diff --git a/src/auth.ts b/src/auth.ts',
    'index 1111111..2222222 100644',
    '--- a/src/auth.ts',
    '+++ b/src/auth.ts',
    '@@ -1,4 +1,5 @@',
    ' export function login(user, password) {',
    '   if (!user) return null',
    '+  if (!password) return null',
    '   return { user }',
    ' }',
    '@@ -20,3 +21,3 @@',
    ' const x = 1',
    '-const y = 2',
    '+const y = 3',
    ' const z = 4',
    'diff --git a/logo.png b/logo.png',
    'index 3333333..4444444 100644',
    'Binary files a/logo.png and b/logo.png differ',
    ''
  ].join('\n')

  it('splits a diff into files and their hunks', () => {
    const files = parsePatch(DIFF)
    expect(files.map((f) => f.newPath)).toEqual(['src/auth.ts', 'logo.png'])
    expect(files[0].hunks).toHaveLength(2)
    expect(files[0].hunks[0]).toMatchObject({ oldStart: 1, oldCount: 4 })
    expect(files[1].binary).toBe(true)
    expect(files[1].hunks).toEqual([])
  })

  it('rebuilds an applicable patch from a subset of hunks', () => {
    const [file] = parsePatch(DIFF)
    const patch = buildPatch(file, [file.hunks[1]])
    expect(patch).toContain('diff --git a/src/auth.ts b/src/auth.ts')
    expect(patch).toContain('@@ -20,3 +21,3 @@')
    // The other hunk is left out entirely — that's what makes one fixup per
    // target commit possible.
    expect(patch).not.toContain('if (!password)')
    expect(patch.endsWith('\n')).toBe(true)
  })

  it('reports the old-side lines a hunk touches, deletions apart from context', () => {
    const [file] = parsePatch(DIFF)
    // Pure addition: nothing deleted, so only context can be blamed.
    expect(touchedOldLines(file.hunks[0])).toEqual({ deleted: [], context: [1, 2, 3, 4] })
    // A replacement: the deleted line is the strong signal.
    expect(touchedOldLines(file.hunks[1])).toEqual({ deleted: [21], context: [20, 22] })
  })

  it('handles a file with no trailing newline marker', () => {
    const diff = [
      'diff --git a/a.txt b/a.txt',
      '--- a/a.txt',
      '+++ b/a.txt',
      '@@ -1 +1 @@',
      '-old',
      '+new',
      '\\ No newline at end of file',
      ''
    ].join('\n')
    const [file] = parsePatch(diff)
    expect(file.hunks[0].lines).toContain('\\ No newline at end of file')
    expect(touchedOldLines(file.hunks[0])).toEqual({ deleted: [1], context: [] })
  })
})

describe('timelapse simulation', () => {
  const PALETTE = ['#1', '#2', '#3']
  const commit = (
    hash: string,
    files: [string, 'A' | 'M' | 'D'][],
    author = 'Ana'
  ): TimelapseCommit => ({
    hash,
    author,
    date: 0,
    subject: hash,
    files: files.map(([path, status]) => ({ path, status }))
  })

  const HISTORY: TimelapseCommit[] = [
    commit('c1', [['src/a.ts', 'A'], ['README.md', 'A']]),
    commit('c2', [['src/a.ts', 'M'], ['src/b.ts', 'A']], 'Bruno'),
    commit('c3', [['README.md', 'D']])
  ]
  const FOLDERS = folderOrder(HISTORY)

  it('groups files by their top-level folder, busiest first', () => {
    expect(topFolder('src/deep/x.ts')).toBe('src')
    expect(topFolder('README.md')).toBe('/')
    // src holds two files, the root only one.
    expect(FOLDERS).toEqual(['src', '/'])
  })

  it('places a file in the same spot every time, inside its cluster', () => {
    const first = placeFile('src/a.ts', FOLDERS, PALETTE)
    const again = placeFile('src/a.ts', FOLDERS, PALETTE)
    expect(again).toEqual(first)
    expect(first.color).toBe(PALETTE[0])
    // Files of a different folder get a different colour and cluster.
    const root = placeFile('README.md', FOLDERS, PALETTE)
    expect(root.color).toBe(PALETTE[1])
    expect(root.x === first.x && root.y === first.y).toBe(false)
    // Everything stays inside the canvas.
    for (const p of [first, root]) {
      expect(p.x).toBeGreaterThan(0)
      expect(p.x).toBeLessThan(1)
      expect(p.y).toBeGreaterThan(0)
      expect(p.y).toBeLessThan(1)
    }
  })

  it('births, grows and kills files as the history plays', () => {
    const s = stateAt(HISTORY, 0, FOLDERS, PALETTE)
    expect(s.alive).toBe(2)
    expect(s.nodes.get('src/a.ts')!.weight).toBe(1)

    applyCommit(s, HISTORY[1], 1, FOLDERS, PALETTE)
    expect(s.alive).toBe(3)
    // Touched again ⇒ heavier, which is what makes hot files big on screen.
    expect(s.nodes.get('src/a.ts')!.weight).toBe(2)
    expect(s.authors.size).toBe(2)

    applyCommit(s, HISTORY[2], 2, FOLDERS, PALETTE)
    expect(s.alive).toBe(2)
    expect(s.nodes.get('README.md')!.alive).toBe(false)
  })

  it('brings a deleted file back if a later commit re-adds it', () => {
    const history = [...HISTORY, commit('c4', [['README.md', 'A']])]
    const s = stateAt(history, 3, folderOrder(history), PALETTE)
    expect(s.nodes.get('README.md')!.alive).toBe(true)
    expect(s.alive).toBe(3)
  })

  it('replaying to an index gives the same world as stepping there', () => {
    const stepped = emptyState()
    HISTORY.forEach((c, i) => applyCommit(stepped, c, i, FOLDERS, PALETTE))
    const replayed = stateAt(HISTORY, HISTORY.length - 1, FOLDERS, PALETTE)
    expect(replayed.alive).toBe(stepped.alive)
    expect([...replayed.nodes.keys()].sort()).toEqual([...stepped.nodes.keys()].sort())
  })

  it('fades the highlight of a commit as it recedes, and dead files with it', () => {
    const s = stateAt(HISTORY, 1, FOLDERS, PALETTE)
    const node = s.nodes.get('src/b.ts')!
    expect(nodeGlow(node, 1, 10)).toBe(1)
    expect(nodeGlow(node, 6, 10)).toBeCloseTo(0.5)
    expect(nodeGlow(node, 20, 10)).toBe(0)

    applyCommit(s, HISTORY[2], 2, FOLDERS, PALETTE)
    const dead = s.nodes.get('README.md')!
    expect(nodeAlpha(dead, 2, 10)).toBe(1)
    expect(nodeAlpha(dead, 7, 10)).toBeCloseTo(0.5)
    expect(nodeAlpha(dead, 12, 10)).toBe(0)
  })
})

describe('mission control ranking', () => {
  const pulse = (over: Partial<RepoPulse> = {}): RepoPulse => ({
    path: `/r/${over.name ?? 'repo'}`,
    name: 'repo',
    branch: 'main',
    upstream: 'origin/main',
    ahead: 0,
    behind: 0,
    staged: 0,
    unstaged: 0,
    untracked: 0,
    conflicted: 0,
    stashes: 0,
    lastCommitAt: 1000,
    lastCommit: { subject: 'feat: something', author: 'Ada Lovelace' },
    lastFetchAt: null,
    operation: null,
    activity: [],
    error: null,
    ...over
  })

  it('calls a clean repo clean and says nothing about it', () => {
    const v = pulseVerdict(pulse())
    expect(v.level).toBe('clean')
    expect(v.reasons).toEqual([])
  })

  it('treats an interrupted operation or conflicts as blocking', () => {
    expect(pulseVerdict(pulse({ operation: 'rebase' })).level).toBe('blocked')
    expect(pulseVerdict(pulse({ conflicted: 2 })).level).toBe('blocked')
    expect(pulseVerdict(pulse({ error: 'not a repo' }))).toMatchObject({ level: 'blocked', reasons: [{ key: 'mission.reason.unreadable' }] })
  })

  it('ranks sync work above uncommitted work, and both above quiet repos', () => {
    const blocked = pulseVerdict(pulse({ conflicted: 1 })).score
    const behind = pulseVerdict(pulse({ behind: 3 })).score
    const ahead = pulseVerdict(pulse({ ahead: 3 })).score
    const dirty = pulseVerdict(pulse({ unstaged: 3 })).score
    const clean = pulseVerdict(pulse()).score
    expect(blocked).toBeGreaterThan(behind)
    expect(behind).toBeGreaterThan(ahead)
    expect(ahead).toBeGreaterThan(dirty)
    expect(dirty).toBeGreaterThan(clean)
  })

  it('explains each row in words', () => {
    const v = pulseVerdict(pulse({ ahead: 2, unstaged: 1, untracked: 4, stashes: 1 }))
    expect(v.reasons).toEqual([
      { key: 'mission.reason.ahead', n: 2 },
      { key: 'mission.reason.uncommitted', n: 1 },
      { key: 'mission.reason.untracked', n: 4 },
      { key: 'mission.reason.stashed', n: 1 }
    ])
    expect(v.level).toBe('action')
  })

  it('names an interrupted operation with its own sentence, not an interpolated noun', () => {
    expect(pulseVerdict(pulse({ operation: 'rebase' })).reasons[0]).toEqual({ key: 'mood.opRebase' })
    expect(pulseVerdict(pulse({ operation: 'cherry-pick' })).reasons[0]).toEqual({ key: 'mood.opCherryPick' })
  })

  it('lists for "fetch stale" exactly the repos whose fetch is stale', () => {
    const now = 10 * 86400 * 1000
    const fresh = pulse({ name: 'fresh', path: '/r/fresh', lastFetchAt: now - 60_000 })
    const old = pulse({ name: 'old', path: '/r/old', lastFetchAt: now - 3 * 86400 * 1000 })
    const never = pulse({ name: 'never', path: '/r/never', lastFetchAt: null })
    const local = pulse({ name: 'local', path: '/r/local', upstream: null, lastFetchAt: null })
    expect(staleFetchTargets([fresh, old, never, local], now)).toEqual(['/r/old', '/r/never'])
  })

  it('warns that the behind count is stale only for a tracking branch fetched long ago', () => {
    const now = 10 * 86400 * 1000
    expect(isFetchStale(pulse({ lastFetchAt: now - 3600 * 1000 }), now)).toBe(false)
    expect(isFetchStale(pulse({ lastFetchAt: now - 2 * 86400 * 1000 }), now)).toBe(true)
    // Never fetched is the stalest of all.
    expect(isFetchStale(pulse({ lastFetchAt: null }), now)).toBe(true)
    // Nothing to be behind of: no warning.
    expect(isFetchStale(pulse({ upstream: null, lastFetchAt: null }), now)).toBe(false)
    expect(isFetchStale(pulse({ error: 'gone', lastFetchAt: null }), now)).toBe(false)
  })

  it('nudges a branch with no upstream, quietly', () => {
    const v = pulseVerdict(pulse({ upstream: null }))
    expect(v.reasons).toEqual([{ key: 'mission.reason.noUpstream' }])
    // Not enough to promote it out of "clean" on its own.
    expect(v.level).toBe('clean')
  })

  it('sorts the list by urgency, then by most recently active', () => {
    const list = [
      pulse({ name: 'quiet', path: '/r/quiet', lastCommitAt: 10 }),
      pulse({ name: 'stuck', path: '/r/stuck', conflicted: 1 }),
      pulse({ name: 'behind', path: '/r/behind', behind: 5 }),
      pulse({ name: 'fresh', path: '/r/fresh', lastCommitAt: 99 })
    ]
    expect(sortPulses(list).map((p) => p.path)).toEqual(['/r/stuck', '/r/behind', '/r/fresh', '/r/quiet'])
  })

  it('counts how many repos sit at each level', () => {
    const totals = pulseTotals([pulse({ conflicted: 1 }), pulse({ ahead: 1 }), pulse({ unstaged: 1 }), pulse()])
    expect(totals).toEqual({ blocked: 1, action: 1, pending: 1, clean: 1 })
  })
})

describe('mission control ordering, bulk and sparkline', () => {
  const mk = (over: Partial<RepoPulse> = {}): RepoPulse => ({
    path: `/r/${over.name ?? 'repo'}`,
    name: over.name ?? 'repo',
    branch: 'main',
    upstream: 'origin/main',
    ahead: 0,
    behind: 0,
    staged: 0,
    unstaged: 0,
    untracked: 0,
    conflicted: 0,
    stashes: 0,
    lastCommitAt: 1000,
    operation: null,
    activity: [],
    error: null,
    ...over
  })

  it('offers name and activity orderings alongside urgency', () => {
    const list = [
      mk({ name: 'zeta', activity: [1, 1] }),
      mk({ name: 'alpha', activity: [9] }),
      mk({ name: 'mid', conflicted: 1, activity: [] })
    ]
    expect(orderPulses(list, 'name').map((p) => p.name)).toEqual(['alpha', 'mid', 'zeta'])
    expect(orderPulses(list, 'activity').map((p) => p.name)).toEqual(['alpha', 'zeta', 'mid'])
    // Urgency still puts the blocked repo first, whatever its activity.
    expect(orderPulses(list, 'urgency')[0].name).toBe('mid')
  })

  it('sums recent activity for the sparkline and the ordering', () => {
    expect(activityTotal(mk({ activity: [1, 0, 3] }))).toBe(4)
    expect(activityTotal(mk())).toBe(0)
  })

  it('only offers to pull the repos that are actually behind', () => {
    const targets = bulkTargets([
      mk({ name: 'behind', behind: 2 }),
      mk({ name: 'ahead', ahead: 2 }),
      mk({ name: 'noUpstream', upstream: null, behind: 3 }),
      mk({ name: 'broken', error: 'gone' })
    ])
    expect(targets.pullable).toEqual(['/r/behind'])
    // Everything readable can be fetched, including the one with no upstream.
    expect(targets.fetchable).toEqual(['/r/behind', '/r/ahead', '/r/noUpstream'])
  })

  it('scales the sparkline into its box, flat lines included', () => {
    expect(sparklinePoints([], 10, 10)).toBe('')
    // A single value sits at the top of the box.
    expect(sparklinePoints([5], 10, 10)).toBe('0.0,0.0')
    // All-zero history draws along the bottom rather than dividing by zero.
    expect(sparklinePoints([0, 0, 0], 10, 10)).toBe('0.0,10.0 5.0,10.0 10.0,10.0')
    const points = sparklinePoints([0, 2, 1], 10, 10).split(' ')
    expect(points).toHaveLength(3)
    expect(points[1]).toBe('5.0,0.0') // the peak touches the top
  })
})

describe('help handbook loading', () => {
  it('loads every page in docs/help with its front matter parsed', () => {
    expect(HELP_PAGES.length).toBeGreaterThanOrEqual(8)
    for (const page of HELP_PAGES) {
      expect(page.id, `${page.id} has an id`).toMatch(/^[a-z0-9-]+$/)
      expect(page.title.length, `${page.id} has a title`).toBeGreaterThan(0)
      expect(page.summary.length, `${page.id} has a summary`).toBeGreaterThan(0)
      expect(page.category.length, `${page.id} has a category`).toBeGreaterThan(0)
      // Front matter must not leak into the rendered body.
      expect(page.body.startsWith('---'), `${page.id} body is clean`).toBe(false)
      expect(page.body.length).toBeGreaterThan(200)
    }
  })

  it('groups pages into sidebar sections, ordered', () => {
    const sections = helpSections()
    expect(sections.length).toBeGreaterThan(1)
    expect(sections[0].category).toBe('Start here')
    for (const section of sections) {
      const orders = section.pages.map((p) => p.order)
      expect([...orders].sort((a, b) => a - b)).toEqual(orders)
    }
  })

  it('finds pages by title, keyword and body, best match first', () => {
    expect(searchHelp('conflict radar')[0].id).toBe('conflict-radar')
    // A keyword that never appears in the title still finds the page.
    expect(searchHelp('gource').map((p) => p.id)).toContain('timelapse')
    expect(searchHelp('')).toEqual([])
    expect(searchHelp('zzzzznothing')).toEqual([])
  })

  it('never links to a page that does not exist', () => {
    const ids = new Set(HELP_PAGES.map((p) => p.id))
    const broken: string[] = []
    for (const page of HELP_PAGES) {
      for (const [, target] of page.body.matchAll(/\]\(([\w-]+)\.md\)/g)) {
        if (!ids.has(target)) broken.push(`${page.id} → ${target}`)
      }
    }
    expect(broken).toEqual([])
  })

  it('points every image at a file that exists', () => {
    const shots = new Set(readdirSync(join(ROOT, 'docs/screenshots')))
    const missing: string[] = []
    for (const page of HELP_PAGES) {
      for (const [, file] of page.body.matchAll(/\]\(\.\.\/screenshots\/([\w.-]+)\)/g)) {
        if (!shots.has(file)) missing.push(`${page.id} → ${file}`)
      }
    }
    expect(missing).toEqual([])
  })
})

describe('page tab labels', () => {
  // A tiny stand-in for the real dictionary: enough to prove the label goes
  // through translation rather than a baked-in string.
  const t = ((key: string) =>
    ({
      'tab.vault': 'Cofre',
      'tab.help': 'Ayuda',
      'tab.logs': 'Registro',
      'tab.notifications': 'Notificaciones',
      'tab.insights': 'Estadísticas',
      'tab.changelog': 'Novedades',
      'tab.wiki': 'Wiki — {repo}'
    })[key] ?? key) as (key: never) => string

  it('translates the fixed labels', () => {
    expect(pageTabLabel({ type: 'vault' }, t)).toBe('Cofre')
    expect(pageTabLabel({ type: 'help' }, t)).toBe('Ayuda')
    expect(pageTabLabel({ type: 'changelog' }, t)).toBe('Novedades')
  })

  it('interpolates data into the label instead of concatenating', () => {
    expect(pageTabLabel({ type: 'wiki', repoPath: '/code/gitcito' }, t)).toBe('Wiki — gitcito')
  })

  it('leaves data alone — an issue title is not copy', () => {
    const issue = { number: 42, title: 'Crash on empty repo' } as never
    expect(pageTabLabel({ type: 'issue', issue, repoPath: '/r', remoteUrl: '' }, t)).toBe('#42 Crash on empty repo')
  })

  it('prefers a name the user chose over the derived one', () => {
    const tab = { id: '1', kind: 'page', name: 'My notes', renamed: true, page: { type: 'vault' } } as never
    expect(tabLabel(tab, t)).toBe('My notes')
    // Without the flag, a stale stored name is ignored: the label follows the
    // current language.
    const stale = { id: '1', kind: 'page', name: 'Vault', page: { type: 'vault' } } as never
    expect(tabLabel(stale, t)).toBe('Cofre')
  })
})

describe('external editor argv', () => {
  const vscode: EditorSetting = { id: 'vscode', name: 'Visual Studio Code', command: '/usr/local/bin/code', source: 'cli' }

  it('substitutes path, line and column', () => {
    expect(editorArgs('-g {path}:{line}:{col}', { path: '/r/a.ts', line: 12, col: 3 })).toEqual([
      '-g',
      '/r/a.ts:12:3'
    ])
  })

  it('defaults the column to 1 when a line is given without one', () => {
    expect(editorArgs('{path}:{line}:{col}', { path: '/r/a.ts', line: 9 })).toEqual(['/r/a.ts:9:1'])
  })

  it('drops the line suffix entirely when there is no line', () => {
    expect(editorArgs('{path}:{line}:{col}', { path: '/r/a.ts' })).toEqual(['/r/a.ts'])
  })

  it('drops a flag whose placeholder resolved to nothing', () => {
    // `--line` left behind would swallow the path as its value.
    expect(editorArgs('--line {line} --column {col} {path}', { path: '/r/a.ts' })).toEqual(['/r/a.ts'])
    expect(editorArgs('--line {line} --column {col} {path}', { path: '/r/a.ts', line: 4 })).toEqual([
      '--line',
      '4',
      '--column',
      '1',
      '/r/a.ts'
    ])
  })

  it('keeps a quoted path as a single argument', () => {
    expect(editorArgs('"{path}"', { path: '/r/my dir/a.ts' })).toEqual(['/r/my dir/a.ts'])
    expect(editorArgs('{path}', { path: '/r/my dir/a.ts' })).toEqual(['/r/my dir/a.ts'])
  })

  it('builds a launch plan from the preset for the chosen editor', () => {
    expect(editorLaunch(vscode, { path: '/r/a.ts', line: 7 })).toEqual({
      command: '/usr/local/bin/code',
      args: ['-g', '/r/a.ts:7:1'],
      source: 'cli'
    })
  })

  it('uses the folder template for a directory', () => {
    expect(editorLaunch(vscode, { path: '/r', isDir: true })?.args).toEqual(['/r'])
  })

  it('ignores the line for an editor found as a macOS bundle', () => {
    const bundle: EditorSetting = { ...vscode, command: '/Applications/Visual Studio Code.app', source: 'app' }
    expect(supportsLine(bundle)).toBe(false)
    expect(editorLaunch(bundle, { path: '/r/a.ts', line: 7 })?.args).toEqual(['-g', '/r/a.ts'])
  })

  it('falls back to {path} when a custom command carries no template', () => {
    const custom: EditorSetting = { id: 'custom', name: 'nano', command: '/usr/bin/nano', source: 'cli' }
    expect(supportsLine(custom)).toBe(false)
    expect(editorLaunch(custom, { path: '/r/a.ts', line: 7 })?.args).toEqual(['/r/a.ts'])
  })

  it('reports no plan at all when nothing is configured', () => {
    expect(editorLaunch({ id: 'custom', name: '', command: '', source: 'cli' }, { path: '/r/a.ts' })).toBeNull()
  })
})

describe('branch drop rules', () => {
  const local = (name: string): DropRef => ({ name, kind: 'local' })
  const remote = (name: string): DropRef => ({ name, kind: 'remote' })
  const tag = (name: string): DropRef => ({ name, kind: 'tag' })
  const ids = (a: DropRef, b: DropRef): string[] => branchDropActions(a, b).map((x) => x.id)

  it('offers merge, rebase and compare between two local branches', () => {
    expect(ids(local('feature'), local('main'))).toEqual(['merge', 'rebase', 'compare'])
  })

  it('offers nothing for a ref dropped on itself', () => {
    expect(ids(local('main'), local('main'))).toEqual([])
  })

  it('will not rebase a remote-tracking ref or a tag — git cannot rewrite them', () => {
    expect(ids(remote('origin/main'), local('main'))).toEqual(['merge', 'compare'])
    expect(ids(tag('v1.0.0'), local('main'))).toEqual(['merge', 'compare'])
  })

  it('will not merge into anything but a local branch — the target gets committed on', () => {
    expect(ids(local('feature'), remote('origin/main'))).toEqual(['rebase', 'compare'])
    expect(ids(local('feature'), tag('v1.0.0'))).toEqual(['rebase', 'compare'])
  })

  it('leaves only compare when neither side can be written to', () => {
    expect(ids(tag('v1.0.0'), remote('origin/main'))).toEqual(['compare'])
  })

  it('marks the rebase as the one that rewrites history', () => {
    const actions = branchDropActions(local('feature'), local('main'))
    expect(actions.find((a) => a.id === 'rebase')?.danger).toBe(true)
    expect(actions.filter((a) => a.danger).map((a) => a.id)).toEqual(['rebase'])
  })

  it('names both sides in every label, so the menu reads unambiguously', () => {
    for (const action of branchDropActions(local('feature'), local('main'))) {
      expect(action.vars).toEqual({ source: 'feature', target: 'main' })
    }
  })

  describe('with what the repository knows', () => {
    const ctxIds = (a: DropRef, b: DropRef, ctx: Parameters<typeof branchDropActions>[2]): string[] =>
      branchDropActions(a, b, ctx).map((x) => x.id)

    it('leads with fast-forward when the target is behind, and only onto a local branch', () => {
      expect(ctxIds(local('feature'), local('main'), { canFastForward: true })).toEqual([
        'fastForward',
        'merge',
        'rebase',
        'compare'
      ])
      expect(ctxIds(local('feature'), remote('origin/main'), { canFastForward: true })).not.toContain('fastForward')
      expect(ctxIds(local('feature'), local('main'), { canFastForward: false })).not.toContain('fastForward')
    })

    it('offers an interactive rebase only for the branch that is checked out', () => {
      expect(ctxIds(local('feature'), local('main'), { currentBranch: 'feature' })).toContain('interactiveRebase')
      expect(ctxIds(local('feature'), local('main'), { currentBranch: 'main' })).not.toContain('interactiveRebase')
      expect(ctxIds(remote('origin/feature'), local('main'), { currentBranch: 'origin/feature' })).not.toContain(
        'interactiveRebase'
      )
    })

    it('opens a pull request by branch name, never for a tag or a branch onto its own remote copy', () => {
      const pr = branchDropActions(remote('origin/feature'), local('main'), { canCreatePr: true }).find(
        (a) => a.id === 'createPr'
      )
      expect(pr?.vars).toEqual({ source: 'feature', target: 'main' })
      expect(ctxIds(tag('v1'), local('main'), { canCreatePr: true })).not.toContain('createPr')
      expect(ctxIds(local('feature'), remote('origin/feature'), { canCreatePr: true })).not.toContain('createPr')
      expect(ctxIds(local('feature'), local('main'), {})).not.toContain('createPr')
    })

    it('orders everything as the menu groups it, and marks only what rewrites history', () => {
      const all = branchDropActions(local('feature'), local('main'), {
        canFastForward: true,
        currentBranch: 'feature',
        canCreatePr: true,
        targetRemote: 'origin/main',
        sourceOnRemote: true
      })
      expect(all.map((a) => a.id)).toEqual([
        'fastForward',
        'merge',
        'rebase',
        'interactiveRebase',
        'pushTo',
        'reset',
        'createPr',
        'compare'
      ])
      expect(all.map((a) => a.group)).toEqual([
        'integrate',
        'integrate',
        'integrate',
        'integrate',
        'move',
        'move',
        'share',
        'inspect'
      ])
      expect(all.filter((a) => a.danger).map((a) => a.id)).toEqual(['rebase', 'reset'])
    })

    it("pushes a local source to the target's remote branch, named in the label", () => {
      const push = branchDropActions(local('feature'), local('main'), { targetRemote: 'origin/main' }).find(
        (a) => a.id === 'pushTo'
      )
      expect(push?.vars).toEqual({ source: 'feature', target: 'origin/main' })
      expect(ids(remote('origin/feature'), local('main'))).not.toContain('pushTo')
      expect(
        branchDropActions(remote('origin/x'), remote('origin/main'), { targetRemote: 'origin/main' }).map((a) => a.id)
      ).not.toContain('pushTo')
    })

    it('skips fast-forward onto a branch checked out here or in another worktree', () => {
      const wt = (branch: string, isCurrent = false): WorktreeInfo => ({
        path: `/wt/${branch}`,
        branch,
        head: 'abc1234',
        isMain: false,
        isCurrent,
        locked: false,
        detached: false
      })
      expect(fastForwardCandidate(local('feature'), local('main'), 'feature', [])).toBe(true)
      expect(fastForwardCandidate(local('feature'), local('main'), 'main', [])).toBe(false)
      // `git branch -f` refuses a branch another worktree has checked out.
      expect(fastForwardCandidate(local('feature'), local('main'), 'feature', [wt('main')])).toBe(false)
      expect(fastForwardCandidate(local('feature'), local('main'), 'feature', [wt('other')])).toBe(true)
      expect(fastForwardCandidate(local('feature'), remote('origin/main'), 'feature', [])).toBe(false)
      expect(fastForwardCandidate(local('main'), local('main'), undefined, [])).toBe(false)
    })

    it('resets only the branch that is checked out', () => {
      expect(ctxIds(local('feature'), tag('v1'), { currentBranch: 'feature' })).toContain('reset')
      expect(ctxIds(local('feature'), local('main'), { currentBranch: 'main' })).not.toContain('reset')
    })

    it('pushes first a source the remote has never seen, before the pull request', () => {
      expect(ctxIds(local('feature'), local('main'), { canCreatePr: true, sourceOnRemote: false })).toContain(
        'pushAndCreatePr'
      )
      expect(ctxIds(local('feature'), local('main'), { canCreatePr: true, sourceOnRemote: false })).not.toContain(
        'createPr'
      )
      expect(ctxIds(local('feature'), local('main'), { canCreatePr: true, sourceOnRemote: true })).toContain('createPr')
    })

    it('names a remote-tracking ref by its branch for the host', () => {
      expect(branchNameOf(remote('origin/feat/x'))).toBe('feat/x')
      expect(branchNameOf(local('feat/x'))).toBe('feat/x')
    })
  })

  it('round-trips a drag payload and rejects anything else', () => {
    expect(decodeDropRef(encodeDropRef(remote('origin/x')))).toEqual(remote('origin/x'))
    expect(decodeDropRef('not json')).toBeNull()
    expect(decodeDropRef(JSON.stringify({ name: 'x', kind: 'bogus' }))).toBeNull()
    expect(decodeDropRef(JSON.stringify({ kind: 'local' }))).toBeNull()
    expect(decodeDropRef(null)).toBeNull()
  })
})

describe('ssh key parsing', () => {
  it('reads an ssh-keygen -l line, type and all', () => {
    expect(parseKeygenLine('256 SHA256:abc123 you@example.com (ED25519)')).toEqual({
      bits: 256,
      fingerprint: 'SHA256:abc123',
      comment: 'you@example.com',
      type: 'ed25519'
    })
    expect(parseKeygenLine('4096 SHA256:xyz old laptop key (RSA)')?.comment).toBe('old laptop key')
    expect(parseKeygenLine('256 SHA256:def no comment (ED25519)')?.comment).toBe('')
  })

  it('treats an unknown or missing algorithm as unknown rather than guessing', () => {
    expect(parseKeygenLine('256 SHA256:abc you@example.com')?.type).toBe('unknown')
    expect(parseKeygenLine('521 SHA256:abc key (ECDSA-SK)')?.type).toBe('ecdsa-sk')
  })

  it('rejects lines that are not key lines', () => {
    // What ssh-add prints when there is nothing loaded, or no agent at all.
    expect(parseKeygenLine('The agent has no identities.')).toBeNull()
    expect(parseKeygenLine('Error connecting to agent: No such file or directory')).toBeNull()
    expect(parseKeygenLine('')).toBeNull()
  })

  it('collects only real fingerprints out of ssh-add output', () => {
    const out = '256 SHA256:aaa a@b (ED25519)\n4096 SHA256:bbb c@d (RSA)\nThe agent has no identities.'
    expect([...agentFingerprints(out)]).toEqual(['SHA256:aaa', 'SHA256:bbb'])
    expect(agentFingerprints('Could not open a connection to your authentication agent.').size).toBe(0)
  })

  it('picks key files out of a ~/.ssh listing and leaves the config alone', () => {
    const entries = ['config', 'known_hosts', 'id_rsa', 'id_rsa.pub', 'id_ed25519', 'id_ed25519.pub', 'authorized_keys']
    expect(publicKeyFiles(entries)).toEqual(['id_ed25519.pub', 'id_rsa.pub'])
  })

  it('maps a public key back to its private half', () => {
    expect(privateKeyName('id_ed25519.pub')).toBe('id_ed25519')
    expect(privateKeyName('/home/me/.ssh/id_rsa.pub')).toBe('/home/me/.ssh/id_rsa')
  })

  it('reads the verdict out of ssh -T, whose exit code lies', () => {
    // GitHub authenticates you and then exits 1.
    expect(readSshTest("Hi octocat! You've successfully authenticated, but GitHub does not provide shell access.")).toBe('ok')
    expect(readSshTest('Welcome to GitLab, @octocat!')).toBe('ok')
    expect(readSshTest('git@github.com: Permission denied (publickey).')).toBe('denied')
    expect(readSshTest('ssh: Could not resolve hostname github.com')).toBe('unreachable')
    expect(readSshTest('something else entirely')).toBe('unknown')
  })
})

describe('external diff tool listing', () => {
  // Trimmed from a real `git difftool --tool-help`.
  const HELP = [
    "'git difftool --tool=<tool>' may be set to one of the following:",
    '\t\taraxis           Use Araxis Merge (requires a graphical session)',
    '\t\topendiff         Use FileMerge (requires a graphical session)',
    '\t\tvimdiff          Use Vim',
    '',
    'The following tools are valid, but not currently available:',
    '\t\tbc               Use Beyond Compare (requires a graphical session)',
    '\t\tmeld             Use Meld (requires a graphical session)',
    '',
    'Some of the tools listed above only work in a windowed',
    'environment. If run in a terminal-only session, they will fail.'
  ].join('\n')

  it('splits the two lists git prints', () => {
    const tools = parseToolHelp(HELP)
    expect(tools.filter((t) => t.available).map((t) => t.id)).toEqual(['araxis', 'opendiff', 'vimdiff'])
    expect(tools.filter((t) => !t.available).map((t) => t.id)).toEqual(['bc', 'meld'])
  })

  it('keeps git’s own description for each tool', () => {
    expect(parseToolHelp(HELP).find((t) => t.id === 'meld')?.description).toBe(
      'Use Meld (requires a graphical session)'
    )
    expect(parseToolHelp(HELP).find((t) => t.id === 'vimdiff')?.description).toBe('Use Vim')
  })

  it('ignores the headings and the closing prose', () => {
    const ids = parseToolHelp(HELP).map((t) => t.id)
    expect(ids).not.toContain('Some')
    expect(ids).not.toContain('The')
    expect(ids.every((id) => /^[\w.+-]+$/.test(id))).toBe(true)
  })

  it('survives empty or unexpected output instead of inventing tools', () => {
    expect(parseToolHelp('')).toEqual([])
    expect(parseToolHelp('fatal: not a git repository')).toEqual([])
  })

  it('sorts installed tools first, then alphabetically', () => {
    const sorted = sortTools(parseToolHelp(HELP))
    expect(sorted.map((t) => t.id)).toEqual(['araxis', 'opendiff', 'vimdiff', 'bc', 'meld'])
  })
})

describe('ref integration menu', () => {
  const ids = (ref: string, current: string): string[] =>
    refIntegrationActions(ref, current).map((a) => a.id)

  it('offers the same four actions wherever a ref is right-clicked', () => {
    // The sidebar and the graph render this one list; drift between them is
    // exactly what this module exists to prevent.
    expect(ids('feature', 'main')).toEqual(['merge', 'merge-options', 'rebase', 'compare'])
  })

  it('disables everything for the branch already checked out', () => {
    const actions = refIntegrationActions('main', 'main')
    expect(actions.every((a) => a.disabled)).toBe(true)
    // Still listed, so the menu keeps teaching what is possible.
    expect(actions).toHaveLength(4)
  })

  it('disables everything on a detached HEAD, where there is no branch to merge into', () => {
    expect(refIntegrationActions('origin/main', '').every((a) => a.disabled)).toBe(true)
  })

  it('carries the ref and the current branch to every label', () => {
    for (const action of refIntegrationActions('origin/main', 'main')) {
      expect(action.vars.ref).toBe('origin/main')
      expect(action.vars.current).toBe('main')
      expect(action.disabled).toBe(false)
    }
  })
})

describe('branch dropdown context menu', () => {
  it('offers rename only for local branches', () => {
    expect(branchContextActionIds('local')).toEqual(['rename', 'copy', 'worktree', 'merge', 'delete'])
    expect(branchContextActionIds('remote')).toEqual(['copy', 'worktree', 'merge', 'delete'])
  })

  it('omits merge when it would not change the active branch', () => {
    expect(branchContextActionIds('remote', false)).toEqual(['copy', 'worktree', 'delete'])
  })

  it('detects redundant current and upstream merges', () => {
    const current = { name: 'main', sha: 'abc123', upstream: 'origin/main', behind: 0 }
    expect(branchMergeWouldChange('main', 'abc123', current)).toBe(false)
    expect(branchMergeWouldChange('origin/main', 'abc123', current)).toBe(false)
    expect(branchMergeWouldChange('origin/main', 'def456', current)).toBe(false)
    expect(branchMergeWouldChange('origin/feature', 'def456', current)).toBe(true)
    expect(branchMergeWouldChange('origin/feature', 'def456', current, true)).toBe(false)
    expect(branchMergeWouldChange('origin/main', 'def456', { ...current, behind: 1 })).toBe(true)
  })

  it('creates a local branch from a remote ref for a remote worktree', () => {
    expect(branchWorktreePlan('/repos/project', 'feature/topic', 'origin/feature/topic', false)).toEqual({
      dir: '/repos/project--feature-topic',
      branch: 'feature/topic',
      newBranch: true,
      startPoint: 'origin/feature/topic'
    })
  })

  it('reuses an existing local branch without a remote start point', () => {
    expect(branchWorktreePlan('/repos/project', 'feature/topic', 'origin/feature/topic', true)).toEqual({
      dir: '/repos/project--feature-topic',
      branch: 'feature/topic',
      newBranch: false
    })
  })
})

describe('.gitattributes editing', () => {
  const FILE = ['# line endings, decided once', '* text=auto', '', '*.png binary', 'CHANGELOG.md merge=union', ''].join('\n')

  it('parses patterns and every attribute form', () => {
    const rules = parseAttributes(['*.md text', '*.bin -text', '*.gen !diff', 'x.o filter=lfs'].join('\n'))
    expect(rules.map((r) => r.pattern)).toEqual(['*.md', '*.bin', '*.gen', 'x.o'])
    expect(rules[0].attrs[0]).toEqual({ name: 'text', value: true })
    expect(rules[1].attrs[0]).toEqual({ name: 'text', value: false })
    expect(rules[2].attrs[0]).toEqual({ name: 'diff', value: null })
    expect(rules[3].attrs[0]).toEqual({ name: 'filter', value: 'lfs' })
  })

  it('skips comments and blank lines but keeps their line numbers', () => {
    const rules = parseAttributes(FILE)
    expect(rules.map((r) => r.pattern)).toEqual(['*', '*.png', 'CHANGELOG.md'])
    // Line 1, not line 0: the comment above it still occupies its own line.
    expect(rules[0].line).toBe(1)
    expect(rules[1].line).toBe(3)
  })

  it('replaces the rule for a pattern in place, leaving comments alone', () => {
    const next = upsertRule(FILE, '*.png', [{ name: 'binary', value: true }, { name: 'diff', value: 'exif' }])
    expect(next).toContain('# line endings, decided once')
    expect(next).toContain('*.png binary diff=exif')
    // Not appended a second time — a duplicate later line would silently win.
    expect(next.match(/\*\.png/g)).toHaveLength(1)
  })

  it('appends a new rule with exactly one trailing newline', () => {
    const next = upsertRule(FILE, '*.pdf', [{ name: 'diff', value: 'pdf' }])
    expect(next.endsWith('*.pdf diff=pdf\n')).toBe(true)
    expect(next.endsWith('\n\n')).toBe(false)
    expect(parseAttributes(next)).toHaveLength(4)
  })

  it('creates the first rule in an empty file', () => {
    expect(upsertRule('', '*', [{ name: 'text', value: 'auto' }])).toBe('* text=auto\n')
  })

  it('removes one rule and nothing else', () => {
    const next = removeRule(FILE, '*.png')
    expect(next).not.toContain('*.png')
    expect(next).toContain('CHANGELOG.md merge=union')
    expect(next).toContain('# line endings, decided once')
  })

  it('leaves the file untouched when the pattern is not there', () => {
    expect(removeRule(FILE, '*.nope')).toBe(FILE)
  })

  it('round-trips every attribute form through format', () => {
    const line = formatRule('*.psd', [
      { name: 'filter', value: 'lfs' },
      { name: 'text', value: false },
      { name: 'diff', value: null }
    ])
    expect(line).toBe('*.psd filter=lfs -text !diff')
    expect(parseAttributes(line)[0].attrs).toEqual([
      { name: 'filter', value: 'lfs' },
      { name: 'text', value: false },
      { name: 'diff', value: null }
    ])
  })

  it('offers presets that are all valid attribute lines', () => {
    for (const preset of ATTR_PRESETS) {
      const rules = parseAttributes(formatRule(preset.pattern, preset.attrs))
      expect(rules).toHaveLength(1)
      expect(rules[0].attrs.length).toBe(preset.attrs.length)
    }
  })
})

describe('AI accounts — migration and resolution', () => {
  /** What a settings file written before accounts existed looks like. */
  const legacy = {
    enabled: true,
    provider: 'anthropic' as const,
    endpoint: 'https://api.anthropic.com/v1',
    apiKey: 'sk-ant-old',
    model: 'claude-3-5-haiku-latest',
    repoChatModel: 'claude-3-5-sonnet-latest',
    commitStyle: 'auto' as const,
    explainStyle: 'normal' as const,
    conflictStyle: 'clean' as const,
    branchNamingStyle: 'prefix/description' as const,
    customInstructions: '',
    generateDescription: true,
    coAuthor: true
  }

  it('folds a single provider into one account without losing anything', () => {
    const ai = migrateAIConfig(legacy)
    expect(ai.accounts).toHaveLength(1)
    expect(ai.accounts[0]).toMatchObject({
      provider: 'anthropic',
      apiKey: 'sk-ant-old',
      model: 'claude-3-5-haiku-latest'
    })
    expect(ai.defaultAccountId).toBe(ai.accounts[0].id)
  })

  it('turns the old chat-only model into a chat assignment and clears the field', () => {
    const ai = migrateAIConfig(legacy)
    expect(ai.assignments.chat).toEqual({
      accountId: ai.defaultAccountId,
      model: 'claude-3-5-sonnet-latest'
    })
    // Left set, it would keep overriding whichever account the user picks next.
    expect(ai.repoChatModel).toBe('')
    expect(modelFor(ai, 'chat')).toBe('claude-3-5-sonnet-latest')
    expect(modelFor(ai, 'commit')).toBe('claude-3-5-haiku-latest')
  })

  it('is idempotent, so it can run on every settings read', () => {
    const once = migrateAIConfig(legacy)
    expect(migrateAIConfig(once)).toEqual(once)
  })

  it('resolves the connection for a feature onto the config the main process reads', () => {
    const ai = migrateAIConfig({
      ...legacy,
      accounts: [
        { id: 'work', label: 'Work', provider: 'openai', endpoint: '', apiKey: 'sk-work', model: 'gpt-4o-mini' },
        { id: 'home', label: 'Home', provider: 'anthropic', endpoint: '', apiKey: 'sk-home', model: 'claude-sonnet-5' }
      ],
      defaultAccountId: 'work',
      assignments: { chat: { accountId: 'home', model: 'claude-opus-5' } }
    })

    const chat = resolveAI(ai, 'chat')
    expect(chat).toMatchObject({
      accountId: 'home',
      provider: 'anthropic',
      apiKey: 'sk-home',
      model: 'claude-opus-5',
      transport: 'anthropic',
      // An account with no endpoint of its own falls back to the preset's.
      endpoint: 'https://api.anthropic.com'
    })

    const commit = resolveAI(ai, 'commit')
    expect(commit).toMatchObject({ accountId: 'work', apiKey: 'sk-work', model: 'gpt-4o-mini', transport: 'openai' })
  })

  it('drops assignments whose account has been deleted rather than stranding a model', () => {
    const ai = migrateAIConfig({
      ...legacy,
      accounts: [{ id: 'work', label: 'Work', provider: 'openai', endpoint: '', apiKey: '', model: 'gpt-4o-mini' }],
      defaultAccountId: 'work',
      assignments: { chat: { accountId: 'deleted', model: 'ghost-model' } }
    })
    expect(ai.assignments.chat).toBeUndefined()
    expect(modelFor(ai, 'chat')).toBe('gpt-4o-mini')
  })

  it('falls back to the first account when the default id no longer exists', () => {
    const ai = migrateAIConfig({
      ...legacy,
      accounts: [{ id: 'only', label: 'Only', provider: 'openai', endpoint: '', apiKey: '', model: 'gpt-4o' }],
      defaultAccountId: 'gone'
    })
    expect(ai.defaultAccountId).toBe('only')
  })

  it('gives a new account an id that does not collide', () => {
    const existing = [{ id: 'openai', label: 'A', provider: 'openai' as const, endpoint: '', apiKey: '', model: '' }]
    expect(newAccount(existing, 'openai').id).toBe('openai-2')
  })
})

describe('AI transport — one wire layer per protocol', () => {
  const account = (over: Partial<AIConfig>): AIConfig => migrateAIConfig({ ...over })

  it('trims the legacy /v1 off an Anthropic endpoint instead of doubling it', () => {
    // Installs made before native Anthropic support stored the OpenAI-shaped
    // `.../v1`; left alone it would produce `/v1/v1/messages`.
    const cfg = account({ provider: 'anthropic', endpoint: 'https://api.anthropic.com/v1' })
    expect(baseUrl(cfg)).toBe('https://api.anthropic.com')
    expect(transportOf(cfg)).toBe('anthropic')
  })

  it('strips a full chat-completions URL back to the API root', () => {
    const cfg = account({ provider: 'custom', endpoint: 'https://gateway.internal/v1/chat/completions/' })
    expect(baseUrl(cfg)).toBe('https://gateway.internal/v1')
  })

  it('routes Gemini through the OpenAI-compatible client', () => {
    expect(transportOf(account({ provider: 'google' }))).toBe('openai')
  })

  it('authenticates each protocol the way that protocol expects', () => {
    const anthropic = authHeaders(account({ provider: 'anthropic', apiKey: 'sk-ant' }))
    expect(anthropic['x-api-key']).toBe('sk-ant')
    expect(anthropic['anthropic-version']).toBe('2023-06-01')
    // Sending a Bearer token as well is what made the old client look like it
    // worked right up until Anthropic rejected the request body.
    expect(anthropic.Authorization).toBeUndefined()

    const openai = authHeaders(account({ provider: 'openai', apiKey: 'sk-oai' }))
    expect(openai.Authorization).toBe('Bearer sk-oai')
    expect(openai['x-api-key']).toBeUndefined()
  })

  it('only demands a credential when the provider actually needs one', () => {
    expect(missingCredential(account({ provider: 'openai', apiKey: '' }))).toBe(true)
    expect(missingCredential(account({ provider: 'openai', apiKey: 'sk-x' }))).toBe(false)
    // A local model and a signed-in CLI both authenticate elsewhere.
    expect(missingCredential(account({ provider: 'ollama', apiKey: '' }))).toBe(false)
    expect(missingCredential(account({ provider: 'cli', apiKey: '' }))).toBe(false)
  })

  it('flattens a chat into one prompt for CLIs that take a single string', () => {
    const prompt = flattenMessages([
      { role: 'system', content: 'Be terse.' },
      { role: 'user', content: 'Why?' },
      { role: 'assistant', content: 'Because.' },
      { role: 'user', content: 'Expand.' }
    ])
    expect(prompt).toBe('Instructions:\nBe terse.\n\nWhy?\n\nYour previous reply:\nBecause.\n\nExpand.')
  })
})

describe('AI model names — what a picker should show', () => {
  it('drops the models that cannot answer a chat request', () => {
    expect(
      normalizeModelIds([
        'gpt-4o-mini',
        'text-embedding-3-small',
        'whisper-1',
        'dall-e-3',
        'omni-moderation-latest',
        'gpt-4o'
      ])
    ).toEqual(['gpt-4o', 'gpt-4o-mini'])
  })

  it('unqualifies Gemini names and de-duplicates', () => {
    expect(normalizeModelIds(['models/gemini-2.5-flash', 'gemini-2.5-flash', ' ', undefined])).toEqual([
      'gemini-2.5-flash'
    ])
  })

  it('drops completion-era models a chat request cannot use', () => {
    // Still listed by OpenAI, and they reject a message list outright.
    expect(
      normalizeModelIds(['gpt-4o', 'babbage-002', 'davinci-002', 'gpt-3.5-turbo-instruct', 'gpt-3.5-turbo'])
    ).toEqual(['gpt-3.5-turbo', 'gpt-4o'])
  })

  it('keeps a chat model whose name merely contains a filtered word', () => {
    expect(normalizeModelIds(['gpt-4o', 'nova-adaptive'])).toEqual(['gpt-4o', 'nova-adaptive'])
  })

  it('collapses dated snapshots into the model they are a snapshot of', () => {
    // The actual shape of OpenAI's list: one model, four entries.
    const { models, allModels } = buildModelLists(
      [
        'gpt-4o',
        'gpt-4o-2024-05-13',
        'gpt-4o-2024-08-06',
        'gpt-4o-2024-11-20',
        'gpt-4o-mini',
        'gpt-4o-mini-2024-07-18',
        'gpt-3.5-turbo',
        'gpt-3.5-turbo-0125'
      ].map((id) => ({ id }))
    )
    expect(models).toEqual(['gpt-3.5-turbo', 'gpt-4o', 'gpt-4o-mini'])
    // Nothing is actually lost — "show all" still reaches every snapshot.
    expect(allModels).toHaveLength(8)
  })

  it('keeps the newest snapshot when no undated id exists', () => {
    // Anthropic dates every id, so collapsing blindly would empty the list.
    const { models } = buildModelLists([
      { id: 'claude-haiku-4-5-20251001', created: 3 },
      { id: 'claude-haiku-4-5-20250101', created: 1 },
      { id: 'claude-opus-5-20260401', created: 4 }
    ])
    expect(models).toEqual(['claude-opus-5-20260401', 'claude-haiku-4-5-20251001'])
  })

  it('leaves a number that is not a release stamp alone', () => {
    // `-32768` is a context size and `-16k` is not digits at all; treating
    // either as a snapshot would merge two genuinely different models.
    const { models } = buildModelLists(
      ['mixtral-8x7b-32768', 'gpt-3.5-turbo-16k', 'llama-3.1-8b-instant'].map((id) => ({ id }))
    )
    expect(models).toEqual(['gpt-3.5-turbo-16k', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'])
  })

  it('orders by release date, newest first, before falling back to name order', () => {
    const { models } = buildModelLists([
      { id: 'old-model', created: 1_600_000_000_000 },
      { id: 'new-model', created: 1_700_000_000_000 },
      { id: 'undated-b' },
      { id: 'undated-a' }
    ])
    // Dated models lead — alphabetical is what buried gpt-4o under babbage.
    expect(models).toEqual(['new-model', 'old-model', 'undated-a', 'undated-b'])
  })

  it('keeps everything rather than showing an empty picker', () => {
    // The filter is a heuristic; a provider whose every name trips it should
    // still get a usable list.
    expect(normalizeModelIds(['my-embed-model'])).toEqual(['my-embed-model'])
  })
})

describe('generated avatar fallback', () => {
  it('gives the same author the same avatar every time', () => {
    // The graph shows one author across hundreds of rows; a seed that drifted
    // would make the same person look like several.
    expect(generatedAvatar('ada@example.com')).toBe(generatedAvatar('ada@example.com'))
  })

  it('gives different authors different avatars', () => {
    expect(generatedAvatar('ada@example.com')).not.toBe(generatedAvatar('grace@example.com'))
  })

  it('returns an SVG data-URI usable as a CSS background', () => {
    const uri = generatedAvatar('ada@example.com')
    expect(uri.startsWith('data:image/svg+xml,')).toBe(true)
    // Unescaped quotes would terminate the url("...") wrapper in Avatar.tsx.
    expect(uri).not.toContain('"')
  })

  it('fills the disc rather than leaving the row visible around the figure', () => {
    // `.ava` clips to a circle but paints no colour of its own, so the
    // blobatar has to carry its own backdrop — blobatar's default is
    // transparent, which would let the row show through around the figure.
    const bare = blobatarUri('ada@example.com')
    expect(generatedAvatar('ada@example.com')).not.toBe(bare)
    expect(generatedAvatar('ada@example.com').length).toBeGreaterThan(bare.length)
  })

  it('never returns an empty string for an author with no email or name', () => {
    expect(generatedAvatar('').length).toBeGreaterThan(0)
  })
})

describe('repo mood (the face the title-bar avatar wears)', () => {
  const entries = (n: number): RepoStatus['staged'] =>
    Array.from({ length: n }, (_, i) => ({ path: `f${i}.ts`, status: 'modified' as const }))

  const status = (over: Partial<RepoStatus> = {}): RepoStatus => ({
    current: 'main',
    tracking: 'origin/main',
    ahead: 0,
    behind: 0,
    staged: [],
    unstaged: [],
    conflicted: [],
    ...over
  })

  // Most readings need nothing but a status; the rest name the slice they use.
  const mood = (over: Partial<RepoStatus> = {}, rest: Partial<MoodInput> = {}): MoodHint =>
    repoMood({ status: status(over), ...rest })

  it('is neutral before the first status arrives', () => {
    // Startup must not flash a verdict about a repo nobody has read yet.
    expect(repoMood({ status: null })).toEqual({ mood: 'idle' })
  })

  it('is happy only when there is nothing local and an upstream to be in sync with', () => {
    expect(mood()).toEqual({ mood: 'happy', key: 'mood.clean' })
  })

  it('stays neutral on a branch that was never pushed', () => {
    // No upstream means "in sync" is not a claim we can make — not a clean slate.
    expect(mood({ tracking: null }).mood).toBe('idle')
  })

  it('is mad about conflicts, and says how many', () => {
    expect(mood({ conflicted: entries(3) })).toEqual({ mood: 'mad', key: 'mood.conflicts', vars: { n: 3 } })
  })

  it('lets conflicts win over everything else', () => {
    // One face, and the conflicts are the problem worth wearing.
    const m = mood({ conflicted: entries(1), ahead: 500, unstaged: entries(99) }, {
      mergeState: 'rebase',
      stashCount: 99
    })
    expect(m.mood).toBe('mad')
  })

  it('thinks about an operation git was never told how to finish', () => {
    // Conflict-free but still open: a rebase somebody walked away from.
    expect(mood({}, { mergeState: 'rebase' })).toEqual({ mood: 'thinking', key: 'mood.opRebase' })
    expect(mood({}, { mergeState: 'merge' }).key).toBe('mood.opMerge')
    expect(mood({}, { mergeState: 'cherry-pick' }).key).toBe('mood.opCherryPick')
    expect(mood({}, { mergeState: 'revert' }).key).toBe('mood.opRevert')
  })

  it('is scared of uncommitted work on a detached HEAD', () => {
    // The one state where doing the ordinary next thing loses something.
    expect(mood({ current: 'HEAD', tracking: null, unstaged: entries(2) })).toEqual({
      mood: 'scared',
      key: 'mood.detachedDirty',
      vars: { n: 2 }
    })
  })

  it('is merely unsure about a clean detached HEAD', () => {
    expect(mood({ current: 'HEAD', tracking: null })).toEqual({ mood: 'unsure', key: 'mood.detached' })
  })

  it('shrugs at a normal pile of work in progress', () => {
    // A face that turns sad at one unpushed commit is sad permanently, and a
    // permanent signal is not one.
    expect(mood({ ahead: UNPUSHED_SAD - 1 }).mood).toBe('idle')
    expect(mood({ behind: BEHIND_SAD - 1 }).mood).toBe('idle')
    expect(mood({ unstaged: entries(UNCOMMITTED_SAD - 1) }).mood).toBe('idle')
    expect(mood({}, { stashCount: STASH_SICK - 1 }).mood).toBe('happy')
  })

  it('turns sad once a pile crosses its threshold', () => {
    expect(mood({ ahead: UNPUSHED_SAD })).toEqual({
      mood: 'sad',
      key: 'mood.unpushed',
      vars: { n: UNPUSHED_SAD }
    })
    expect(mood({ behind: BEHIND_SAD }).key).toBe('mood.behind')
    expect(mood({ unstaged: entries(UNCOMMITTED_SAD) }).key).toBe('mood.uncommitted')
  })

  it('counts staged and unstaged together as one pile', () => {
    const half = Math.ceil(UNCOMMITTED_SAD / 2)
    const m = mood({ staged: entries(half), unstaged: entries(half) })
    expect(m.mood).toBe('sad')
    expect(m.vars).toEqual({ n: half * 2 })
  })

  it('looks sick at a stash hoard, but never over blocked work', () => {
    expect(mood({}, { stashCount: STASH_SICK })).toEqual({
      mood: 'sick',
      key: 'mood.stashes',
      vars: { n: STASH_SICK }
    })
    // A pile that is actually in the way still outranks the drawer.
    expect(mood({ ahead: UNPUSHED_SAD }, { stashCount: STASH_SICK }).mood).toBe('sad')
  })

  it('falls asleep over a dormant repository, and only a clean one', () => {
    const now = 1_800_000_000_000
    const daysAgo = (d: number): number => Math.round(now / 1000 - d * 86_400)

    expect(mood({}, { now, newestCommitAt: daysAgo(QUIET_DAYS) })).toEqual({
      mood: 'sleepy',
      key: 'mood.quiet',
      vars: { n: QUIET_DAYS }
    })
    expect(mood({}, { now, newestCommitAt: daysAgo(QUIET_DAYS - 1) }).mood).toBe('happy')
    // Dormant *and* dirty is not dormant — the work in progress is the story.
    expect(
      mood({ unstaged: entries(UNCOMMITTED_SAD) }, { now, newestCommitAt: daysAgo(QUIET_DAYS * 2) }).mood
    ).toBe('sad')
  })

  it('never falls asleep without a clock, so a missing slice cannot invent a face', () => {
    expect(mood({}, { newestCommitAt: 1 }).mood).toBe('happy')
  })
})

describe('launch shared tasks (compound run-once hoisting)', () => {
  // Mirrors the real-world shape: two store builds, both depending on the
  // same sync + version-bump tasks via dependsOn.
  const tasks = [
    { label: 'sync-config', type: 'shell', command: 'sync' },
    { label: 'bump-version', type: 'shell', command: 'bump' },
    { label: 'build-ios', type: 'shell', command: 'build-ios', dependsOn: ['sync-config', 'bump-version'] },
    { label: 'build-android', type: 'shell', command: 'build-android', dependsOn: ['sync-config', 'bump-version'] }
  ]
  const ios = { name: 'iOS', type: 'dart', request: 'attach', preLaunchTask: 'build-ios' }
  const android = { name: 'Android', type: 'dart', request: 'attach', preLaunchTask: 'build-android' }

  it('expands a dependsOn chain depth-first, deps before dependents', () => {
    expect(taskChain(ios, tasks)).toEqual(['sync-config', 'bump-version', 'build-ios'])
  })

  it('hoists only the tasks shared by two or more members, in run order', () => {
    expect(sharedTaskLabels([ios, android], tasks)).toEqual(['sync-config', 'bump-version'])
  })

  it('hoists nothing for a single member or disjoint chains', () => {
    expect(sharedTaskLabels([ios], tasks)).toEqual([])
    const other = { name: 'X', type: 'node', preLaunchTask: 'sync-config' }
    expect(sharedTaskLabels([{ name: 'Y', type: 'node', program: 'y.js' }, other], tasks)).toEqual([])
  })

  it('keeps members that still have their own work after hoisting', () => {
    const shared = sharedTaskLabels([ios, android], tasks)
    expect(memberFullyCovered(ios, tasks, shared)).toBe(false)
    expect(memberFullyCovered(android, tasks, shared)).toBe(false)
  })

  it('drops an attach-only member whose entire chain was hoisted', () => {
    const a = { name: 'A', request: 'attach', preLaunchTask: 'sync-config' }
    const b = { name: 'B', request: 'attach', preLaunchTask: 'sync-config' }
    const shared = sharedTaskLabels([a, b], tasks)
    expect(shared).toEqual(['sync-config'])
    expect(memberFullyCovered(a, tasks, shared)).toBe(true)
    // A launch-request member always spawns, even with an empty chain.
    const c = { name: 'C', request: 'launch', program: 'c.js', preLaunchTask: 'sync-config' }
    expect(memberFullyCovered(c, tasks, shared)).toBe(false)
  })
})

describe('launch hot actions (detectHotRuntime)', () => {
  const cfg = (o: object): never => ({ name: 'X', ...o }) as never

  it('reads a Dart-Code Flutter config, which never names the CLI', () => {
    // main.ts turns `type: dart` + a lib/ entrypoint into `flutter run`.
    expect(detectHotRuntime(cfg({ type: 'dart', program: 'lib/main.dart' }))?.id).toBe('flutter')
    expect(detectHotRuntime(cfg({ type: 'flutter' }))?.id).toBe('flutter')
    // A bare script is `dart run` — no interactive keys to press.
    expect(detectHotRuntime(cfg({ type: 'dart', program: 'bin/tool.dart' }))).toBeNull()
  })

  it('finds the runtime in a raw command line', () => {
    expect(detectHotRuntime(cfg({ command: 'flutter run -t lib/main.dart' }))?.id).toBe('flutter')
    expect(detectHotRuntime(cfg({ command: 'npx nodemon server.js' }))?.id).toBe('nodemon')
    expect(detectHotRuntime(cfg({ command: 'npx expo start --ios' }))?.id).toBe('expo')
    expect(detectHotRuntime(cfg({ command: 'react-native start' }))?.id).toBe('metro')
  })

  it('sees through an npm script to the dev server it starts', () => {
    const scripts = { dev: 'vite --port 3000', build: 'vite build' }
    expect(detectHotRuntime(cfg({ command: 'npm run dev' }), scripts)?.id).toBe('vite')
    // A build is a one-shot compile: nothing is listening afterwards.
    expect(detectHotRuntime(cfg({ command: 'npm run build' }), scripts)).toBeNull()
    // runtimeExecutable + runtimeArgs is the other way VS Code spells it.
    expect(detectHotRuntime(cfg({ runtimeExecutable: 'npm', runtimeArgs: ['run', 'dev'] }), scripts)?.id).toBe('vite')
  })

  it('expands one script through another', () => {
    const scripts = { dev: 'npm run dev:web', 'dev:web': 'vitest --watch' }
    expect(launchHaystack(cfg({ command: 'npm run dev' }), scripts)).toContain('vitest')
    expect(detectHotRuntime(cfg({ command: 'npm run dev' }), scripts)?.id).toBe('vitest')
  })

  it('does not read electron-vite as vite', () => {
    // The word boundary is the whole point: a hyphenated tool is a different
    // program, and it has no shortcut bar to talk to.
    expect(detectHotRuntime(cfg({ command: 'electron-vite dev' }))).toBeNull()
  })

  it('only offers test keys when the runner is actually watching', () => {
    expect(detectHotRuntime(cfg({ command: 'vitest' }))?.id).toBe('vitest')
    expect(detectHotRuntime(cfg({ command: 'vitest run' }))).toBeNull()
    expect(detectHotRuntime(cfg({ command: 'vitest run --watch' }))?.id).toBe('vitest')
    expect(detectHotRuntime(cfg({ command: 'jest' }))).toBeNull()
    expect(detectHotRuntime(cfg({ command: 'jest --watchAll' }))?.id).toBe('jest')
  })

  it('stays quiet for runtimes that reload on their own', () => {
    for (const command of ['node --watch server.js', 'ng serve', 'cargo watch -x run', 'next dev', 'tsc --watch']) {
      expect(detectHotRuntime(cfg({ command }))).toBeNull()
    }
  })

  it('covers the rest of the interactive CLIs', () => {
    // `dotnet watch` reloads on its own but keeps Ctrl+R for the edits hot
    // reload has to refuse.
    const dotnet = detectHotRuntime(cfg({ command: 'dotnet watch run' }))
    expect(dotnet?.id).toBe('dotnet')
    expect(dotnet?.actions[0].send).toBe('\x12')
    expect(detectHotRuntime(cfg({ command: 'npx wrangler dev' }))?.id).toBe('wrangler')
    expect(detectHotRuntime(cfg({ command: 'wrangler pages dev ./dist' }))?.id).toBe('wrangler')
    expect(detectHotRuntime(cfg({ command: 'mocha --watch' }))?.id).toBe('mocha')
    expect(detectHotRuntime(cfg({ command: 'ava --watch' }))?.id).toBe('ava')
    // Both test runners are silent outside watch mode.
    expect(detectHotRuntime(cfg({ command: 'mocha' }))).toBeNull()
    expect(detectHotRuntime(cfg({ command: 'ava' }))).toBeNull()
    // `ava` is a short word — it must not be found inside another one.
    expect(detectHotRuntime(cfg({ command: 'java -jar app.jar --watch' }))).toBeNull()
  })

  it('never claims a compound — a compound is sessions, not a process', () => {
    expect(detectHotRuntime(cfg({ type: 'compound', compound: ['A', 'B'], command: 'flutter run' }))).toBeNull()
  })

  it('lets a config override the detection, and turn it off', () => {
    const custom = detectHotRuntime(
      cfg({ command: 'python app.py', gitcito: { hotActions: [{ label: 'Reload', send: 'r', icon: 'reload' }] } })
    )
    expect(custom?.actions).toHaveLength(1)
    expect(custom?.actions[0]).toMatchObject({ send: 'r', label: 'Reload', keyHint: 'r', primary: true })
    // An empty array is how a repo says "these buttons are wrong for me".
    expect(detectHotRuntime(cfg({ command: 'flutter run', gitcito: { hotActions: [] } }))).toBeNull()
  })

  it('shows a newline in an override as the Enter key', () => {
    const rt = detectHotRuntime(cfg({ gitcito: { hotActions: [{ label: 'Restart', send: 'rs\n' }] } }))
    expect(rt?.actions[0].keyHint).toBe('rs ⏎')
  })

  it('splits the actions into buttons and an overflow menu', () => {
    const flutter = detectHotRuntime(cfg({ type: 'flutter' }))!
    expect(primaryActions(flutter).map((a) => a.send)).toEqual(['r', 'R'])
    expect(overflowActions(flutter).length).toBeGreaterThan(0)
    // Everything is one or the other, nothing is both.
    expect(primaryActions(flutter).length + overflowActions(flutter).length).toBe(flutter.actions.length)
  })
})

describe('pages that ride on a repository tab', () => {
  const repoTab = (id: string, path: string, pages?: object[]): never =>
    ({ id, kind: 'repo', name: id, repos: [{ path, name: id }], activeRepoPath: path, ...(pages ? { pages } : {}) }) as never
  const groupTab = (id: string, path: string): never =>
    ({ id, kind: 'group', name: id, repos: [{ path, name: id }], activeRepoPath: path }) as never
  const wiki = (repoPath: string): never => ({ type: 'wiki', repoPath }) as never
  const devtools = (repoPath: string, launchId: number): never =>
    ({ type: 'devtools', repoPath, launchId, url: `http://127.0.0.1:${launchId}/`, label: 'app', tool: 'Flutter DevTools' }) as never

  it('attaches a repo-scoped page to that repository’s tab', () => {
    const plan = planAttach([repoTab('t1', '/r')], 't1', wiki('/r'))
    expect(plan).toEqual({ tabId: 't1', pages: [wiki('/r')], index: 0 })
  })

  it('prefers the tab you are looking at when two hold the same repo', () => {
    const tabs = [repoTab('t1', '/r'), repoTab('t2', '/r')]
    expect(planAttach(tabs, 't2', wiki('/r'))?.tabId).toBe('t2')
  })

  it('attaches to a group tab too, selecting the repository it belongs to', () => {
    // Most people keep their repos filed in groups; a page that skipped them
    // would land in a tab of its own, far from the repository it belongs to.
    const plan = planAttach([groupTab('g1', '/r')], 'g1', wiki('/r'))
    expect(plan).toMatchObject({ tabId: 'g1', index: 0, activeRepoPath: '/r' })
  })

  it('falls back to a tab of its own when nothing holds the repository', () => {
    // "Nothing happens" is the one outcome an open action may not have.
    expect(planAttach([repoTab('t1', '/other')], 't1', wiki('/r'))).toBeNull()
    expect(planAttach([], null, wiki('/r'))).toBeNull()
  })

  it('gives each repository in a group only its own icons', () => {
    const pages = [wiki('/a'), devtools('/b', 7), wiki('/b')]
    expect(pagesForRepo(pages, '/b').map((x) => x.index)).toEqual([1, 2])
    expect(pagesForRepo(pages, '/a').map((x) => x.index)).toEqual([0])
    expect(pagesForRepo(undefined, '/a')).toEqual([])
  })

  it('leaves pages that belong to no repository alone', () => {
    expect(planAttach([repoTab('t1', '/r')], 't1', { type: 'changelog' } as never)).toBeNull()
  })

  it('replaces a page in place instead of multiplying icons', () => {
    // A restarted app announces a new DevTools address; the session is the same,
    // so the icon must be too.
    const tabs = [repoTab('t1', '/r', [devtools('/r', 7)])]
    const plan = planAttach(tabs, 't1', devtools('/r', 7))
    expect(plan?.pages).toHaveLength(1)
    expect(plan?.index).toBe(0)
    // A second session is a second icon.
    expect(planAttach(tabs, 't1', devtools('/r', 8))?.pages).toHaveLength(2)
  })

  it('attaches pull requests to their repository, one icon per PR', () => {
    const pr = (number: number, remoteUrl = 'https://github.com/o/r.git'): never =>
      ({ type: 'pr', repoPath: '/r', remoteUrl, number, title: `PR ${number}` }) as never
    // In a group, the PR rides on its repository's chip, which becomes the selected one.
    expect(planAttach([groupTab('g1', '/r')], 'g1', pr(59))).toMatchObject({ tabId: 'g1', index: 0, activeRepoPath: '/r' })
    const tabs = [repoTab('t1', '/r', [pr(59)])]
    // The same PR again focuses its icon; another PR adds one.
    expect(planAttach(tabs, 't1', pr(59))).toMatchObject({ index: 0, pages: [pr(59)] })
    expect(planAttach(tabs, 't1', pr(60))?.pages).toHaveLength(2)
    // Same number on another remote (a fork) is a different PR.
    expect(planAttach(tabs, 't1', pr(59, 'https://github.com/fork/r.git'))?.pages).toHaveLength(2)
  })

  it('drops back to the repository when the open page is closed', () => {
    expect(planClose([wiki('/r'), devtools('/r', 7)], 0, 0)).toEqual({ pages: [devtools('/r', 7)], activePage: null })
    // Closing a page to the left of the open one keeps you on the same page.
    expect(planClose([wiki('/r'), devtools('/r', 7)], 1, 0)).toEqual({ pages: [devtools('/r', 7)], activePage: 0 })
    expect(planClose([wiki('/r')], 0, 0)).toEqual({ pages: [], activePage: null })
  })
})

describe('bookmarks: finding the line again', () => {
  const mark = (line: number, snippet: string): never =>
    ({ id: 'b1', file: 'src/a.ts', line, snippet, createdAt: 1 }) as never
  const file = [
    'import { thing } from "./thing"',
    '',
    'export function total(items: Item[]): number {',
    '  return items.reduce((sum, i) => sum + i.price, 0)',
    '}'
  ]

  it('is exact when the line has not moved', () => {
    expect(locateBookmark(mark(3, file[2]), file)).toEqual({ line: 3, state: 'exact' })
  })

  it('follows the line when something was inserted above it', () => {
    const shifted = ['// a new header', '// and another', ...file]
    expect(locateBookmark(mark(3, file[2]), shifted)).toEqual({ line: 5, state: 'moved' })
  })

  it('follows it when lines were deleted above it', () => {
    expect(locateBookmark(mark(5, file[2]), file.slice(0))).toEqual({ line: 3, state: 'moved' })
  })

  it('still finds it when only the whitespace changed', () => {
    const reindented = [...file]
    reindented[3] = '    return items.reduce((sum, i) => sum + i.price, 0)'
    expect(locateBookmark(mark(4, file[3]), reindented)).toEqual({ line: 4, state: 'exact' })
    // …and when the reindent also moved it.
    expect(locateBookmark(mark(2, file[3]), reindented).state).toBe('moved')
  })

  it('says lost rather than opening the wrong line', () => {
    // The silent failure mode is the one that matters: landing on line 3 of a
    // rewritten file and pretending it is the bookmark.
    const rewritten = ['export const nothing = 1', 'export const like = 2', 'export const before = 3']
    const found = locateBookmark(mark(3, file[2]), rewritten)
    expect(found.state).toBe('lost')
    expect(found.line).toBe(3)
  })

  it('picks the copy nearest to where it used to be', () => {
    const dup = ['x()', 'x()', 'x()', 'x()', 'x()']
    expect(locateBookmark(mark(4, 'x()'), dup)).toEqual({ line: 4, state: 'exact' })
    expect(locateBookmark(mark(9, 'x()'), dup)).toEqual({ line: 5, state: 'moved' })
  })

  it('falls back to the number for a blank line, which matches nothing', () => {
    expect(locateBookmark(mark(2, ''), file)).toEqual({ line: 2, state: 'exact' })
    expect(locateBookmark(mark(99, ''), file).state).toBe('lost')
  })

  it('labels a bookmark by its note, then its line, then its place', () => {
    expect(bookmarkLabel(mark(3, 'const x = 1'))).toBe('const x = 1')
    expect(bookmarkLabel({ ...(mark(3, 'const x = 1') as object), note: 'fix this' } as never)).toBe('fix this')
    expect(bookmarkLabel(mark(3, '   '))).toBe('a.ts:3')
  })

  it('lists the newest first', () => {
    const a = { id: 'a', file: 'x', line: 1, snippet: '', createdAt: 1 } as never
    const b = { id: 'b', file: 'x', line: 1, snippet: '', createdAt: 2 } as never
    expect(sortBookmarks([a, b]).map((x) => x.id)).toEqual(['b', 'a'])
  })
})

describe('problems panel filtering', () => {
  const p = (file: string, severity: 'error' | 'warning' | 'info', message: string, code?: string): never =>
    ({ file, line: 1, col: 1, severity, message, source: 'tsc', ...(code ? { code } : {}) }) as never
  const all = [
    p('src/a.ts', 'error', 'Cannot find name x', 'TS2304'),
    p('src/a.ts', 'warning', 'Unused variable'),
    p('src/deep/b.ts', 'info', 'Consider const'),
    p('README.md', 'warning', 'Trailing space')
  ]

  it('counts by severity', () => {
    expect(countBySeverity(all)).toEqual({ error: 1, warning: 2, info: 1 })
  })

  it('treats an empty severity list as no filter, not as nothing', () => {
    // The chips start unlit: that has to mean "show everything".
    const base = { severities: [], changedOnly: false, changedFiles: [], query: '' }
    expect(filterProblems(all, base)).toHaveLength(4)
    expect(filterProblems(all, { ...base, severities: ['error'] })).toHaveLength(1)
  })

  it('narrows to the files with uncommitted changes', () => {
    const out = filterProblems(all, {
      severities: [],
      changedOnly: true,
      changedFiles: ['src/a.ts'],
      query: ''
    })
    expect(out.map((x) => x.file)).toEqual(['src/a.ts', 'src/a.ts'])
  })

  it('searches the message, the path, the code and the tool', () => {
    const base = { severities: [], changedOnly: false, changedFiles: [] }
    expect(filterProblems(all, { ...base, query: 'unused' })).toHaveLength(1)
    expect(filterProblems(all, { ...base, query: 'deep/' })).toHaveLength(1)
    expect(filterProblems(all, { ...base, query: 'ts2304' })).toHaveLength(1)
    expect(filterProblems(all, { ...base, query: 'tsc' })).toHaveLength(4)
  })

  it('groups by file, keeping the incoming order and counting each group', () => {
    const groups = groupByFile(all)
    expect(groups.map((g) => g.file)).toEqual(['src/a.ts', 'src/deep/b.ts', 'README.md'])
    expect(groups[0].counts).toEqual({ error: 1, warning: 1, info: 0 })
  })

  it('splits a path into the name and the directory', () => {
    expect(baseName('src/deep/b.ts')).toBe('b.ts')
    expect(dirName('src/deep/b.ts')).toBe('src/deep')
    expect(dirName('README.md')).toBe('')
  })
})

describe('launch run targets (device picker)', () => {
  const cfg = (o: object): never => ({ name: 'X', ...o }) as never
  const iphone = {
    id: 'UDID-1',
    name: 'iPhone 16',
    platform: 'ios',
    kind: 'simulator',
    running: true,
    source: 'simctl'
  } as never
  const pixel = {
    id: '39121FDJG0018Z',
    name: 'Pixel 8',
    platform: 'android',
    kind: 'device',
    running: true,
    source: 'adb'
  } as never
  const avd = {
    id: 'Pixel_7_API_34',
    name: 'Pixel 7 API 34',
    platform: 'android',
    kind: 'simulator',
    running: false,
    source: 'avd'
  } as never

  it('recognises every family that takes a device', () => {
    expect(deviceFamily(cfg({ type: 'dart', program: 'lib/main.dart' }))).toBe('flutter')
    expect(deviceFamily(cfg({ command: 'npx react-native run-android' }))).toBe('rn-android')
    expect(deviceFamily(cfg({ command: 'npx react-native run-ios' }))).toBe('rn-ios')
    expect(deviceFamily(cfg({ command: 'npx expo run:ios' }))).toBe('expo-run-ios')
    expect(deviceFamily(cfg({ command: 'npx expo start' }))).toBe('expo')
    expect(deviceFamily(cfg({ command: 'npx cap run android' }))).toBe('cap-android')
    expect(deviceFamily(cfg({ command: 'xcodebuild -scheme App' }))).toBe('xcodebuild')
    // A plain server has no device concept at all.
    expect(deviceFamily(cfg({ command: 'node server.js' }))).toBeNull()
  })

  it('limits the picker to the platforms a family can reach', () => {
    expect(familyPlatforms('rn-android')).toEqual(['android'])
    expect(familyPlatforms('xcodebuild')).toEqual(['ios'])
    expect(familyPlatforms('flutter')).toContain('web')
    expect(familyPlatforms(null)).toEqual([])
  })

  it('unions the platforms across a repo, and stays quiet when none apply', () => {
    const configs = [cfg({ command: 'npx react-native run-ios' }), cfg({ command: 'npx cap run android' })]
    expect(repoDevicePlatforms(configs).sort()).toEqual(['android', 'ios'])
    expect(repoWantsDevices([cfg({ command: 'node server.js' })])).toBe(false)
  })

  it('writes the device into the flag each runtime actually reads', () => {
    expect(applyDevice(cfg({ type: 'flutter' }), iphone).args).toEqual(['-d', 'UDID-1'])
    expect(applyDevice(cfg({ command: 'npx react-native run-ios' }), iphone).command).toContain('--udid UDID-1')
    expect(applyDevice(cfg({ command: 'npx react-native run-android' }), pixel).command).toContain(
      '--deviceId=39121FDJG0018Z'
    )
    expect(applyDevice(cfg({ command: 'npx cap run android' }), pixel).command).toContain('--target 39121FDJG0018Z')
    expect(applyDevice(cfg({ command: 'xcodebuild -scheme App' }), iphone).command).toContain(
      '-destination id=UDID-1'
    )
  })

  it('never overrides a device the config already names', () => {
    const explicit = cfg({ type: 'flutter', args: ['-d', 'chrome'] })
    expect(applyDevice(explicit, iphone).args).toEqual(['-d', 'chrome'])
    const dartCode = cfg({ type: 'dart', program: 'lib/main.dart', deviceId: 'macos' })
    expect(applyDevice(dartCode, iphone).args).toBeUndefined()
    const rn = cfg({ command: 'react-native run-ios --simulator "iPhone 15"' })
    expect(applyDevice(rn, iphone).command).toBe('react-native run-ios --simulator "iPhone 15"')
  })

  it('always exports the choice to the environment', () => {
    // The only lever left when a config runs a wrapper script we must not edit.
    const env = applyDevice(cfg({ command: 'npx expo start' }), pixel).env
    expect(env).toMatchObject({
      GITCITO_DEVICE_ID: '39121FDJG0018Z',
      GITCITO_DEVICE_NAME: 'Pixel 8',
      GITCITO_DEVICE_PLATFORM: 'android',
      // What makes a plain adb / Gradle flow hit the same handset.
      ANDROID_SERIAL: '39121FDJG0018Z'
    })
    // An AVD name is not a serial, so it must not be handed to adb.
    expect(applyDevice(cfg({ command: 'npx expo start' }), avd).env?.ANDROID_SERIAL).toBeUndefined()
  })

  it('leaves configs with no device concept untouched', () => {
    const plain = cfg({ command: 'node server.js' })
    expect(applyDevice(plain, iphone)).toBe(plain)
    expect(applyDevice(plain, null)).toBe(plain)
  })

  it('falls back to the environment when an id would need quoting', () => {
    const odd = { ...(iphone as object), id: 'iPhone 16 Pro Max' } as never
    const out = applyDevice(cfg({ type: 'flutter' }), odd)
    expect(out.args).toBeUndefined()
    expect(out.env?.GITCITO_DEVICE_ID).toBe('iPhone 16 Pro Max')
  })
})

describe('launch ${input:…} prompts (launchInputs + resolveInputTokens)', () => {
  const inputs = [
    { id: 'who', type: 'promptString', description: 'Who?', default: 'gitcito' },
    {
      id: 'greeting',
      type: 'pickString',
      description: 'Pick a greeting',
      default: 'hola',
      options: ['hola', { label: 'English', value: 'hello' }, 'ciao']
    },
    { id: 'secret', type: 'promptString', password: true }
  ]
  const mkGroup = (configs: object[], tasks: object[] = []): never =>
    ({ id: '/r', dir: '/r', label: 'Workspace', isRoot: true, configs, tasks, inputs }) as never

  it('collects referenced input ids in first-seen order, defined ids only', () => {
    const config = {
      name: 'A',
      args: ['--from', '${input:who}'],
      env: { GREETING: '${input:greeting}', MISSING: '${input:undefined-id}' }
    }
    expect(collectInputRefs(mkGroup([config]), config as never)).toEqual(['who', 'greeting'])
  })

  it('collects across compound members and their task chains, deduped', () => {
    const a = { name: 'A', args: ['${input:who}'], preLaunchTask: 'build' }
    const b = { name: 'B', args: ['${input:who}'] }
    const compound = { name: 'Both', compound: ['A', 'B'] }
    const tasks = [
      { label: 'prep', args: ['${input:greeting}'] },
      { label: 'build', command: 'make', dependsOn: 'prep' }
    ]
    const group = mkGroup([a, b, compound], tasks)
    expect(collectInputRefs(group, compound as never)).toEqual(['who', 'greeting'])
  })

  it('normalises mixed string/object options and finds the default', () => {
    const pick = inputs[1] as never
    expect(normalizeOptions(pick)).toEqual([
      { label: 'hola', value: 'hola' },
      { label: 'English', value: 'hello' },
      { label: 'ciao', value: 'ciao' }
    ])
    expect(defaultOptionIndex(pick)).toBe(0)
    expect(defaultOptionIndex({ ...(pick as object), default: 'hello' } as never)).toBe(1)
    expect(defaultOptionIndex({ ...(pick as object), default: 'nope' } as never)).toBe(0)
  })

  it('renders a picker only for pickString with options', () => {
    expect(isPickInput(inputs[1] as never)).toBe(true)
    expect(isPickInput(inputs[0] as never)).toBe(false)
    expect(isPickInput({ id: 'x', type: 'pickString' } as never)).toBe(false)
  })

  it('resolves ${input:id} tokens deep in configs and tasks, leaving unknown ids intact', () => {
    const config = {
      name: 'Run ${input:who}',
      args: ['--from', '${input:who}', '${input:who}+${input:greeting}'],
      env: { GREETING: '${input:greeting}', KEEP: '${input:unknown}' },
      nested: { deep: ['${input:who}'] }
    }
    const out = resolveInputTokens(config, { who: 'carlos', greeting: 'hola' })
    expect(out.name).toBe('Run carlos')
    expect(out.args).toEqual(['--from', 'carlos', 'carlos+hola'])
    expect(out.env).toEqual({ GREETING: 'hola', KEEP: '${input:unknown}' })
    expect(out.nested).toEqual({ deep: ['carlos'] })
  })
})

describe('chat text tokenizer', () => {
  it('splits plain text, links and image paths', () => {
    const tokens = tokenizeChatText('See docs/logo.png and https://example.com/page for details.')
    expect(tokens).toEqual([
      { kind: 'text', value: 'See ' },
      { kind: 'image', value: 'docs/logo.png' },
      { kind: 'text', value: ' and ' },
      { kind: 'link', value: 'https://example.com/page', image: false },
      { kind: 'text', value: ' for details.' }
    ])
  })

  it('marks image URLs as links with the image flag', () => {
    const tokens = tokenizeChatText('https://example.com/shot.webp?v=2')
    expect(tokens).toEqual([{ kind: 'link', value: 'https://example.com/shot.webp?v=2', image: true }])
  })

  it('trims sentence punctuation from a URL but keeps it as text', () => {
    const tokens = tokenizeChatText('Read https://example.com/a).')
    expect(tokens).toEqual([
      { kind: 'text', value: 'Read ' },
      { kind: 'link', value: 'https://example.com/a', image: false },
      { kind: 'text', value: ').' }
    ])
  })

  it('detects bare image filenames and nested paths', () => {
    expect(tokenizeChatText('logo.svg')).toEqual([{ kind: 'image', value: 'logo.svg' }])
    expect(tokenizeChatText('a/b/c/pic.JPEG rocks')).toEqual([
      { kind: 'image', value: 'a/b/c/pic.JPEG' },
      { kind: 'text', value: ' rocks' }
    ])
  })

  it('leaves text without links or images as a single token', () => {
    expect(tokenizeChatText('nothing to see here')).toEqual([{ kind: 'text', value: 'nothing to see here' }])
    expect(tokenizeChatText('script.ts is not an image')).toEqual([
      { kind: 'text', value: 'script.ts is not an image' }
    ])
  })

  it('classifies image refs by extension, ignoring query strings', () => {
    expect(isImageRef('shot.png')).toBe(true)
    expect(isImageRef('https://x.test/a/b.gif#frag')).toBe(true)
    expect(isImageRef('archive.tar.gz')).toBe(false)
    expect(isImageRef('.png')).toBe(false)
  })
})

describe('stepRange (Shift+↑/↓ range selection)', () => {
  const order = ['a', 'b', 'c', 'd', 'e']

  it('starts a range one step from the anchor', () => {
    expect(stepRange(order, 'b', null, 1)).toEqual({ ids: ['b', 'c'], end: 'c' })
    expect(stepRange(order, 'b', null, -1)).toEqual({ ids: ['a', 'b'], end: 'a' })
  })

  it('grows away from the anchor and shrinks back toward it', () => {
    expect(stepRange(order, 'b', 'c', 1)).toEqual({ ids: ['b', 'c', 'd'], end: 'd' })
    expect(stepRange(order, 'b', 'd', -1)).toEqual({ ids: ['b', 'c'], end: 'c' })
  })

  it('crosses the anchor, flipping the range direction', () => {
    expect(stepRange(order, 'b', 'b', -1)).toEqual({ ids: ['a', 'b'], end: 'a' })
    expect(stepRange(order, 'c', 'b', -1)).toEqual({ ids: ['a', 'b', 'c'], end: 'a' })
  })

  it('clamps at both ends of the list', () => {
    expect(stepRange(order, 'a', 'a', -1)).toEqual({ ids: ['a'], end: 'a' })
    expect(stepRange(order, 'e', 'e', 1)).toEqual({ ids: ['e'], end: 'e' })
    expect(stepRange(order, 'd', 'e', 1)).toEqual({ ids: ['d', 'e'], end: 'e' })
  })

  it('returns null when the anchor left the list, restarts when the end did', () => {
    expect(stepRange(order, 'zz', null, 1)).toBeNull()
    // end no longer present (list refiltered): treated as a fresh range.
    expect(stepRange(order, 'b', 'zz', 1)).toEqual({ ids: ['b', 'c'], end: 'c' })
  })

  it('handles a single-item list', () => {
    expect(stepRange(['only'], 'only', null, 1)).toEqual({ ids: ['only'], end: 'only' })
  })
})

describe('stackPr (stacked-PR autopilot planning)', () => {
  const stack = {
    trunk: 'main',
    branches: [
      { name: 'feature/api', parent: 'main', isCurrent: false, ahead: 3, needsRestack: false },
      { name: 'feature/ui', parent: 'feature/api', isCurrent: true, ahead: 2, needsRestack: false }
    ]
  }

  it('plans creates bottom-up with chained bases when no PRs exist', () => {
    const plan = planStackSubmit(stack, [], 'main')
    expect(plan).toEqual([
      { branch: 'feature/api', base: 'main', action: 'create' },
      { branch: 'feature/ui', base: 'feature/api', action: 'create' }
    ])
  })

  it('is idempotent: correct existing PRs come back as ok', () => {
    const prs = [
      { id: 10, sourceBranch: 'feature/api', targetBranch: 'main', url: 'u10' },
      { id: 11, sourceBranch: 'feature/ui', targetBranch: 'feature/api', url: 'u11' }
    ]
    expect(planStackSubmit(stack, prs, 'main').every((a) => a.action === 'ok')).toBe(true)
  })

  it('retargets a PR whose base drifted', () => {
    const prs = [
      { id: 10, sourceBranch: 'feature/api', targetBranch: 'main', url: 'u10' },
      { id: 11, sourceBranch: 'feature/ui', targetBranch: 'main', url: 'u11' }
    ]
    const plan = planStackSubmit(stack, prs, 'main')
    expect(plan[1]).toEqual({ branch: 'feature/ui', base: 'feature/api', action: 'retarget', number: 11, url: 'u11' })
  })

  it('falls back to the default trunk when the stack has none', () => {
    const noTrunk = { ...stack, trunk: '', branches: [{ ...stack.branches[0], parent: null }] }
    expect(planStackSubmit(noTrunk, [], 'develop')[0].base).toBe('develop')
  })

  it('builds a section listing top→bottom with a self pointer', () => {
    const section = buildStackSection(
      [
        { branch: 'feature/api', number: 10 },
        { branch: 'feature/ui', number: 11 }
      ],
      10,
      'main'
    )
    expect(section.startsWith(STACK_SECTION_START)).toBe(true)
    expect(section.endsWith(STACK_SECTION_END)).toBe(true)
    // Top of the stack renders first; the self entry carries the pointer.
    expect(section.indexOf('#11')).toBeLessThan(section.indexOf('#10'))
    expect(section).toContain('**#10 ◀**')
    expect(section).not.toContain('**#11')
  })

  it('mergeStackSection appends once, then replaces in place', () => {
    const section1 = buildStackSection([{ branch: 'a', number: 1 }], 1, 'main')
    const body1 = mergeStackSection('My description.', section1)
    expect(body1).toContain('My description.')
    expect(body1).toContain('#1')

    const section2 = buildStackSection(
      [
        { branch: 'a', number: 1 },
        { branch: 'b', number: 2 }
      ],
      1,
      'main'
    )
    const body2 = mergeStackSection(body1, section2)
    expect(body2).toContain('My description.')
    expect(body2).toContain('#2')
    expect(body2.match(new RegExp(STACK_SECTION_START, 'g'))?.length).toBe(1)
  })

  it('mergeStackSection on an empty body is just the section', () => {
    const section = buildStackSection([{ branch: 'a', number: 1 }], 1, 'main')
    expect(mergeStackSection('', section)).toBe(section)
  })
})

describe('parseWorkflowName (local CI)', () => {
  it('reads a plain top-level name', () => {
    expect(parseWorkflowName('name: CI\non: [push]\n')).toBe('CI')
  })
  it('strips quotes', () => {
    expect(parseWorkflowName('name: "Build & Test"\njobs:\n')).toBe('Build & Test')
  })
  it('returns null without a name', () => {
    expect(parseWorkflowName('on: [push]\njobs:\n  x: {}\n')).toBeNull()
  })
  it('ignores an indented name inside a job', () => {
    expect(parseWorkflowName('on: [push]\njobs:\n  build:\n    name: inner\n')).toBeNull()
  })
})

describe('fileSize helpers (size-cap refusals)', () => {
  it('parses the byte count out of a raw refusal message', () => {
    expect(parseTooLargeError(`${FILE_TOO_LARGE_PREFIX}12345`)).toBe(12345)
  })
  it('parses when IPC wrapped the message', () => {
    expect(parseTooLargeError(`Error invoking remote handler: Error: ${FILE_TOO_LARGE_PREFIX}99`)).toBe(99)
  })
  it('returns null for unrelated errors', () => {
    expect(parseTooLargeError('fatal: not a git repository')).toBeNull()
  })
  it('formats bytes at each magnitude', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(2048)).toBe('2 KB')
    expect(formatBytes(7.3 * 1024 * 1024)).toBe('7.3 MB')
    expect(formatBytes(2.5 * 1024 * 1024 * 1024)).toBe('2.5 GB')
  })
})


describe('worktreeForBranch', () => {
  const wt = (over: Partial<WorktreeInfo>): WorktreeInfo => ({
    path: '/repo',
    branch: null,
    head: 'abc1234',
    isMain: false,
    isCurrent: false,
    locked: false,
    lockReason: null,
    detached: false,
    prunable: false,
    ...over
  })

  it('finds the other worktree holding the branch', () => {
    const trees = [wt({ path: '/repo', branch: 'main', isMain: true, isCurrent: true }), wt({ path: '/repo--feat', branch: 'feat' })]
    expect(worktreeForBranch(trees, 'feat')?.path).toBe('/repo--feat')
  })

  // The current worktree is where the user already is — checking out the branch
  // it holds is a no-op, not a trip somewhere else.
  it('ignores the worktree you are standing in', () => {
    const trees = [wt({ path: '/repo', branch: 'feat', isCurrent: true })]
    expect(worktreeForBranch(trees, 'feat')).toBeUndefined()
  })

  it('ignores a detached worktree that happens to carry the name', () => {
    const trees = [wt({ path: '/repo--old', branch: 'feat', detached: true })]
    expect(worktreeForBranch(trees, 'feat')).toBeUndefined()
  })

  it('says nothing for a branch no worktree holds', () => {
    const trees = [wt({ path: '/repo--feat', branch: 'feat' })]
    expect(worktreeForBranch(trees, 'other')).toBeUndefined()
  })

  it('names the tab after the repo and the branch', () => {
    const w = wt({ path: '/src/gitcito/.claude/worktrees/rename', branch: 'worktree-rename' })
    expect(worktreeTabName('/src/gitcito/', w)).toBe('gitcito · worktree-rename')
  })

  it('falls back to the folder when the worktree is detached', () => {
    const w = wt({ path: '/src/gitcito--spike', branch: null, detached: true })
    expect(worktreeTabName('/src/gitcito', w)).toBe('gitcito · gitcito--spike')
  })

  it('labels a row by branch, then short commit, then folder', () => {
    expect(worktreeDisplayName(wt({ branch: 'feat' }))).toBe('feat')
    expect(worktreeDisplayName(wt({ detached: true, head: 'abcdef1234' }))).toBe('abcdef1')
    expect(worktreeDisplayName(wt({ path: 'C:\\src\\repo--x\\' }))).toBe('repo--x')
  })

  it('counts only the missing worktrees prune would actually forget', () => {
    const trees = [
      wt({ path: '/a', prunable: true }),
      wt({ path: '/b', prunable: true, locked: true }),
      wt({ path: '/c' })
    ]
    expect(prunableWorktreeCount(trees)).toBe(1)
  })

  it('finds a worktree open in any workspace, whatever the path spelling', () => {
    const tab = (path: string): TabState => ({ id: path, kind: 'repo', name: path, repos: [{ path, name: path }], activeRepoPath: path })
    const page: TabState = { id: 'p', kind: 'page', name: 'p', page: { type: 'changelog' } } as TabState
    expect(isRepoOpenInTabs([[page], [tab('D:/src/wt/')]], 'd:\\src\\wt')).toBe(true)
    expect(isRepoOpenInTabs([[page, tab('/src/other')]], '/src/wt')).toBe(false)
  })
})

describe('worktree grouping', () => {
  const ref = (path: string, name = '', worktreeRoot?: string): RepoRef => ({ path, name: name || path, worktreeRoot })
  const repoTab = (id: string, repo: RepoRef): TabState =>
    ({ id, kind: 'repo', name: repo.name, repos: [repo], activeRepoPath: repo.path }) as TabState
  const groupTab = (id: string, name: string, repos: RepoRef[]): TabState =>
    ({ id, kind: 'group', name, repos, activeRepoPath: repos[0]?.path ?? null }) as TabState

  it('converts the standalone root tab and defaults to its folder name', () => {
    const tabs = [repoTab('t1', ref('/src/mastery', 'mastery'))]
    expect(planWorktreeGroup(tabs, '/src/mastery')).toEqual({
      kind: 'convert',
      tabId: 't1',
      defaultName: 'mastery'
    })
  })

  it('converts a standalone sibling worktree tab too', () => {
    const tabs = [repoTab('t1', ref('/src/mastery--feat', 'mastery · feat', '/src/mastery'))]
    expect(planWorktreeGroup(tabs, '/src/mastery')).toEqual({
      kind: 'convert',
      tabId: 't1',
      defaultName: 'mastery'
    })
  })

  it('adds to the group the root already lives in', () => {
    const tabs = [groupTab('g1', 'Work', [ref('/src/mastery', 'mastery')])]
    expect(planWorktreeGroup(tabs, '/src/mastery')).toEqual({ kind: 'add', tabId: 'g1', groupName: 'Work' })
  })

  it('adds to a group holding only a sibling worktree', () => {
    const tabs = [groupTab('g1', 'Work', [ref('/src/mastery--feat', 'mastery · feat', '/src/mastery')])]
    expect(planWorktreeGroup(tabs, '/src/mastery')).toEqual({ kind: 'add', tabId: 'g1', groupName: 'Work' })
  })

  it('returns null when the family is not open', () => {
    const tabs = [repoTab('t1', ref('/src/other', 'other')), groupTab('g1', 'Work', [ref('/src/again', 'again')])]
    expect(planWorktreeGroup(tabs, '/src/mastery')).toBeNull()
  })

  it('does not match a similarly-prefixed different repository', () => {
    const tabs = [repoTab('t1', ref('/src/mastery2', 'mastery2'))]
    expect(planWorktreeGroup(tabs, '/src/mastery')).toBeNull()
  })

  it('matches case-insensitively on drive letters', () => {
    const tabs = [repoTab('t1', ref('C:/src/mastery', 'mastery'))]
    expect(planWorktreeGroup(tabs, 'c:/src/mastery')).toEqual({
      kind: 'convert',
      tabId: 't1',
      defaultName: 'mastery'
    })
  })
})

describe('worktreeLeafLabel', () => {
  const ref = (path: string, name = '', worktreeRoot?: string): RepoRef => ({ path, name: name || path, worktreeRoot })

  it('strips the root prefix when the family is present', () => {
    const me = ref('/src/m--feat', 'm · feat/x', '/src/m')
    expect(worktreeLeafLabel(me, [me, ref('/src/m', 'm')])).toBe('feat/x')
  })

  it('uses the sibling worktree as family too', () => {
    const me = ref('/src/m--feat', 'm · feat', '/src/m')
    const sib = ref('/src/m--fix', 'm · fix', '/src/m')
    expect(worktreeLeafLabel(me, [me, sib])).toBe('feat')
  })

  it('keeps the full name when alone in the group', () => {
    const me = ref('/src/m--feat', 'm · feat', '/src/m')
    expect(worktreeLeafLabel(me, [me, ref('/src/other', 'other')])).toBeNull()
  })

  it('returns null for ordinary repos', () => {
    const me = ref('/src/m', 'm')
    expect(worktreeLeafLabel(me, [me, ref('/src/m--feat', 'x', '/src/m')])).toBeNull()
  })

  it('handles the older dash separator', () => {
    const me = ref('/src/m--feat', 'm - feat', '/src/m')
    expect(worktreeLeafLabel(me, [me, ref('/src/m', 'm')])).toBe('feat')
  })

  it('falls back to the folder leaf for names without a separator', () => {
    const me = ref('/src/m--feat', 'customname', '/src/m')
    expect(worktreeLeafLabel(me, [me, ref('/src/m', 'm')])).toBe('m--feat')
  })

  it('infers legacy untagged worktrees via the shared prefix with the root repo', () => {
    const me = ref('/src/m--feat', 'm · feat') // no worktreeRoot — saved before it existed
    expect(worktreeLeafLabel(me, [me, ref('/src/m', 'm')])).toBe('feat')
  })

  it('infers legacy untagged worktrees via an untagged sibling sharing the prefix', () => {
    const me = ref('/src/m--feat', 'm · feat')
    const sib = ref('/src/m--fix', 'm · fix')
    expect(worktreeLeafLabel(me, [me, sib])).toBe('feat')
  })

  it('does not shorten an untagged name whose prefix matches nothing', () => {
    const me = ref('/src/m--feat', 'm · feat')
    expect(worktreeLeafLabel(me, [me, ref('/src/other', 'other')])).toBeNull()
  })

  it('leaves the root repo itself full-named even when prefixed siblings exist', () => {
    const root = ref('/src/m', 'm')
    const me = ref('/src/m--feat', 'm · feat')
    expect(worktreeLeafLabel(root, [root, me])).toBeNull()
  })
})

describe('treeStatusOf', () => {
  const map = {
    'src/app.ts': 'modified',
    src: 'modified',
    node_modules: 'ignored',
    'build/out': 'ignored',
    'notes.md': 'untracked'
  } as const

  it('prefers a path\'s own status', () => {
    expect(treeStatusOf({ ...map }, 'src/app.ts')).toBe('modified')
    expect(treeStatusOf({ ...map }, 'notes.md')).toBe('untracked')
  })

  it('inherits ignored from the nearest ignored ancestor', () => {
    expect(treeStatusOf({ ...map }, 'node_modules/left-pad/index.js')).toBe('ignored')
    expect(treeStatusOf({ ...map }, 'build/out/assets/app.css')).toBe('ignored')
  })

  it('does not inherit anything other than ignored', () => {
    // src is modified because a file under it is; that must not paint its siblings.
    expect(treeStatusOf({ ...map }, 'src/untouched.ts')).toBeUndefined()
  })

  it('returns undefined for a clean path with no marked ancestor', () => {
    expect(treeStatusOf({ ...map }, 'README.md')).toBeUndefined()
    expect(treeStatusOf({}, 'a/b/c')).toBeUndefined()
  })
})

describe('openUnlessHuge', () => {
  it('opens a section of ordinary size', () => {
    expect(openUnlessHuge(0)).toBe(true)
    expect(openUnlessHuge(42)).toBe(true)
    expect(openUnlessHuge(HUGE_SECTION)).toBe(true)
  })

  it('leaves a section closed once it is big enough to be the problem', () => {
    expect(openUnlessHuge(HUGE_SECTION + 1)).toBe(false)
    expect(openUnlessHuge(3436)).toBe(false)
  })

  it('never overrules a caller that already wants it closed', () => {
    // A non-origin remote passes base=false; being small must not open it.
    expect(openUnlessHuge(5, false)).toBe(false)
    expect(openUnlessHuge(9000, false)).toBe(false)
  })
})

describe('timeAgo', () => {
  const NOW = 1_700_000_000_000
  const ago = (ms: number): ReturnType<typeof timeAgo> => timeAgo(NOW - ms, NOW)

  it('has no label for a timestamp we do not have', () => {
    expect(timeAgo(null, NOW)).toBeNull()
  })

  it('picks the coarsest unit that still says something', () => {
    expect(ago(3_000)).toEqual({ key: 'time.justNow', n: 0 })
    expect(ago(42_000)).toEqual({ key: 'time.secondsAgo', n: 42 })
    expect(ago(5 * 60_000)).toEqual({ key: 'time.minutesAgo', n: 5 })
    expect(ago(3 * 3_600_000)).toEqual({ key: 'time.hoursAgo', n: 3 })
    expect(ago(2 * 86_400_000)).toEqual({ key: 'time.daysAgo', n: 2 })
  })

  it('reads a clock that jumped backwards as "just now", not as a negative age', () => {
    expect(timeAgo(NOW + 60_000, NOW)).toEqual({ key: 'time.justNow', n: 0 })
  })
})

describe('isStale', () => {
  const NOW = 1_700_000_000_000

  it('stays quiet for a fetch that is still fresh', () => {
    expect(isStale(NOW, NOW)).toBe(false)
    expect(isStale(NOW - (STALE_AFTER_MS - 1), NOW)).toBe(false)
  })

  it('speaks up exactly on the threshold and beyond', () => {
    expect(isStale(NOW - STALE_AFTER_MS, NOW)).toBe(true)
    expect(isStale(NOW - 86_400_000, NOW)).toBe(true)
  })

  it('says nothing at all when there is no timestamp — the caller words that', () => {
    expect(isStale(null, NOW)).toBe(false)
  })
})

describe('git lock errors', () => {
  it('recognises the index lock and a single ref lock alike', () => {
    expect(isLockErrorMessage("Unable to create '/r/.git/index.lock': File exists.")).toBe(true)
    expect(
      isLockErrorMessage(
        "error: could not delete references: cannot lock ref 'refs/remotes/origin/x': " +
          "Unable to create '/r/.git/refs/remotes/origin/x.lock': File exists."
      )
    ).toBe(true)
  })

  it('does not claim unrelated failures', () => {
    expect(isLockErrorMessage('fatal: not a git repository')).toBe(false)
    expect(isLockErrorMessage('error: pathspec .lock did not match any file')).toBe(false)
  })

  it('offers only locks old enough to be nobody’s, oldest first', () => {
    const plan = lockRepairPlan([
      { path: 'index.lock', ageSeconds: 3, kind: 'index' },
      { path: 'refs/heads/a.lock', ageSeconds: 900, kind: 'ref' },
      { path: 'packed-refs.lock', ageSeconds: 40, kind: 'ref' }
    ])
    expect(plan.removable.map((l) => l.path)).toEqual(['refs/heads/a.lock', 'packed-refs.lock'])
    expect(plan.young.map((l) => l.path)).toEqual(['index.lock'])
  })

  it('holds everything back while a git is plausibly still running', () => {
    const plan = lockRepairPlan([{ path: 'index.lock', ageSeconds: 1, kind: 'index' }])
    expect(plan.removable).toEqual([])
    expect(plan.young.length).toBe(1)
  })
})

describe('stack ordering', () => {
  const info: StackInfo = {
    trunk: 'main',
    branches: [
      { name: 'api', parent: 'main', isCurrent: false, ahead: 2, needsRestack: false },
      { name: 'ui', parent: 'api', isCurrent: true, ahead: 1, needsRestack: false }
    ]
  }

  it('reads the chain bottom → top', () => {
    expect(stackOrder(info)).toEqual(['api', 'ui'])
    expect(stackOrder(null)).toEqual([])
  })

  it('swaps a level with its neighbour', () => {
    expect(moveLevel(['api', 'ui'], 'ui', -1)).toEqual(['ui', 'api'])
    expect(moveLevel(['api', 'ui'], 'api', 1)).toEqual(['ui', 'api'])
  })

  it('refuses a move off either end, and one for a branch not in the stack', () => {
    expect(moveLevel(['api', 'ui'], 'ui', 1)).toBeNull()
    expect(moveLevel(['api', 'ui'], 'api', -1)).toBeNull()
    expect(moveLevel(['api', 'ui'], 'docs', 1)).toBeNull()
  })

  it('offers to adopt only branches that are neither levels nor the trunk', () => {
    expect(adoptableBranches(['main', 'api', 'ui', 'docs', 'chore'], info)).toEqual(['chore', 'docs'])
  })

  it('targets the level below, and the trunk at the bottom', () => {
    expect(targetFor(info, 'ui')).toBe('api')
    expect(targetFor(info, 'api')).toBe('main')
    expect(targetFor(info, 'nope')).toBe('main')
  })
})

describe('summarising a stack submit', () => {
  const stack: StackInfo = {
    trunk: 'main',
    branches: [
      { name: 'api', parent: 'main', isCurrent: false, ahead: 1, needsRestack: false },
      { name: 'ui', parent: 'api', isCurrent: false, ahead: 1, needsRestack: false },
      { name: 'polish', parent: 'ui', isCurrent: true, ahead: 1, needsRestack: false }
    ]
  }

  it('counts what will be opened and retargeted, leaf first', () => {
    const summary = summariseStackPlan(
      planStackSubmit(
        stack,
        [
          { id: 1, sourceBranch: 'api', targetBranch: 'main', url: 'u1' }, // already right
          { id: 2, sourceBranch: 'ui', targetBranch: 'main', url: 'u2' } // wrong base
        ],
        'main'
      )
    )
    expect(summary).toEqual({ create: 1, retarget: 1, ok: 1, lines: ['polish → ui', 'ui → api'] })
  })

  it('says nothing needs doing once every level points at the level below', () => {
    const summary = summariseStackPlan(
      planStackSubmit(
        stack,
        [
          { id: 1, sourceBranch: 'api', targetBranch: 'main', url: 'u1' },
          { id: 2, sourceBranch: 'ui', targetBranch: 'api', url: 'u2' },
          { id: 3, sourceBranch: 'polish', targetBranch: 'ui', url: 'u3' }
        ],
        'main'
      )
    )
    expect(summary).toEqual({ create: 0, retarget: 0, ok: 3, lines: [] })
  })
})

describe('folding pull requests back into stacks', () => {
  const pr = (id: number, head: string, base: string, stackNumber?: number): PullRequest => ({
    id,
    title: `pr ${id}`,
    author: 'a',
    sourceBranch: head,
    targetBranch: base,
    url: `u${id}`,
    isDraft: false,
    ...(stackNumber === undefined ? {} : { stackNumber })
  })

  it('chains by base branch, leaf first, with the base it lands on', () => {
    const groups = groupPrStacks([pr(1, 'api', 'main'), pr(2, 'ui', 'api'), pr(3, 'polish', 'ui')])
    expect(groups.length).toBe(1)
    const [g] = groups
    expect(g.kind).toBe('stack')
    if (g.kind !== 'stack') return
    expect(g.prs.map((p) => p.id)).toEqual([3, 2, 1])
    expect(g.base).toBe('main')
  })

  it('leaves unrelated pull requests alone', () => {
    const groups = groupPrStacks([pr(1, 'api', 'main'), pr(2, 'ui', 'api'), pr(9, 'docs', 'main')])
    expect(groups.map((g) => (g.kind === 'stack' ? g.prs.map((p) => p.id) : g.pr.id))).toEqual([[2, 1], 9])
  })

  it('carries GitHub’s own stack number when there is one', () => {
    const groups = groupPrStacks([pr(1, 'api', 'main', 7), pr(2, 'ui', 'api', 7)])
    expect(groups[0].kind === 'stack' && groups[0].number).toBe(7)
  })

  it('does not chain two pull requests GitHub puts in different stacks', () => {
    const groups = groupPrStacks([pr(1, 'api', 'main', 7), pr(2, 'ui', 'api', 8)])
    expect(groups.every((g) => g.kind === 'single')).toBe(true)
  })

  it('lists a cycle rather than looping on it', () => {
    const groups = groupPrStacks([pr(1, 'a', 'b'), pr(2, 'b', 'a')])
    expect(groups.map((g) => g.kind)).toEqual(['single', 'single'])
  })
})

describe('how each level of a stack reads', () => {
  const pr = (id: number, head: string, base: string, state?: 'open' | 'closed' | 'merged'): PullRequest => ({
    id,
    title: `pr ${id}`,
    author: 'a',
    sourceBranch: head,
    targetBranch: base,
    url: `u${id}`,
    isDraft: false,
    ...(state ? { state } : {})
  })

  it('calls every level ready while the chain is intact', () => {
    const chain = [pr(3, 'c', 'b'), pr(2, 'b', 'a'), pr(1, 'a', 'main')]
    expect([...stackRowStates(chain).values()]).toEqual(['ready', 'ready', 'ready'])
  })

  it('blocks everything above a closed level, and says so about the closed one', () => {
    const chain = [pr(3, 'c', 'b'), pr(2, 'b', 'a'), pr(1, 'a', 'main', 'closed')]
    const states = stackRowStates(chain)
    expect(states.get(1)).toBe('closed')
    expect(states.get(2)).toBe('blocked')
    expect(states.get(3)).toBe('blocked')
  })

  it('does not treat a merged level below as a problem', () => {
    const chain = [pr(3, 'c', 'b'), pr(2, 'b', 'a'), pr(1, 'a', 'main', 'merged')]
    const states = stackRowStates(chain)
    expect(states.get(1)).toBe('merged')
    expect(states.get(3)).toBe('ready')
  })
})

describe('acceleratorFromCombo', () => {
  it('maps internal combos onto Electron accelerators', () => {
    expect(acceleratorFromCombo('mod+k')).toBe('CmdOrCtrl+K')
    expect(acceleratorFromCombo('mod+shift+f')).toBe('CmdOrCtrl+Shift+F')
    expect(acceleratorFromCombo('mod+alt+b')).toBe('CmdOrCtrl+Alt+B')
    expect(acceleratorFromCombo('ctrl+`')).toBe('Control+`')
    expect(acceleratorFromCombo('mod+,')).toBe('CmdOrCtrl+,')
  })

  it('refuses combos Electron cannot express, rather than emitting a broken one', () => {
    expect(acceleratorFromCombo('')).toBeNull()
    expect(acceleratorFromCombo('mod')).toBeNull()
    expect(acceleratorFromCombo('mod+shift')).toBeNull()
    expect(acceleratorFromCombo('hyper+k')).toBeNull()
  })
})

describe('buildMenuSpec', () => {
  const ctx = {
    appName: 'Gitcito',
    isDev: false,
    hasTabs: true,
    hasRepo: true,
    canUndo: true,
    editorName: 'VS Code',
    bindings: effectiveBindings(undefined),
    recent: [{ path: '/a/one', name: 'one' }]
  }
  // The identity translator: every label should be a key that went through `t`,
  // so a raw string in the spec shows up as a value that is not a dotted key.
  const idT = (key: string): string => key
  const build = (over: Partial<typeof ctx> = {}): ReturnType<typeof buildMenuSpec> =>
    buildMenuSpec({ ...ctx, ...over }, idT as never)

  const flatten = (spec: ReturnType<typeof buildMenuSpec>): typeof spec => {
    const out: typeof spec = []
    const walk = (items: typeof spec): void => {
      for (const item of items) {
        out.push(item)
        if (item.submenu) walk(item.submenu)
      }
    }
    walk(spec)
    return out
  }

  it('renders every label through the dictionary', () => {
    for (const item of flatten(build())) {
      if (!item.label || item.type === 'separator') continue
      // Recent repositories and interpolated app names are the documented
      // exceptions: a repository's own name is not translatable copy.
      if (item.label === 'one' || item.label === 'Gitcito') continue
      expect(item.label, `label ${item.label} is not a dictionary key`).toMatch(/^[a-zA-Z]+\.[A-Za-z.]+$/)
    }
  })

  it('disables the repository actions when no repository is open', () => {
    const repoMenu = build({ hasRepo: false }).find((m) => m.label === 'menu.repository')
    expect(repoMenu?.submenu?.every((i) => i.type === 'separator' || i.enabled === false)).toBe(true)
  })

  it('keeps the shortcuts the renderer owns unregistered, so the key still reaches it', () => {
    const palette = flatten(build()).find((i) => i.id === 'command-palette')
    expect(palette?.accelerator).toBe('CmdOrCtrl+K')
    expect(palette?.showOnly).toBe(true)
  })

  it('follows a rebound shortcut instead of the default', () => {
    const bindings = effectiveBindings({ 'command-palette': 'mod+shift+p' })
    const palette = flatten(build({ bindings })).find((i) => i.id === 'command-palette')
    expect(palette?.accelerator).toBe('CmdOrCtrl+Shift+P')
  })

  it('offers reload and the inspector only in development builds', () => {
    expect(flatten(build()).some((i) => i.role === 'toggleDevTools')).toBe(false)
    expect(flatten(build({ isDev: true })).some((i) => i.role === 'toggleDevTools')).toBe(true)
  })

  it('never claims Cmd+W with a window-closing role — that combo closes a tab', () => {
    expect(flatten(build()).some((i) => i.role === ('close' as never))).toBe(false)
    const closeTab = flatten(build()).find((i) => i.id === 'close-tab')
    expect(closeTab?.accelerator).toBe('CmdOrCtrl+W')
    expect(closeTab?.showOnly).toBe(true)
  })

  it('uses the native macOS Window menu so the system owns Fill and Fn-Control-F', () => {
    const windowMenu = build().find((item) => item.label === 'menu.window')
    expect(windowMenu).toMatchObject({ role: 'windowMenu' })
    expect(windowMenu?.submenu).toBeUndefined()
  })

  it('lists recent repositories, and says so when there are none', () => {
    const recent = build().find((m) => m.label === 'menu.file')?.submenu?.find((i) => i.label === 'menu.openRecent')
    expect(recent?.submenu?.[0]?.id).toBe('open-recent:/a/one')
    const empty = build({ recent: [] })
      .find((m) => m.label === 'menu.file')
      ?.submenu?.find((i) => i.label === 'menu.openRecent')
    expect(empty?.submenu?.[0]).toMatchObject({ label: 'menu.noRecent', enabled: false })
  })

  it('only emits roles the main process is willing to build', () => {
    for (const item of flatten(build({ isDev: true }))) {
      if (item.role) expect(isMenuRole(item.role)).toBe(true)
    }
  })
})

describe('main window startup', () => {
  it('keeps native maximize gestures enabled and reveals the window maximized', () => {
    expect(MAIN_WINDOW_STATE).toEqual({ show: false, maximizable: true })
    const calls: string[] = []
    showMainWindow({
      maximize: () => calls.push('maximize'),
      show: () => calls.push('show')
    })
    expect(calls).toEqual(['maximize', 'show'])
  })
})


describe('repository todos', () => {
  const at = (n: number): number => 1_700_000_000_000 + n * 1000
  const base = [
    { ...createTodo('write the docs', at(1)), id: 'a' },
    { ...createTodo('fix the crash', at(2), { priority: 'high' as const }), id: 'b' },
    { ...createTodo('rename a var', at(3), { priority: 'low' as const, notes: 'in parser.ts' }), id: 'c' }
  ]

  it('trims the title and defaults to normal priority', () => {
    const td = createTodo('  ship it  ', at(0))
    expect(td.title).toBe('ship it')
    expect(td.priority).toBe('normal')
    expect(td.done).toBe(false)
    expect(td.doneAt).toBeUndefined()
  })

  it('drops empty optional fields rather than storing blanks', () => {
    const td = createTodo('x', at(0), { notes: '   ', branch: '' })
    expect('notes' in td).toBe(false)
    expect('branch' in td).toBe(false)
  })

  it('sorts open todos loudest first, then oldest', () => {
    expect(sortTodos(base).map((td) => td.id)).toEqual(['b', 'a', 'c'])
  })

  it('sinks completed todos below open ones, most recently ticked first', () => {
    const ticked = toggleTodo(toggleTodo(base, 'b', at(10)), 'a', at(20))
    expect(sortTodos(ticked).map((td) => td.id)).toEqual(['c', 'a', 'b'])
  })

  it('keeps storage order for open todos in manual mode', () => {
    expect(sortTodos(base, true).map((td) => td.id)).toEqual(['a', 'b', 'c'])
  })

  it('still sinks the done pile in manual mode', () => {
    const ticked = toggleTodo(base, 'a', at(10))
    expect(sortTodos(ticked, true).map((td) => td.id)).toEqual(['b', 'c', 'a'])
  })

  it('moves a todo one slot up or down', () => {
    expect(moveTodo(base, 'c', -1).map((td) => td.id)).toEqual(['a', 'c', 'b'])
    expect(moveTodo(base, 'a', 1).map((td) => td.id)).toEqual(['b', 'a', 'c'])
  })

  it('leaves the list untouched when a move runs off either end', () => {
    expect(moveTodo(base, 'a', -1)).toBe(base)
    expect(moveTodo(base, 'c', 1)).toBe(base)
    expect(moveTodo(base, 'nope', -1)).toBe(base)
  })

  it('moves within the open run, leaving the done entry in its own slot', () => {
    const ticked = toggleTodo(base, 'b', at(10))
    const moved = moveTodo(ticked, 'c', -1)
    expect(moved.map((td) => td.id)).toEqual(['c', 'b', 'a'])
    expect(sortTodos(moved, true).map((td) => td.id)).toEqual(['c', 'a', 'b'])
  })

  it('drops a todo in front of another, or at the end for a null target', () => {
    expect(reorderTodos(base, 'c', 'a').map((td) => td.id)).toEqual(['c', 'a', 'b'])
    expect(reorderTodos(base, 'a', null).map((td) => td.id)).toEqual(['b', 'c', 'a'])
  })

  it('ignores a reorder onto itself or onto an unknown id', () => {
    expect(reorderTodos(base, 'a', 'a')).toBe(base)
    expect(reorderTodos(base, 'a', 'ghost')).toBe(base)
    expect(reorderTodos(base, 'ghost', 'a')).toBe(base)
  })

  it('reads a status, falling back to the checkbox for older todos', () => {
    expect(todoStatus(base[0])).toBe('todo')
    expect(todoStatus({ ...base[0], status: undefined, done: true })).toBe('done')
    expect(todoStatus({ ...base[0], status: 'qa' })).toBe('qa')
  })

  it('keeps done and the status column in step', () => {
    const qa = setTodoStatus(base, 'a', 'qa', at(5))
    expect(qa.find((td) => td.id === 'a')).toMatchObject({ status: 'qa', done: false })
    const done = setTodoStatus(qa, 'a', 'done', at(6))
    expect(done.find((td) => td.id === 'a')).toMatchObject({ status: 'done', done: true, doneAt: at(6) })
    const back = setTodoStatus(done, 'a', 'progress', at(7))
    const a = back.find((td) => td.id === 'a')!
    expect(a).toMatchObject({ status: 'progress', done: false })
    expect('doneAt' in a).toBe(false)
  })

  it('unticking a todo returns it to the first column', () => {
    const done = toggleTodo(setTodoStatus(base, 'a', 'qa', at(5)), 'a', at(6))
    expect(todoStatus(toggleTodo(done, 'a', at(7)).find((td) => td.id === 'a')!)).toBe('todo')
  })

  it('completes the subtasks with their parent, but does not drag them elsewhere', () => {
    const withKid = [...base, { ...createTodo('step one', at(4), { parentId: 'a' }), id: 'k' }]
    const done = setTodoStatus(withKid, 'a', 'done', at(8))
    expect(done.find((td) => td.id === 'k')).toMatchObject({ done: true })
    const moved = setTodoStatus(withKid, 'a', 'progress', at(8))
    expect(moved.find((td) => td.id === 'k')).toMatchObject({ status: 'todo', done: false })
  })

  it('separates top-level todos from subtasks and counts the checklist', () => {
    const withKids = [
      ...base,
      { ...createTodo('step one', at(4), { parentId: 'a' }), id: 'k1' },
      { ...createTodo('step two', at(5), { parentId: 'a' }), id: 'k2' }
    ]
    expect(topLevelTodos(withKids).map((td) => td.id)).toEqual(['a', 'b', 'c'])
    expect(childrenOf(withKids, 'a').map((td) => td.id)).toEqual(['k1', 'k2'])
    expect(subtaskProgress(withKids, 'a')).toEqual({ done: 0, total: 2 })
    expect(subtaskProgress(toggleTodo(withKids, 'k1', at(9)), 'a')).toEqual({ done: 1, total: 2 })
    expect(subtaskProgress(withKids, 'b')).toEqual({ done: 0, total: 0 })
  })

  it('deleting a todo takes its subtasks with it', () => {
    const withKid = [...base, { ...createTodo('step one', at(4), { parentId: 'a' }), id: 'k' }]
    expect(removeTodo(withKid, 'a').map((td) => td.id)).toEqual(['b', 'c'])
  })

  it('clearing completed drops the subtasks of the todos it removes', () => {
    const withKid = [...base, { ...createTodo('step one', at(4), { parentId: 'a' }), id: 'k' }]
    expect(clearDoneTodos(toggleTodo(withKid, 'a', at(9))).map((td) => td.id)).toEqual(['b', 'c'])
  })

  it('reorders inside one board column and leaves the others alone', () => {
    const cols = setTodoStatus(setTodoStatus(base, 'a', 'qa', at(5)), 'c', 'qa', at(5))
    expect(moveTodo(cols, 'c', -1, 'column').map((td) => td.id)).toEqual(['c', 'b', 'a'])
    expect(moveTodo(cols, 'b', -1, 'column')).toBe(cols)
  })

  it('refuses a reorder across two different runs', () => {
    const cols = setTodoStatus(base, 'a', 'qa', at(5))
    expect(reorderTodos(cols, 'b', 'a', 'column')).toBe(cols)
  })

  it('reorders subtasks among their own siblings', () => {
    const withKids = [
      ...base,
      { ...createTodo('step one', at(4), { parentId: 'a' }), id: 'k1' },
      { ...createTodo('step two', at(5), { parentId: 'a' }), id: 'k2' }
    ]
    const moved = moveTodo(withKids, 'k2', -1)
    expect(childrenOf(moved, 'a').map((td) => td.id)).toEqual(['k2', 'k1'])
    expect(topLevelTodos(moved).map((td) => td.id)).toEqual(['a', 'b', 'c'])
  })

  it('stamps doneAt on tick and clears it on untick', () => {
    const done = toggleTodo(base, 'a', at(9))
    expect(done.find((td) => td.id === 'a')).toMatchObject({ done: true, doneAt: at(9) })
    const reopened = toggleTodo(done, 'a', at(11))
    const a = reopened.find((td) => td.id === 'a')!
    expect(a.done).toBe(false)
    expect('doneAt' in a).toBe(false)
  })

  it('counts open, done and urgent separately', () => {
    expect(todoSummary(base)).toEqual({ open: 3, done: 0, high: 1 })
    expect(todoSummary(toggleTodo(base, 'b', at(10)))).toEqual({ open: 2, done: 1, high: 0 })
    expect(todoSummary(undefined)).toEqual({ open: 0, done: 0, high: 0 })
  })

  it('patches and removes by id, leaving the rest untouched', () => {
    const patched = patchTodo(base, 'c', { title: 'renamed' })
    expect(patched.find((td) => td.id === 'c')?.title).toBe('renamed')
    expect(patched.find((td) => td.id === 'a')).toBe(base[0])
    expect(removeTodo(base, 'a').map((td) => td.id)).toEqual(['b', 'c'])
  })

  it('clears only the completed ones', () => {
    expect(clearDoneTodos(toggleTodo(base, 'b', at(10))).map((td) => td.id)).toEqual(['a', 'c'])
  })

  it('filters over title and notes, case-insensitively', () => {
    expect(filterTodos(base, 'CRASH').map((td) => td.id)).toEqual(['b'])
    expect(filterTodos(base, 'parser').map((td) => td.id)).toEqual(['c'])
    expect(filterTodos(base, '  ')).toBe(base)
  })
})

describe('.gitcito.json validation', () => {
  it('accepts a full config and keeps every field', () => {
    const { config, issues } = validateRepoConfig({
      version: 1,
      protect: ['main', 'release/*'],
      links: { tickets: [{ match: '([A-Z]+-\\d+)', url: 'https://tracker.example/browse/$1', label: 'Jira' }] },
      commit: { scopes: ['main', 'renderer'], ticketFromBranch: true, trailers: ['Refs: {ticket}'] },
      requires: { node: '>=20', submodules: true, lfs: true, hooksPath: '.husky', files: [{ path: '.env', from: '.env.example' }] },
      checklist: { push: ['Update the handbook'] }
    })
    expect(issues).toEqual([])
    expect(config?.protect).toEqual(['main', 'release/*'])
    expect(config?.commit?.scopes).toEqual(['main', 'renderer'])
    expect(config?.requires?.files?.[0]).toEqual({ path: '.env', from: '.env.example' })
    expect(config?.checklist?.push).toEqual(['Update the handbook'])
  })

  it('refuses a version it does not know rather than guessing at the fields', () => {
    const { config, issues } = validateRepoConfig({ version: 99, protect: ['main'] })
    expect(config).toBeNull()
    expect(issues).toEqual([{ field: 'version', code: 'version' }])
  })

  it('drops the bad field and keeps the rest', () => {
    const { config, issues } = validateRepoConfig({
      version: 1,
      protect: ['main'],
      links: { tickets: [{ match: '([', url: 'https://ok.example/$0' }] },
      requires: { hooksPath: '../../etc' }
    })
    expect(config?.protect).toEqual(['main'])
    expect(config?.links).toBeUndefined()
    expect(config?.requires).toBeUndefined()
    expect(issues.map((i) => i.code).sort()).toEqual(['regex', 'unsafe'])
  })

  it('rejects a link that is not an http(s) address', () => {
    const { config, issues } = validateRepoConfig({
      version: 1,
      // A repository is a stranger: a javascript: URL must never reach the opener.
      links: { tickets: [{ match: 'X-\\d+', url: 'javascript:alert(1)' }] }
    })
    expect(config?.links).toBeUndefined()
    expect(issues).toEqual([{ field: 'links.tickets[0].url', code: 'url' }])
  })

  it('records unknown top-level fields without discarding the file', () => {
    const { config, issues } = validateRepoConfig({ version: 1, protect: ['main'], runOnOpen: 'rm -rf /' })
    expect(config?.protect).toEqual(['main'])
    expect(issues).toEqual([{ field: 'runOnOpen', code: 'unknown' }])
  })

  it('trims lists and lines that are past their cap', () => {
    const { config, issues } = validateRepoConfig({
      version: 1,
      checklist: { push: ['ok', 'x'.repeat(400)] }
    })
    expect(config?.checklist?.push).toEqual(['ok'])
    expect(issues).toEqual([{ field: 'checklist.push[1]', code: 'limit' }])
  })

  it('reports invalid JSON as one issue instead of throwing', () => {
    const { config, issues } = parseRepoConfig('{ nope')
    expect(config).toBeNull()
    expect(issues).toEqual([{ field: '.gitcito.json', code: 'json' }])
  })

  it('round-trips through the serializer', () => {
    const config = { version: 1, protect: ['main'] }
    expect(parseRepoConfig(serializeRepoConfig(config)).config).toEqual(config)
    expect(serializeRepoConfig(config).endsWith('\n')).toBe(true)
  })

  it('refuses paths that leave the repository', () => {
    expect(isSafeRepoRelPath('config/.env')).toBe(true)
    expect(isSafeRepoRelPath('../secrets')).toBe(false)
    expect(isSafeRepoRelPath('/etc/passwd')).toBe(false)
    expect(isSafeRepoRelPath('~/.ssh/id_rsa')).toBe(false)
    expect(isSafeRepoRelPath('C:\\Windows')).toBe(false)
    expect(isSafeRepoRelPath('.git/config')).toBe(false)
  })

  it('only accepts http(s) links', () => {
    expect(isSafeLinkUrl('https://example.com/a')).toBe(true)
    expect(isSafeLinkUrl('http://example.com')).toBe(true)
    expect(isSafeLinkUrl('file:///etc/passwd')).toBe(false)
  })
})

describe('node ranges and branch patterns', () => {
  it('reads the specs that actually appear in .nvmrc and engines', () => {
    expect(satisfiesNodeRange('20.11.1', '20')).toBe(true)
    expect(satisfiesNodeRange('20.11.1', '20.x')).toBe(true)
    expect(satisfiesNodeRange('22.1.0', '>=20')).toBe(true)
    expect(satisfiesNodeRange('18.19.0', '>=20')).toBe(false)
    expect(satisfiesNodeRange('20.11.1', '^20.1.0')).toBe(true)
    expect(satisfiesNodeRange('21.0.0', '20')).toBe(false)
  })

  it('says nothing rather than inventing a failure for a spec it cannot read', () => {
    expect(satisfiesNodeRange('20.0.0', 'lts/*')).toBe(true)
  })

  it('matches branch patterns with * and nothing else', () => {
    expect(branchMatches('main', 'main')).toBe(true)
    expect(branchMatches('main', 'maintenance')).toBe(false)
    expect(branchMatches('release/*', 'release/3.2')).toBe(true)
    expect(branchMatches('release/*', 'feature/release/3.2')).toBe(false)
    // A dot is a literal, not "any character".
    expect(branchMatches('v1.0', 'v1x0')).toBe(false)
  })
})

describe('repo config in the renderer', () => {
  const links = [{ match: '(GC-\\d+)', url: 'https://tracker.example/browse/$1', label: 'Jira' }]

  it('adds the repo\'s protected branches to the local ones, never subtracts', () => {
    expect(effectiveProtected(['main'], { version: 1, protect: ['release/*', 'main'] })).toEqual([
      'main',
      'release/*'
    ])
    expect(isProtectedBranch('release/3.2', ['main'], { version: 1, protect: ['release/*'] })).toBe(true)
    expect(isProtectedBranch('feature/x', ['main'], { version: 1, protect: ['release/*'] })).toBe(false)
    // With no config the local list still decides.
    expect(isProtectedBranch('main', ['main'], null)).toBe(true)
  })

  it('splits commit text into plain runs and tracker links', () => {
    const segs = ticketSegments('fix GC-412 and GC-9', links)
    expect(segs.map((s) => s.text)).toEqual(['fix ', 'GC-412', ' and ', 'GC-9'])
    expect(segs[1].href).toBe('https://tracker.example/browse/GC-412')
    expect(segs[1].label).toBe('Jira')
  })

  it('leaves text alone when nothing matches or nothing is configured', () => {
    expect(ticketSegments('no keys here', links)).toEqual([{ text: 'no keys here' }])
    expect(ticketSegments('GC-1', undefined)).toEqual([{ text: 'GC-1' }])
  })

  it('does not hang on a pattern that can match nothing', () => {
    expect(ticketSegments('abc', [{ match: 'x*', url: 'https://e.example/$0' }])).toEqual([{ text: 'abc' }])
  })

  it('gives the first pattern the span where two overlap', () => {
    const segs = ticketSegments('GC-412', [
      { match: 'GC-\\d+', url: 'https://first.example/$0' },
      { match: 'GC-4', url: 'https://second.example/$0' }
    ])
    expect(segs).toEqual([{ text: 'GC-412', href: 'https://first.example/GC-412' }])
  })

  it('fills trailers in, and drops the ones it cannot fill', () => {
    const config = { version: 1, commit: { trailers: ['Refs: {ticket}', 'Branch: {branch}'] } }
    expect(configTrailers(config, { ticket: 'GC-1', branch: 'feature/x' })).toEqual([
      'Refs: GC-1',
      'Branch: feature/x'
    ])
    // No ticket → `Refs: ` would look like something was lost.
    expect(configTrailers(config, { branch: 'feature/x' })).toEqual(['Branch: feature/x'])
  })

  it('appends trailers once, keeping the blank line git needs', () => {
    expect(appendTrailers('', ['Refs: GC-1'])).toBe('Refs: GC-1')
    expect(appendTrailers('why this change', ['Refs: GC-1'])).toBe('why this change\n\nRefs: GC-1')
    expect(appendTrailers('why\n\nRefs: GC-1', ['Refs: GC-1'])).toBe('why\n\nRefs: GC-1')
  })

  it('counts doctor verdicts for the status chip', () => {
    expect(doctorSummary(undefined)).toEqual({ ok: 0, warn: 0, fail: 0 })
    expect(
      doctorSummary([
        { id: 'a', kind: 'node', status: 'ok' },
        { id: 'b', kind: 'lfs', status: 'warn' },
        { id: 'c', kind: 'file', status: 'fail' }
      ])
    ).toEqual({ ok: 1, warn: 1, fail: 1 })
  })
})


describe('update offer reconciliation', () => {
  const rel = (tag: string, body: string | null = null) => ({
    tag,
    body,
    url: `https://github.com/MyAppDesk/gitcito/releases/tag/${tag}`
  })
  const timeline = [rel('v4.0.0', '4.0 notes'), rel('v3.30.1'), rel('v3.30.0', '3.30 notes')]

  it('offers nothing when nothing is newer than what is installed', () => {
    expect(
      resolveUpdateOffer({ installed: '4.0.0', info: null, staged: null, timeline })
    ).toBeNull()
  })

  it('falls back to the GitHub timeline when the updater has not checked yet', () => {
    const offer = resolveUpdateOffer({ installed: '3.28.0', info: null, staged: null, timeline })
    expect(offer?.version).toBe('4.0.0')
    expect(offer?.notes).toBe('4.0 notes')
    expect(offer?.aheadOnGitHub).toBeNull()
  })

  it('lets the updater override the timeline — one version, not two', () => {
    // The screenshot bug: the page read GitHub (4.0.0) while the updater had
    // staged 3.30.0, so the two surfaces advertised different versions.
    const offer = resolveUpdateOffer({
      installed: '3.28.0',
      info: { version: '3.30.0', notes: 'feed notes' },
      staged: '3.30.0',
      timeline
    })
    expect(offer?.version).toBe('3.30.0')
    expect(offer?.supersedes).toBeNull()
    expect(offer?.aheadOnGitHub?.tag).toBe('v4.0.0')
  })

  it('flags a staged build the newer offer supersedes', () => {
    const offer = resolveUpdateOffer({
      installed: '3.28.0',
      info: { version: '4.0.0', notes: null },
      staged: '3.30.0',
      timeline
    })
    expect(offer?.version).toBe('4.0.0')
    expect(offer?.supersedes).toBe('3.30.0')
    expect(offer?.aheadOnGitHub).toBeNull()
  })

  it('prefers the GitHub body over the note the feed carries', () => {
    const offer = resolveUpdateOffer({
      installed: '3.28.0',
      info: { version: '4.0.0', notes: 'short feed note' },
      staged: null,
      timeline
    })
    expect(offer?.notes).toBe('4.0 notes')
  })

  it('keeps the feed note when the timeline has no body for that tag', () => {
    const offer = resolveUpdateOffer({
      installed: '3.28.0',
      info: { version: '3.30.1', notes: 'feed note' },
      staged: null,
      timeline
    })
    expect(offer?.notes).toBe('feed note')
  })

  it('ignores an updater offer that is not actually newer', () => {
    const offer = resolveUpdateOffer({
      installed: '3.30.1',
      info: { version: '3.30.0', notes: null },
      staged: null,
      timeline
    })
    expect(offer?.version).toBe('4.0.0')
  })

  it('tolerates a leading v on the installed version', () => {
    expect(
      resolveUpdateOffer({ installed: 'v3.28.0', info: null, staged: null, timeline })?.version
    ).toBe('4.0.0')
  })
})

describe('bundle directories', () => {
  it('treats Xcode and macOS packages as single items', () => {
    for (const n of [
      'MyApp.xcodeproj',
      'MyApp.xcworkspace',
      'Gitcito.app',
      'Alamofire.framework',
      'Widget.appex',
      'Lib.xcframework',
      'MyApp.dSYM',
      'Scratch.playground',
      'carlos.xcuserdatad'
    ]) {
      expect(isBundleDir(n)).toBe(true)
    }
  })

  it('leaves folders people edit inside alone', () => {
    for (const n of ['Assets.xcassets', 'en.lproj', 'Sources', 'xcodeproj', 'App.xcodeproj.bak']) {
      expect(isBundleDir(n)).toBe(false)
    }
  })
})

describe('project.pbxproj', () => {
  // Tabs are what Xcode writes, and the tests below assert they survive.
  const proj = (extra?: { id: string; name: string }, version = '1.0'): string =>
    [
      '// !$*UTF8*$!',
      '{',
      '\tobjectVersion = 56;',
      '\tobjects = {',
      '',
      '/* Begin PBXFileReference section */',
      '\t\tAA01 /* App.swift */ = {isa = PBXFileReference; path = App.swift; sourceTree = "<group>"; };',
      ...(extra
        ? [
            `\t\t${extra.id} /* ${extra.name} */ = {isa = PBXFileReference; path = ${extra.name}; sourceTree = "<group>"; };`
          ]
        : []),
      '/* End PBXFileReference section */',
      '',
      '/* Begin PBXGroup section */',
      '\t\tBB01 /* Demo */ = {',
      '\t\t\tisa = PBXGroup;',
      '\t\t\tchildren = (',
      '\t\t\t\tAA01 /* App.swift */,',
      ...(extra ? [`\t\t\t\t${extra.id} /* ${extra.name} */,`] : []),
      '\t\t\t);',
      '\t\t\tsourceTree = "<group>";',
      '\t\t};',
      '/* End PBXGroup section */',
      '',
      '/* Begin XCBuildConfiguration section */',
      '\t\tCC01 /* Debug */ = {',
      '\t\t\tisa = XCBuildConfiguration;',
      '\t\t\tbuildSettings = {',
      '\t\t\t\tCURRENT_PROJECT_VERSION = 1;',
      `\t\t\t\tMARKETING_VERSION = ${version};`,
      '\t\t\t};',
      '\t\t\tname = Debug;',
      '\t\t};',
      '/* End XCBuildConfiguration section */',
      '\t};',
      '}'
    ].join('\n')

  const base = proj()
  const withLogin = proj({ id: 'AA02', name: 'Login.swift' })
  const withSignup = proj({ id: 'AA03', name: 'Signup.swift' })

  it('recognizes the path git hands us', () => {
    expect(isPbxprojPath('Demo.xcodeproj/project.pbxproj')).toBe(true)
    expect(isPbxprojPath('project.pbxproj')).toBe(true)
    expect(isPbxprojPath('notes/project.pbxproj.bak')).toBe(false)
  })

  it('reads objects, their class and the annotation Xcode wrote', () => {
    const doc = parsePbxproj(base)
    expect(doc).not.toBeNull()
    expect(isaOf(doc!.objects.get('AA01')!)).toBe('PBXFileReference')
    expect(doc!.objects.get('CC01')!.keyComment).toBe('Debug')
  })

  it('records spans that index back into the exact source', () => {
    const doc = parsePbxproj(base)!
    for (const [uuid, entry] of doc.objects) {
      const slice = base.slice(entry.start, entry.end)
      expect(slice.startsWith(uuid)).toBe(true)
      expect(slice.trimEnd().endsWith(';')).toBe(true)
    }
  })

  it('returns null rather than guessing at something that is not a plist', () => {
    expect(parsePbxproj('just some text')).toBeNull()
    expect(parsePbxproj('{ unterminated = ')).toBeNull()
    expect(mergePbxproj('nonsense', base, base)).toBeNull()
  })

  it('takes both sides when each added a different file', () => {
    const r = mergePbxproj(base, withLogin, withSignup)!
    expect(r.conflicts).toEqual([])
    expect(r.text).toContain('Login.swift')
    expect(r.text).toContain('Signup.swift')
    expect(parsePbxproj(r.text)).not.toBeNull()
  })

  it('leaves every byte it did not need to touch alone', () => {
    const r = mergePbxproj(base, withLogin, withSignup)!
    // Tabs, the `/* Begin … section */` banners and key order all survive,
    // because untouched regions are copied rather than re-serialised.
    for (const line of withLogin.split('\n')) expect(r.text).toContain(line)
    expect(r.text).toContain('/* Begin PBXFileReference section */')
    expect(r.text).toContain('\t\tAA03 /* Signup.swift */')
  })

  it('unions a group children array both sides appended to', () => {
    const r = mergePbxproj(base, withLogin, withSignup)!
    const children = /children = \(([\s\S]*?)\);/.exec(r.text)![1]
    expect(children).toContain('AA01')
    expect(children).toContain('AA02')
    expect(children).toContain('AA03')
  })

  it('names the build setting that diverged, not the block around it', () => {
    const r = mergePbxproj(base, proj(undefined, '1.1'), proj(undefined, '2.0'))!
    expect(r.conflicts).toHaveLength(1)
    expect(r.conflicts[0].key).toBe('MARKETING_VERSION')
    expect(r.conflicts[0].reason).toBe('setting')
    expect(r.conflicts[0].ours).toBe('1.1')
    expect(r.conflicts[0].theirs).toBe('2.0')
    // An object with an unsettled clash keeps ours verbatim.
    expect(r.text).toContain('MARKETING_VERSION = 1.1')
  })

  it('merges two different settings inside the same buildSettings', () => {
    const ours = proj(undefined, '1.1')
    const theirs = base.replace('CURRENT_PROJECT_VERSION = 1;', 'CURRENT_PROJECT_VERSION = 7;')
    const r = mergePbxproj(base, ours, theirs)!
    expect(r.conflicts).toEqual([])
    expect(r.text).toContain('MARKETING_VERSION = 1.1')
    expect(r.text).toContain('CURRENT_PROJECT_VERSION = 7')
  })

  it('flags one uuid minted for two different objects instead of dropping one', () => {
    const oursSameId = proj({ id: 'AA02', name: 'Login.swift' })
    const theirsSameId = proj({ id: 'AA02', name: 'Profile.swift' })
    const r = mergePbxproj(base, oursSameId, theirsSameId)!
    expect(r.conflicts.map((c) => c.reason)).toContain('both-added')
  })

  it('carries a deletion across when ours left that object alone', () => {
    const theirsGone = base.replace(
      '\t\tAA01 /* App.swift */ = {isa = PBXFileReference; path = App.swift; sourceTree = "<group>"; };\n',
      ''
    )
    const r = mergePbxproj(base, withLogin, theirsGone)!
    expect(r.conflicts).toEqual([])
    expect(r.text).not.toContain('AA01 /* App.swift */ = {isa')
    expect(r.text).toContain('Login.swift')
  })
})

describe('property lists', () => {
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<plist version="1.0">',
    '<dict>',
    '\t<key>CFBundleName</key>',
    '\t<string>Demo &amp; Co</string>',
    '\t<key>CFBundleVersion</key>',
    '\t<integer>12</integer>',
    '\t<key>LSRequiresIPhoneOS</key>',
    '\t<true/>',
    '\t<key>UILaunchScreen</key>',
    '\t<dict>',
    '\t\t<key>UIColorName</key>',
    '\t\t<string>LaunchBackground</string>',
    '\t</dict>',
    '\t<key>Orientations</key>',
    '\t<array>',
    '\t\t<string>Portrait</string>',
    '\t\t<string>Landscape</string>',
    '\t</array>',
    '</dict>',
    '</plist>'
  ].join('\n')

  it('reads keys, nesting and entities', () => {
    const r = parsePlist(xml)
    expect(r.ok).toBe(true)
    if (!r.ok || r.root.kind !== 'dict') return
    const byKey = new Map(r.root.entries.map((e) => [e.key, e.value]))
    expect(byKey.get('CFBundleName')).toEqual({ kind: 'string', value: 'Demo & Co' })
    expect(byKey.get('CFBundleVersion')).toEqual({ kind: 'integer', value: '12' })
    expect(byKey.get('LSRequiresIPhoneOS')).toEqual({ kind: 'bool', value: true })
    expect(plistChildCount(byKey.get('UILaunchScreen')!)).toBe(1)
    expect(plistChildCount(byKey.get('Orientations')!)).toBe(2)
  })

  it('says a binary plist is binary instead of rendering noise', () => {
    expect(parsePlist('bplist00 rubbish')).toEqual({ ok: false, problem: 'binary' })
  })

  it('reports unreadable rather than throwing', () => {
    expect(parsePlist('<plist><dict><key>a</key></dict></plist>').ok).toBe(false)
    expect(parsePlist('not xml').ok).toBe(false)
    expect(parsePlist('<plist><dict><string>no key</string></dict></plist>').ok).toBe(false)
  })

  it('elides data blobs instead of printing a credential into the pane', () => {
    const r = parsePlist('<plist><dict><key>k</key><data>AAAAAAAA</data></dict></plist>')
    expect(r.ok).toBe(true)
    if (!r.ok || r.root.kind !== 'dict') return
    expect(plistScalar(r.root.entries[0].value)).toBe('<6 bytes>')
  })

  it('previews plists and Xcode projects as text, not as bytes', () => {
    expect(previewKind('Demo/Info.plist')).toBe('plist')
    expect(previewKind('Demo/Demo.entitlements')).toBe('plist')
    expect(previewKind('Demo.xcodeproj/project.pbxproj')).toBe('xcodeproj')
    expect(isBinaryKind('plist')).toBe(false)
    expect(isBinaryKind('xcodeproj')).toBe(false)
    expect(isBinaryKind('pdf')).toBe(true)
  })
})

describe('Xcode project outline', () => {
  const proj = [
    '// !$*UTF8*$!',
    '{',
    '\tobjectVersion = 56;',
    '\tobjects = {',
    '\t\tAA01 /* App.swift */ = {isa = PBXFileReference; path = App.swift; sourceTree = "<group>"; };',
    '\t\tBB00 = {',
    '\t\t\tisa = PBXGroup;',
    '\t\t\tchildren = (',
    '\t\t\t\tBB01 /* Demo */,',
    '\t\t\t);',
    '\t\t};',
    '\t\tBB01 /* Demo */ = {',
    '\t\t\tisa = PBXGroup;',
    '\t\t\tchildren = (',
    '\t\t\t\tAA01 /* App.swift */,',
    '\t\t\t);',
    '\t\t\tpath = Demo;',
    '\t\t};',
    '\t\tDD01 /* Sources */ = {',
    '\t\t\tisa = PBXSourcesBuildPhase;',
    '\t\t\tfiles = (',
    '\t\t\t\tAA01 /* App.swift in Sources */,',
    '\t\t\t);',
    '\t\t};',
    '\t\tEE01 /* Demo */ = {',
    '\t\t\tisa = PBXNativeTarget;',
    '\t\t\tbuildPhases = (',
    '\t\t\t\tDD01 /* Sources */,',
    '\t\t\t);',
    '\t\t\tname = Demo;',
    '\t\t\tproductType = "com.apple.product-type.application";',
    '\t\t};',
    '\t\tFF01 /* Debug */ = {',
    '\t\t\tisa = XCBuildConfiguration;',
    '\t\t\tbuildSettings = {',
    '\t\t\t\tSWIFT_VERSION = 5.0;',
    '\t\t\t};',
    '\t\t\tname = Debug;',
    '\t\t};',
    '\t};',
    '}'
  ].join('\n')

  it('puts the flat object dictionary back into a navigator', () => {
    const o = pbxprojOutline(proj)!
    expect(o.objectVersion).toBe('56')
    expect(o.counts).toEqual({ objects: 6, files: 1, groups: 2 })
    expect(o.targets).toEqual([
      {
        name: 'Demo',
        productType: 'com.apple.product-type.application',
        phases: [{ name: 'Sources', count: 1 }]
      }
    ])
    expect(o.configurations).toEqual([
      { name: 'Debug', settings: [{ key: 'SWIFT_VERSION', value: '5.0' }] }
    ])
  })

  it('roots the tree at the group nobody claims as a child', () => {
    const o = pbxprojOutline(proj)!
    expect(o.tree).toHaveLength(1)
    // The main group has no name of its own, so it stays unnamed rather than
    // showing its uuid — the renderer draws its children as the roots.
    expect(o.tree[0].name).toBe('')
    expect(o.tree[0].children![0].name).toBe('Demo')
    expect(o.tree[0].children![0].children![0]).toEqual({ name: 'App.swift' })
  })

  it('survives a group that lists itself as its own ancestor', () => {
    const cyclic = proj.replace('\t\t\t\tAA01 /* App.swift */,', '\t\t\t\tBB00,')
    expect(pbxprojOutline(cyclic)).not.toBeNull()
  })

  it('returns null for something that is not a project', () => {
    expect(pbxprojOutline('hello')).toBeNull()
  })
})

describe('lockfiles', () => {
  it('names the manager and the command that regenerates the file', () => {
    expect(lockfileFor('Podfile.lock')).toEqual({
      manager: 'CocoaPods',
      command: 'pod install'
    })
    expect(lockfileFor('Package.resolved')?.manager).toBe('Swift Package Manager')
    expect(lockfileFor('pnpm-lock.yaml')?.command).toBe('pnpm install')
    expect(lockfileFor('Cargo.lock')?.command).toBe('cargo build')
    expect(lockfileFor('go.sum')?.command).toBe('go mod tidy')
  })

  it('finds one nested anywhere in the tree', () => {
    expect(lockfileFor('ios/App/Podfile.lock')?.manager).toBe('CocoaPods')
    expect(lockfileFor('packages/web/yarn.lock')?.manager).toBe('Yarn')
    // Xcode keeps Package.resolved inside the project or workspace package.
    expect(
      lockfileFor('Demo.xcodeproj/project.xcworkspace/xcshareddata/swiftpm/Package.resolved')
    ).not.toBeNull()
  })

  it('leaves ordinary files alone, including ones that merely look like locks', () => {
    for (const f of ['src/lock.ts', 'Podfile', 'package.json', 'notes/Cargo.lock.bak', 'go.mod']) {
      expect(lockfileFor(f)).toBeNull()
    }
  })
})

describe('build noise', () => {
  it('flags per-developer Xcode state and editor droppings', () => {
    for (const f of [
      'Demo.xcodeproj/xcuserdata/carlos.xcuserdatad/UserInterfaceState.xcuserstate',
      'Demo.xcodeproj/project.xcworkspace/xcuserdata/x.xcuserdatad/WorkspaceSettings.xcsettings',
      'DerivedData/Demo/Build/Products/Debug/Demo.app',
      '.DS_Store',
      'Demo/.DS_Store',
      'Thumbs.db'
    ]) {
      expect(isBuildNoise(f)).toBe(true)
    }
  })

  it('leaves alone everything somebody might have meant to commit', () => {
    // A guard that fires on deliberate files gets dismissed on reflex, and then
    // it is not a guard.
    for (const f of [
      'src/app.ts',
      'build/README.md',
      'dist/index.js',
      'vendor/lib.rb',
      'node_modules/left-pad/index.js',
      'Demo/Info.plist',
      'docs/DerivedDataNotes.md'
    ]) {
      expect(isBuildNoise(f)).toBe(false)
    }
  })

  it('ignores the folder, not one developer inside it', () => {
    // Ignoring the exact path leaves the next developer's copy to be committed
    // all over again.
    expect(ignoreLineFor('Demo.xcodeproj/xcuserdata/carlos.xcuserdatad/x.xcuserstate')).toBe(
      'Demo.xcodeproj/xcuserdata/'
    )
    expect(ignoreLineFor('xcuserdata/a/b')).toBe('xcuserdata/')
    expect(ignoreLineFor('DerivedData/Demo/x')).toBe('DerivedData/')
  })

  it('ignores a stray file by name, wherever it turns up', () => {
    expect(ignoreLineFor('Demo/nested/.DS_Store')).toBe('.DS_Store')
    expect(ignoreLineFor('Thumbs.db')).toBe('Thumbs.db')
  })
})

describe('fileStats', () => {
  it('buckets git status letters the way the file tree colours them', () => {
    expect(bucketOf('M')).toBe('mod')
    expect(bucketOf('A')).toBe('add')
    expect(bucketOf('?')).toBe('add')
    expect(bucketOf('C')).toBe('add')
    expect(bucketOf('D')).toBe('del')
    expect(bucketOf('R')).toBe('ren')
    expect(bucketOf('U')).toBe('conflict')
    expect(bucketOf('T')).toBe('mod')
    expect(bucketOf(SAMPLE_STATUS.mod)).toBe('mod')
    expect(bucketOf(SAMPLE_STATUS.add)).toBe('add')
    expect(bucketOf(SAMPLE_STATUS.del)).toBe('del')
    expect(bucketOf(SAMPLE_STATUS.ren)).toBe('ren')
    expect(bucketOf(SAMPLE_STATUS.conflict)).toBe('conflict')
  })

  it('counts each kind and omits empty chips', () => {
    const s = fileStats([
      { status: 'M' },
      { status: 'M' },
      { status: 'A' },
      { status: '?' },
      { status: 'D' },
      { status: 'R' }
    ])
    expect(s).toEqual({ add: 2, mod: 2, del: 1, ren: 1, conflict: 0 })
    expect(summaryChips(s).map((c) => [c.bucket, c.n, c.labelKey])).toEqual([
      ['mod', 2, 'chg.modified'],
      ['add', 2, 'chg.added'],
      ['del', 1, 'chg.deletedOne'],
      ['ren', 1, 'chg.renamedOne']
    ])
  })

  it('uses the singular key for a count of one', () => {
    expect(summaryChips(fileStats([{ status: 'U' }])).map((c) => c.labelKey)).toEqual([
      'chg.conflictedOne'
    ])
  })

  it('returns no chips for an empty file list', () => {
    expect(summaryChips(fileStats([]))).toEqual([])
  })
})

describe('prefixTree', () => {
  it('builds a tree keyed by slash segments', () => {
    const root = buildPrefixTree(
      ['main', 'feature/login', 'feature/payments/stripe'],
      (s) => s
    )
    expect([...root.children.keys()]).toEqual(['main', 'feature'])
    expect(leafCount(root)).toBe(3)
    expect(collectLeaves(root.children.get('feature')!)).toEqual([
      'feature/login',
      'feature/payments/stripe'
    ])
  })

  it('keeps a single-child prefix as a folder, not a flat leaf', () => {
    const root = buildPrefixTree(['release/1.2.3'], (s) => s)
    const release = root.children.get('release')!
    expect(shouldCollapsePrefix(release)).toBe(false)
    const { node, display } = collapseFolderRun(release, '')
    expect(display).toBe('release')
    expect(node.item).toBeUndefined()
    expect([...node.children.keys()]).toEqual(['1.2.3'])
  })

  it('collapses a run of empty namespaces into one header', () => {
    const root = buildPrefixTree(['dependabot/npm_and_yarn/acme-web'], (s) => s)
    const dep = root.children.get('dependabot')!
    expect(shouldCollapsePrefix(dep)).toBe(true)
    const { node, display } = collapseFolderRun(dep, '')
    expect(display).toBe('dependabot/npm_and_yarn')
    expect([...node.children.keys()]).toEqual(['acme-web'])
    expect(node.children.get('acme-web')!.item).toBe('dependabot/npm_and_yarn/acme-web')
  })

  it('does not collapse a folder that is also a ref', () => {
    const root = buildPrefixTree(['feat', 'feat/login'], (s) => s)
    const feat = root.children.get('feat')!
    expect(shouldCollapsePrefix(feat)).toBe(false)
    expect(feat.item).toBe('feat')
    expect([...feat.children.keys()]).toEqual(['login'])
  })
})

describe('workspacePlan', () => {
  const ws = (over: Partial<Workspace> = {}): Workspace => ({
    id: 'w1',
    name: 'Collins',
    tabs: [],
    activeTabId: null,
    ...over
  })

  const repoTab = (path: string): TabState =>
    ({
      id: `t-${path}`,
      name: path.split('/').pop() ?? path,
      kind: 'repo',
      repos: [{ path, name: path.split('/').pop() ?? path }],
      activeRepoPath: path
    }) as TabState

  const root = '/Users/gs/Code'
  const paths = [
    '/Users/gs/Code/Arduino/blink',
    '/Users/gs/Code/Arduino/sensors',
    '/Users/gs/Code/Collins/microtecnica/ilcm',
    '/Users/gs/Code/Collins/frontend-libraries',
    '/Users/gs/Code/loose-repo'
  ]

  it('groups repositories by their first segment below the root', () => {
    const plan = planWorkspaces({ root, repoPaths: paths, workspaces: [] })
    expect(plan.filter((c) => !c.loose).map((c) => c.name)).toEqual(['Arduino', 'Collins'])
  })

  // The attribution rule: the user picked a top-level folder, so that is where
  // everything under it belongs however deep it actually sits.
  it('attributes a deeply nested repository to the top-level folder', () => {
    const plan = planWorkspaces({ root, repoPaths: paths, workspaces: [] })
    const collins = plan.find((c) => c.name === 'Collins')
    expect(collins?.repoPaths).toContain('/Users/gs/Code/Collins/microtecnica/ilcm')
    expect(plan.some((c) => c.name === 'microtecnica')).toBe(false)
  })

  it('puts a repository directly under the root in a loose row named after the root', () => {
    const plan = planWorkspaces({ root, repoPaths: paths, workspaces: [] })
    const loose = plan.find((c) => c.loose)
    expect(loose?.name).toBe('Code')
    expect(loose?.repoPaths).toEqual(['/Users/gs/Code/loose-repo'])
  })

  it('offers nothing for a folder that contains no repositories', () => {
    const plan = planWorkspaces({ root, repoPaths: ['/Users/gs/Code/Arduino/blink'], workspaces: [] })
    expect(plan.map((c) => c.name)).toEqual(['Arduino'])
  })

  it('returns nothing at all for a root with no repositories', () => {
    expect(planWorkspaces({ root, repoPaths: [], workspaces: [] })).toEqual([])
  })

  it('counts only repositories the existing workspace does not already hold', () => {
    const existing = ws({
      sourcePath: '/Users/gs/Code/Collins',
      tabs: [repoTab('/Users/gs/Code/Collins/frontend-libraries')]
    })
    const collins = planWorkspaces({ root, repoPaths: paths, workspaces: [existing] }).find(
      (c) => c.name === 'Collins'
    )
    expect(collins?.existingWorkspaceId).toBe('w1')
    expect(collins?.repoPaths).toHaveLength(2)
    expect(collins?.newRepoPaths).toEqual(['/Users/gs/Code/Collins/microtecnica/ilcm'])
  })

  // Matching on name alone would find nothing here and create a duplicate.
  it('still matches a generated workspace that has since been renamed', () => {
    const renamed = ws({ name: 'Work stuff', sourcePath: '/Users/gs/Code/Collins' })
    const collins = planWorkspaces({ root, repoPaths: paths, workspaces: [renamed] }).find(
      (c) => c.name === 'Collins'
    )
    expect(collins?.existingWorkspaceId).toBe('w1')
  })

  it('falls back to a name match for a hand-made workspace with no sourcePath', () => {
    const byHand = ws({ name: 'Collins' })
    const collins = planWorkspaces({ root, repoPaths: paths, workspaces: [byHand] }).find(
      (c) => c.name === 'Collins'
    )
    expect(collins?.existingWorkspaceId).toBe('w1')
  })

  it('does not match a workspace generated from a different folder of the same name', () => {
    const other = ws({ name: 'Collins', sourcePath: '/Users/gs/Other/Collins' })
    const collins = planWorkspaces({ root, repoPaths: paths, workspaces: [other] }).find(
      (c) => c.name === 'Collins'
    )
    expect(collins?.existingWorkspaceId).toBeUndefined()
  })

  it('tolerates a root given with a trailing slash', () => {
    const plan = planWorkspaces({ root: '/Users/gs/Code/', repoPaths: paths, workspaces: [] })
    expect(plan.find((c) => c.name === 'Arduino')?.path).toBe('/Users/gs/Code/Arduino')
  })

  it('ignores paths that are not under the root', () => {
    const plan = planWorkspaces({
      root,
      repoPaths: [...paths, '/Users/gs/Elsewhere/thing'],
      workspaces: []
    })
    expect(plan.flatMap((c) => c.repoPaths)).not.toContain('/Users/gs/Elsewhere/thing')
  })
})

describe('repoSections', () => {
  const repo = (path: string, extra: Partial<RegistryRepo> = {}): RegistryRepo => ({
    path,
    name: path.split('/').pop() ?? path,
    owner: 'top-solution',
    branch: 'main',
    source: 'opened',
    lastOpenedAt: 100,
    missing: false,
    ...extra
  })

  const base = {
    registry: [repo('/r/alpha'), repo('/r/beta'), repo('/r/gamma', { lastOpenedAt: 300 })],
    openPaths: ['/r/alpha'],
    favourites: ['/r/beta'],
    workspaces: [{ id: 'w1', name: 'Collins', tabs: [], activeTabId: null }],
    workspaceRepoPaths: { w1: ['/r/alpha', '/r/gamma'] },
    aliases: {} as Record<string, string>
  }

  it('builds open, favourites, recent, one per workspace, and all', () => {
    const kinds = buildSections(base).map((s) => s.kind)
    expect(kinds).toEqual(['open', 'favourites', 'recent', 'workspace', 'all'])
  })

  // Each section is a complete answer to its own question. "What is open?"
  // must not omit an open repo because that repo also happens to be starred.
  it('lists a repo in every section it qualifies for', () => {
    const sections = buildSections(base)
    const paths = (kind: string): string[] =>
      sections.filter((s) => s.kind === kind).flatMap((s) => s.rows.map((r) => r.repo.path))
    expect(paths('open')).toContain('/r/alpha')
    expect(paths('workspace')).toContain('/r/alpha')
    expect(paths('all')).toContain('/r/alpha')
  })

  it('orders recent by lastOpenedAt, newest first', () => {
    const recent = buildSections(base).find((s) => s.kind === 'recent')
    expect(recent?.rows[0].repo.path).toBe('/r/gamma')
  })

  it('never shows a repo with lastOpenedAt 0 in recent', () => {
    const sections = buildSections({
      ...base,
      registry: [...base.registry, repo('/r/delta', { source: 'scanned', lastOpenedAt: 0 })]
    })
    const recent = sections.find((s) => s.kind === 'recent')
    expect(recent?.rows.map((r) => r.repo.path)).not.toContain('/r/delta')
    const all = sections.find((s) => s.kind === 'all')
    expect(all?.rows.map((r) => r.repo.path)).toContain('/r/delta')
  })

  it('marks favourite rows so the star renders filled', () => {
    const all = buildSections(base).find((s) => s.kind === 'all')
    expect(all?.rows.find((r) => r.repo.path === '/r/beta')?.favourite).toBe(true)
    expect(all?.rows.find((r) => r.repo.path === '/r/alpha')?.favourite).toBe(false)
  })

  it('uses the alias as the display name when one is set', () => {
    const sections = buildSections({ ...base, aliases: { '/r/alpha': 'The Alpha' } })
    const all = sections.find((s) => s.kind === 'all')
    expect(all?.rows.find((r) => r.repo.path === '/r/alpha')?.label).toBe('The Alpha')
  })

  const palette = ['#a', '#b', '#c', '#d', '#e']

  it('gives every section a colour so the page is not a wall of grey', () => {
    const sections = buildSections(base)
    const colors = defaultSectionColors(sections, palette)
    expect(Object.keys(colors).sort()).toEqual(
      ['all', 'favourites', 'open', 'recent', 'workspace:w1'].sort()
    )
  })

  // The search box rebuilds the sections on every keystroke. A colour drawn per
  // render would strobe, so the assignment has to be a function of the keys.
  it('assigns the same colours to the same sections every time', () => {
    const once = defaultSectionColors(buildSections(base), palette)
    const twice = defaultSectionColors(buildSections(base), palette)
    expect(twice).toEqual(once)
  })

  // Why the page must pass the *unfiltered* sections: a search drops sections,
  // which shifts every later section's palette index. Derive colours from what
  // survives a query and the whole page recolours as you type.
  it('assigns different colours once a search has dropped sections', () => {
    const all = defaultSectionColors(buildSections(base), palette)
    const filtered = defaultSectionColors(filterSections(buildSections(base), 'beta'), palette)
    expect(filtered['favourites']).not.toBe(all['favourites'])
  })

  it('gives adjacent sections different colours', () => {
    const colors = defaultSectionColors(buildSections(base), palette)
    const used = Object.values(colors)
    expect(new Set(used).size).toBe(used.length)
  })

  // `buildSections` emits `all` last, after the workspaces. Assigning in list
  // order would recolour "All repositories" every time a workspace was added.
  it('keeps built-in section colours stable when a workspace is added', () => {
    const before = defaultSectionColors(buildSections(base), palette)
    const after = defaultSectionColors(
      buildSections({
        ...base,
        workspaces: [
          ...base.workspaces,
          { id: 'w2', name: 'Arduino', tabs: [], activeTabId: null }
        ],
        workspaceRepoPaths: { ...base.workspaceRepoPaths, w2: [] }
      }),
      palette
    )
    for (const key of ['open', 'favourites', 'recent', 'all']) {
      expect(after[key]).toBe(before[key])
    }
  })

  it('wraps around a palette shorter than the section list', () => {
    const colors = defaultSectionColors(buildSections(base), ['#only', '#two'])
    expect(new Set(Object.values(colors))).toEqual(new Set(['#only', '#two']))
  })

  it('keys a workspace section by its id, not its name', () => {
    const workspace = buildSections(base).find((s) => s.kind === 'workspace')
    expect(workspace && sectionKey(workspace)).toBe('workspace:w1')
  })

  // A per-section boolean cannot tell fetch from pull, so the spinner landed
  // on whichever button happened to render it — always fetch, even when pull
  // started the run.
  it('reports a spinner only for the operation that is actually running', () => {
    const sync = { key: 'open', op: 'pull' as const }
    expect(isSyncing(sync, 'open', 'pull')).toBe(true)
    expect(isSyncing(sync, 'open', 'fetch')).toBe(false)
  })

  it('reports no spinner for a section that is not running', () => {
    const sync = { key: 'open', op: 'fetch' as const }
    expect(isSyncing(sync, 'favourites', 'fetch')).toBe(false)
    expect(isSyncing(null, 'open', 'fetch')).toBe(false)
  })

  // Disabling is the other question: while either operation runs, both buttons
  // are unavailable, so this one deliberately ignores the operation.
  it('treats a section as busy while either operation runs', () => {
    expect(isSectionBusy({ key: 'open', op: 'pull' }, 'open')).toBe(true)
    expect(isSectionBusy({ key: 'open', op: 'fetch' }, 'open')).toBe(true)
    expect(isSectionBusy({ key: 'open', op: 'fetch' }, 'recent')).toBe(false)
    expect(isSectionBusy(null, 'open')).toBe(false)
  })

  // A search that leaves twenty "No matches" headings behind has buried its own
  // answer. Sections that match nothing are dropped while a query is active.
  it('drops sections that match nothing while searching', () => {
    const filtered = filterSections(buildSections(base), 'beta')
    expect(filtered.find((s) => s.kind === 'open')).toBeUndefined()
    const favourites = filtered.find((s) => s.kind === 'favourites')
    expect(favourites?.rows.map((r) => r.repo.path)).toEqual(['/r/beta'])
  })

  it('returns nothing at all when the query matches no repository', () => {
    expect(filterSections(buildSections(base), 'nothing-matches-this')).toEqual([])
  })

  // Without a query an empty section is structure, not noise: "Favourites 0"
  // tells you favourites exist and you have none.
  it('keeps empty sections when there is no query', () => {
    const all = filterSections(buildSections({ ...base, favourites: [] }), '')
    expect(all.find((s) => s.kind === 'favourites')?.rows).toHaveLength(0)
  })

  it('ignores a query that is only whitespace', () => {
    const all = filterSections(buildSections({ ...base, favourites: [] }), '   ')
    expect(all.find((s) => s.kind === 'favourites')).toBeDefined()
  })

  it('matches the filter against alias, name, owner and path', () => {
    const sections = buildSections({ ...base, aliases: { '/r/alpha': 'The Alpha' } })
    expect(filterSections(sections, 'the alpha').find((s) => s.kind === 'all')?.rows).toHaveLength(1)
    expect(filterSections(sections, 'top-solution').find((s) => s.kind === 'all')?.rows).toHaveLength(3)
    expect(filterSections(sections, '/r/gamma').find((s) => s.kind === 'all')?.rows).toHaveLength(1)
  })

  it('returns an empty section rather than omitting a workspace with no repos', () => {
    const sections = buildSections({ ...base, workspaceRepoPaths: { w1: [] } })
    const ws = sections.find((s) => s.kind === 'workspace')
    expect(ws).toBeDefined()
    expect(ws?.rows).toHaveLength(0)
  })

  it('does not duplicate a repo starred twice', () => {
    const sections = buildSections({ ...base, favourites: ['/r/beta', '/r/beta'] })
    const favourites = sections.find((s) => s.kind === 'favourites')
    expect(favourites?.rows).toHaveLength(1)
  })

  // A path only reaches a row through the registry. Skipping rather than
  // throwing is what keeps a stale tab list from taking the whole page down.
  it('skips a path the registry has never heard of', () => {
    const sections = buildSections({
      ...base,
      openPaths: ['/r/alpha', '/r/unknown'],
      favourites: ['/r/unknown']
    })
    const rows = (kind: string): string[] =>
      sections.filter((s) => s.kind === kind).flatMap((s) => s.rows.map((r) => r.repo.path))
    expect(rows('open')).toEqual(['/r/alpha'])
    expect(rows('favourites')).toEqual([])
  })

  it('shows that path once the registry knows it', () => {
    const sections = buildSections({
      ...base,
      registry: [...base.registry, repo('/r/unknown')],
      openPaths: ['/r/alpha', '/r/unknown'],
      favourites: ['/r/unknown']
    })
    const rows = (kind: string): string[] =>
      sections.filter((s) => s.kind === kind).flatMap((s) => s.rows.map((r) => r.repo.path))
    expect(rows('open')).toContain('/r/unknown')
    expect(rows('favourites')).toEqual(['/r/unknown'])
  })
})

describe('repathRepoTabs', () => {
  it('reconnects tabs, nested group folders and repo pages without duplicate entries', () => {
    const tabs = repathRepoTabs(
      [
        {
          id: 'g',
          kind: 'group',
          name: 'Group',
          activeRepoPath: '/old',
          repos: [{ path: '/old', name: 'Old' }, { path: '/new', name: 'New' }],
          folders: [{ id: 'f', name: 'Nested', paths: ['/old'], folders: [] }],
          pages: [{ type: 'wiki', repoPath: '/old' }]
        },
        { id: 'r', kind: 'repo', name: 'Repo', activeRepoPath: '/old', repos: [{ path: '/old', name: 'Repo' }] },
        { id: 'p', kind: 'page', name: 'Insights', page: { type: 'insights', repoPath: '/old' } }
      ],
      '/old',
      '/new'
    )
    expect(JSON.stringify(tabs)).not.toContain('/old')
    expect(tabs[0]).toMatchObject({
      activeRepoPath: '/new',
      repos: [{ path: '/new' }],
      folders: [{ paths: ['/new'] }],
      pages: [{ repoPath: '/new' }]
    })
    expect(tabs[1]).toMatchObject({ activeRepoPath: '/new', repos: [{ path: '/new' }] })
    expect(tabs[2]).toMatchObject({ page: { repoPath: '/new' } })
  })

  it('leaves tabs untouched when the folder did not move', () => {
    const tabs: TabState[] = [{ id: 'r', kind: 'repo', name: 'Repo', activeRepoPath: '/a', repos: [{ path: '/a', name: 'A' }] }]
    expect(repathRepoTabs(tabs, '/a', '/a')).toBe(tabs)
  })
})

describe('repathRepoSettings', () => {
  it('moves alias, profile and star from oldPath to newPath', () => {
    const result = repathRepoSettings(
      {
        repoAliases: { '/r/old': 'Old Alias' },
        repoProfiles: { '/r/old': 'profile-1' },
        favouriteRepos: ['/r/old']
      },
      '/r/old',
      '/r/new'
    )
    expect(result.repoAliases).toEqual({ '/r/new': 'Old Alias' })
    expect(result.repoProfiles).toEqual({ '/r/new': 'profile-1' })
    expect(result.favouriteRepos).toEqual(['/r/new'])
  })

  it('keeps the destination alias rather than overwriting it with the moved one', () => {
    const result = repathRepoSettings(
      {
        repoAliases: { '/r/old': 'Old Alias', '/r/new': 'Destination Alias' },
        repoProfiles: {},
        favouriteRepos: []
      },
      '/r/old',
      '/r/new'
    )
    expect(result.repoAliases).toEqual({ '/r/new': 'Destination Alias' })
  })

  it('keeps the destination profile rather than overwriting it with the moved one', () => {
    const result = repathRepoSettings(
      {
        repoAliases: {},
        repoProfiles: { '/r/old': 'profile-1', '/r/new': 'profile-2' },
        favouriteRepos: []
      },
      '/r/old',
      '/r/new'
    )
    expect(result.repoProfiles).toEqual({ '/r/new': 'profile-2' })
  })

  it('does not duplicate the destination when both paths were starred', () => {
    const result = repathRepoSettings(
      { repoAliases: {}, repoProfiles: {}, favouriteRepos: ['/r/old', '/r/new'] },
      '/r/old',
      '/r/new'
    )
    expect(result.favouriteRepos).toEqual(['/r/new'])
  })

  it('moves a repo with no alias, profile or star without inventing entries', () => {
    const result = repathRepoSettings(
      { repoAliases: {}, repoProfiles: {}, favouriteRepos: [] },
      '/r/old',
      '/r/new'
    )
    expect(result.repoAliases).toEqual({})
    expect(result.repoProfiles).toEqual({})
    expect(result.favouriteRepos).toEqual([])
  })

  // Same key on both sides: keeping the destination and then dropping the
  // source would delete the very entry that was kept.
  it('leaves everything alone when the path does not actually move', () => {
    const result = repathRepoSettings(
      {
        repoAliases: { '/r/same': 'Alias' },
        repoProfiles: { '/r/same': 'profile-1' },
        favouriteRepos: ['/r/same']
      },
      '/r/same',
      '/r/same'
    )
    expect(result.repoAliases).toEqual({ '/r/same': 'Alias' })
    expect(result.repoProfiles).toEqual({ '/r/same': 'profile-1' })
    expect(result.favouriteRepos).toEqual(['/r/same'])
  })

  it('moves the tab image, keeping the destination one when it has its own', () => {
    const base = { repoAliases: {}, repoProfiles: {}, favouriteRepos: [] }
    expect(
      repathRepoSettings({ ...base, repoImages: { '/r/old': 'logo.png' } }, '/r/old', '/r/new').repoImages
    ).toEqual({ '/r/new': 'logo.png' })
    expect(
      repathRepoSettings({ ...base, repoImages: { '/r/old': 'a.png', '/r/new': 'b.png' } }, '/r/old', '/r/new')
        .repoImages
    ).toEqual({ '/r/new': 'b.png' })
  })
})

describe('repo tab images', () => {
  it('normalizes the stored path', () => {
    expect(normalizeImagePath('  .\\assets\\logo.png ')).toBe('assets/logo.png')
    expect(normalizeImagePath('./././a.png')).toBe('a.png')
  })

  it('sets, looks up by canonical path, and clears', () => {
    const set = applyRepoImage(undefined, 'C:\\Repos\\app\\', './icon.png')
    expect(set).toEqual({ 'c:/Repos/app': 'icon.png' })
    expect(lookupRepoImage('c:/Repos/app', set)).toBe('icon.png')
    expect(applyRepoImage(set, 'c:/Repos/app', '')).toEqual({})
    expect(applyRepoImage(set, 'c:/Repos/app', null)).toEqual({})
  })

  it('recognises image files by extension, case-insensitively', () => {
    expect(isImagePath('assets/Logo.PNG')).toBe(true)
    expect(isImagePath('a/b.svg')).toBe(true)
    expect(isImagePath('notes.txt')).toBe(false)
    expect(isImagePath('png')).toBe(false)
    expect(isImagePath('weird.png/readme')).toBe(false)
  })

  it('suggests logo-ish and shallow images first, and never non-images', () => {
    const files = ['docs/shots/a.png', 'src/index.ts', 'deep/x/y/logo.svg', 'banner.jpg', 'assets/icon.png']
    expect(rankImageCandidates(files, '')).toEqual(['assets/icon.png', 'deep/x/y/logo.svg', 'banner.jpg', 'docs/shots/a.png'])
  })

  it('filters by every query word, anywhere in the path', () => {
    const files = ['assets/logo.png', 'assets/logo-dark.png', 'docs/logo.png', 'assets/hero.webp']
    expect(rankImageCandidates(files, 'assets dark')).toEqual(['assets/logo-dark.png'])
    expect(rankImageCandidates(files, 'LOGO')).toHaveLength(3)
    expect(rankImageCandidates(files, 'nothing')).toEqual([])
  })

  it('caps the number of suggestions', () => {
    const files = Array.from({ length: 100 }, (_, i) => `img/${i}.png`)
    expect(rankImageCandidates(files, '', 40)).toHaveLength(40)
  })

  it('always shows the name when there is no image', () => {
    expect(tabLabelParts('image', false)).toEqual({ image: false, name: true })
    expect(tabLabelParts(undefined, false)).toEqual({ image: false, name: true })
  })

  it('follows the mode when there is an image, defaulting to both', () => {
    expect(tabLabelParts(undefined, true)).toEqual({ image: true, name: true })
    expect(tabLabelParts('both', true)).toEqual({ image: true, name: true })
    expect(tabLabelParts('name', true)).toEqual({ image: false, name: true })
    expect(tabLabelParts('image', true)).toEqual({ image: true, name: false })
  })
})

describe('fork upstream pull requests', () => {
  const remote = (name: string, url: string): RemoteInfo => ({ name, url }) as RemoteInfo

  it('finds the parent only when upstream is a different GitHub repository', () => {
    const fork = forkUpstream([
      remote('origin', 'https://github.com/someone/gitcito.git'),
      remote('upstream', 'git@github.com:MyAppDesk/gitcito.git')
    ])
    expect(fork?.fork).toBe('someone/gitcito')
    expect(fork?.parent).toBe('MyAppDesk/gitcito')
    expect(fork?.upstream.name).toBe('upstream')
    expect(forkUpstream([remote('origin', 'https://github.com/a/b.git')])).toBeNull()
    expect(
      forkUpstream([remote('origin', 'https://github.com/a/b.git'), remote('upstream', 'https://github.com/A/B')])
    ).toBeNull()
    expect(
      forkUpstream([remote('origin', 'https://github.com/a/b.git'), remote('upstream', 'https://gitlab.com/c/b.git')])
    ).toBeNull()
  })

  it("keeps only the parent's PRs whose head is the fork", () => {
    const prs = [
      { id: 42, headRepo: 'someone/gitcito' },
      { id: 7, headRepo: 'other/gitcito' },
      { id: 8, headRepo: 'MyAppDesk/gitcito' },
      { id: 9 }
    ]
    expect(prsFromFork(prs, 'Someone/Gitcito').map((p) => p.id)).toEqual([42])
  })
})

describe('planRepositoryPick', () => {
  it('passes a single pick through, open or not, repository or not', () => {
    expect(planRepositoryPick([{ path: '/r/plain', open: false, repo: false }])).toEqual({
      open: [{ path: '/r/plain', name: 'plain' }],
      notices: []
    })
    expect(planRepositoryPick([])).toEqual({ open: [], notices: [] })
  })

  it('skips open repositories and plain folders in a pick of several, naming each', () => {
    const plan = planRepositoryPick([
      { path: '/r/a', open: false, repo: true },
      { path: '/r/b', open: true, repo: true },
      { path: '/r/c/', open: false, repo: false },
      { path: '/r/d', open: false, repo: true }
    ])
    expect(plan.open).toEqual([
      { path: '/r/a', name: 'a' },
      { path: '/r/d', name: 'd' }
    ])
    expect(plan.notices).toEqual([
      { key: 'repos.skippedOpenOne', vars: { name: 'b' } },
      { key: 'repos.skippedNotRepoOne', vars: { name: 'c' } }
    ])
  })

  it('names several skipped folders in one notice', () => {
    const plan = planRepositoryPick([
      { path: '/r/a', open: true, repo: true },
      { path: '/r/b', open: true, repo: true },
      { path: 'C:\\r\\x', open: false, repo: false },
      { path: '/r/y', open: false, repo: false }
    ])
    expect(plan.open).toEqual([])
    expect(plan.notices).toEqual([
      { key: 'repos.skippedOpenMany', vars: { n: 2, names: 'a, b' } },
      { key: 'repos.skippedNotRepoMany', vars: { n: 2, names: 'x, y' } }
    ])
  })
})

describe('bounded number drafts', () => {
  const bounds = { min: 50, max: 5000 }

  it('lets 2000 be typed digit by digit — the bug was clamping the leading 2 to 50', () => {
    expect(readDraft('2', bounds)).toEqual({ status: 'out-of-range', nearest: 50 })
    expect(readDraft('20', bounds)).toEqual({ status: 'out-of-range', nearest: 50 })
    expect(readDraft('200', bounds)).toEqual({ status: 'valid', value: 200 })
    expect(readDraft('2000', bounds)).toEqual({ status: 'valid', value: 2000 })
  })

  it('snaps to the nearest bound on leaving, and keeps the last good value for junk', () => {
    expect(settleDraft('20', bounds, 300)).toBe(50)
    expect(settleDraft('99999', bounds, 300)).toBe(5000)
    expect(settleDraft('', bounds, 300)).toBe(300)
    expect(settleDraft('1e3', bounds, 300)).toBe(300)
    expect(settleDraft(' 750 ', bounds, 300)).toBe(750)
  })

  it('treats a missing max as open-ended', () => {
    expect(readDraft('123456', { min: 0 })).toEqual({ status: 'valid', value: 123456 })
  })
})

describe('hunk and line patches', () => {
  const DIFF = [
    'diff --git a/f.txt b/f.txt',
    'index 1111111..2222222 100644',
    '--- a/f.txt',
    '+++ b/f.txt',
    '@@ -1,3 +1,3 @@',
    ' keep',
    '-old',
    '+new',
    ' tail',
    '@@ -10,2 +10,3 @@',
    ' ten',
    '+added',
    ' eleven',
    ''
  ].join('\n')
  const lines = parseDiff(DIFF)
  const header = extractHunks(DIFF).header
  const at = (kind: string, text: string): number => lines.findIndex((l) => l.kind === kind && l.text === text)

  it('splits a diff into its header and hunks, and rebuilds any one hunk alone', () => {
    const split = extractHunks(DIFF)
    expect(split.header.split('\n')).toHaveLength(4)
    expect(split.hunks).toHaveLength(2)
    expect(singleHunkPatch(split, 1)).toBe(`${split.header}\n@@ -10,2 +10,3 @@\n ten\n+added\n eleven\n\n`)
  })

  it('keeps an unselected deletion as context going forwards, and drops an unselected addition', () => {
    const patch = buildLinePatch(lines, header, new Set([at('add', 'new')]), 'forward')
    expect(patch).toContain('@@ -1,3 +1,4 @@\n keep\n old\n+new\n tail')
    expect(patch).not.toContain('@@ -10')
  })

  it('mirrors that for a reversed patch: the unselected addition stays, the deletion goes', () => {
    const patch = buildLinePatch(lines, header, new Set([at('del', 'old')]), 'reverse')
    expect(patch).toContain('@@ -1,4 +1,3 @@\n keep\n-old\n new\n tail')
  })

  it('never claims a line past the end of the diff', () => {
    const patch = buildLinePatch(lines, header, new Set([at('add', 'added')]), 'forward')
    expect(patch.endsWith('@@ -10,2 +10,3 @@\n ten\n+added\n eleven\n')).toBe(true)
  })

  it('keeps the no-newline marker with its line, and drops it with an omitted line', () => {
    const eof = ['@@ -1,2 +1,2 @@', ' a', '-b', '\\ No newline at end of file', '+b', ''].join('\n')
    const eofLines = parseDiff(eof)
    const del = eofLines.findIndex((l) => l.kind === 'del')
    const add = eofLines.findIndex((l) => l.kind === 'add')
    expect(buildLinePatch(eofLines, header, new Set([del, add]), 'forward')).toContain(
      '@@ -1,2 +1,2 @@\n a\n-b\n\\ No newline at end of file\n+b\n'
    )
    // Reversed with only the addition picked, the deletion is omitted and so is its marker.
    expect(buildLinePatch(eofLines, header, new Set([add]), 'reverse')).not.toContain('No newline')
  })
})

describe('followWipFile', () => {
  const unstagedSide = { type: 'wip', staged: false, untracked: false } as const
  const stagedSide = { type: 'wip', staged: true, untracked: false } as const
  const entry = (path: string, untracked = false): FileEntry => ({ path, status: 'M', untracked })
  const lists = (staged: FileEntry[], unstaged: FileEntry[], conflicted: FileEntry[] = []) => ({ staged, unstaged, conflicted })

  it('flips to staged when the file was staged elsewhere', () => {
    expect(followWipFile(unstagedSide, 'a.ts', lists([entry('a.ts')], []))).toEqual({
      kind: 'move',
      source: { type: 'wip', staged: true, untracked: false }
    })
  })

  it('flips to unstaged, carrying untracked, when the file was unstaged elsewhere', () => {
    expect(followWipFile(stagedSide, 'a.ts', lists([], [entry('a.ts', true)]))).toEqual({
      kind: 'move',
      source: { type: 'wip', staged: false, untracked: true }
    })
  })

  it('keeps the chosen side while a file is partly staged', () => {
    const both = lists([entry('a.ts')], [entry('a.ts')])
    expect(followWipFile(unstagedSide, 'a.ts', both)).toEqual({ kind: 'keep' })
    expect(followWipFile(stagedSide, 'a.ts', both)).toEqual({ kind: 'keep' })
  })

  it('keeps a view already on the right side', () => {
    expect(followWipFile(stagedSide, 'a.ts', lists([entry('a.ts')], []))).toEqual({ kind: 'keep' })
  })

  it('leaves conflicted files alone', () => {
    expect(followWipFile(unstagedSide, 'a.ts', lists([entry('a.ts')], [], [entry('a.ts')]))).toEqual({ kind: 'keep' })
  })

  it('reports a file that is no longer a working change', () => {
    expect(followWipFile(unstagedSide, 'a.ts', lists([entry('b.ts')], []))).toEqual({ kind: 'left' })
  })
})

describe('followCommitFile', () => {
  const entry = (path: string, untracked = false): FileEntry => ({ path, status: 'M', untracked })
  const lists = (staged: FileEntry[], unstaged: FileEntry[], conflicted: FileEntry[] = []) => ({ staged, unstaged, conflicted })

  it('keeps a commit HEAD has not left', () => {
    expect(followCommitFile('a.ts', false, false, lists([entry('a.ts')], []))).toEqual({ kind: 'keep' })
  })

  it('returns an undone commit to the staged side when a soft reset left it there', () => {
    expect(followCommitFile('a.ts', true, true, lists([entry('a.ts')], [entry('a.ts')]))).toEqual({
      kind: 'move',
      source: { type: 'wip', staged: true, untracked: false }
    })
  })

  it('returns an undone commit to the unstaged side after a mixed reset', () => {
    expect(followCommitFile('a.ts', true, true, lists([], [entry('a.ts', true)]))).toEqual({
      kind: 'move',
      source: { type: 'wip', staged: false, untracked: true }
    })
  })

  it('looks in the new HEAD when HEAD was rewritten and the file is not a working change', () => {
    expect(followCommitFile('a.ts', true, false, lists([], []))).toEqual({ kind: 'head' })
  })

  it('closes when HEAD was undone and its changes thrown away, rather than show the parent', () => {
    expect(followCommitFile('a.ts', true, true, lists([], []))).toEqual({ kind: 'close' })
  })

  it('reads HEAD from log decorations, attached or detached', () => {
    expect(isHeadCommit(['HEAD -> main', 'origin/main'])).toBe(true)
    expect(isHeadCommit(['HEAD'])).toBe(true)
    expect(isHeadCommit(['origin/HEAD', 'main'])).toBe(false)
  })
})

describe('headMove', () => {
  const c = (hash: string, parents: string[], head = false) => ({ hash, parents, refs: head ? ['HEAD -> main'] : [] })
  const on = (sha: string, ...commits: ReturnType<typeof c>[]) => ({ commits, branches: { locals: [{ sha, isCurrent: true }] } })
  const base = c('a', [])
  const before = on('b', c('b', ['a'], true), base)

  it('tells a commit on top, an amend beside it and an undo apart', () => {
    expect(headMove(before, on('c', c('c', ['b'], true), c('b', ['a']), base)).kind).toBe('committed')
    expect(headMove(before, on('b2', c('b2', ['a'], true), base)).kind).toBe('amended')
    expect(headMove(before, on('a', c('a', [], true))).kind).toBe('undone')
    expect(headMove(before, before).kind).toBe('none')
  })

  it('sees an undo even when a stash keeps the undone commit in the log', () => {
    const after = on('a', c('s', ['b']), c('b', ['a']), c('a', [], true))
    expect(headMove(before, after).kind).toBe('undone')
  })

  it('reads HEAD from the branch, not the log label', () => {
    // A log row that lost its `HEAD ->` decoration does not lose HEAD.
    expect(headOf(on('b', c('b', ['a']), base))?.hash).toBe('b')
  })
})

describe('focusOpenRepo', () => {
  const tabs: TabState[] = [
    { id: 'a', kind: 'repo', name: 'a', repos: [{ path: '/r/a', name: 'a' }], activeRepoPath: '/r/a' },
    {
      id: 'g',
      kind: 'group',
      name: 'g',
      repos: [{ path: '/r/b', name: 'b' }, { path: '/r/c', name: 'c' }],
      activeRepoPath: '/r/b'
    }
  ]
  it('finds a standalone repo tab', () => {
    expect(focusOpenRepo(tabs, '/r/a')?.activeTabId).toBe('a')
  })
  it('finds a repo inside a group and makes it the group\'s active repo', () => {
    const open = focusOpenRepo(tabs, '/r/c')
    expect(open?.activeTabId).toBe('g')
    expect(open?.tabs.find((t) => t.id === 'g')?.activeRepoPath).toBe('/r/c')
  })
  it('returns null for a repo that is not open', () => {
    expect(focusOpenRepo(tabs, '/r/z')).toBeNull()
  })
  it('matches a differently spelled path and keeps the tab\'s own spelling', () => {
    expect(focusOpenRepo(tabs, '/r/a/')?.activeTabId).toBe('a')
    const open = focusOpenRepo(tabs, '/r/c/')
    expect(open?.activeTabId).toBe('g')
    expect(open?.tabs.find((t) => t.id === 'g')?.activeRepoPath).toBe('/r/c')
  })
})

describe('pickGroupColor', () => {
  it('picks a colour no open group wears yet', () => {
    const used = GROUP_COLORS.filter((c) => c !== '#10b981')
    expect(pickGroupColor([...used, undefined], () => 0.99)).toBe('#10b981')
  })
  it('does not always start at the first colour', () => {
    expect(pickGroupColor([], () => 0.5)).toBe(GROUP_COLORS[5])
    expect(pickGroupColor(['#6366F1'], () => 0)).toBe(GROUP_COLORS[1])
  })
  it('falls back to the whole palette once every colour is taken', () => {
    expect(GROUP_COLORS).toContain(pickGroupColor(GROUP_COLORS, () => 0.3))
  })
  it('names palette colours and leaves custom ones unnamed', () => {
    expect(colorNameKey('#EF4444')).toBe('color.red')
    expect(colorNameKey('#123456')).toBeNull()
  })
})

describe('ansiToSpans', () => {
  it('parses SGR colors into span styles', () => {
    const spans = ansiToSpans('[32mgreen[0m plain')
    expect(spans).toHaveLength(2)
    expect(spans[0].text).toBe('green')
    expect(spans[0].style.color).toBe('#00aa00')
    expect(spans[1].text).toBe(' plain')
    expect(spans[1].style.color).toBeUndefined()
  })
  it('handles 24-bit colors and bold', () => {
    const spans = ansiToSpans('[1;38;2;255;100;50mx')
    expect(spans[0].style.color).toBe('#ff6432')
    expect(spans[0].style.fontWeight).toBe('bold')
  })
  it('handles 256-color backgrounds', () => {
    const spans = ansiToSpans('[48;5;196mx')
    expect(spans[0].style.backgroundColor).toBe('#ff0000')
  })
  it('strips non-SGR escapes (OSC, cursor moves)', () => {
    const spans = ansiToSpans('[2K[1Gok]8;;http://xurl]8;;')
    expect(spans.map((s) => s.text).join('')).toBe('okurl')
  })
})
