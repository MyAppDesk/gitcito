<div align="center">

<img src="docs/gitcito-mark.png" alt="Gitcito" width="120" />

# Gitcito

**A fully vibe-coded Git client. Free.**

_The whole of git — graph, staging by line, rebase, worktrees, submodules, LFS — with a UI that shows you git instead of hiding it._

[![Release](https://img.shields.io/github/v/release/MyAppDesk/gitcito?style=flat-square&color=6366f1)](https://github.com/MyAppDesk/gitcito/releases)
[![License](https://img.shields.io/badge/license-MIT-6366f1?style=flat-square)](LICENSE)
![Platforms](https://img.shields.io/badge/macOS%20·%20Windows%20·%20Linux-6366f1?style=flat-square)
[![Sponsor](https://img.shields.io/badge/sponsor-💜-ec4899?style=flat-square)](https://github.com/sponsors/cgutierr-zgz)

<img src="docs/screenshots/graph-dark.webp" alt="Gitcito's commit graph" width="820" />

</div>

---

> [!WARNING]
> **Honest disclaimer.** Gitcito is young. **GitHub** is the battle-tested path:
> issues, milestones, notifications, inline CI and project fields are
> GitHub-only. **GitLab** (gitlab.com) now gets the full PR detail screen too —
> review, comment, approve and merge. Bitbucket and Azure DevOps can **list and
> create** PRs/MRs, but their detail/review/merge screens are not built yet.
> OpenAI and Anthropic each speak their own API; the remaining AI providers use
> an OpenAI-compatible call shape and are unverified. If it breaks: well, **it
> works on my machine**. PRs welcome. 💜

## Install

Grab the latest build from **[gitcito's site](https://myappdesk.github.io/gitcito/)**
or **[Releases](https://github.com/MyAppDesk/gitcito/releases)** — the macOS build
is signed and notarised.

On Linux, [choose the AppImage or Debian package for your CPU](docs/help/getting-started.md#install-on-linux)
(x86-64 or ARM64).

Then, optionally, open repositories from your terminal:

```sh
gitcito .                        # open this folder
gitcito ~/code/api -n "API"      # …with a display name
gitcito . -g "Work"              # …inside a group tab
```

Install the shim from the command palette: `⌘K` → **Install 'gitcito' command in PATH**.

## What you get

A complete client, not a subset. Everything below is built, documented and in
the app today — the ordinary things done properly, which is most of what using
git actually is.

### Reading history

| | |
|---|---|
| **[Command palette](docs/help/search.md)** (`⌘K`) | Fuzzy-jump to any branch, commit, file or action. |
| **[Commit graph](docs/help/graph.md)** | Octopus merges drawn properly, windowed for huge histories, focus modes (linear, hide merged branches, solo), "new since last fetch" marks. |
| **[Code search](docs/help/search.md)** (`⌘⇧F`) | `git grep` across the tree, or a history pickaxe. |
| **[Blame & history](docs/help/blame.md)** | Per-file, with follow-the-line and "reblame before this commit". |
| **[Commit notes](docs/help/notes.md)** | Annotate a commit that is already pushed, without rewriting it. |
| **[Insights](docs/help/insights.md)** | Commits/day, contributors, weekly churn, file hotspots. |

### Changing code

| | |
|---|---|
| **[Commit composer](docs/help/committing.md)** | Conventional, [Gitmoji](docs/help/committing.md#gitmoji) (all 75, searchable in your language), Gitmoji + Conventional with the emoji following the type, Ticket, Plain… even Caveman. Co-author picker, message recall, live linter. Amend and undo from the graph menu prefill it. Other tools' `:sparkles:` subjects read as ✨ across the history views. |
| **[Staging](docs/help/staging.md)** | Whole files, hunks, or **individual lines** — and the same precision to [unstage, discard, revert or apply](docs/help/staging.md#hunk-and-line-actions) one hunk or a few lines, each undoable. File-list headers split the count by modified / added / deleted. |
| **[Conflict resolver](docs/help/conflicts.md)** | Three panes, per-line picking, a conflict-by-conflict navigator, editable output. |
| **[Xcode project merge](docs/help/conflicts.md)** | A `project.pbxproj` conflict merged by object identity instead of by line — and refused, by name, where a build setting genuinely diverged. |
| **[Lockfile conflicts](docs/help/conflicts.md)** | `Podfile.lock`, `Package.resolved`, `yarn.lock` and friends: take a side, and the command that regenerates it, instead of merging a graph nobody solved. |
| **[External diff & merge tools](docs/help/diff-tools.md)** | Hand a file to Kaleidoscope, Beyond Compare, Meld — read straight from git's own tool list. |
| **[Edit any commit](docs/help/commit-edit.md)** | Rewrite a past commit's files or message in place — cascade previewed before anything moves, merges replayed with their recorded resolutions. |
| **[Interactive rebase](docs/help/rebase.md)** | Drag to reorder, squash, fixup, reword, edit or drop. |
| **[Drop a branch on another](docs/help/merging.md#drag-one-ref-onto-another)** | Fast-forward, merge, rebase, interactive rebase, push to its remote branch, reset, open a pull request (pushing first if needed) or compare — in the sidebar, on the graph's badges, or from one to the other. Only what git would accept is offered. |
| **[Drop a commit on a branch](docs/help/merging.md#drag-a-commit-onto-a-branch)** | Drag a commit from the graph onto a branch: cherry-pick it there, or move the branch to it — confirmed first, and undoable. |
| **[Stacked branches](docs/help/stacks.md)** | Graphite-style chains, edited as a route: a start branch and one stop per level, added, swapped, reordered or removed from typeaheads — then one click pushes every level and opens/retargets the chained PRs, registering them as a **native GitHub stack** where that exists and carrying stack navigation in every body where it does not. |
| **[Git flow](docs/help/gitflow.md)** | Start and finish features, releases and hotfixes — merges, tag and cleanup in one step, undoable. |
| **[Merge options](docs/help/merge-options.md)** | `-X ours`, whitespace-blind merges, squash, `-s subtree` — and the commits behind a conflict. |
| **[Recovery](docs/help/recovery.md)** | Reflog, WIP snapshots of the whole tree — untracked files included, taken automatically before every destructive action — guided bisect, or hand the search to `git bisect run`, and one-click removal of the stale `.lock` file a crashed git left behind. |
| **[Local CI](docs/help/local-ci.md)** | Run the repo's GitHub Actions on your machine with [act](https://nektosact.com) before pushing — including against a commit or range you're not on, via throwaway worktrees, with the run cost stated up front. |
| **[Remove a file from history](docs/help/history-purge.md)** | A leaked key or a 400 MB blob out of every commit — measured first, backed up, undoable. |
| **[File attributes](docs/help/attributes.md)** | `.gitattributes` with a UI: line endings, `merge=union`, `export-ignore`, readable diffs for Word, Excel, JSON and the UTF-16 `.strings` git calls binary (converter included), and clean/smudge filters gated behind a dry run. |
| **[Replace & graft](docs/help/replace.md)** | Shorten a clone's history without rewriting a byte — reversible, and honest about what it hides. |
| **[Object explorer](docs/help/objects.md)** | Walk blobs, trees, commits and refs — the layer beneath the graph, read-only. |
| **[Repository maintenance](docs/help/maintenance.md)** | Where the disk went — packed, loose, unreachable — and what gc, repack, prune or fsck would do about it. |
| **[Remove untracked files](docs/help/clean.md)** | `git clean` as a dry run: every path sized, ignored files apart and unselected, Trash by default. |

### Many repositories, and your hosts

| | |
|---|---|
| **[Repositories](docs/help/repositories.md)** | Every repository Gitcito has ever opened, plus folders you scan, in one searchable list — open, favourite, recent, and per workspace. **Add from folder…** picks the repositories inside a parent folder (a `github` directory, for example) instead of opening them one by one. Recent repositories stay after you close their tabs, and the **Open repository** window [searches them as you type](docs/help/repositories.md#searching-that-list-in-the-open-repository-window). |
| **[Go to repository](docs/help/workspaces.md#going-to-a-repository)** (`⌘J`) | Jump to any open repository by name, folder or branch — group members included, most recently used first. Switching is instant even next to a huge `node_modules`: the file watcher follows only what git tracks, and a bar under the toolbar shows while the repository you switched to catches up. |
| **[Groups & workspaces](docs/help/workspaces.md)** | Tabs with folders nested to any depth, colour-coded, fetch-all per subtree. Browser-like tab sizing, opt-in auto-grouping of [worktrees](docs/help/worktrees.md#grouping-worktrees-in-the-header). [Right-click a repository](docs/help/repo-menu.md) for alias, worktrees, GitHub, terminal and remove. |
| **[Tab images](docs/help/repo-settings.md#tab-image)** | Give a repository a small picture from its own files, and show tabs as image, name or both. |
| **[Pull or push any branch](docs/help/syncing.md)** | Catch a branch up or publish it from its right-click menu, without checking it out first. |
| **[Untracked-branch repair](docs/help/syncing.md)** | A pull that stops on "no tracking information" offers the fix as a button — link the branch to its remote, or push it if the remote has never seen it. |
| **[Pull requests](docs/help/hosting.md)** | Create on GitHub, GitLab, Bitbucket and Azure DevOps. Review on GitHub and GitLab in a [page of its own](docs/help/hosting.md#reviewing--github-and-gitlab), on the repository's tab or group chip: conversation, each file's diff, checks, and a sidebar with reviewers and their decisions, labels, branches and size. Each profile [links its own account](docs/help/hosting.md#tokens) — a token, or a login git's credential helper or the GitHub CLI already holds. |
| **[Azure Pipelines checks and logs](docs/help/hosting.md#azure-devops)** | Build-validation policies appear alongside PR statuses. Read failed tasks or job logs from the Checks tab. |
| **[Errors that explain themselves](docs/help/syncing.md#when-the-host-refuses)** | A push refused for a missing `workflow` scope, a 100 MB file, a protected branch or a missing credential says why and what to do, in your language — git's raw text one click away. |
| **[Self-managed GitLab](docs/help/hosting.md#self-managed-gitlab)** | Point a profile at your company's GitLab: merge requests, the clone browser and push sign-in work there, and its token is only ever sent to that instance. |
| **[Forgejo](docs/help/hosting.md#forgejo)** | Your own Forgejo or Gitea server, or Codeberg: push sign-in, open and create pull requests, clone and create repositories — the token only ever goes to that server. |
| **[Azure Boards work items](docs/help/branching.md#a-branch-from-an-azure-boards-work-item)** | Start a branch from a work item's number, named from its type and title — and `AB#1234` in commits and pull requests links to the item. |
| **[Plumbing, with a UI](docs/help/lfs-sparse.md)** | Stashes, tags, [worktrees](docs/help/worktrees.md#looking-after-worktrees) (with what each one holds, lock, move and repair), submodules, LFS, sparse-checkout, patches, hooks. |
| **[Subtrees](docs/help/subtree.md)** | Vendor another repo into a directory — and remember where it came from, which git does not. |
| **[Bundles & archives](docs/help/export.md)** | The repository as one file git can clone from — or a tree as a zip, honouring `export-ignore`. |
| **[Credential helper](docs/help/credentials.md)** | Git's own password store — why https keeps asking, and the plaintext file nobody meant to have. Launched from an editor's terminal, git never borrows that editor's sign-in window. |
| **[Remote sign-in check](docs/help/credentials.md#which-account-a-push-uses)** | Right-click a remote: see the account and token scopes for each push destination, including separate push URLs. |
| **[Environment check](docs/help/environment.md)** | Git version, LFS, the native terminal, git's credential helper, the GitHub CLI's `workflow` scope and the inotify limit — checked in one place, each fix a command to copy. |
| **[SSH keys](docs/help/ssh-keys.md)** | See which key the agent is holding, generate one, test the host — the auth path tokens never covered. |

### AI, optional and grounded

Commit messages, PR descriptions and branch names from the actual diff ·
[hover to explain](docs/help/ai.md) an identifier ·
[AI edit](docs/help/ai.md) of just the lines you select, applied to the editor
draft for review · [PR review](docs/help/ai.md)
whose findings must anchor to a real `path:line` or get rejected ·
a [repo wiki](docs/help/repo-wiki.md) where every claim cites its file ·
[**repository chat**](docs/help/repo-chat.md) that answers from files and commits
you pin as context, asks for more evidence instead of guessing, links every answer
back to the lines it read, and can propose Git actions — up to merge, rebase,
revert, cherry-pick, and opt-in push, pull request and
[stacked-PR submit](docs/help/stacks.md) — plus reviewed file CRUD, each drawn as
a widget you approve under always-ask, auto-safe, or auto-all rules and can undo
as one plan (or from an error toast's "fix with AI").
[**Several accounts at once**](docs/help/ai.md) — an OpenAI key for commit
messages, Claude for chat, a local Ollama for the rest — with model lists fetched
live from each provider. OpenAI, Anthropic, Google Gemini, OpenRouter, Groq,
Mistral, Ollama, any compatible endpoint, or a [signed-in CLI](docs/help/ai.md)
you already pay for. Connect your [ChatGPT or Claude subscription](docs/help/ai.md#using-a-subscription-instead-of-an-api-key) during onboarding or in Settings → AI.

### Make it yours

<div align="center">
<img src="docs/screenshots/clip-themes.webp" alt="Switching themes" width="620" />
</div>

[Themes](docs/help/themes.md) in light and dark, plus **AI-generated** ones ·
[screen-reader and keyboard accessibility](docs/help/accessibility.md) ·
[rebindable shortcuts](docs/help/keyboard.md) ·
[a native macOS menu bar](docs/help/menu-bar.md) that shows the keys you actually
bound · [profiles](docs/help/profiles.md)
for separate identities and accounts, each linking its own ·
[author avatars](docs/help/avatars.md) — Gravatar where it exists, a generated
blob drawn offline where it does not, and a title-bar face that reacts to
conflicts, half-finished rebases, a detached HEAD and piles left to grow — or
[your own picture](docs/help/avatars.md#your-profiles-picture): your account's, an
icon, or an image ·
[integrated terminal](docs/help/terminal.md) with splits, and
[`npm run` suggestions](docs/help/terminal.md#script-suggestions) from the nearest `package.json` ·
[**A real CLI**](docs/help/cli.md) — `gitcito .` opens a repo, `gitcito blame
src/api.ts -l 84` opens it *there*, `gitcito doctor` answers in the terminal with
an exit code your CI can use, and `gitcito editor install` makes Gitcito the
editor `git commit` and `git rebase -i` open ·
[**Repository rules**](docs/help/repo-config.md) — an optional `.gitcito.json`
carries the house rules with the clone: protected branches, commit scopes,
tracker links, a push checklist, and a doctor that tells a newcomer why the
project does not run yet ·
[**Todos**](docs/help/todos.md) — a private checklist per repository, marked in
the sidebar and the status bar, and never written into the repo ·
[**Sidebar panes**](docs/help/branching.md) — open sections share leftover height
equally, each scrolling on its own; collapsed ones stay as headers, so they
never drift off screen ·
[**Bookmarks**](docs/help/bookmarks.md) — remembered places in the code that
re-locate themselves when the line moves, and say so when it is gone ·
[**Open in your editor**](docs/help/editor.md) — repo, file, or the exact line
you right-clicked, with [Xcode projects and other packages](docs/help/editor.md)
treated as one item rather than a folder to dig through ·
[**Problems**](docs/help/problems.md) — what your project's own analyzers
(`tsc`, `dart analyze`, ESLint, Clippy, `go vet`, Ruff) say, in a dock at the
bottom, with a toggle for "only the files I changed" ·
[**Code TODOs**](docs/help/code-todos.md) — every `TODO`, `FIXME` and `HACK` the
source carries, in the same dock, grouped by tag, by folder, or by the owner in
`TODO(cgm)` ·
[**Run & debug**](docs/help/launch.md) from your `.vscode/launch.json` —
inputs that read current values from JSON/YAML files, compounds as parallel
sessions, `stopAll`, `serverReadyAction`, a
[hot reload](docs/help/launch.md) button for the runtime you actually launched,
and a [run target](docs/help/launch.md) picker for the phone or simulator ·
[**Dev tools**](docs/help/devtools.md) embedded on the repository's own tab —
Flutter DevTools, `dart devtools`, Prisma Studio and friends, from the address
the session announces ·
[previews](docs/help/diffs.md) for Markdown, Word, Excel, PDF, video and images —
plus `Info.plist` and `.entitlements` as a key/value outline, and a
`project.pbxproj` as the targets, file tree and build settings it really is ·
[open-source licenses](docs/help/licenses.md) for every package the build ships,
readable in the app.

## Your secrets stay yours

Gitcito has no backend. Tokens and [vault](docs/help/vault.md) entries are
encrypted with your **OS keychain** — and before it ever touches that keychain it
tells you what for and lets you say no; the app keeps working either way. Nothing
is synced or phoned home. The only network calls are to your Git host and, if you
turn it on, your AI provider. Details in [Security & secrets](docs/help/security.md).

Team sharing works the same way: [secure share](docs/help/secure-share.md) packs
secrets, commit notes, and whole workspace layouts into one encrypted file a
teammate imports — no server in between.

## The handbook

**Built into the app**, in every language it speaks — the **Help** button in the
status bar, or `⌘K` → *Help*. It is the same Markdown you can
[read right here in the repository](docs/help/getting-started.md), offline and
versioned with the code.

Contributions welcome — **[CONTRIBUTING.md](CONTRIBUTING.md)** has the working
agreement: commit format, the translation rule, the test fixtures, and when a
change has to update the handbook.

## What's next

**[ROADMAP.md](ROADMAP.md)** — what might come next, what it would cost, and what
is deliberately out of scope. Ideas welcome as
[issues](https://github.com/MyAppDesk/gitcito/issues).

## Sponsor this project

Gitcito is free, MIT-licensed and has no backend, no telemetry and nothing to
upsell — so there is nothing to buy. If it saves you an afternoon of `git reflog`,
you can pay for the next one instead:

**[💜 Sponsor on GitHub](https://github.com/sponsors/cgutierr-zgz)**

Sponsorship funds the Apple Developer certificate the signed macOS builds need,
the time that goes into the handbook, and the translations. Not sponsoring costs
you nothing — bug reports, issues and pull requests are worth as much.

## License

MIT.

---

<div align="center">

Made by **MyAppDesk** with 💜

_[myappdesk.dev](https://myappdesk.dev)_

</div>
