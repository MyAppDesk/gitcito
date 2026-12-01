import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Globe, Github, Gitlab, Cloud, Server, GitFork, Loader2, Search, Lock, FolderGit2, Folder, Plus, Check, ChevronDown, ChevronRight, RefreshCw, Sparkles, GitMerge, ArrowUpFromLine, TextCursorInput } from 'lucide-react'
import { useUIStore, type ModalSpec } from '../stores/ui'
import { useSettingsStore, GROUP_COLORS } from '../stores/settings'
import { pickGroupColor } from '../lib/groupColors'
import { colorName } from './colorMenu'
import { hostingApi, gitApi, shellApi, aiApi } from '../infrastructure/api'
import { chooseRepositories } from '../openRepositories'
import { repoActions } from '../stores/repo'
import {
  defaultProfile,
  type CloneProgress,
  type CreateRepoOpts,
  type DivergedStrategy,
  type GroupTab,
  type RemoteOwner,
  type RemoteRepo,
  type RepoHost,
  type ResetStrategy
} from '../../../shared/types'
import { SettingsPanel } from './SettingsPanel'
import { LauncherPanel, type LauncherItem } from './Welcome'
import { confirmRemoveRecentRepo, confirmRemoveRepoFromGroup } from '../lib/repositoryMenuItems'
import { planWorktreeGroup, worktreeGroupName } from '../lib/worktrees'
import { AIConfigWizard } from './AIConfigWizard'
import { InteractiveRebase } from './InteractiveRebase'
import { BranchComparison } from './BranchComparison'
import { ConflictRadar } from './ConflictRadar'
import { TeammateRadarModal } from './TeammateRadarModal'
import { CommitEditModal } from './CommitEditModal'
import { ResetToCommitModal } from './ResetToCommitModal'
import { WorkItemBranchModal } from './WorkItemBranchModal'
import { RemoteAuthModal } from './RemoteAuthModal'
import { LocalCIModal } from './LocalCIModal'
import { KeychainConsentModal } from './KeychainConsentModal'
import { RangeDiffModal } from './RangeDiffModal'
import { AbsorbModal } from './AbsorbModal'
import { CliEditModal } from './CliEditModal'
import { TimeMachineModal } from './TimeMachineModal'
import { TimelapseModal } from './TimelapseModal'
import { AIPRReview } from './AIPRReview'
import { ReflogModal } from './ReflogModal'
import { BisectModal } from './BisectModal'
import { HooksModal } from './HooksModal'
import { LfsModal } from './LfsModal'
import { SparseCheckoutModal } from './SparseCheckoutModal'
import { CreatePRModal } from './CreatePRModal'
import { IgnoreModal } from './IgnoreModal'
import { PrPreviewModal } from './PrPreviewModal'
import { CodeSearchModal } from './CodeSearchModal'
import { StackModal } from './StackModal'
import { StackSubmitModal } from './StackSubmitModal'
import { GitflowModal } from './GitflowModal'
import { HistoryPurgeModal } from './HistoryPurgeModal'
import { SubtreeModal } from './SubtreeModal'
import { CleanModal } from './CleanModal'
import { ExportModal } from './ExportModal'
import { MaintenanceModal } from './MaintenanceModal'
import { MergeOptionsModal } from './MergeOptionsModal'
import { ObjectExplorer } from './ObjectExplorer'
import { AttributesModal } from './AttributesModal'
import { CredentialsModal } from './CredentialsModal'
import { ReplaceModal } from './ReplaceModal'
import { ChangelogGenModal } from './ChangelogGenModal'
import { SnapshotsModal } from './SnapshotsModal'
import { TodosModal } from './TodosModal'
import { SecureShareModal } from './SecureShareModal'
import { SecureWorkspaceModal } from './SecureWorkspaceModal'
import { StashPartialModal } from './StashPartialModal'
import { CreateTagModal } from './CreateTagModal'
import { ErrorBoundary } from './ErrorBoundary'
import { CheatsheetModal } from './CheatsheetModal'
import { CreateIssueModal } from './CreateIssueModal'
import { RepoSettingsModal } from './RepoSettingsModal'
import { BranchFieldPicker } from './BranchFieldPicker'
import { useT, interp } from '../i18n'
import { selectablePaths } from '../lib/addFromFolder'
import { startAddFromFolder } from '../addFromFolder'
import { defaultOptionIndex, isPickInput, normalizeOptions } from '../lib/launchInputs'
import { AIAccountsNotice } from './AIAccountsNotice'

/**
 * After a scan, offer the folder tree as workspaces. Up-to-date rows stay
 * rather than hidden: staying silent about a folder the user knows is there
 * reads as a bug, not as tidiness.
 */
function ScanWorkspacesModal({
  spec
}: {
  spec: Extract<ModalSpec, { kind: 'scan-workspaces' }>
}): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const actionable = spec.candidates.filter((c) => c.newRepoPaths.length > 0)
  // Everything with something to add starts ticked, except the loose row: a
  // folder of odds and ends is rarely a context worth switching into.
  const [picked, setPicked] = useState<Set<string>>(
    () => new Set(actionable.filter((c) => !c.loose).map((c) => c.path))
  )

  const toggle = (path: string): void =>
    setPicked((prev) => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })

  const confirm = (): void => {
    closeModal()
    spec.onConfirm(actionable.filter((c) => picked.has(c.path)))
  }

  return (
    <>
      <h3>{t('repos.wsTitle')}</h3>
      <p className="modal-hint">{interp(t('repos.wsIntro'), { root: spec.root })}</p>
      {spec.candidates.length === 0 ? (
        <p className="modal-hint">{t('repos.wsNone')}</p>
      ) : (
        <div className="ws-plan">
          {spec.candidates.map((c) => {
            const upToDate = c.newRepoPaths.length === 0
            return (
              <label key={c.path} className={`ws-plan-row${upToDate ? ' ws-plan-done' : ''}`}>
                <input
                  type="checkbox"
                  disabled={upToDate}
                  checked={picked.has(c.path)}
                  onChange={() => toggle(c.path)}
                />
                <span className="ws-plan-name">{c.name}</span>
                <span className="ws-plan-count">
                  {interp(t('repos.wsCount'), { n: c.repoPaths.length })}
                </span>
                <span className="ws-plan-note">
                  {upToDate
                    ? t('repos.wsUpToDate')
                    : c.existingWorkspaceId
                      ? interp(t('repos.wsMerge'), { n: c.newRepoPaths.length, name: c.name })
                      : c.loose
                        ? t('repos.wsLoose')
                        : ''}
                </span>
              </label>
            )
          })}
        </div>
      )}
      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal}>
          {t('common.cancel')}
        </button>
        <button className="btn primary" disabled={picked.size === 0} onClick={confirm}>
          {t('repos.wsCreate')}
        </button>
      </div>
    </>
  )
}

function AddReposFromFolderModal({
  spec
}: {
  spec: Extract<ModalSpec, { kind: 'add-repos-from-folder' }>
}): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const selectable = selectablePaths(spec.rows)
  const [picked, setPicked] = useState<Set<string>>(() => new Set(selectable))

  const toggle = (path: string): void => {
    if (!selectable.includes(path)) return
    setPicked((prev) => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  }

  const confirm = (): void => {
    const paths = spec.rows.filter((row) => picked.has(row.path) && !row.alreadyAdded).map((row) => row.path)
    closeModal()
    if (paths.length) spec.onConfirm(paths)
  }

  return (
    <>
      <h3>{t('repos.addFromFolderTitle')}</h3>
      <p className="modal-hint">{interp(t('repos.addFromFolderHint'), { root: spec.root })}</p>
      <div className="add-folder-tools">
        <button type="button" className="btn ghost small" onClick={() => setPicked(new Set(selectable))} disabled={selectable.length === 0}>
          {t('repos.addFromFolderSelectAll')}
        </button>
        <button type="button" className="btn ghost small" onClick={() => setPicked(new Set())} disabled={picked.size === 0}>
          {t('repos.addFromFolderSelectNone')}
        </button>
      </div>
      <div className="add-folder-plan">
        {spec.rows.map((row) => (
          <label key={row.path} className={`add-folder-row${row.alreadyAdded ? ' added' : ''}`}>
            <input
              type="checkbox"
              disabled={row.alreadyAdded}
              checked={!row.alreadyAdded && picked.has(row.path)}
              onChange={() => toggle(row.path)}
            />
            <span className="add-folder-id">
              <span className="add-folder-name">{row.name}</span>
              <span className="add-folder-path">{row.path}</span>
            </span>
            {row.alreadyAdded && <span className="add-folder-note">{t('repos.addFromFolderAlready')}</span>}
          </label>
        ))}
      </div>
      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal}>
          {t('common.cancel')}
        </button>
        <button className="btn primary" disabled={picked.size === 0} onClick={confirm}>
          {interp(t('repos.addFromFolderAdd'), { n: picked.size })}
        </button>
      </div>
    </>
  )
}

function GroupColorModal({ spec }: { spec: Extract<ModalSpec, { kind: 'group-color' }> }): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const [custom, setCustom] = useState(spec.current ?? '')

  const select = (color: string): void => {
    closeModal()
    spec.onSelect(color)
  }

  return (
    <>
      <h3>{t('modal.groupColor')}</h3>
      <div className="group-color-swatches">
        {GROUP_COLORS.map((c) => (
          <button
            key={c}
            className={`group-color-swatch ${spec.current === c ? 'selected' : ''}`}
            style={{ background: c }}
            onClick={() => select(c)}
          >
            {spec.current === c && <Check size={12} />}
          </button>
        ))}
      </div>
      <label className="modal-label">{t('modal.customColor')}</label>
      <div className="group-color-custom">
        <input
          type="color"
          className="group-color-input"
          value={custom || '#6366f1'}
          onChange={(e) => setCustom(e.target.value)}
        />
        <input
          className="modal-input"
          value={custom}
          placeholder={t('modal.colorPlaceholder')}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && custom) select(custom) }}
        />
      </div>
      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal}>{t('common.cancel')}</button>
        <button className="btn primary" disabled={!custom} onClick={() => select(custom)}>{t('modal.apply')}</button>
      </div>
    </>
  )
}

function NewGroupModal({ spec }: { spec: Extract<ModalSpec, { kind: 'new-group' }> }): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const tabs = useSettingsStore((s) => s.settings.tabs)
  const [name, setName] = useState('')
  // Preselected so Enter alone still works; one no open group already wears.
  const [color, setColor] = useState(() => pickGroupColor(tabs.map((x) => (x.kind === 'group' ? x.color : undefined))))

  const submit = (): void => {
    const trimmed = name.trim()
    if (!trimmed) return
    closeModal()
    spec.onCreate(trimmed, color)
  }

  return (
    <>
      <h3>{t('welcome.newGroup')}</h3>
      <label className="modal-label">{t('welcome.groupName')}</label>
      <input
        autoFocus
        className="modal-input"
        value={name}
        placeholder={t('welcome.groupNamePlaceholder')}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit()
          if (e.key === 'Escape') closeModal()
        }}
      />
      <label className="modal-label">{t('modal.color')}</label>
      <div className="group-color-swatches compact" role="radiogroup" aria-label={t('modal.color')}>
        {GROUP_COLORS.map((c) => (
          <button
            key={c}
            className={`group-color-swatch ${color === c ? 'selected' : ''}`}
            style={{ background: c }}
            role="radio"
            aria-checked={color === c}
            aria-label={colorName(c)}
            title={colorName(c)}
            onClick={() => setColor(c)}
          />
        ))}
      </div>
      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal}>
          {t('common.cancel')}
        </button>
        <button className="btn primary" disabled={!name.trim()} onClick={submit}>
          {t('common.create')}
        </button>
      </div>
    </>
  )
}

/** A worktree is opening while its family is already on the strip. 'convert'
 *  asks for the group's name (prefilled with the root's); 'add' just confirms
 *  joining the existing group. */
function WorktreeGroupModal({ spec }: { spec: Extract<ModalSpec, { kind: 'worktree-group' }> }): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const plan = spec.plan
  const converting = plan.kind === 'convert'
  const [name, setName] = useState(plan.kind === 'convert' ? plan.defaultName : plan.groupName)
  const groupName = plan.kind === 'add' ? plan.groupName : ''

  const submit = (choice: 'group' | 'separate'): void => {
    closeModal()
    spec.onResolve(choice, name)
  }

  return (
    <>
      <h3 className="modal-title-row">
        <FolderGit2 size={17} />
        {converting ? t('modal.worktreeGroupTitle') : interp(t('modal.worktreeGroupAddTitle'), { name: groupName })}
      </h3>
      <div className="modal-hint">
        {converting
          ? interp(t('modal.worktreeGroupHint'), { worktree: spec.repo.name })
          : interp(t('modal.worktreeGroupAddHint'), { worktree: spec.repo.name, name: groupName })}
      </div>
      {converting && (
        <>
          <label className="modal-label">{t('welcome.groupName')}</label>
          <input
            autoFocus
            className="modal-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit('group')
              if (e.key === 'Escape') submit('separate')
            }}
          />
        </>
      )}
      <div className="modal-actions">
        <button className="btn ghost" onClick={() => submit('separate')} type="button">
          {t('modal.worktreeGroupSeparate')}
        </button>
        <button className="btn primary" onClick={() => submit('group')} type="button">
          {converting ? t('modal.worktreeGroupCreate') : t('modal.worktreeGroupAdd')}
        </button>
      </div>
    </>
  )
}

function InputModal({
  spec,
  onClose
}: {
  spec: Extract<ModalSpec, { kind: 'input' }>
  /** How this one closes — the modal slot by default, the stacked dialog otherwise. */
  onClose?: () => void
}): React.JSX.Element {
  const t = useT()
  const storeClose = useUIStore((s) => s.closeModal)
  const closeModal = onClose ?? storeClose
  const [value, setValue] = useState(spec.initial ?? '')
  const canSubmit = spec.allowEmpty || !!value.trim()

  const submit = (): void => {
    if (!canSubmit) return
    closeModal()
    spec.onSubmit(value.trim())
  }

  return (
    <>
      <h3>{spec.title}</h3>
      <label className="modal-label">{spec.label}</label>
      <input
        autoFocus
        className="modal-input"
        value={value}
        placeholder={spec.placeholder}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit()
          if (e.key === 'Escape') {
            // Handled here: left to bubble, the window's Esc listener would find
            // the stacked dialog already gone and close the modal underneath too.
            e.stopPropagation()
            closeModal()
          }
        }}
      />
      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal}>
          {t('common.cancel')}
        </button>
        <button className="btn primary" disabled={!canSubmit} onClick={submit}>
          {spec.submitLabel ?? 'OK'}
        </button>
      </div>
    </>
  )
}

/**
 * One `${input:id}` prompt from a launch.json `inputs` array, VS Code-style:
 * a `pickString` renders its options as a real picker (default preselected,
 * arrow keys + Enter, click to choose); a `promptString` is a text field,
 * masked when the input is marked `password`.
 */
function LaunchInputModal({ spec }: { spec: Extract<ModalSpec, { kind: 'launch-input' }> }): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const { input } = spec
  const pick = isPickInput(input)
  const options = normalizeOptions(input)
  const [selected, setSelected] = useState(() => defaultOptionIndex(input))
  const [value, setValue] = useState(input.default ?? '')
  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (pick) listRef.current?.focus()
  }, [pick])

  const submit = (v: string): void => {
    closeModal()
    spec.onSubmit(v)
  }

  const onPickKeys = (e: React.KeyboardEvent): void => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected((i) => Math.min(i + 1, options.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      submit(options[selected].value)
    } else if (e.key === 'Escape') {
      closeModal()
    }
  }

  return (
    <>
      <h3 className="modal-title-row">
        <TextCursorInput size={17} /> {input.description || interp(t('launch.inputTitle'), { id: input.id })}
      </h3>
      {spec.total > 1 && (
        <p className="modal-message launch-input-step">
          {interp(t('launch.inputStep'), { current: String(spec.step), total: String(spec.total) })}
        </p>
      )}
      {pick ? (
        <>
          <div className="launch-input-options" role="listbox" tabIndex={0} ref={listRef} onKeyDown={onPickKeys}>
            {options.map((o, i) => (
              <button
                key={`${o.value}-${i}`}
                role="option"
                aria-selected={i === selected}
                className={`launch-input-option${i === selected ? ' selected' : ''}`}
                onMouseEnter={() => setSelected(i)}
                onClick={() => submit(o.value)}
              >
                <span className="launch-input-option-label">{o.label}</span>
                {o.value !== o.label && <span className="launch-input-option-value">{o.value}</span>}
                {o.value === input.default && <Check size={13} className="launch-input-default-mark" />}
              </button>
            ))}
          </div>
          <div className="modal-actions">
            <button className="btn ghost" onClick={closeModal}>
              {t('common.cancel')}
            </button>
          </div>
        </>
      ) : (
        <>
          <input
            autoFocus
            className="modal-input"
            type={input.password ? 'password' : 'text'}
            value={value}
            placeholder={input.default ?? ''}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit(value)
              if (e.key === 'Escape') closeModal()
            }}
          />
          <div className="modal-actions">
            <button className="btn ghost" onClick={closeModal}>
              {t('common.cancel')}
            </button>
            <button className="btn primary" onClick={() => submit(value)}>
              {t('launch.inputSubmit')}
            </button>
          </div>
        </>
      )}
    </>
  )
}

function CreateBranchModal({ spec }: { spec: Extract<ModalSpec, { kind: 'create-branch' }> }): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const toast = useUIStore((s) => s.toast)
  const profile = useSettingsStore((s) => s.activeProfile())
  const aiFor = useSettingsStore((s) => s.aiFor)
  const aiEnabled = profile.ai.enabled !== false

  const [name, setName] = useState(spec.initialName ?? '')
  const [description, setDescription] = useState(spec.description ?? '')
  const [aiBusy, setAiBusy] = useState(false)

  const submit = (): void => {
    if (!name.trim()) return
    closeModal()
    void repoActions.createBranch(spec.path, name.trim())
  }

  const generate = async (): Promise<void> => {
    if (!description.trim() || aiBusy) return
    setAiBusy(true)
    try {
      const suggested = await aiApi.generateBranchName(description.trim(), { ...aiFor('commit'), cliCwd: spec.path }, {
        username: profile.gitName || undefined
      })
      if (suggested.trim()) setName(suggested.trim())
    } catch (err) {
      toast('error', err instanceof Error ? err.message : String(err))
    } finally {
      setAiBusy(false)
    }
  }

  return (
    <>
      <h3>{t('modal.createBranch')}</h3>

      {aiEnabled && (
        <div className="cb-ai">
          <label className="modal-label">{t('modal.branchTaskLabel')}</label>
          <div className="cb-ai-row">
            <input
              className="modal-input"
              value={description}
              placeholder={t('modal.branchTaskPlaceholder')}
              onChange={(e) => setDescription(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void generate()
                if (e.key === 'Escape') closeModal()
              }}
            />
            <button className="btn ghost" onClick={() => void generate()} disabled={aiBusy || !description.trim()}>
              {aiBusy ? <Loader2 size={13} className="spin" /> : <Sparkles size={13} />} {t('modal.generate')}
            </button>
          </div>
        </div>
      )}

      <label className="modal-label">
        {spec.currentBranch ? interp(t('modal.branchFrom'), { branch: spec.currentBranch }) : t('modal.branchNameLabel')}
      </label>
      <input
        autoFocus
        className="modal-input"
        value={name}
        placeholder={t('modal.branchNamePlaceholder')}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit()
          if (e.key === 'Escape') closeModal()
        }}
      />
      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal}>{t('common.cancel')}</button>
        <button className="btn primary" disabled={!name.trim()} onClick={submit}>{t('modal.createCheckout')}</button>
      </div>
    </>
  )
}

const REMOTE_PROVIDERS = [
  { id: 'url', label: 'URL' },
  { id: 'github', label: 'GitHub' },
  { id: 'gitlab', label: 'GitLab' },
  { id: 'bitbucket', label: 'Bitbucket' },
  { id: 'azure', label: 'Azure DevOps' },
  { id: 'forgejo', label: 'Forgejo' }
] as const

type RemoteProviderId = (typeof REMOTE_PROVIDERS)[number]['id']

const HOST_META: Record<
  RepoHost,
  { label: string; tokenField: 'githubToken' | 'gitlabToken' | 'bitbucketToken' | 'azureToken' | 'forgejoToken' }
> = {
  github: {
    label: 'GitHub',
    tokenField: 'githubToken'
  },
  gitlab: {
    label: 'GitLab',
    tokenField: 'gitlabToken'
  },
  bitbucket: {
    label: 'Bitbucket',
    tokenField: 'bitbucketToken'
  },
  azure: {
    label: 'Azure DevOps',
    tokenField: 'azureToken'
  },
  forgejo: {
    label: 'Forgejo',
    tokenField: 'forgejoToken'
  }
}

const PROVIDER_ICONS: Record<RemoteProviderId, typeof Globe> = {
  url: Globe,
  github: Github,
  gitlab: Gitlab,
  bitbucket: Cloud,
  azure: Server,
  forgejo: GitFork
}

function repoToName(repo: RemoteRepo): string {
  return (
    repo.name
      .split('/')
      .filter(Boolean)
      .pop()
      ?.replace(/\.git$/, '') ?? 'origin'
  )
}

/** Integration-backed repository picker shown for provider tabs. */
function RepoPicker({
  host,
  onPick,
  selectedUrl,
  profileId,
  onProfile,
  matchName
}: {
  host: RepoHost
  onPick: (repo: RemoteRepo) => void
  selectedUrl: string
  profileId: string
  onProfile: (id: string) => void
  matchName?: string
}): React.JSX.Element {
  const t = useT()
  const openModal = useUIStore((s) => s.openModal)
  const closeModal = useUIStore((s) => s.closeModal)
  const profiles = useSettingsStore((s) => s.settings.profiles)
  const profile = profiles.find((p) => p.id === profileId) ?? profiles[0] ?? defaultProfile()
  const meta = HOST_META[host]
  const token = profile[meta.tokenField] ?? ''
  const HostIcon = PROVIDER_ICONS[host]

  const [org, setOrg] = useState('')
  const [repos, setRepos] = useState<RemoteRepo[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const load = async (): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      const list = await hostingApi.listRepos(host, token, org)
      setRepos(list)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setRepos(null)
    } finally {
      setLoading(false)
    }
  }

  // Auto-load for providers that don't need extra input.
  useEffect(() => {
    setRepos(null)
    setError(null)
    setSearch('')
    // A typed token is optional: the main process can borrow the credential
    // Git already uses, including one supplied by `gh auth login`.
    if (host !== 'azure') void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [host, token, profileId])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!repos) return []
    const list = q ? repos.filter((r) => r.name.toLowerCase().includes(q)) : [...repos]
    const m = matchName?.trim().toLowerCase()
    if (!m) return list
    // Surface repos matching the local folder name without hiding the rest.
    const rank = (r: RemoteRepo): number => {
      const base = r.name.toLowerCase().split('/').pop() ?? r.name.toLowerCase()
      if (base === m) return 0
      if (base.includes(m) || m.includes(base)) return 1
      return 2
    }
    return list.sort((a, b) => rank(a) - rank(b))
  }, [repos, search, matchName])

  const profileSelector = profiles.length > 1 && (
    <label className="repo-profile">
      <span>{t('modal.account')}</span>
      <select value={profileId} onChange={(e) => onProfile(e.target.value)}>
        {profiles.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <div className="repo-picker">
      {profileSelector}
      {host === 'azure' && (
        <div className="repo-org-row">
          <input
            className="modal-input"
            value={org}
            placeholder={t('modal.orgPlaceholder')}
            onChange={(e) => setOrg(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && org.trim() && void load()}
          />
          <button className="btn ghost" type="button" disabled={!org.trim() || loading} onClick={() => void load()}>
            {t('modal.load')}
          </button>
        </div>
      )}

      {repos && repos.length > 0 && (
        <div className="repo-search">
          <Search size={13} />
          <input value={search} placeholder={t('modal.repoFilterPlaceholder')} onChange={(e) => setSearch(e.target.value)} />
        </div>
      )}

      <div className="repo-list">
        {loading && (
          <div className="repo-list-state">
            <Loader2 size={16} className="spin" /> {t('modal.loadingRepos')}
          </div>
        )}
        {!loading && error && (
          <div className="repo-list-state danger">
            <span>{error}</span>
            <div className="remote-connect-actions">
              <button className="link-btn" type="button" onClick={() => void load()}>
                {t('modal.retry')}
              </button>
              <button
                className="link-btn"
                type="button"
                onClick={() => {
                  closeModal()
                  openModal({ kind: 'settings', page: 'integrations' })
                }}
              >
                {interp(t('modal.connect'), { service: meta.label })}
              </button>
            </div>
          </div>
        )}
        {!loading && !error && repos && filtered.length === 0 && (
          <div className="repo-list-state">{t('modal.noRepos')}</div>
        )}
        {!loading &&
          !error &&
          filtered.map((repo) => (
            <button
              key={repo.url || repo.name}
              type="button"
              className={`repo-row ${selectedUrl === repo.url ? 'selected' : ''}`}
              onClick={() => onPick(repo)}
            >
              {repo.avatarUrl ? (
                <img className="repo-row-avatar" src={repo.avatarUrl} alt="" loading="lazy" />
              ) : (
                <span className="repo-row-avatar fallback">
                  <HostIcon size={13} />
                </span>
              )}
              <span className="repo-row-name">{repo.name}</span>
              {repo.private && <Lock size={11} className="repo-row-lock" />}
            </button>
          ))}
      </div>
    </div>
  )
}

/** Account/org/workspace selector backed by the host's `listOwners` API. */
function OwnerSelect({
  host,
  token,
  org,
  value,
  onChange
}: {
  host: RepoHost
  token: string
  org?: string
  value: RemoteOwner | null
  onChange: (owner: RemoteOwner | null) => void
}): React.JSX.Element {
  const t = useT()
  const [owners, setOwners] = useState<RemoteOwner[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const ddRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent): void => {
      if (ddRef.current && !ddRef.current.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('mousedown', onDown)
    return () => window.removeEventListener('mousedown', onDown)
  }, [open])

  useEffect(() => {
    let cancelled = false
    if (host === 'azure' && !org?.trim()) {
      setOwners(null)
      return
    }
    setLoading(true)
    setError(null)
    hostingApi
      .listOwners(host, token, org)
      .then((list) => {
        if (cancelled) return
        setOwners(list)
        if (list.length && !value) onChange(list[0])
      })
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : String(e)))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [host, token, org])

  if (loading) {
    return (
      <div className="repo-list-state">
        <Loader2 size={14} className="spin" /> {t('modal.loadingAccounts')}
      </div>
    )
  }
  if (error) return <div className="modal-hint danger">{error}</div>
  if (!owners?.length) return <div className="modal-hint">{t('modal.noAccounts')}</div>

  const HostIcon = PROVIDER_ICONS[host]
  const avatar = (o: RemoteOwner | null): React.JSX.Element =>
    o?.avatarUrl ? (
      <img className="repo-row-avatar" src={o.avatarUrl} alt="" loading="lazy" />
    ) : (
      <span className="repo-row-avatar fallback">
        <HostIcon size={13} />
      </span>
    )

  return (
    <div className="owner-select" ref={ddRef}>
      <button type="button" className="owner-trigger" onClick={() => setOpen((v) => !v)}>
        {avatar(value)}
        <span className="owner-label">
          {value ? value.login : 'Select account'}
          {value && value.type !== 'user' && <span className="owner-tag">org</span>}
        </span>
        <ChevronDown size={14} className="owner-chevron" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="owner-menu"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
          >
            {owners.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`owner-option ${value?.id === o.id ? 'selected' : ''}`}
                onClick={() => {
                  onChange(o)
                  setOpen(false)
                }}
              >
                {avatar(o)}
                <span className="owner-label">
                  {o.login}
                  {o.type !== 'user' && <span className="owner-tag">org</span>}
                </span>
                {value?.id === o.id && <Check size={13} className="owner-check" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Add the remote, then finish the fetch/pull/push that opened this dialog. */
function finishAddRemote(
  spec: Extract<ModalSpec, { kind: 'addRemote' }>,
  name: string,
  url: string,
  pushUrl?: string
): void {
  if (spec.resume === 'push') {
    void repoActions.addRemoteAndPush(spec.path, name, url, pushUrl)
    return
  }
  void repoActions.addRemote(spec.path, name, url, pushUrl).then((ok) => {
    if (ok && spec.resume === 'pull') void repoActions.pull(spec.path, 'default')
  })
}

/** Create-a-new-repo form for a host, with a fallback to attach an existing repo. */
function ProviderCreateForm({
  host,
  spec,
  profileId,
  onProfile
}: {
  host: RepoHost
  spec: Extract<ModalSpec, { kind: 'addRemote' }>
  profileId: string
  onProfile: (id: string) => void
}): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const toast = useUIStore((s) => s.toast)
  const profiles = useSettingsStore((s) => s.settings.profiles)
  const profile = profiles.find((p) => p.id === profileId) ?? profiles[0] ?? defaultProfile()
  const token = profile[HOST_META[host].tokenField] ?? ''

  const [mode, setMode] = useState<'create' | 'existing'>('create')
  const [owner, setOwner] = useState<RemoteOwner | null>(null)
  // Seeded from the profile so the organization already configured in Settings
  // does not have to be typed a second time here.
  const [azureOrg, setAzureOrg] = useState(profile.azureOrg ?? '')
  const [repoName, setRepoName] = useState(spec.matchName ?? '')
  const [remoteName, setRemoteName] = useState(spec.defaultName || 'origin')
  const [description, setDescription] = useState('')
  const [isPrivate, setIsPrivate] = useState(true)
  const [busy, setBusy] = useState(false)
  // existing-repo path
  const [existingUrl, setExistingUrl] = useState('')

  const duplicate = spec.existingNames.includes(remoteName.trim())
  const canCreate = !!repoName.trim() && !!remoteName.trim() && !duplicate && !!owner && !busy
  const canAttach = !!existingUrl.trim() && !!remoteName.trim() && !duplicate && !busy

  const create = async (): Promise<void> => {
    if (!canCreate || !owner) return
    setBusy(true)
    try {
      const opts: CreateRepoOpts = {
        owner: host === 'azure' ? owner.id : owner.login,
        ownerType: owner.type,
        ownerId: host === 'gitlab' ? owner.id : undefined,
        project: host === 'azure' ? owner.login : undefined,
        name: repoName.trim(),
        description: description.trim() || undefined,
        private: isPrivate
      }
      // Only Azure scopes by organization; GitLab resolves its instance from the profile.
      const repo = await hostingApi.createRepo(host, token, opts, host === 'azure' ? azureOrg : undefined)
      closeModal()
      await repoActions.addRemoteAndPush(spec.path, remoteName.trim(), repo.url)
    } catch (e) {
      setBusy(false)
      toast('error', e instanceof Error ? e.message : String(e))
    }
  }

  const attach = (): void => {
    if (!canAttach) return
    closeModal()
    finishAddRemote(spec, remoteName.trim(), existingUrl.trim())
  }

  const remoteNameField = (
    <>
      <label className="modal-label">{t('modal.remoteName')}</label>
      <input
        className="modal-input"
        value={remoteName}
        placeholder="origin"
        onChange={(e) => setRemoteName(e.target.value)}
      />
      {duplicate && <div className="modal-hint danger">A remote named “{remoteName.trim()}” already exists.</div>}
    </>
  )

  return (
    <>
      <div className="remote-mode-toggle">
        <button
          type="button"
          className={mode === 'create' ? 'active' : ''}
          onClick={() => setMode('create')}
        >
          <Plus size={13} /> Create new
        </button>
        <button
          type="button"
          className={mode === 'existing' ? 'active' : ''}
          onClick={() => setMode('existing')}
        >
          <Search size={13} /> Use existing
        </button>
      </div>

      {mode === 'create' ? (
        <>
          {host === 'azure' && (
            <>
              <label className="modal-label">{t('modal.organization')}</label>
              <input
                className="modal-input"
                value={azureOrg}
                placeholder="my-azure-org"
                onChange={(e) => setAzureOrg(e.target.value)}
              />
            </>
          )}
          <label className="modal-label">{host === 'azure' ? t('modal.project') : t('modal.account')}</label>
          <OwnerSelect host={host} token={token} org={host === 'azure' ? azureOrg : undefined} value={owner} onChange={setOwner} />

          <label className="modal-label">{t('modal.repositoryName')}</label>
          <input
            autoFocus
            className="modal-input"
            value={repoName}
            placeholder="my-repo"
            onChange={(e) => setRepoName(e.target.value)}
          />

          {remoteNameField}

          <label className="modal-label">{t('modal.description')}</label>
          <input
            className="modal-input"
            value={description}
            placeholder={t('modal.optional')}
            onChange={(e) => setDescription(e.target.value)}
          />

          <label className="modal-label">{t('modal.access')}</label>
          <select className="modal-input" value={isPrivate ? 'private' : 'public'} onChange={(e) => setIsPrivate(e.target.value === 'private')}>
            <option value="public">{t('modal.public')}</option>
            <option value="private">{t('modal.private')}</option>
          </select>

          <div className="modal-actions">
            <button className="btn ghost" onClick={closeModal} type="button">
              {t('common.cancel')}
            </button>
            <button className="btn primary" disabled={!canCreate} onClick={() => void create()} type="button">
              {busy ? <Loader2 size={14} className="spin" /> : 'Create remote and push local refs'}
            </button>
          </div>
        </>
      ) : (
        <>
          <RepoPicker
            host={host}
            onPick={(repo) => setExistingUrl(repo.url)}
            selectedUrl={existingUrl}
            profileId={profileId}
            onProfile={onProfile}
            matchName={spec.matchName}
          />
          {remoteNameField}
          {existingUrl && <div className="modal-hint">{existingUrl}</div>}
          <div className="modal-actions">
            <button className="btn ghost" onClick={closeModal} type="button">
              {t('common.cancel')}
            </button>
            <button className="btn primary" disabled={!canAttach} onClick={attach} type="button">
              {t('modal.addRemote')}
            </button>
          </div>
        </>
      )}
    </>
  )
}

function AddWorktreeModal({ spec }: { spec: Extract<ModalSpec, { kind: 'add-worktree' }> }): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const [base, setBase] = useState(spec.current)
  const [newBranch, setNewBranch] = useState('')
  // null = the folder field still follows the suggested path. The Browse button
  // fills `browseParent`; a typed value fills `dirOverride`.
  const [dirOverride, setDirOverride] = useState<string | null>(null)
  const [browseParent, setBrowseParent] = useState<string | null>(null)
  const [openAfter, setOpenAfter] = useState(true)

  const parent = spec.path.slice(0, spec.path.length - spec.repoName.length - 1)
  const creatingNew = newBranch.trim().length > 0
  const effectiveBranch = creatingNew ? newBranch.trim() : base
  const suggestedDir = browseParent
    ? `${browseParent}/${effectiveBranch}`
    : spec.suggestDir(effectiveBranch)
  const finalDir = (dirOverride ?? suggestedDir).trim()
  const baseBusy = spec.busyBranches.includes(base)
  const branchClash = spec.locals.some((b) => b.name === effectiveBranch) && creatingNew
  const dirUsed = spec.worktreePaths.some(
    (p) => p.replace(/\\/g, '/').replace(/\/+$/, '') === resolvedDir(finalDir).replace(/\\/g, '/').replace(/\/+$/, '')
  )
  const invalid = !finalDir || (!creatingNew && baseBusy) || branchClash || dirUsed

  // openRepoTab needs an absolute path — resolve ../ against the repo parent.
  function resolvedDir(d: string): string {
    if (/^([a-zA-Z]:[\\/]|\\\\|\/)/.test(d)) return d
    const out: string[] = []
    for (const seg of `${parent}/${d}`.split(/[\\/]+/)) {
      if (seg === '..') out.pop()
      else if (seg && seg !== '.') out.push(seg)
    }
    return out.join('/')
  }

  const browse = async (): Promise<void> => {
    const picked = await window.api.selectDirectory(t('modal.worktreeBrowseTitle'))
    if (picked) {
      // The chosen folder is the PARENT — the worktree lands in a new
      // branch-named folder inside it. Picking an existing folder directly is
      // the classic "already exists" fatal.
      setBrowseParent(picked.replace(/[\\/]+$/, ''))
      setDirOverride(null)
    }
  }

  const indexCodegraph = useSettingsStore((s) => s.settings.codegraphIndexWorktrees === true)
  const autoGroup = useSettingsStore((s) => s.settings.worktreeAutoGroup === true)
  const copyIgnored = useSettingsStore((s) => s.settings.worktreeCopyIgnored === true)
  const updateSettings = useSettingsStore((s) => s.update)
  const [groupName, setGroupName] = useState(() => worktreeGroupName(spec.rootPath))
  // What grouping can actually do once the worktree lands: join an existing
  // family group, convert the standalone root tab into a new group, or
  // nothing — no family member is open.
  const tabs = useSettingsStore((s) => s.settings.tabs)
  const groupPlan = autoGroup ? planWorktreeGroup(tabs, spec.rootPath) : null

  const submit = (): void => {
    if (invalid) return
    closeModal()
    void repoActions
      .worktreeAdd(spec.path, finalDir, effectiveBranch, creatingNew, creatingNew ? base : undefined)
      .then((ok) => {
        if (!ok || !openAfter) return
        useSettingsStore
          .getState()
          .openWorktreeRepo(
            { path: resolvedDir(finalDir), name: `${spec.repoName} · ${effectiveBranch}` },
            spec.rootPath,
            autoGroup
              ? groupPlan?.kind === 'add'
                ? groupPlan.groupName
                : groupName
              : undefined
          )
      })
  }

  const onKey = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter') submit()
    if (e.key === 'Escape') closeModal()
  }

  return (
    <>
      <h3 className="modal-title-row">
        <FolderGit2 size={17} /> {t('sidebar.addWorktree')}
      </h3>

      <label className="modal-label">{t('modal.worktreeBaseBranch')}</label>
      <BranchFieldPicker
        branches={spec.locals}
        value={base}
        onChange={setBase}
        ariaLabel={t('modal.worktreeBaseBranch')}
      />

      <label className="modal-label">{t('modal.worktreeNewBranch')}</label>
      <input
        autoFocus
        className="modal-input"
        value={newBranch}
        placeholder={t('modal.branchNamePlaceholder')}
        onChange={(e) => setNewBranch(e.target.value)}
        onKeyDown={onKey}
      />
      {creatingNew ? (
        <div className="modal-hint">{interp(t('modal.worktreeNewBranchFrom'), { base })}</div>
      ) : (
        <div className={`modal-hint ${baseBusy ? 'danger' : ''}`}>
          {baseBusy ? interp(t('modal.worktreeBranchBusy'), { base }) : interp(t('modal.worktreeNewBranchHint'), { base })}
        </div>
      )}
      {branchClash && <div className="modal-hint danger">{interp(t('modal.worktreeBranchClash'), { branch: effectiveBranch })}</div>}

      <label className="modal-label">{t('modal.worktreeFolder')}</label>
      <div className="repo-org-row">
        <input
          className="modal-input"
          value={dirOverride ?? suggestedDir}
          onChange={(e) => {
            setDirOverride(e.target.value)
            setBrowseParent(null)
          }}
          onKeyDown={onKey}
        />
        <button className="btn ghost" onClick={() => void browse()} type="button">
          {t('modal.browse')}
        </button>
      </div>
      {dirUsed && <div className="modal-hint danger">{t('modal.worktreeDirUsed')}</div>}

      <label className="clone-partial">
        <input type="checkbox" checked={openAfter} onChange={(e) => setOpenAfter(e.target.checked)} />
        <span>{t('modal.worktreeOpenAfter')}</span>
      </label>

      <label className="clone-partial">
        <input
          type="checkbox"
          checked={indexCodegraph}
          onChange={(e) => updateSettings((s) => ({ ...s, codegraphIndexWorktrees: e.target.checked }))}
        />
        <span>{t('modal.worktreeIndexCodegraph')}</span>
      </label>

      <label className="clone-partial">
        <input
          type="checkbox"
          checked={autoGroup}
          onChange={(e) => updateSettings((s) => ({ ...s, worktreeAutoGroup: e.target.checked }))}
        />
        <span>{t('modal.worktreeAutoGroup')}</span>
      </label>
      {autoGroup && groupPlan?.kind === 'add' && (
        <div className="modal-hint">
          {interp(t('modal.worktreeGroupJoin'), { name: groupPlan.groupName })}
        </div>
      )}
      {autoGroup && groupPlan?.kind === 'convert' && (
        <>
          <label className="modal-label">{t('modal.worktreeGroupName')}</label>
          <input
            className="modal-input"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            onKeyDown={onKey}
          />
        </>
      )}
      {autoGroup && !groupPlan && (
        <div className="modal-hint">{t('modal.worktreeGroupNone')}</div>
      )}

      <label className="clone-partial">
        <input
          type="checkbox"
          checked={copyIgnored}
          onChange={(e) => updateSettings((s) => ({ ...s, worktreeCopyIgnored: e.target.checked }))}
        />
        <span>{t('modal.worktreeCopyIgnored')}</span>
      </label>

      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal} type="button">
          {t('common.cancel')}
        </button>
        <button className="btn primary" disabled={invalid} onClick={submit} type="button">
          {t('common.add')}
        </button>
      </div>
    </>
  )
}

function AddRemoteModal({ spec }: { spec: Extract<ModalSpec, { kind: 'addRemote' }> }): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const activeProfileId = useSettingsStore((s) => s.settings.activeProfileId)
  const [provider, setProvider] = useState<RemoteProviderId>('url')
  const [profileId, setProfileId] = useState(activeProfileId)
  // URL-tab state
  const [name, setName] = useState(spec.defaultName || 'origin')
  const [pullUrl, setPullUrl] = useState('')
  const [pushUrl, setPushUrl] = useState('')

  const duplicate = spec.existingNames.includes(name.trim())
  const urlValid = !!pullUrl.trim() && !!name.trim() && !duplicate

  const submitUrl = (): void => {
    if (!urlValid) return
    closeModal()
    finishAddRemote(spec, name.trim(), pullUrl.trim(), pushUrl.trim() || undefined)
  }

  return (
    <>
      <h3 className="modal-title-row">
        <Cloud size={17} /> {t('modal.addRemote')}
      </h3>
      {spec.resume && <p className="pr-warn">{t('confirm.noRemote.message')}</p>}

      <div className="remote-tabs">
        {REMOTE_PROVIDERS.map((p) => {
          const Icon = PROVIDER_ICONS[p.id]
          return (
            <button
              key={p.id}
              className={`remote-tab ${provider === p.id ? 'active' : ''}`}
              onClick={() => setProvider(p.id)}
              type="button"
            >
              <Icon size={20} />
              <span>{p.label}</span>
            </button>
          )
        })}
      </div>

      {provider === 'url' ? (
        <>
          <label className="modal-label">{t('modal.name')}</label>
          <input
            autoFocus
            className="modal-input"
            value={name}
            placeholder="origin"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitUrl()
              if (e.key === 'Escape') closeModal()
            }}
          />
          {duplicate && (
            <div className="modal-hint danger">
              {interp(t('modal.remoteExists'), { name: name.trim() })}
            </div>
          )}
          <label className="modal-label">{t('modal.pullUrl')}</label>
          <input
            className="modal-input"
            value={pullUrl}
            placeholder="https://github.com/me/repo.git"
            onChange={(e) => setPullUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitUrl()
              if (e.key === 'Escape') closeModal()
            }}
          />
          <label className="modal-label">{t('modal.pushUrl')}</label>
          <input
            className="modal-input"
            value={pushUrl}
            placeholder={t('modal.pushUrlPlaceholder')}
            onChange={(e) => setPushUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitUrl()
              if (e.key === 'Escape') closeModal()
            }}
          />
          <div className="modal-actions">
            <button className="btn ghost" onClick={closeModal} type="button">
              {t('common.cancel')}
            </button>
            <button className="btn primary" disabled={!urlValid} onClick={submitUrl} type="button">
              {t('modal.addRemote')}
            </button>
          </div>
        </>
      ) : (
        <ProviderCreateForm host={provider} spec={spec} profileId={profileId} onProfile={setProfileId} />
      )}
    </>
  )
}

function EditRemoteModal({ spec }: { spec: Extract<ModalSpec, { kind: 'editRemote' }> }): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const [name, setName] = useState(spec.name)
  const [url, setUrl] = useState(spec.url)
  const [pushUrl, setPushUrl] = useState(spec.pushUrl ?? '')

  const valid = !!name.trim() && !!url.trim()
  const submit = (): void => {
    if (!valid) return
    closeModal()
    void repoActions.editRemote(spec.path, spec.name, name.trim(), url.trim(), pushUrl.trim() || undefined)
  }

  return (
    <>
      <h3 className="modal-title-row">
        <Cloud size={17} /> {t('modal.editRemote')}
      </h3>
      <label className="modal-label">{t('modal.name')}</label>
      <input autoFocus className="modal-input" value={name} onChange={(e) => setName(e.target.value)} />
      <label className="modal-label">{t('modal.pullUrl')}</label>
      <input className="modal-input" value={url} onChange={(e) => setUrl(e.target.value)} />
      <label className="modal-label">{t('modal.pushUrl')}</label>
      <input
        className="modal-input"
        value={pushUrl}
        placeholder={t('modal.pushUrlPlaceholder')}
        onChange={(e) => setPushUrl(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit()
          if (e.key === 'Escape') closeModal()
        }}
      />
      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal} type="button">
          {t('common.cancel')}
        </button>
        <button className="btn primary" disabled={!valid} onClick={submit} type="button">
          <Check size={14} /> {t('common.save')}
        </button>
      </div>
    </>
  )
}

function CloneModal({ spec }: { spec: Extract<ModalSpec, { kind: 'clone' }> }): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const toast = useUIStore((s) => s.toast)
  const profiles = useSettingsStore((s) => s.settings.profiles)
  const activeProfileId = useSettingsStore((s) => s.settings.activeProfileId)
  const lastClonePath = useSettingsStore((s) => s.settings.lastClonePath)
  const updateSettings = useSettingsStore((s) => s.update)
  const setRepoProfile = useSettingsStore((s) => s.setRepoProfile)
  const [provider, setProvider] = useState<RemoteProviderId>('url')
  const [profileId, setProfileId] = useState(activeProfileId)
  const [url, setUrl] = useState('')
  const [name, setName] = useState('')
  const [nameTouched, setNameTouched] = useState(false)
  const [dir, setDir] = useState(lastClonePath ?? '')
  const [cloning, setCloning] = useState(false)
  const [partial, setPartial] = useState(false)
  const [progress, setProgress] = useState<CloneProgress | null>(null)

  // ── Advanced: what `git clone` can narrow before it starts ──
  const [advanced, setAdvanced] = useState(false)
  const [shallow, setShallow] = useState(false)
  const [depth, setDepth] = useState('1')
  const [singleBranch, setSingleBranch] = useState(false)
  const [submodules, setSubmodules] = useState(false)
  const [branch, setBranch] = useState('')
  const [branches, setBranches] = useState<string[] | null>(null)
  const [branchesError, setBranchesError] = useState(false)
  const [loadingBranches, setLoadingBranches] = useState(false)

  useEffect(() => window.api.onCloneProgress(setProgress), [])

  const profile = profiles.find((p) => p.id === profileId) ?? profiles[0] ?? defaultProfile()
  const host: RepoHost | null = provider === 'url' ? null : provider
  const valid = !!url.trim() && !!name.trim() && !!dir.trim() && !cloning

  const changeProvider = (id: RemoteProviderId): void => {
    setProvider(id)
    setUrl('')
    if (!nameTouched) setName('')
    resetBranches()
  }

  // The branch list belongs to one URL; changing the URL invalidates it.
  const resetBranches = (): void => {
    setBranches(null)
    setBranch('')
    setBranchesError(false)
  }

  /** Ask the remote which branches it has. One network round trip, on demand —
   *  typing a URL should not fire `ls-remote` on every keystroke. */
  const loadBranches = async (): Promise<void> => {
    if (!url.trim() || loadingBranches) return
    setLoadingBranches(true)
    setBranchesError(false)
    try {
      const token = host ? profile[HOST_META[host].tokenField] : undefined
      setBranches(await gitApi.remoteBranches(url.trim(), host ?? undefined, token))
    } catch {
      // A private repo with no token, a typo'd URL, an offline machine — the
      // clone itself will report it properly, so this stays a soft failure and
      // the branch stays a free-text field.
      setBranchesError(true)
      setBranches(null)
    } finally {
      setLoadingBranches(false)
    }
  }

  const deriveName = (u: string): string => {
    const last = u.trim().replace(/\/+$/, '').split('/').pop() ?? ''
    return last.replace(/\.git$/, '')
  }

  const pickRepo = (repo: RemoteRepo): void => {
    setUrl(repo.url)
    if (!nameTouched) setName(repoToName(repo))
    resetBranches()
  }

  const browse = async (): Promise<void> => {
    const picked = await window.api.selectDirectory('Choose where to clone')
    if (picked) setDir(picked)
  }

  const submit = async (): Promise<void> => {
    if (!valid) return
    setCloning(true)
    setProgress(null)
    try {
      const token = host ? profile[HOST_META[host].tokenField] : undefined
      const parsedDepth = Number.parseInt(depth, 10)
      const path = await gitApi.clone(dir.trim(), url.trim(), name.trim(), {
        host: host ?? undefined,
        token,
        filter: partial ? 'blob:none' : undefined,
        depth: shallow && parsedDepth > 0 ? parsedDepth : undefined,
        // Only meaningful as an explicit choice: `--depth` already implies
        // single-branch, so `false` is how the user asks for the others back.
        singleBranch: shallow ? singleBranch : singleBranch || undefined,
        branch: branch.trim() || undefined,
        recurseSubmodules: submodules
      })
      updateSettings((s) => ({ ...s, lastClonePath: dir.trim() }))
      // Pin the new repo to the chosen profile so its identity/tokens apply
      // automatically whenever its tab is active.
      setRepoProfile(path, profile.id)
      closeModal()
      spec.onClone({ path, name: name.trim() })
      toast('success', interp(t('clone.done'), { name: name.trim() }))
    } catch (e) {
      toast('error', e instanceof Error ? e.message : String(e))
      setCloning(false)
    }
  }

  return (
    <>
      <h3 className="modal-title-row">
        <FolderGit2 size={17} /> {t('clone.title')}
      </h3>

      <div className="remote-tabs">
        {REMOTE_PROVIDERS.map((p) => {
          const Icon = PROVIDER_ICONS[p.id]
          return (
            <button
              key={p.id}
              className={`remote-tab ${provider === p.id ? 'active' : ''}`}
              onClick={() => changeProvider(p.id)}
              type="button"
            >
              <Icon size={20} />
              <span>{p.label}</span>
            </button>
          )
        })}
      </div>

      {provider === 'url' ? (
        <>
          <label className="modal-label">{t('modal.repositoryUrl')}</label>
          <input
            autoFocus
            className="modal-input"
            value={url}
            placeholder="https://github.com/me/repo.git"
            onChange={(e) => {
              setUrl(e.target.value)
              if (!nameTouched) setName(deriveName(e.target.value))
              resetBranches()
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') closeModal()
            }}
          />
          {profiles.length > 1 && (
            <label className="repo-profile">
              <span>{t('modal.profile')}</span>
              <select value={profileId} onChange={(e) => setProfileId(e.target.value)}>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </>
      ) : (
        <RepoPicker host={provider} onPick={pickRepo} selectedUrl={url} profileId={profileId} onProfile={setProfileId} />
      )}

      <label className="modal-label">{t('modal.cloneInto')}</label>
      <div className="repo-org-row">
        <input
          className="modal-input"
          value={dir}
          placeholder={t('modal.parentFolderPlaceholder')}
          onChange={(e) => setDir(e.target.value)}
        />
        <button className="btn ghost" type="button" onClick={() => void browse()}>
          <Folder size={14} /> {t('modal.browse')}
        </button>
      </div>

      <label className="modal-label">{t('modal.folderName')}</label>
      <input
        className="modal-input"
        value={name}
        placeholder="repository"
        onChange={(e) => {
          setNameTouched(true)
          setName(e.target.value)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') closeModal()
        }}
      />
      {provider !== 'url' && url && <div className="modal-hint">{url}</div>}
      {dir && name && <div className="modal-hint">{`${dir.replace(/\/+$/, '')}/${name.trim()}`}</div>}

      <button className="clone-advanced-toggle" type="button" onClick={() => setAdvanced((v) => !v)}>
        {advanced ? <ChevronDown size={13} /> : <ChevronRight size={13} />} {t('clone.advanced')}
      </button>

      {advanced && (
        <div className="clone-advanced">
          <label className="clone-partial">
            <input type="checkbox" checked={partial} onChange={(e) => setPartial(e.target.checked)} />
            <span>
              {t('clone.partial')} <code>--filter=blob:none</code> {/* i18n-ignore git flag */}
              <span className="modal-hint">{t('clone.partialHint')}</span>
            </span>
          </label>

          <label className="clone-partial">
            <input type="checkbox" checked={shallow} onChange={(e) => setShallow(e.target.checked)} />
            <span>
              {t('clone.shallow')}
              <span className="modal-hint">{t('clone.shallowHint')}</span>
            </span>
          </label>
          {shallow && (
            <div className="clone-depth-row">
              <label className="modal-label">{t('clone.depth')}</label>
              <input
                className="modal-input"
                type="number"
                min={1}
                value={depth}
                onChange={(e) => setDepth(e.target.value)}
              />
            </div>
          )}

          <label className="clone-partial">
            <input
              type="checkbox"
              checked={singleBranch}
              onChange={(e) => setSingleBranch(e.target.checked)}
            />
            <span>
              {t('clone.singleBranch')}
              <span className="modal-hint">{shallow ? t('clone.singleBranchShallowHint') : t('clone.singleBranchHint')}</span>
            </span>
          </label>

          <label className="clone-partial">
            <input type="checkbox" checked={submodules} onChange={(e) => setSubmodules(e.target.checked)} />
            <span>
              {t('clone.submodules')}
              <span className="modal-hint">{t('clone.submodulesHint')}</span>
            </span>
          </label>

          <label className="modal-label">{t('clone.branch')}</label>
          <div className="repo-org-row">
            {branches ? (
              <select className="modal-input" value={branch} onChange={(e) => setBranch(e.target.value)}>
                <option value="">{t('clone.branchDefault')}</option>
                {branches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            ) : (
              <input
                className="modal-input"
                value={branch}
                placeholder={t('clone.branchPlaceholder')}
                onChange={(e) => setBranch(e.target.value)}
              />
            )}
            <button className="btn ghost" type="button" disabled={!url.trim() || loadingBranches} onClick={() => void loadBranches()}>
              {loadingBranches ? <Loader2 size={14} className="spin" /> : <RefreshCw size={14} />} {t('clone.listBranches')}
            </button>
          </div>
          {branchesError && <div className="modal-hint">{t('clone.branchesFailed')}</div>}
        </div>
      )}

      {cloning && (
        <div className="clone-progress">
          <div className="clone-progress-head" role="status" aria-live="polite">
            <span>{progress ? `${progress.stage}…` : t('clone.starting')}</span>
            {progress && progress.total > 0 && (
              <span className="clone-progress-pct">{Math.round(progress.progress)}%</span>
            )}
          </div>
          <div
            className="clone-progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress && progress.total > 0 ? Math.round(progress.progress) : undefined}
            aria-valuetext={progress ? `${progress.stage} ${Math.round(progress.progress)}%` : undefined}
          >
            <div
              className={`clone-progress-bar ${progress && progress.total > 0 ? '' : 'indeterminate'}`}
              style={progress && progress.total > 0 ? { width: `${progress.progress}%` } : undefined}
            />
          </div>
        </div>
      )}

      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal} type="button" disabled={cloning}>
          {t('common.cancel')}
        </button>
        <button className="btn primary" disabled={!valid} onClick={() => void submit()} type="button">
          {cloning ? (
            <>
              <Loader2 size={14} className="spin" /> {t('clone.running')}
            </>
          ) : (
            t('clone.submit')
          )}
        </button>
      </div>
    </>
  )
}

function ConfirmModal({
  spec,
  onClose
}: {
  spec: Extract<ModalSpec, { kind: 'confirm' }>
  /** How this one closes — the modal slot by default, the stacked dialog otherwise. */
  onClose?: () => void
}): React.JSX.Element {
  const t = useT()
  const storeClose = useUIStore((s) => s.closeModal)
  const closeModal = onClose ?? storeClose
  // Every way out but the two buttons that act (Cancel, Esc, ✕, a click
  // outside, another confirm taking this one's place) ends this effect, so a
  // caller waiting on the answer always gets one. StrictMode also runs this
  // cleanup on a dialog still showing; only one that has left the store counts.
  const answered = useRef(false)
  useEffect(() => {
    answered.current = false
    return () => {
      const { modal, dialog } = useUIStore.getState()
      if (!answered.current && modal !== spec && dialog !== spec) spec.onCancel?.()
    }
  }, [spec])
  return (
    <>
      <h3>{spec.title}</h3>
      <p className="modal-message">{spec.message}</p>
      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal}>
          {t('common.cancel')}
        </button>
        {spec.secondaryLabel && spec.onSecondary && (
          <button
            className={`btn ${spec.secondaryDanger ? 'danger' : 'ghost'}`}
            onClick={() => {
              answered.current = true
              closeModal()
              spec.onSecondary?.()
            }}
          >
            {spec.secondaryLabel}
          </button>
        )}
        <button
          autoFocus={spec.autoFocusConfirm}
          className={`btn ${spec.danger ? 'danger' : 'primary'}`}
          onClick={() => {
            answered.current = true
            closeModal()
            spec.onConfirm()
          }}
        >
          {spec.confirmLabel ?? 'Confirm'}
        </button>
      </div>
    </>
  )
}

function DivergedCheckoutModal({
  spec
}: {
  spec: Extract<ModalSpec, { kind: 'diverged-checkout' }>
}): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const [backup, setBackup] = useState(true)
  const aheadN = `${spec.ahead} commit${spec.ahead === 1 ? '' : 's'}`
  const behindN = `${spec.behind} commit${spec.behind === 1 ? '' : 's'}`
  const choose = (strategy: DivergedStrategy): void => {
    closeModal()
    spec.onResolve(strategy, backup)
  }
  return (
    <>
      <h3 className="modal-title-row">
        <GitMerge size={17} /> Branches have diverged
      </h3>
      <p className="modal-message">
        Your local <strong>{spec.localName}</strong> has {aheadN} that the remote doesn&apos;t have, and{' '}
        <strong>{spec.fullName}</strong> has {behindN} you don&apos;t have locally. A fast-forward isn&apos;t
        possible — choose how to combine them.
      </p>
      <label
        className="modal-label"
        style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: 12 }}
      >
        <input type="checkbox" checked={backup} onChange={(e) => setBackup(e.target.checked)} />
        Create a backup branch first — recover your commits anytime
      </label>
      <div className="modal-actions" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
        <button className="btn primary" onClick={() => choose('rebase')}>
          Rebase — replay your {aheadN} on top of the remote (recommended)
        </button>
        <button className="btn ghost" onClick={() => choose('merge')}>
          Merge — keep both histories
        </button>
        <button className="btn danger" onClick={() => choose('reset-hard')}>
          Reset to remote — discard your {aheadN}
        </button>
        <button className="btn ghost" onClick={closeModal} style={{ marginTop: 4 }}>
          {t('common.cancel')}
        </button>
      </div>
    </>
  )
}

/**
 * The user asked for a remote branch whose local counterpart is ahead. Nothing
 * has been checked out yet — they choose between keeping their commits and
 * moving the branch back to the remote tip, picking how much of the discarded
 * work survives (soft keeps it staged, mixed unstaged, hard nothing).
 */
function AheadCheckoutModal({
  spec
}: {
  spec: Extract<ModalSpec, { kind: 'ahead-checkout' }>
}): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const [backup, setBackup] = useState(true)
  const vars = { local: spec.localName, remote: spec.fullName, n: spec.ahead }
  const reset = (strategy: ResetStrategy): void => {
    closeModal()
    spec.onReset(strategy, backup)
  }
  return (
    <>
      <h3 className="modal-title-row">
        <ArrowUpFromLine size={17} /> {t('aheadCheckout.title')}
      </h3>
      <p className="modal-message">{interp(t('aheadCheckout.message'), vars)}</p>
      <label
        className="modal-label"
        style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: 12 }}
      >
        <input type="checkbox" checked={backup} onChange={(e) => setBackup(e.target.checked)} />
        {t('aheadCheckout.backup')}
      </label>
      <div className="modal-actions" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
        <button
          className="btn primary"
          onClick={() => {
            closeModal()
            spec.onKeepLocal()
          }}
        >
          {interp(t('aheadCheckout.keepLocal'), vars)}
        </button>
        <button className="btn ghost" onClick={() => reset('reset-soft')}>
          {interp(t('aheadCheckout.soft'), vars)}
        </button>
        <button className="btn ghost" onClick={() => reset('reset-mixed')}>
          {interp(t('aheadCheckout.mixed'), vars)}
        </button>
        <button className="btn danger" onClick={() => reset('reset-hard')}>
          {interp(t('aheadCheckout.hard'), vars)}
        </button>
        <button className="btn ghost" onClick={closeModal} style={{ marginTop: 4 }}>
          {t('common.cancel')}
        </button>
      </div>
    </>
  )
}

function CreateRepoModal({ spec }: { spec: Extract<ModalSpec, { kind: 'create-repo' }> }): React.JSX.Element {
  const t = useT()
  const closeModal = useUIStore((s) => s.closeModal)
  const toast = useUIStore((s) => s.toast)
  const [name, setName] = useState('')
  const [dir, setDir] = useState('')
  const [creating, setCreating] = useState(false)

  const valid = !!name.trim() && !!dir.trim() && !creating

  const browse = async (): Promise<void> => {
    const picked = await window.api.selectDirectory('Choose where to create the repository')
    if (picked) setDir(picked)
  }

  const submit = async (): Promise<void> => {
    if (!valid) return
    setCreating(true)
    try {
      const path = await gitApi.init(dir.trim(), name.trim())
      closeModal()
      spec.onCreate({ path, name: name.trim() })
      toast('success', `Created ${name.trim()}`)
    } catch (e) {
      toast('error', e instanceof Error ? e.message : String(e))
      setCreating(false)
    }
  }

  return (
    <>
      <h3 className="modal-title-row">
        <FolderGit2 size={17} /> {t('modal.createRepository')}
      </h3>
      <label className="modal-label">{t('modal.createIn')}</label>
      <div className="repo-org-row">
        <input
          className="modal-input"
          value={dir}
          placeholder={t('modal.parentFolderPlaceholder')}
          onChange={(e) => setDir(e.target.value)}
        />
        <button className="btn ghost" type="button" onClick={() => void browse()}>
          <Folder size={14} /> {t('modal.browse')}
        </button>
      </div>
      <label className="modal-label">{t('modal.repositoryName')}</label>
      <input
        autoFocus
        className="modal-input"
        value={name}
        placeholder="my-project"
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') void submit()
          if (e.key === 'Escape') closeModal()
        }}
      />
      {dir && name && <div className="modal-hint">{`${dir.replace(/\/+$/, '')}/${name.trim()}`}</div>}
      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal} type="button" disabled={creating}>
          {t('common.cancel')}
        </button>
        <button className="btn primary" disabled={!valid} onClick={() => void submit()} type="button">
          {creating ? (
            <>
              <Loader2 size={14} className="spin" /> {t('modal.creating')}
            </>
          ) : (
            t('common.create')
          )}
        </button>
      </div>
    </>
  )
}

function LauncherModal({ spec }: { spec: Extract<ModalSpec, { kind: 'launcher' }> }): React.JSX.Element {
  const t = useT()
  const { closeModal, openModal } = useUIStore()
  const { settings, openRepoTab, createGroupTab, addRepoToGroup, renameRepoInGroup, reorderReposInGroup } = useSettingsStore()

  const groupTab = spec.groupId
    ? settings.tabs.find((t): t is GroupTab => t.id === spec.groupId && t.kind === 'group')
    : undefined

  const openRepo = async (): Promise<void> => {
    const inGroup = (path: string): boolean => !!groupTab?.repos.some((r) => r.path === path)
    const repos = await chooseRepositories(spec.groupId ? inGroup : undefined)
    if (!repos.length) return
    if (spec.groupId) {
      for (const repo of repos) addRepoToGroup(spec.groupId, repo)
    } else {
      closeModal()
      for (const repo of repos) openRepoTab(repo)
    }
  }

  const cloneRepo = (): void => {
    closeModal()
    openModal({
      kind: 'clone',
      onClone: (repo) => {
        if (spec.groupId) addRepoToGroup(spec.groupId, repo)
        else openRepoTab(repo)
      }
    })
  }

  const createRepo = (): void => {
    closeModal()
    openModal({
      kind: 'create-repo',
      onCreate: (repo) => {
        if (spec.groupId) addRepoToGroup(spec.groupId, repo)
        else openRepoTab(repo)
      }
    })
  }

  const createGroup = (): void => {
    closeModal()
    openModal({ kind: 'new-group', onCreate: (name, color) => createGroupTab(name, color) })
  }

  const items: LauncherItem[] = spec.groupId && groupTab
    ? groupTab.repos.map((r) => ({
        name: r.name,
        path: r.path,
        onRemove: () => confirmRemoveRepoFromGroup(spec.groupId!, r.path),
        onRename: (newName) => renameRepoInGroup(spec.groupId!, r.path, newName)
      }))
    : settings.recentRepos.map((r) => ({
        name: r.name,
        path: r.path,
        onSelect: () => {
          closeModal()
          openRepoTab(r)
        },
        onRemove: () => confirmRemoveRecentRepo(r.path)
      }))

  const recentItems: LauncherItem[] | undefined = spec.groupId && groupTab
    ? settings.recentRepos
        .filter((r) => !groupTab.repos.some((gr) => gr.path === r.path))
        .map((r) => ({
          name: r.name,
          path: r.path,
          onSelect: () => addRepoToGroup(spec.groupId!, r),
          onRemove: () => confirmRemoveRecentRepo(r.path)
        }))
    : undefined

  const listTitle = spec.groupId
    ? groupTab?.repos.length ? 'REPOSITORIES' : undefined
    : settings.recentRepos.length ? 'RECENT' : undefined

  const emptyMessage = spec.groupId ? 'No repositories in this group.' : undefined

  return (
    <>
      <h3>{spec.groupId ? `Manage — ${groupTab?.name ?? 'Group'}` : 'Open Repository'}</h3>
      <LauncherPanel
        onOpen={() => void openRepo()}
        onClone={cloneRepo}
        onCreate={createRepo}
        onCreateGroup={spec.groupId ? undefined : createGroup}
        onAddFromFolder={() => void startAddFromFolder(spec.groupId ? { groupId: spec.groupId } : undefined)}
        onReorder={spec.groupId ? (from, to) => reorderReposInGroup(spec.groupId!, from, to) : undefined}
        items={items}
        listTitle={listTitle}
        emptyMessage={emptyMessage}
        recentItems={recentItems}
        searchable
      />
    </>
  )
}

/** Keep Tab cycling inside `box`; the background is visually inert but still in the tab order. */
function trapTabIn(e: React.KeyboardEvent, box: HTMLElement | null): void {
  if (e.key !== 'Tab' || !box) return
  const focusables = Array.from(
    box.querySelectorAll<HTMLElement>(
      'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null)
  if (focusables.length === 0) return
  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

export function ModalHost(): React.JSX.Element {
  const t = useT()
  const { modal, closeModal, dialog, closeDialog } = useUIStore()
  const dialogRef = useRef<HTMLDivElement>(null)
  const stackedRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return
      // Esc answers the question on top, not the screen it was asked over.
      if (useUIStore.getState().dialog) closeDialog()
      else closeModal()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeModal, closeDialog])

  // The stacked dialog takes focus while it is up, and gives it back to the
  // control in the modal underneath that asked the question.
  useEffect(() => {
    if (!dialog) return
    const opener = document.activeElement as HTMLElement | null
    const box = stackedRef.current
    if (box && !box.contains(document.activeElement)) box.focus()
    return () => {
      if (opener && document.contains(opener)) opener.focus()
    }
  }, [dialog])

  // Dialog semantics: name the dialog after its own heading, move focus inside
  // on open (unless a child already autofocused), and hand it back on close.
  useEffect(() => {
    if (!modal) return
    const opener = document.activeElement as HTMLElement | null
    const dialog = dialogRef.current
    if (dialog) {
      const heading = dialog.querySelector('h1, h2, h3')
      if (heading) {
        if (!heading.id) heading.id = 'modal-title'
        dialog.setAttribute('aria-labelledby', heading.id)
      }
      if (!dialog.contains(document.activeElement)) dialog.focus()
    }
    return () => {
      if (opener && document.contains(opener)) opener.focus()
    }
  }, [modal])

  // Keep Tab inside the dialog — the background is visually inert but would
  // otherwise still be in the tab order.
  const trapTab = (e: React.KeyboardEvent): void => trapTabIn(e, dialogRef.current)


  return (
    <>
      <AnimatePresence>
        {modal && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeModal()
            }}
          >
            <motion.div
              className={`modal ${
                modal.kind === 'settings'
                  ? 'modal-wide modal-settings'
                  : modal.kind === 'ai-config-wizard' || modal.kind === 'add-repos-from-folder'
                  ? 'modal-wide'
                  : modal.kind === 'interactive-rebase' ||
                      modal.kind === 'branch-compare' ||
                      modal.kind === 'conflict-radar' ||
                      modal.kind === 'range-diff' ||
                      modal.kind === 'time-machine' ||
                      modal.kind === 'timelapse' ||
                      modal.kind === 'ai-pr-review' ||
                      modal.kind === 'reflog' ||
                      modal.kind === 'hooks' ||
                      modal.kind === 'lfs' ||
                      modal.kind === 'sparse' ||
                      modal.kind === 'code-search' ||
                      modal.kind === 'clean' ||
                      modal.kind === 'maintenance' ||
                      modal.kind === 'objects' ||
                      modal.kind === 'attributes' ||
                      modal.kind === 'credentials' ||
                      modal.kind === 'replace' ||
                      modal.kind === 'changelog-gen' ||
                      modal.kind === 'repo-settings' ||
                      modal.kind === 'secure-share' ||
                      modal.kind === 'secure-workspace' ||
                      modal.kind === 'snapshots' ||
                      modal.kind === 'todos' ||
                      modal.kind === 'teammate-radar' ||
                      modal.kind === 'commit-edit' ||
                      modal.kind === 'local-ci' ||
                      modal.kind === 'cli-edit' ||
                      modal.kind === 'stack'
                    ? 'modal-tall'
                    : ''
              }`}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              tabIndex={-1}
              onKeyDown={trapTab}
            >
              <button className="modal-close" onClick={closeModal} aria-label={t('common.close')} title={t('common.close')}>
                <X size={15} />
              </button>
              <ErrorBoundary key={modal.kind} label={t('modal.dialogError')} onReset={closeModal}>
              {modal.kind === 'input' && <InputModal spec={modal} />}
              {modal.kind === 'launch-input' && <LaunchInputModal spec={modal} />}
              {modal.kind === 'create-branch' && <CreateBranchModal spec={modal} />}
              {modal.kind === 'confirm' && <ConfirmModal spec={modal} />}
              {modal.kind === 'diverged-checkout' && <DivergedCheckoutModal spec={modal} />}
              {modal.kind === 'ahead-checkout' && <AheadCheckoutModal spec={modal} />}
              {modal.kind === 'addRemote' && <AddRemoteModal spec={modal} />}
              {modal.kind === 'remoteAuth' && <RemoteAuthModal spec={modal} />}
              {modal.kind === 'add-worktree' && <AddWorktreeModal spec={modal} />}
              {modal.kind === 'editRemote' && <EditRemoteModal spec={modal} />}
              {modal.kind === 'clone' && <CloneModal spec={modal} />}
              {modal.kind === 'work-item-branch' && <WorkItemBranchModal spec={modal} />}
              {modal.kind === 'settings' && <SettingsPanel initialPage={modal.page} initialThemeTab={modal.themeTab} />}
              {modal.kind === 'launcher' && <LauncherModal spec={modal} />}
              {modal.kind === 'create-repo' && <CreateRepoModal spec={modal} />}
              {modal.kind === 'ai-config-wizard' && <AIConfigWizard spec={modal} />}
              {modal.kind === 'interactive-rebase' && (
                <InteractiveRebase repoPath={modal.repoPath} base={modal.base} baseSubject={modal.baseSubject} />
              )}
              {modal.kind === 'branch-compare' && (
                <BranchComparison repoPath={modal.repoPath} branchA={modal.branchA} branchB={modal.branchB} />
              )}
              {modal.kind === 'keychain-consent' && (
                <KeychainConsentModal reason={modal.reason} adopted={modal.adopted} />
              )}
              {modal.kind === 'absorb' && <AbsorbModal repoPath={modal.repoPath} />}
              {modal.kind === 'cli-edit' && (
                <CliEditModal file={modal.file} sentinel={modal.sentinel} content={modal.content} />
              )}
              {modal.kind === 'time-machine' && <TimeMachineModal repoPath={modal.repoPath} />}
              {modal.kind === 'timelapse' && <TimelapseModal repoPath={modal.repoPath} />}
              {modal.kind === 'range-diff' && (
                <RangeDiffModal repoPath={modal.repoPath} branch={modal.branch} initialOld={modal.initialOld} />
              )}
              {modal.kind === 'pr-preview' && (
                <PrPreviewModal
                  repoPath={modal.repoPath}
                  initialNumber={modal.number}
                  initialRemote={modal.remote}
                  initialBranch={modal.branch}
                />
              )}
              {modal.kind === 'conflict-radar' && (
                <ConflictRadar repoPath={modal.repoPath} initialBase={modal.base} />
              )}
              {modal.kind === 'ai-pr-review' && (
                <AIPRReview repoPath={modal.repoPath} prTitle={modal.prTitle} sourceBranch={modal.sourceBranch} targetBranch={modal.targetBranch} diff={modal.diff} />
              )}
              {modal.kind === 'group-color' && <GroupColorModal spec={modal} />}
              {modal.kind === 'new-group' && <NewGroupModal spec={modal} />}
              {modal.kind === 'worktree-group' && <WorktreeGroupModal spec={modal} />}
              {modal.kind === 'scan-workspaces' && <ScanWorkspacesModal spec={modal} />}
              {modal.kind === 'add-repos-from-folder' && <AddReposFromFolderModal spec={modal} />}
              {modal.kind === 'reflog' && <ReflogModal repoPath={modal.repoPath} />}
              {modal.kind === 'code-search' && <CodeSearchModal repoPath={modal.repoPath} query={modal.query} />}
              {modal.kind === 'stack' && <StackModal repoPath={modal.repoPath} />}
              {modal.kind === 'stack-submit' && <StackSubmitModal spec={modal} />}
              {modal.kind === 'gitflow' && <GitflowModal repoPath={modal.repoPath} />}
              {modal.kind === 'subtree' && <SubtreeModal repoPath={modal.repoPath} />}
              {modal.kind === 'clean' && <CleanModal repoPath={modal.repoPath} />}
              {modal.kind === 'export' && <ExportModal repoPath={modal.repoPath} initialTab={modal.tab} />}
              {modal.kind === 'maintenance' && <MaintenanceModal repoPath={modal.repoPath} />}
              {modal.kind === 'merge-options' && (
                <MergeOptionsModal repoPath={modal.repoPath} source={modal.source} />
              )}
              {modal.kind === 'objects' && <ObjectExplorer repoPath={modal.repoPath} rev={modal.rev} />}
              {modal.kind === 'attributes' && <AttributesModal repoPath={modal.repoPath} />}
              {modal.kind === 'credentials' && <CredentialsModal repoPath={modal.repoPath} />}
              {modal.kind === 'replace' && <ReplaceModal repoPath={modal.repoPath} commit={modal.commit} />}
              {modal.kind === 'history-purge' && (
                <HistoryPurgeModal repoPath={modal.repoPath} initialPath={modal.initialPath} />
              )}
              {modal.kind === 'changelog-gen' && <ChangelogGenModal repoPath={modal.repoPath} />}
              {modal.kind === 'snapshots' && <SnapshotsModal repoPath={modal.repoPath} />}
              {modal.kind === 'todos' && <TodosModal repoPath={modal.repoPath} focusId={modal.focusId} />}
              {modal.kind === 'teammate-radar' && <TeammateRadarModal repoPath={modal.repoPath} />}
              {modal.kind === 'commit-edit' && (
                <CommitEditModal repoPath={modal.repoPath} sha={modal.sha} subject={modal.subject} />
              )}
              {modal.kind === 'reset-to-commit' && <ResetToCommitModal spec={modal} />}
              {modal.kind === 'local-ci' && <LocalCIModal repoPath={modal.repoPath} rev={modal.rev} />}
              {modal.kind === 'secure-share' && (
                <SecureShareModal repoPath={modal.repoPath} initialMode={modal.initialMode} />
              )}
              {modal.kind === 'secure-workspace' && <SecureWorkspaceModal initialMode={modal.initialMode} />}
              {modal.kind === 'stash-partial' && <StashPartialModal repoPath={modal.repoPath} />}
              {modal.kind === 'create-tag' && <CreateTagModal repoPath={modal.repoPath} hash={modal.hash} at={modal.at} />}
              {modal.kind === 'cheatsheet' && <CheatsheetModal />}
              {modal.kind === 'ai-accounts-notice' && <AIAccountsNotice />}
              {modal.kind === 'create-issue' && <CreateIssueModal repoPath={modal.repoPath} remoteUrl={modal.remoteUrl} />}
              {modal.kind === 'repo-settings' && <RepoSettingsModal repoPath={modal.repoPath} initialTab={modal.tab} />}
              {modal.kind === 'bisect' && <BisectModal repoPath={modal.repoPath} />}
              {modal.kind === 'hooks' && <HooksModal repoPath={modal.repoPath} />}
              {modal.kind === 'lfs' && <LfsModal repoPath={modal.repoPath} />}
              {modal.kind === 'sparse' && <SparseCheckoutModal repoPath={modal.repoPath} />}
              {modal.kind === 'create-pr' && <CreatePRModal spec={modal} />}
              {modal.kind === 'ignore' && <IgnoreModal spec={modal} />}
              </ErrorBoundary>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* A question asked from inside the modal, drawn over it so the modal
          underneath keeps its state (Settings: the profile, the tab, the scroll). */}
      <AnimatePresence>
        {dialog && (
          <motion.div
            key="stacked-dialog"
            className="modal-backdrop modal-backdrop-stacked"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeDialog()
            }}
          >
            <motion.div
              className="modal"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              ref={stackedRef}
              // A confirm is an alert; a name prompt is an ordinary dialog.
              role={dialog.kind === 'confirm' ? 'alertdialog' : 'dialog'}
              aria-modal="true"
              tabIndex={-1}
              onKeyDown={(e) => trapTabIn(e, stackedRef.current)}
            >
              {dialog.kind === 'confirm' && <ConfirmModal spec={dialog} onClose={closeDialog} />}
              {dialog.kind === 'input' && <InputModal spec={dialog} onClose={closeDialog} />}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
