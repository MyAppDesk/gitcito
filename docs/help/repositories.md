---
title: Repositories
category: Sync & many repos
order: 52
summary: Every repository Gitcito knows about, open or not, in one searchable list.
keywords: repositories registry all repos favourites starred recent scan folder browse find open manage repository management colour color section tint highlight workspaces from folders tree generate bulk import search filter launcher
---

# Repositories

[Mission control](mission-control.md) answers "which of my open repositories
needs me?" It only knows about the active workspace's tabs. Repositories
answers a different question: **where is that repo, and is it even open
anywhere?** It covers everything Gitcito has ever seen — every workspace, every
tab, plus whatever it finds by scanning folders you point it at.

![The Repositories page: coloured sections for open, favourite, recent and
workspace repositories, each row showing name, owner, branch and working
state](../screenshots/repositories.webp)

## The sections

A repository can appear in **more than one section** — deliberately, so each
section is a complete answer to its own question rather than a partial slice
of a single list.

| Section | What is in it |
|---|---|
| Open repositories | Every tab in the active workspace right now |
| Favourites | Starred repositories, across every workspace |
| Recent | Everything the registry recorded you opening, newest first |
| One per saved workspace | That workspace's tabs, so you can jump into a different workspace without switching to it first |
| All repositories | Every repository the registry knows about, open or not |

The toolbar above the list is one strip: **Collapse all** and **Expand all**,
then a search field that takes the rest of the width, then the WIP summary
toggle.

Search filters rows across every section at once, and **hides the sections that
match nothing** so the results are not buried under a column of empty headings.
Match a repository's name, its alias, its owner or any part of its path. When
nothing matches anywhere, the page says so instead of going blank.

With the box empty, every section is shown even when it holds nothing:
"Favourites 0" is telling you the section exists and is empty, which is worth
knowing. That is only noise once you are searching.

### Section colours

Sections arrive **already coloured** — each header gets its own tint from the
standard palette, including a new workspace the moment it appears. The point is
orientation, not decoration: with a workspace section per project and five
built-in sections above them, a scrolled list stops telling you where you are,
and a tint makes a header recognisable before you have read it.

To change one, use the **⋮** on its header: **Change colour…** opens the same
[colour picker](workspaces.md) used for group tabs and folders — ten preset
swatches plus a free hex value. **Reset colour** appears once you have
overridden a section, and puts it back to its assigned default.

Three things worth knowing:

- The assignment is **stable, not random**. The same sections get the same
  colours on every launch, and adding a workspace never recolours the sections
  above it. Only the colours you change are stored.
- The colour is **page-local**. Tinting a workspace's section here says nothing
  about that workspace anywhere else in Gitcito — its tab colour is a separate
  setting.
- The colour is **mixed down** to a low percentage of the surface rather than
  applied at full strength, so a saturated pick stays a readable background in
  both light and dark themes. A very pale colour will therefore look almost
  neutral.

With more than ten sections the palette repeats, so two headers can share a
tint.

## What makes a repository known

A row exists here once Gitcito has **opened it** at some point, or found it
under a **scan folder**. Nothing is indexed just because it exists on disk
somewhere you never told Gitcito about.

Opening this page also indexes whatever you currently have **open in a tab**,
which is how repositories restored at startup get a row without your having to
reopen them. It covers open tabs only, and it happens on the first visit of
each session rather than once ever — so a repository you **Forget** stays
forgotten unless you open it again.

Scan folders are configured in Settings:

- **Depth** is how many directory levels the scan descends below the root
  (default 3, capped at 10).
- Scanning **stops at a repository** — a vendored checkout or a submodule
  inside a repo is not indexed as its own row.
- It never enters dot-directories, and skips `node_modules` and similar
  dependency folders.
- It **reads folder names only**: finding a `.git` directory is what makes
  something a repository here. Name, owner and branch come from files inside
  `.git` (`HEAD`, the config), never by running `git`.

## Rows

Rows are laid out as columns — star, name (alias-aware, if you have renamed
it), owner (parsed from the origin remote's URL), branch chip, WIP summary, and
actions. The columns are **shared by the whole page**, not sized per section, so
a name in the last section lines up under a name in the first one and the list
reads as a table rather than a stack.

The trailing actions are shown at rest rather than revealed on hover: **open in
a tab**, and a **⋮** that opens the same [repository context
menu](repo-menu.md) as a right-click. That menu is the one used everywhere else
in Gitcito, extended with two entries specific to this page:

| Action | What it does |
|---|---|
| Star / unstar | Adds or removes the repository from Favourites |
| Locate… | Re-points a moved or renamed folder — the repo's alias, profile binding, star and any tabs showing it all carry over. If the destination already had its own settings, **the destination wins** |
| Forget | Removes the entry from this list. **Never touches the folder on disk** |

A repository whose folder no longer exists shows as **missing**, with inline
**Locate…** and **Forget** in place of the usual row actions.

### When an open tab's folder goes missing

Tabs are restored at launch from the paths they had when you quit. If a folder
has since been moved, deleted, or lives on a drive that is not plugged in, every
read Gitcito made against it used to fail with its own error toast. Now the
folder is checked first, and the tab shows **Repository folder not found** with
the saved path instead of the usual workspace:

![A restored tab whose folder is missing: the Repository folder not found card
with the saved path and its Locate… and Retry buttons](../screenshots/missing-repository.webp)

| Button | What it does |
|---|---|
| Locate… | Pick the folder's new location. It must be a Git repository; the tab, alias, profile binding and star move to it |
| Retry | Checks the same path again — for a drive or network share that has come back |

The tab is **kept** until you reconnect it or close it yourself: a missing
external drive is usually temporary, and losing the tab for it would be worse
than a quiet placeholder. While the folder is missing, the automatic background
fetch skips it.

Limits: Gitcito does not search for where a folder went — Locate… asks you. A
folder that exists but is no longer a repository shows the usual **Not a Git
repository** prompt instead.

The star is a favourite toggle, not a bulk-selection checkbox. Batch work here
is per section rather than per selection — see below.

## Turning a folder tree into workspaces

Your code folder already encodes the grouping you want. If `~/Code` holds
`client-a`, `client-b` and `personal`, those are contexts you switch between —
and a [workspace](workspaces.md) is exactly that, with its own tab strip.

**Add scan folder…** offers to build them. After the scan has indexed what it
found, a dialog lists the folders **directly inside** the one you picked, with
how many repositories each holds. Tick the ones you want; each becomes a
workspace containing **one tab per repository**.

| Row | Meaning |
|---|---|
| A folder name and a count | Ticked by default — it becomes a workspace |
| "{n} new — merges into …" | A workspace for this folder already exists; only the new repositories are added |
| "Already in a workspace" | Nothing to do, shown greyed out rather than hidden |
| The root's own name | Repositories sitting loose in the folder you picked, not in a subfolder. Unticked by default |

A repository is filed under the **first folder below the root**, however deep it
sits: `~/Code/client-a/nested/app` goes into `client-a`. Folders holding no
repositories are not offered.

**Nothing is created until you confirm**, and cancelling still leaves the scan's
indexing in place — the repositories are known either way, which is what this
button did before.

### Scanning again later

Safe to repeat. A second scan **adds and never removes**:

- New repositories are appended to the matching workspace.
- Repositories you moved, renamed or removed by hand stay as you left them.
- A workspace you **renamed** is still recognised — Gitcito remembers the folder
  it came from, so it merges instead of creating a duplicate.
- A repository deleted from disk keeps its tab, showing as missing.

Generated workspaces are ordinary ones. Rename, reorder, recolour or delete them
like any other; nothing about them stays special.

## Closing everything that is open

The **Open repositories** header carries a close button — **Close repository**
when one is open, **Close all tabs** when several are. It is disabled when
nothing is open.

It closes the tabs that hold repositories and **leaves page tabs alone**, so the
Repositories page you are standing on does not close itself. Nothing on disk is
touched, and nothing is committed, stashed or discarded — a tab is just a view.

Closing several asks first, and says how many. Closing a single one does not:
that is a cheap mistake, undone with the usual reopen-closed-tab shortcut. The
closed tabs go on the same ten-deep stack a single close uses, and reopen in the
order they sat in the strip — so more than ten at once cannot all be brought
back.

## Fetching and pulling a whole section

Each section header carries a **fetch** button and a **pull** split-button. They
act on every repository in that section, skipping any whose folder is
**missing**. The repositories do not need to be open — a section of repos you
have never opened this session works the same.

Both run **sequentially**, not in parallel, so a section of forty repositories
does not spawn forty git processes at once. The status bar shows which
repository is being worked on and how far through the run you are, and the whole
batch ends with **one** toast rather than one per repository. If some fail, the
toast says how many succeeded and how many did not; the run does not stop at the
first failure.

The caret beside **pull** chooses what pulling means:

| Mode | What it does |
|---|---|
| Pull (fast-forward if possible) | Git's default — fast-forwards when it can, merges when it cannot |
| Pull (fast-forward only) | Refuses rather than creating a merge commit |
| Pull (rebase) | Replays your local commits on top of the upstream |

That choice is a **single global preference**, not a per-section one: it
describes how you pull, and setting it from one section's caret changes it
everywhere. Every **multi-repository** pull honours it — the section buttons
here, the fetch/pull on a [group tab](workspaces.md), and
[mission control](mission-control.md)'s bulk pull. Pulling a **single**
repository from the toolbar is unaffected, because that menu already asks you
which kind of pull you want.

## The action bar

**Open folder…**, **Add from folder…**, **Clone…**, and **Add scan folder…** —
ways to bring a repository into Gitcito, from the same page you use to find
one that is already there.

## Adding every repository in a folder

**Open folder…** opens the folders you pick, and each one has to already be a
repository. A parent folder such as `github`, with a repository in each child
— or one level further down, `github/org/app` — is a different job. **Add from
folder…** asks for that parent, lists the Git repositories it finds, and lets
you tick the ones to keep.

![Choosing which repositories inside a parent folder to add. Already added ones stay unticked](../screenshots/add-from-folder.webp)

The same action is on the welcome screen, in a group's launcher, in the
command palette, and under **File** on macOS. On the welcome screen and in a
group's launcher the button is labelled **Add multiple**.

| Control | What it does |
|---|---|
| Select all / Select none | Tick or clear every repository that is not already added |
| A row | One repository. The path is the folder Gitcito will remember |
| Already added | Greyed out and left unticked. It is already in the registry, on the recent list, or open in a tab |
| Add | Remembers the ticked repositories and puts them on the recent list. It does not open a tab for each one |
| Cancel | Adds nothing. Closing the folder chooser does the same |

From a **group**, Add puts the ticked repositories into that group instead of
only onto the list.

The search stops at a repository, never enters dot-directories, and skips
dependency folders such as `node_modules`. It looks **two levels** down from
the folder you picked, not through the whole disk. A deeper tree still belongs
to a scan folder, which indexes everything under it and can turn the first
level into workspaces. A folder Gitcito cannot read is reported and nothing is
added; an empty one says so and stops. Folders inside the tree that cannot be
read are skipped, and the ones beside them are still listed.

## Recent repositories stay after you close them

The launcher's recent list and **File → Open recent** are the same list, stored
with the rest of your settings (`recentRepos` in the settings file). Closing a
tab does not remove a repository from it, and quitting the app does not
either. Opening a repository, switching to one that is already open, or adding
one from a folder moves it to the front. The list has **no cap**: an entry
stays until you remove it with its ✕ or clear the list. It holds paths and
display names only — no tokens and no file contents. **File → Open recent**
shows the 20 most recent, since a menu cannot scroll; the launcher scrolls
through all of them. **Clear recent repositories** in Settings empties it on
purpose.

## Searching that list in the Open repository window

An uncapped list you have to scroll is a list you stop reading, so the
**Open repository** window — the `+` on a tab strip, <kbd>⌘T</kbd> /
<kbd>Ctrl+T</kbd>, or **Open repository…** at the bottom of the
[repository dropdown](repo-menu.md) — has a search field above its list. It
appears as soon as the window has anything to search, and it narrows the list
as you type:

![The Open repository window with its search field narrowing the recent list](../screenshots/open-repo-search.webp)

- Matching runs against the repository's name first and its folder path
  second, case-insensitively, and fragments match in order — `ocr` finds
  `octopus-merge`, `/work` finds every repository under `work`.
- The list keeps its recent-first order while it narrows. It is a filter, not
  a ranker: what you used a minute ago stays on top of the results.
- <kbd>Enter</kbd> opens the top match, <kbd>Esc</kbd> clears the field first
  and closes the window the second time you press it.
- In the window's group variant (**Manage — a group**) the same field also
  covers the group's own repositories, and <kbd>Enter</kbd> adds the top match
  that is not already in the group. Reordering by drag waits until the field
  is empty, since drop targets are hidden while a filter is active.

What it does not do: it does not search the registry behind this page's
**Recent** section — that one has the field at the top of this page — and it
does not reach outside the recent list. Nothing is opened from disk just
because it matched.

The **Recent** section on this page is a different list: every repository the
registry has recorded you opening. Forgetting a repository here
removes that row, not the folder on disk, and not the launcher list until you
clear that separately.

The repository switcher (`⌘J`) still only offers repositories that are **open**.
Its order is the order you last looked at them, and that order is filled from
this recent list when the app starts, so a restart does not forget which open
repository you were in last.

## WIP summary

An opt-in checkbox. On, each **expanded** row runs a real `git status` and
shows uncommitted work and sync state — off, rows cost nothing beyond reading
files inside `.git`.

It is opt-in on purpose: a summary costs roughly five git processes per
repository, batched eight at a time so a large registry does not stall the UI.
Turning it on is a deliberate "check everything I can currently see," not a
standing cost.

## Limits

- **Nothing on this page refreshes on a timer.** Reopen the page, or toggle
  WIP summary off and on, to see current state.
- **WIP summary only covers expanded sections.** A collapsed section shows no
  status at all, checked or not.
- **A repository is only known once you have opened it, added it from a
  folder, or scanned a folder that contains it.** There is no way to search
  the whole filesystem from here. Add from folder looks only two levels down.
- **Building workspaces cannot be undone in one step.** Cancelling the dialog
  creates nothing, but a plan you confirmed and then regret is unwound by
  deleting the workspaces by hand.
- **Only one level deep.** Folders below the first level are flattened into the
  workspace's tab strip — `client-a/nested/app` becomes a tab in `client-a`,
  not a folder inside it.
- **Settings' "Scan now" does not offer this.** It rescans every configured root
  at once, where a per-folder dialog makes no sense, and only indexes.
- **Close all reopens one tab at a time, up to ten.** Closing more than ten
  repositories at once means the oldest of them cannot be reopened from the
  stack — though they are all still in **Recent**.
- **Pull is not filtered by what is behind.** It pulls every repository in the
  section, because knowing which ones are behind would mean fetching first.
  Pulling an up-to-date repository is a no-op, so this costs time, not safety.
- **A section fetch or pull cannot be undone from the undo stack.** Fetching
  changes nothing you had; a pull that merges or rebases is reversed per
  repository from that repository's own history, not from here.
- **Section colours are cosmetic.** They do not filter, sort, group or sync
  anywhere, and a colour set on a workspace's section is not that workspace's
  colour.
- **Forget removes the entry from the list — never from disk.** If the folder
  is still there, scanning the same root (or opening it again) brings it right
  back.

**See also:** [Mission control](mission-control.md) · [Workspaces, tabs & groups](workspaces.md)
