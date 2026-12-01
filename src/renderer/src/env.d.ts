/// <reference types="vite/client" />

interface TermApi {
  create(cwd: string, cols: number, rows: number, shell?: string, poshTheme?: string): Promise<number>
  input(id: number, data: string): void
  resize(id: number, cols: number, rows: number): void
  kill(id: number): void
  procName(id: number): Promise<string>
  completions(id: number, kind: string): Promise<unknown>
  poshThemes(): Promise<{ dir: string | null; exe: string | null; themes: string[] }>
  poshPreview(theme: string): Promise<string | null>
  onData(id: number, cb: (data: string) => void): () => void
  onExit(id: number, cb: () => void): () => void
}

interface LaunchApi {
  resolveInputs(dir: string, inputs: import('../../shared/types').LaunchInput[]): Promise<import('../../shared/types').LaunchInputResolution>
  discover(repoPath: string): Promise<import('../../shared/types').LaunchGroup[]>
  run(payload: {
    dir: string
    config: import('../../shared/types').LaunchConfig
    configs?: import('../../shared/types').LaunchConfig[]
    tasks: import('../../shared/types').LaunchTask[]
    inputValues?: Record<string, string>
    skipTasks?: string[]
    cols: number
    rows: number
  }): Promise<{ id: number } | { error: string }>
  runTasks(payload: {
    dir: string
    tasks: import('../../shared/types').LaunchTask[]
    labels: string[]
    inputValues?: Record<string, string>
    cols: number
    rows: number
  }): Promise<{ id: number } | { error: string }>
  attach(id: number): void
  input(id: number, data: string): void
  resize(id: number, cols: number, rows: number): void
  signal(id: number, action: 'pause' | 'resume'): void
  stop(id: number): void
  onData(id: number, cb: (data: string) => void): () => void
  onDevTools(id: number, cb: (found: { url: string; name: string }) => void): () => void
  onExit(id: number, cb: (code: number) => void): () => void
}

interface PreloadApi {
  platform: string
  shotMode: boolean
  scrollDebug: { enabled: boolean; push(line: string): void }
  git(method: string, ...args: unknown[]): Promise<unknown>
  onCloneProgress(cb: (p: import('../../shared/types').CloneProgress) => void): () => void
  /** Live stdout/stderr of a running `git bisect run`. */
  onBisectOutput(cb: (chunk: string) => void): () => void
  localci: {
    status(): Promise<unknown>
    workflows(repoPath: string): Promise<unknown>
    run(repoPath: string, workflowFile: string): Promise<unknown>
    cancel(repoPath: string): Promise<unknown>
    record(repoPath: string, workflowFile: string, ok: boolean): Promise<unknown>
    verdicts(repoPath: string): Promise<unknown>
    runAt(repoPath: string, workflowFile: string, sha: string): Promise<unknown>
    resolveRange(repoPath: string, spec: string, limit: number): Promise<unknown>
    sweep(repoPath: string, workflowFile: string, shas: string[]): Promise<unknown>
    onData(cb: (p: { repoPath: string; chunk: string }) => void): () => void
    onSweepProgress(cb: (p: unknown) => void): () => void
  }
  getPathForFile(file: File): string
  keychain: {
    onAsk(cb: (payload: { reason: string; adopted: boolean }) => void): () => void
    answer(granted: boolean): Promise<void>
    status(): Promise<{
      consent: import('../../shared/types').KeychainConsent
      explained: boolean
      available: boolean | null
    }>
    set(granted: boolean): Promise<boolean>
  }
  selectDirectory(title?: string): Promise<string | null>
  selectDirectories(title?: string): Promise<string[]>
  savePatch(defaultName: string, content: string): Promise<string | null>
  openPatch(): Promise<{ path: string; content: string } | null>
  saveBinary(
    defaultName: string,
    data: Uint8Array,
    filters?: { name: string; extensions: string[] }[]
  ): Promise<string | null>
  /** Pick a destination path; writes nothing (git produces the file). */
  choosePath(
    title: string,
    defaultName: string,
    filters?: { name: string; extensions: string[] }[]
  ): Promise<string | null>
  /** Pick an existing file, by path only. */
  openFilePath(title: string, filters?: { name: string; extensions: string[] }[]): Promise<string | null>
  openExternal(url: string): Promise<void>
  appVersion(): Promise<string>
  appReleases(): Promise<import('../../shared/types').AppRelease[]>
  shell: {
    showItemInFolder(fullPath: string): Promise<void>
    openPath(fullPath: string): Promise<string>
    openWithPicker(fullPath: string): Promise<string>
    pickApplication(): Promise<{ name: string; path: string } | null>
    openWithApp(targetPath: string, appPath: string): Promise<string>
    writeFiles(repoPath: string, files: unknown[]): Promise<void>
  }
  difftool: {
    config(repoPath: string): Promise<import('../../shared/diffTools').DiffToolConfig>
    set(
      repoPath: string,
      values: { diffTool?: string; mergeTool?: string; keepBackup?: boolean },
      scope: 'global' | 'repo'
    ): Promise<void>
    diff(repoPath: string, file: string, rev?: string, tool?: string): Promise<string>
    merge(repoPath: string, file: string, tool?: string): Promise<string>
  }
  ssh: {
    status(): Promise<import('../../shared/sshKeys').SshStatus>
    generate(name: string, comment: string, passphrase: string): Promise<string>
    addToAgent(publicKeyPath: string, passphrase: string): Promise<string>
    test(host: string): Promise<import('../../shared/sshKeys').SshTest>
  }
  editor: {
    detect(): Promise<import('../../shared/editors').DetectedEditor[]>
    open(
      setting: import('../../shared/editors').EditorSetting,
      target: { path: string; line?: number; col?: number; isDir?: boolean; repo?: string }
    ): Promise<string>
  }
  settings: {
    get(): Promise<unknown>
    unlock(): Promise<unknown>
    set(settings: unknown): Promise<void>
    importFile(): Promise<unknown>
    exportFile(settings: unknown): Promise<boolean>
  }
  ai: {
    commitMessage(diff: string, cfg: unknown, ctx: unknown): Promise<unknown>
    listModels(cfg: unknown, force?: boolean): Promise<unknown>
    signInSubscription(binary: string, path: string, requestId: string): Promise<unknown>
    cancelSubscriptionSignIn(requestId: string): Promise<void>
    testSubscription(binary: string, path: string): Promise<unknown>
    detectCli(): Promise<unknown>
    explainCode(code: string, lang: string, cfg: unknown): Promise<unknown>
    editSelection(req: unknown, cfg: unknown): Promise<unknown>
    hoverExplain(req: unknown, cfg: unknown): Promise<unknown>
    resolveConflict(file: string, content: string, cfg: unknown): Promise<unknown>
    generateConfig(repoName: string, artifacts: unknown[], context: string, cfg: unknown): Promise<unknown>
    suggestArtifacts(repoName: string, selectedTools: string[], context: string, alreadySelected: unknown[], cfg: unknown): Promise<unknown>
    smartStage(files: unknown[], cfg: unknown): Promise<unknown>
    generateAppTheme(prompt: string, cfg: unknown): Promise<unknown>
    generateCodeTheme(prompt: string, cfg: unknown): Promise<unknown>
    generateGraphPalette(prompt: string, cfg: unknown): Promise<unknown>
    generateBranchName(description: string, cfg: unknown, ctx: unknown): Promise<unknown>
    reviewPR(diff: string, cfg: unknown): Promise<unknown>
    prDescription(commits: string, diff: string, cfg: unknown): Promise<unknown>
    planActions(prompt: string, status: unknown, cfg: unknown): Promise<unknown>
    repoChat(repoPath: string, messages: unknown, cfg: unknown, attachments: unknown): Promise<unknown>
    repoChatFinalize(repoPath: string, messages: unknown, result: unknown, cfg: unknown): Promise<unknown>
  }
  wiki: {
    facts(repoPath: string): Promise<unknown>
    imports(repoPath: string, depth: number): Promise<unknown>
    get(repoPath: string, model: string): Promise<unknown>
    generate(repoPath: string, cfg: unknown): Promise<unknown>
    export(repoPath: string): Promise<unknown>
    clear(repoPath: string): Promise<unknown>
    onProgress(cb: (payload: unknown) => void): () => void
  }
  analytics: {
    get(): Promise<unknown>
    clear(): Promise<unknown>
    setRetention(days: number): Promise<unknown>
  }
  profileAvatar: {
    get(id: string): Promise<unknown>
    pick(id: string, title: string, filterName: string): Promise<unknown>
    remove(id: string): Promise<unknown>
    exportAll(ids: string[]): Promise<unknown>
    importAll(data: unknown): Promise<unknown>
  }
  vault: {
    list(repoPath: string): Promise<unknown>
    upsert(scope: string, repoPath: string, entry: unknown): Promise<unknown>
    remove(scope: string, repoPath: string, id: string): Promise<unknown>
    exportAll(): Promise<unknown>
    importAll(data: unknown): Promise<unknown>
  }
  repos: {
    list(): Promise<unknown>
    remember(repoPath: string): Promise<unknown>
    forget(repoPath: string): Promise<unknown>
    scan(rootList: unknown): Promise<unknown>
    discover(root: string): Promise<unknown>
    locate(oldPath: string, newPath: string): Promise<unknown>
    refresh(paths: string[]): Promise<unknown>
  }
  secureShare: {
    candidates(repoPath: string): Promise<unknown>
    export(repoPath: string, project: string, paths: string[], password: string): Promise<unknown>
    pick(): Promise<unknown>
    preview(bundlePath: string, password: string, repoPath: string): Promise<unknown>
    apply(bundlePath: string, password: string, repoPath: string, selected: string[]): Promise<unknown>
    exportV2(specs: unknown, project: string, password: string): Promise<unknown>
    openV2(bundlePath: string, password: string): Promise<unknown>
    previewRepoV2(
      bundlePath: string,
      password: string,
      sectionIndex: number,
      repoPath: string
    ): Promise<unknown>
    applyV2(bundlePath: string, password: string, plan: unknown): Promise<unknown>
    previewNotesV2(
      bundlePath: string,
      password: string,
      sectionIndex: number,
      repoPath: string
    ): Promise<unknown>
  }
  info: {
    list(repoPath: string): Promise<unknown>
    upsert(repoPath: string, entry: unknown): Promise<unknown>
    remove(repoPath: string, id: string): Promise<unknown>
    reorder(repoPath: string, ids: string[]): Promise<unknown>
    exportAll(): Promise<unknown>
    importAll(data: unknown): Promise<unknown>
  }
  env: {
    check(): Promise<unknown>
    checkNetwork(): Promise<unknown>
  }
  log: {
    get(): Promise<unknown>
    clear(): Promise<unknown>
  }
  hosting: {
    listRepos(provider: string, token: string, org?: string): Promise<unknown>
    uploadSshKey(token: string, title: string, publicKey: string): Promise<unknown>
    listOwners(provider: string, token: string, org?: string): Promise<unknown>
    accountOwner(provider: string, login: string, found: unknown, exceptProfileId: string): Promise<unknown>
    whoAmI(provider: string, token: string, org?: string, interactive?: boolean, link?: unknown, issuer?: string): Promise<unknown>
    createRepo(provider: string, token: string, opts: unknown, org?: string): Promise<unknown>
    listPRs(remoteUrl: string, tokens: unknown, repoPath?: string): Promise<unknown>
    listReleases(remoteUrl: string, tokens: unknown, repoPath?: string): Promise<unknown>
    ciStatuses(remoteUrl: string, shas: string[], token: string): Promise<unknown>
    openCreatePR(remoteUrl: string, source: string, target: string): Promise<boolean>
    createPR(remoteUrl: string, tokens: unknown, opts: unknown): Promise<unknown>
    prDetail(remoteUrl: string, tokens: unknown, number: number): Promise<unknown>
    workItem(remoteUrl: string, tokens: unknown, id: number): Promise<unknown>
    prComment(remoteUrl: string, tokens: unknown, number: number, body: string): Promise<unknown>
    prReplyReviewComment(remoteUrl: string, tokens: unknown, number: number, inReplyTo: number | string, body: string): Promise<unknown>
    prCheckLog(remoteUrl: string, tokens: unknown, url: string): Promise<unknown>
    prChecks(remoteUrl: string, tokens: unknown, number: number): Promise<unknown>
    prFiles(remoteUrl: string, tokens: unknown, number: number): Promise<unknown>
    prReview(remoteUrl: string, tokens: unknown, number: number, event: string, body: string): Promise<unknown>
    prMerge(remoteUrl: string, tokens: unknown, number: number, method: string): Promise<unknown>
    listNotifications(token: string, all?: boolean): Promise<unknown>
    markNotificationRead(token: string, id: string): Promise<unknown>
    markAllNotificationsRead(token: string): Promise<unknown>
    listIssues(remoteUrl: string, tokens: unknown, repoPath?: string): Promise<unknown>
    issueDetail(remoteUrl: string, tokens: unknown, number: number): Promise<unknown>
    setIssueState(remoteUrl: string, tokens: unknown, number: number, state: string): Promise<unknown>
    createIssue(remoteUrl: string, tokens: unknown, opts: unknown): Promise<unknown>
    applyPrMeta(remoteUrl: string, tokens: unknown, number: number, meta: unknown): Promise<unknown>
    updatePR(remoteUrl: string, tokens: unknown, number: number, patch: unknown): Promise<unknown>
    mergedPrHeads(remoteUrl: string, tokens: unknown, branches: string[]): Promise<unknown>
    ensureStack(remoteUrl: string, tokens: unknown, numbers: number[]): Promise<unknown>
    listMilestones(remoteUrl: string, tokens: unknown, repoPath?: string): Promise<unknown>
    milestoneIssues(remoteUrl: string, tokens: unknown, number: number): Promise<unknown>
  }
  term: TermApi
  launch: LaunchApi
  analyze: {
    run(repoPath: string): Promise<import('../../shared/types').AnalyzeResult>
    detect(repoPath: string): Promise<string[]>
    cancel(repoPath: string): void
  }
  tests: {
    run(repoPath: string): Promise<import('../../shared/types').TestRunResult>
    detect(repoPath: string): Promise<{ runner: import('../../shared/types').TestRunner | null; installed: boolean }>
    cancel(repoPath: string): void
  }
  todoScan: {
    run(repoPath: string): Promise<import('../../shared/types').TodoScanResult>
    cancel(repoPath: string): void
  }
  devices: {
    list(repoPath: string): Promise<import('../../shared/types').RunDeviceSnapshot>
    boot(
      device: import('../../shared/types').RunDevice
    ): Promise<{ ok: true } | { error: string }>
  }
  menu: {
    set(spec: unknown): Promise<void>
    onCommand(cb: (id: string) => void): () => void
  }
  window: {
    /** Tells the main process the whole UI threw, so it can log and reload. */
    reportUiCrash(message: string): void
    minimize(): void
    maximize(): void
    close(): void
  }
  zoom: {
    get(): number
    set(factor: number): void
  }
  watch: {
    repo(path: string | null): Promise<void>
    onChange(cb: (payload: { path: string; light: boolean }) => void): () => void
  }
  updates: {
    getState(): Promise<import('../../shared/types').UpdateState>
    check(silent?: boolean): Promise<void>
    download(): Promise<void>
    install(): void
    onEvent(cb: (state: import('../../shared/types').UpdateState) => void): () => void
  }
  cli: {
    isInstalled(): Promise<boolean>
    install(): Promise<{ ok: boolean; error?: string }>
    uninstall(): Promise<{ ok: boolean; error?: string }>
    onOpenPath(cb: (payload: import('../../shared/cli').CliOpenPayload) => void): () => void
    onEdit(cb: (req: { file: string; sentinel: string; content: string }) => void): () => void
    finishEdit(sentinel: string, content: string | null): Promise<{ ok: boolean; error?: string }>
  }
}

declare global {
  interface Window {
    api: PreloadApi
  }
}

export {}
