import { tabRepos, type RepoRef } from '../../shared/types'
import { reposApi, shellApi } from './infrastructure/api'
import { useUIStore } from './stores/ui'
import { useSettingsStore } from './stores/settings'
import { useReposStore } from './stores/repos'
import { classifyDiscovered, type AddFromFolderRow } from './lib/addFromFolder'
import { folderName } from './lib/repositoryPick'
import { repoDisplayName } from './lib/repoAlias'
import { t, interp } from './i18n'

/** Paths that count as already added for this invocation. */
function knownPaths(groupId: string | undefined, registryPaths: string[]): string[] {
  const settings = useSettingsStore.getState().settings
  if (groupId) {
    const openElsewhere = settings.tabs.flatMap((tab) =>
      tab.kind === 'page' || tab.id === groupId ? [] : tab.repos.map((r) => r.path)
    )
    const group = settings.tabs.find((tab) => tab.id === groupId)
    const inGroup = group && group.kind !== 'page' ? group.repos.map((r) => r.path) : []
    // A repo open in another tab would only be focused, not added to the group.
    return [...inGroup, ...openElsewhere]
  }
  const inWorkspaces = (settings.workspaces ?? []).flatMap((ws) =>
    ws.tabs.flatMap((tab) => tabRepos(tab).map((r) => r.path))
  )
  const openNow = settings.tabs.flatMap((tab) => tabRepos(tab).map((r) => r.path))
  const recent = (settings.recentRepos ?? []).map((r) => r.path)
  return [...registryPaths, ...inWorkspaces, ...openNow, ...recent]
}

function toastAdded(added: number, failed: number, name: string): void {
  const toast = useUIStore.getState().toast
  if (added === 0) {
    toast('error', t('repos.addFromFolderFailed'))
    return
  }
  if (failed > 0) {
    toast('info', interp(t('repos.addFromFolderPartial'), { added, failed }))
    return
  }
  toast(
    'success',
    added === 1 ? interp(t('repos.addFromFolderAddedOne'), { name }) : interp(t('repos.addFromFolderAdded'), { n: added })
  )
}

/** Remember the chosen repositories and surface them on the recent list. */
export async function commitAddFromFolder(paths: string[], groupId?: string): Promise<void> {
  if (paths.length === 0) return
  // Aliased name, like openRepoTab stores, so Recent does not show the bare folder.
  const aliases = useSettingsStore.getState().settings.repoAliases
  const refs: RepoRef[] = paths.map((path) => ({ path, name: repoDisplayName(path, aliases, folderName(path)) }))
  const kept: RepoRef[] = []
  let failed = 0
  let latest: Awaited<ReturnType<typeof reposApi.remember>> | null = null
  for (const repo of refs) {
    try {
      latest = await reposApi.remember(repo.path)
      kept.push(repo)
    } catch {
      failed += 1
    }
  }
  if (latest) useReposStore.setState({ entries: latest })
  // The group may have been closed, or its workspace switched away, while
  // `remember` was pending: keep the repos in Recent and say so.
  const groupGone =
    !!groupId && !useSettingsStore.getState().settings.tabs.some((tab) => tab.id === groupId && tab.kind !== 'page')
  if (groupGone) {
    // Nothing was kept: the plain failure toast, not a Recent message.
    if (kept.length === 0) {
      toastAdded(0, failed, '')
      return
    }
    useSettingsStore.getState().noteRecentRepos(kept)
    useUIStore
      .getState()
      .toast(
        'info',
        failed > 0
          ? interp(t('repos.addFromFolderGroupGonePartial'), { added: kept.length, failed })
          : t('repos.addFromFolderGroupGone')
      )
    return
  }
  if (groupId) {
    const add = useSettingsStore.getState().addRepoToGroup
    // Reverse so the first ticked row, not the last, ends up most recent.
    for (const repo of [...kept].reverse()) add(groupId, repo)
  } else if (kept.length) {
    useSettingsStore.getState().noteRecentRepos(kept)
  }
  toastAdded(kept.length, failed, kept[0]?.name ?? '')
}

/**
 * Pick a parent folder, list the repositories inside it, and add the ones the
 * user ticks. Cancelling the folder dialog or the list adds nothing.
 */
export async function startAddFromFolder(opts?: { groupId?: string }): Promise<void> {
  let root: string | null
  try {
    root = await shellApi.selectDirectory(t('repos.addFromFolderPick'))
  } catch (err) {
    useUIStore.getState().toast('error', err instanceof Error ? err.message : String(err))
    return
  }
  if (!root) return
  let found
  try {
    found = await reposApi.discover(root)
  } catch (err) {
    useUIStore.getState().toast('error', err instanceof Error ? err.message : String(err))
    return
  }
  if (found.error === 'denied') {
    useUIStore.getState().toast('error', interp(t('repos.addFromFolderDenied'), { path: root }))
    return
  }
  if (found.error === 'missing') {
    useUIStore.getState().toast('error', interp(t('repos.addFromFolderMissing'), { path: root }))
    return
  }
  if (found.error === 'not-directory') {
    useUIStore.getState().toast('error', interp(t('repos.addFromFolderNotDirectory'), { path: root }))
    return
  }
  if (found.repos.length === 0) {
    useUIStore.getState().toast('info', t('repos.addFromFolderEmpty'))
    return
  }
  let registry: string[] = []
  if (!opts?.groupId) {
    try {
      registry = (await reposApi.list()).map((r) => r.path)
    } catch {
      registry = useReposStore.getState().entries.map((r) => r.path)
    }
  }
  const rows: AddFromFolderRow[] = classifyDiscovered(found.repos, knownPaths(opts?.groupId, registry))
  useUIStore.getState().openModal({
    kind: 'add-repos-from-folder',
    root,
    rows,
    onConfirm: (paths) => {
      void commitAddFromFolder(paths, opts?.groupId)
    }
  })
}
