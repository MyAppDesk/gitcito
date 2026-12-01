

## [4.28.0](https://github.com/MyAppDesk/gitcito/compare/v4.27.0...v4.28.0) (2026-12-01)


### Features

* add repositories from a parent folder and keep recent repos ([0bab552](https://github.com/MyAppDesk/gitcito/commit/0bab552a71e97388256b133383ac4a6cdbbdfd2e))
* list recent repositories in the repository dropdown ([c90b034](https://github.com/MyAppDesk/gitcito/commit/c90b03481c58325e0960271616d9c88c55fbb3f5))


### Bug Fixes

* address review notes on folder add and worktree move ([c9c4a31](https://github.com/MyAppDesk/gitcito/commit/c9c4a31186cdfbed94ef906e8e0804eaee82d34b))
* address review notes on worktree paths, group-gone toast, group dedupe ([099ccbd](https://github.com/MyAppDesk/gitcito/commit/099ccbdcb0ff956742a55e8c3f8f93b377c14c65))
* address review notes, shorten the launcher button, keep every recent repo ([0e725ee](https://github.com/MyAppDesk/gitcito/commit/0e725ee25a58ae523b007ceee0ebd9504321062f))
* keep a moved worktree's relative gitdir valid ([2b659dd](https://github.com/MyAppDesk/gitcito/commit/2b659ddbe94d6721e7522cb5bad41b6a152bd3f3))
* keep AI keys off plaintext http, and private details out of issue reports ([#144](https://github.com/MyAppDesk/gitcito/issues/144)) ([67cd421](https://github.com/MyAppDesk/gitcito/commit/67cd4212c9a87b84bafff3c38c962d31ca4d857f))
* keep repository aliases when adding from a folder to Recent ([0db2b0c](https://github.com/MyAppDesk/gitcito/commit/0db2b0c74dbce5b3025132961cff847e548af090))
* keep the close button and tab icon readable on a crowded strip ([c353587](https://github.com/MyAppDesk/gitcito/commit/c3535879bdecdd944072ce5dab3ed31a69a5a37f))
* pin the close button to a short tab's right edge ([60be81b](https://github.com/MyAppDesk/gitcito/commit/60be81b44dda15029df27da3c13d0545d4daba1e))
* verify a moved worktree's gitdir back-pointer before trusting it ([8625709](https://github.com/MyAppDesk/gitcito/commit/862570940658f60ca350dd18fe500601ba9508c4))

## [4.27.0](https://github.com/MyAppDesk/gitcito/compare/v4.26.0...v4.27.0) (2026-11-21)


### Features

* a desktop notification when a pull request starts waiting for your review ([01cc921](https://github.com/MyAppDesk/gitcito/commit/01cc92146d76b38e7f682119aa98f2a0e77b25b5))
* add an environment check to settings ([1e4e38e](https://github.com/MyAppDesk/gitcito/commit/1e4e38e936bb15885ed90de92af73f3f008943d2))
* add Forgejo (and Gitea) as a hosting provider ([094bd6e](https://github.com/MyAppDesk/gitcito/commit/094bd6e558bb73fac6e1095ac026cefb7e1648ef))
* branch from an Azure Boards work item, and link AB# mentions ([#120](https://github.com/MyAppDesk/gitcito/issues/120)) ([17fba10](https://github.com/MyAppDesk/gitcito/commit/17fba1022d094214cb6f8a1bfc0a72dc7ff438a1)), closes [AB#1234](https://github.com/MyAppDesk/AB/issues/1234) [AB#1234](https://github.com/MyAppDesk/AB/issues/1234) [#1234](https://github.com/MyAppDesk/gitcito/issues/1234) [#1234](https://github.com/MyAppDesk/gitcito/issues/1234)
* check which account each remote signs in with ([ad1571c](https://github.com/MyAppDesk/gitcito/commit/ad1571c67cf3242e838e230beb63b5d51c8a776b))
* connect AI subscriptions during onboarding and in settings ([1af5b46](https://github.com/MyAppDesk/gitcito/commit/1af5b4632e483856feaa3b3a96987cf4dde03dad))
* drag a commit onto a branch to cherry-pick it or move the branch ([c11da18](https://github.com/MyAppDesk/gitcito/commit/c11da182e8bd13ce4215c3f482aa16f232c1bb60))
* explain common push and auth errors in the toast ([82011bf](https://github.com/MyAppDesk/gitcito/commit/82011bf3c7cf483e27f9d8dcba34264cdc636cb2))
* fetch only the stale repos from mission control, and name the operation in the row's language ([364d8ea](https://github.com/MyAppDesk/gitcito/commit/364d8ea50bb3d363882fb7b0c048e69e37677d6c))
* issues, milestones, releases and notifications on Forgejo ([#124](https://github.com/MyAppDesk/gitcito/issues/124)) ([62b810e](https://github.com/MyAppDesk/gitcito/commit/62b810eb3e7692c8c6f3cf2f77401a73f5984215))
* list the Forgejo token scopes under the create-token link ([95f36e4](https://github.com/MyAppDesk/gitcito/commit/95f36e4d0cce4b64675cb497536bd43aaf2688b3))
* mark the pull requests waiting for your review ([d509529](https://github.com/MyAppDesk/gitcito/commit/d5095298481b4a1dbe432c8a1c5e518ab1fdd2e1))
* open a pull request on its repository's tab or group chip ([e6eb492](https://github.com/MyAppDesk/gitcito/commit/e6eb4924f46554d1c3bf80ba93302490ba1ae759))
* open pull requests as a page with a details sidebar ([5f02ab4](https://github.com/MyAppDesk/gitcito/commit/5f02ab443dd8210377ce15257d76d26820140f18))
* read a Forgejo Actions job's log in the PR page's Checks tab ([#126](https://github.com/MyAppDesk/gitcito/issues/126)) ([e16b797](https://github.com/MyAppDesk/gitcito/commit/e16b7972d002efae3ff69eb5b5617d9e270f727b))
* review a PR with AI from its page, on the host's diff ([f51ff06](https://github.com/MyAppDesk/gitcito/commit/f51ff06e6493bd4ccbd9f444a52bf4f61661ceca))
* review Azure DevOps pull requests in the PR page ([#119](https://github.com/MyAppDesk/gitcito/issues/119)) ([7bc7fe6](https://github.com/MyAppDesk/gitcito/commit/7bc7fe668b263e49aeeeb7eed3d64522b9743eba))
* review Forgejo pull requests in the PR page ([#112](https://github.com/MyAppDesk/gitcito/issues/112)) ([1353f3f](https://github.com/MyAppDesk/gitcito/commit/1353f3fcf393ee2cbebda136fe7466ca1ce28c34))
* run the project's tests from the Problems dock ([e1e0d8a](https://github.com/MyAppDesk/gitcito/commit/e1e0d8a0014e2c151a8fc16102f2a9d7de5ca023))
* show Azure build validation as checks, and read an Azure Pipelines build's log ([d5974d7](https://github.com/MyAppDesk/gitcito/commit/d5974d72c9302e27857996f14a30746690873a92))
* show each changed file's diff on the PR page ([a0a5517](https://github.com/MyAppDesk/gitcito/commit/a0a55175e69614961fc2caa95d9d3b7de1743990))
* show each repo's last commit, last fetch and a column layout in mission control ([16362e9](https://github.com/MyAppDesk/gitcito/commit/16362e98734d97620a0b96eac0873f36f19b2867))
* show the work items linked to an Azure DevOps pull request ([#123](https://github.com/MyAppDesk/gitcito/issues/123)) ([43a23c3](https://github.com/MyAppDesk/gitcito/commit/43a23c38a90aae436b8558837035c3bca6a43801)), closes [AB#1234](https://github.com/MyAppDesk/AB/issues/1234) [AB#1234](https://github.com/MyAppDesk/AB/issues/1234) [#1234](https://github.com/MyAppDesk/gitcito/issues/1234) [#1234](https://github.com/MyAppDesk/gitcito/issues/1234)
* suggest Makefile targets, Composer scripts and branches in the terminal ([d446115](https://github.com/MyAppDesk/gitcito/commit/d446115a5fc38fcb4e82b634e45f8f9adaa1989b))
* suggest package.json scripts after npm run in the terminal ([c4eb065](https://github.com/MyAppDesk/gitcito/commit/c4eb065dc7bfa33a86fd43a592b57f8fc1daa806))
* support self-managed GitLab instances ([0c35533](https://github.com/MyAppDesk/gitcito/commit/0c3553364732131d6e507a2927da5881a30c3d3b))


### Bug Fixes

* bind self-managed credentials to their issuing instance ([2a8d0b7](https://github.com/MyAppDesk/gitcito/commit/2a8d0b7efcbde4d1616e66437e1785a3cf4b824d))
* constrain credential probes to recognized instances ([45b7199](https://github.com/MyAppDesk/gitcito/commit/45b7199ec204d95e64dba2d27edaf66af9656da5))
* count per-host credential helpers in the environment check ([821a7f8](https://github.com/MyAppDesk/gitcito/commit/821a7f8ea124c3532e7155feaf65137a4cd613ca))
* define the colour variables the stylesheet uses but no theme sets ([33e0c37](https://github.com/MyAppDesk/gitcito/commit/33e0c3788d10347e3450475a5f223417cc7b8a58))
* enforce HTTPS origin and reject authenticated redirects ([3a1b41e](https://github.com/MyAppDesk/gitcito/commit/3a1b41e1c80b6046a7f77c4409d1ad3302478515))
* explain missing token scopes, and unwrap errors in Integrations ([9dccc0c](https://github.com/MyAppDesk/gitcito/commit/9dccc0cbdb1e8eaa3b83cba5e3ef263cf23ff7bd))
* ignore review notifications from a previous profile request ([e67c61a](https://github.com/MyAppDesk/gitcito/commit/e67c61a0cfbe3861a69a69219cf32cac0d9006e9))
* isolate PR tab state and keep credentials out of saved tabs ([f8f0678](https://github.com/MyAppDesk/gitcito/commit/f8f0678dd6fcff23f26e783d8ca5bdec8c53cdea))
* isolate signing drafts and queue reversible config writes ([6d99f31](https://github.com/MyAppDesk/gitcito/commit/6d99f314e400289bbe6fd2b65bc3f2db0a85e643))
* keep git's messages in English whatever the system locale ([92bd7f9](https://github.com/MyAppDesk/gitcito/commit/92bd7f9a6fbe0325dfb7299e7abb65764415fc0e))
* keep GitLab and Forgejo tokens on their own instance in every path ([56378e3](https://github.com/MyAppDesk/gitcito/commit/56378e34651eeb1e55e2aa5a6ad3388b6d7ee999))
* keep helper commands private and document environment checks ([55c6b43](https://github.com/MyAppDesk/gitcito/commit/55c6b43e6acfbc13600422b33e41622c55997f4c))
* keep only a Forgejo job log's tail in memory, and keep its panel on its check ([e49ff19](https://github.com/MyAppDesk/gitcito/commit/e49ff192003cbff062aec3b17b6157f4b22b236c))
* keep the Settings window one size while moving between sections ([bd8609f](https://github.com/MyAppDesk/gitcito/commit/bd8609fb0a4f1b06931cbed5c87a1226666dc164))
* list every file of a large PR, and tidy the PR page ([2ac5e6b](https://github.com/MyAppDesk/gitcito/commit/2ac5e6b259e85cbef9ee3bba80396634834ff231))
* **main:** don't crash when stdout or stderr has lost its reader ([6dc9baf](https://github.com/MyAppDesk/gitcito/commit/6dc9baf5c8b0ee1d7698747cdeb312ca5dcffb47))
* match hosting names only in the remote authority ([fafdd46](https://github.com/MyAppDesk/gitcito/commit/fafdd46cdc8a0eb6d299b73c5d66c02ccdcb3e75))
* match hosting providers at a host boundary, and surface GitLab owner errors ([09e2aee](https://github.com/MyAppDesk/gitcito/commit/09e2aee3a055c4048241c995098a74e48d7b2118))
* move to simple-git 4, past its command-execution advisories ([99439a7](https://github.com/MyAppDesk/gitcito/commit/99439a72be1e672b916344e187b57972f8bac57a))
* no burst of review notifications after a profile switch ([a2ade7e](https://github.com/MyAppDesk/gitcito/commit/a2ade7e8addba3858bfc4b85bc6f0064ff4add08))
* read a PR's whole conversation, not its first 100 comments ([8a420ad](https://github.com/MyAppDesk/gitcito/commit/8a420ad26681f6fab8b36cff37313a637190ccfb))
* read every page of Forgejo lists and Azure DevOps pull requests ([6bed170](https://github.com/MyAppDesk/gitcito/commit/6bed170d48a9bfc4ef8a3a89e50583e29961473e))
* resolve canonical repository paths in test reports ([add00bc](https://github.com/MyAppDesk/gitcito/commit/add00bc4314bf5e35d1c6e1d1944d1e80c6f00c5))
* resolve the remote sign-in check per GitLab/Forgejo instance ([29671ff](https://github.com/MyAppDesk/gitcito/commit/29671ff79e6e659cf48694b3effc4ec7c986d0b0))
* run tests without a shell, and make a stopped run look stopped ([ddec37e](https://github.com/MyAppDesk/gitcito/commit/ddec37ed7fce35d08e94a875b891bb6cef0b6c8a))
* save commit-signing settings as they change, like the rest of Settings ([6e479f2](https://github.com/MyAppDesk/gitcito/commit/6e479f2ea8666bf78217eb5c248b12ec5ca552b3))
* say an expired token can also cause a refused write ([24dc5ae](https://github.com/MyAppDesk/gitcito/commit/24dc5aec06ab44abcd9848a7facee190465b2cb2))
* share push credential selection with sign-in diagnostics ([19b76da](https://github.com/MyAppDesk/gitcito/commit/19b76da97ad69c5ad36417e85911010457de9119))
* stop cancelled test requests before starting their runner ([862d7e5](https://github.com/MyAppDesk/gitcito/commit/862d7e5057e4a74a07af1bdbaf0ebd15d4790742))
* **tabs:** keep fit-mode groups compressible and reachable ([dd01cec](https://github.com/MyAppDesk/gitcito/commit/dd01cec57a9cadbbfb106a3f441c8e940f75edca))
* tell a cancelled test run apart from the next one ([6d510ad](https://github.com/MyAppDesk/gitcito/commit/6d510ada4f27a6031da6462ed5a23149e207da8a))
* track test cancellation while preparing the report directory ([f0d9730](https://github.com/MyAppDesk/gitcito/commit/f0d9730f3015baff1f98411068efbc450c014bc1))
* translate the notification reasons ([4e3188c](https://github.com/MyAppDesk/gitcito/commit/4e3188c2e1efb1156aad42a290c3353f8e0b3049))
* translate the remove-remote confirmation ([e14ac41](https://github.com/MyAppDesk/gitcito/commit/e14ac41bc25b46bd778cace426b98c6514b00b1a))
* update js-yaml, dompurify and xmldom past their security advisories ([3ee8401](https://github.com/MyAppDesk/gitcito/commit/3ee84016a10b345a63f99b885ca748237c040b21))
* update SheetJS to the maintained release for spreadsheet parsing ([cf82c5e](https://github.com/MyAppDesk/gitcito/commit/cf82c5e90580f3577a9a687a171b953bd8f4b6d6))
* validate and deduplicate Azure build links and reuse log streaming ([ea373f1](https://github.com/MyAppDesk/gitcito/commit/ea373f1f35ea282282815193c632f917f43f9254))

## [4.26.0](https://github.com/MyAppDesk/gitcito/compare/v4.25.0...v4.26.0) (2026-11-19)


### Features

* **diff:** wrap long lines in the unified view too ([b9c033f](https://github.com/MyAppDesk/gitcito/commit/b9c033f467851e8546bd743bde087ed379a0c8a9))
* **graph:** offer what GitKraken does when a branch is dropped on another ([813b5cb](https://github.com/MyAppDesk/gitcito/commit/813b5cb737a5e95f9a5c9bc6aa4c168418c73aca))
* **profiles:** choose the profile picture — account, icon or your own image ([a27215b](https://github.com/MyAppDesk/gitcito/commit/a27215b42eb75e8a13d0929fd832bbe1c453c5e7))
* **toolbar:** show a loading signal while a switched-to repository refreshes ([54f1737](https://github.com/MyAppDesk/gitcito/commit/54f1737dd9e7c404fbacbc2cc7a70fe70d0903a3))
* **worktrees:** lock, move, repair and forget worktrees, and show what each one holds ([41eb3e2](https://github.com/MyAppDesk/gitcito/commit/41eb3e2cbe981fc3dd04d80f1414a687aff4ae87))


### Bug Fixes

* **changelog:** show the installed build's notes when GitHub has not published it yet ([687a11f](https://github.com/MyAppDesk/gitcito/commit/687a11ffed3004fad67a5070edb9b1fdcb201b39))
* **drag:** drop a branch across panels, and without a no-drop cursor on Wayland ([b92fe4c](https://github.com/MyAppDesk/gitcito/commit/b92fe4cc81d4ca643f5a4895a28c708e17fd2191))
* **git:** send an Azure DevOps PAT with a username, so git uses it ([d433f3d](https://github.com/MyAppDesk/gitcito/commit/d433f3dac4d9b45c1ed9a69125307b5c8a2132e9))
* **graph:** confirm pushes from a branch drop, skip fast-forward onto a busy worktree ([bdaa8df](https://github.com/MyAppDesk/gitcito/commit/bdaa8dff2baeedd214a6362c5d8893e021c04c5e))
* **graph:** move the HEAD badge on checkout again ([a993c7a](https://github.com/MyAppDesk/gitcito/commit/a993c7a219c490aff18c432cda772b32401a4c64))
* keep the clone token out of argv and .git/config ([47029cf](https://github.com/MyAppDesk/gitcito/commit/47029cfebdbb155c4694818feb01d65a8eb35259))
* **keychain:** report a failed token move instead of claiming success ([8b7e2c0](https://github.com/MyAppDesk/gitcito/commit/8b7e2c004a490572916b99bbc898ae13a73e1bb0))
* **profiles:** harden picture import and translate the picker ([3d3b877](https://github.com/MyAppDesk/gitcito/commit/3d3b8772c743c2b6c7f47876e50d863018f4a337))
* **screenshots:** wait for the shot bridge by polling, not by animation frame ([1fe0540](https://github.com/MyAppDesk/gitcito/commit/1fe054076fd31d2159c104b5d06ce7db27eabeef))
* **settings:** say when a token will not survive a restart, and keep it once the keychain is on ([9f9f064](https://github.com/MyAppDesk/gitcito/commit/9f9f0647c27cc2eaa1cc275d63e4a500b641f98b))
* **tabs:** reach a group's own page from the group, to add repositories to it ([0948806](https://github.com/MyAppDesk/gitcito/commit/0948806106f4bcc454b50fa533633d390c56f637))
* **ui:** ask over a window instead of closing it ([175d20f](https://github.com/MyAppDesk/gitcito/commit/175d20f3ec65bdb6dec57b93c87f8730c7f7fca0)), closes [#83](https://github.com/MyAppDesk/gitcito/issues/83)
* **watcher:** keep the switch marker through A-B-A and narrow checkout refetch ([f4d769e](https://github.com/MyAppDesk/gitcito/commit/f4d769efe60ce8db96e260086430f60167117676))
* **worktrees:** relativise the gitdir pointer from the realpath ([861338c](https://github.com/MyAppDesk/gitcito/commit/861338ca06717eee4f4cf81b91621a5679a87f58))
* **worktrees:** warn before removing a detached worktree, fix tests on macOS ([71ac7ca](https://github.com/MyAppDesk/gitcito/commit/71ac7caaec4c3f2752a05e98cc8d56881893cfa9))


### Performance Improvements

* **watcher:** watch .git and tracked dirs on Linux instead of the whole tree ([85554dc](https://github.com/MyAppDesk/gitcito/commit/85554dc64d19b9a97f84ba9e6d7a597e93438879))

## [4.25.0](https://github.com/MyAppDesk/gitcito/compare/v4.24.0...v4.25.0) (2026-11-18)


### Features

* **tabs:** compact image-only tabs and clearer tab strip ([d934f15](https://github.com/MyAppDesk/gitcito/commit/d934f15360b794a30c7b5e71ea1dde911e026a5f))


### Bug Fixes

* **worktrees:** refresh new branch graph refs and isolate copy tests ([ac72986](https://github.com/MyAppDesk/gitcito/commit/ac7298678892ee1de21108fa2b8f7b8b9336e254))


### Performance Improvements

* **worktrees:** collapse ignored-dir sweep + narrow refresh; branch picker search ([2568838](https://github.com/MyAppDesk/gitcito/commit/2568838784108d49feeb5a8ef2ca74904783361f))

## [4.24.0](https://github.com/MyAppDesk/gitcito/compare/v4.23.0...v4.24.0) (2026-11-13)


### Bug Fixes

* **git:** fetch and push as the profile, without writing the token to disk ([#84](https://github.com/MyAppDesk/gitcito/issues/84)) ([5201233](https://github.com/MyAppDesk/gitcito/commit/5201233ee7861c594c5a6de6184b9b772c5bb509))
* one linked account per profile, and Settings dialogs that keep Settings open ([#83](https://github.com/MyAppDesk/gitcito/issues/83)) ([2694b42](https://github.com/MyAppDesk/gitcito/commit/2694b426da8a005c459716d10d40f697a75ea9e7))
* **terminal:** keep repo terminal containers mounted, hide instead of unmount ([#85](https://github.com/MyAppDesk/gitcito/issues/85)) ([f210225](https://github.com/MyAppDesk/gitcito/commit/f2102250526144aeed67c67a90eca6aa2ceddf9e))


### Performance Improvements

* **git:** batch discard and undo — probes instead of per-file spawns ([#86](https://github.com/MyAppDesk/gitcito/issues/86)) ([83adc47](https://github.com/MyAppDesk/gitcito/commit/83adc4769cec364d7238740632d600106198890b))

## [4.23.0](https://github.com/MyAppDesk/gitcito/compare/v4.22.1...v4.23.0) (2026-11-11)


### Features

* **composer:** full gitmoji catalogue, picker and Gitmoji + Conventional style ([#81](https://github.com/MyAppDesk/gitcito/issues/81)) ([e05a946a](https://github.com/MyAppDesk/gitcito/commit/e05a946ada2d1e977c432c9549f791079582f911))

### Bug Fixes

* **terminal:** reschedule dropped snap-backs, debounce anchor markers, pin reattach offset ([#80](https://github.com/MyAppDesk/gitcito/issues/80)) ([0a30d824](https://github.com/MyAppDesk/gitcito/commit/0a30d824740836f975efb81b70fd4cfa5c88e9b0))


## [4.22.1](https://github.com/MyAppDesk/gitcito/compare/v4.22.0...v4.22.1) (2026-11-10)


### Performance Improvements

* **terminal:** batch pty IPC and stop scroll-restore reentrancy freezes ([#79](https://github.com/MyAppDesk/gitcito/issues/79)) ([0409e84d](https://github.com/MyAppDesk/gitcito/commit/0409e84de98bf1093eef531dbe1d16eb8e6e039d))

## [4.22.0](https://github.com/MyAppDesk/gitcito/compare/v4.21.1...v4.22.0) (2026-11-07)


### Features

* **settings:** global sidebar section defaults with per-repo override ([#78](https://github.com/MyAppDesk/gitcito/issues/78)) ([f373d4e4](https://github.com/MyAppDesk/gitcito/commit/f373d4e4870ab285844c6b4b382bca6c99345a69))

## [4.21.1](https://github.com/MyAppDesk/gitcito/compare/v4.21.0...v4.21.1) (2026-11-07)


### Bug Fixes

* **modals:** wrap hint prose on word boundaries, not mid-word ([577fae9b](https://github.com/MyAppDesk/gitcito/commit/577fae9bea630834b77c64ac567947853e5c33b3))

## [4.21.0](https://github.com/MyAppDesk/gitcito/compare/v4.20.0...v4.21.0) (2026-11-07)


### Features

* **terminal:** selectable themes, fonts and shell for new sessions ([#75](https://github.com/MyAppDesk/gitcito/issues/75)) ([b19fb8e1](https://github.com/MyAppDesk/gitcito/commit/b19fb8e18836c85bdf494d29b3e7b7cfc9ba1ff1))
* **terminal:** Oh My Posh theme picker with live ANSI previews ([#76](https://github.com/MyAppDesk/gitcito/issues/76)) ([41977c18](https://github.com/MyAppDesk/gitcito/commit/41977c18027878f92511475ac02b4c6345b66029))
* **worktrees:** auto-group siblings, short chip labels, copy gitignored files, elastic tabs ([#77](https://github.com/MyAppDesk/gitcito/issues/77)) ([e8916f26](https://github.com/MyAppDesk/gitcito/commit/e8916f26b8c9ff714ab0a8429105779d18fb86f2))


### Bug Fixes

* **terminal:** hold the viewport through resize, output bursts and reattach ([#74](https://github.com/MyAppDesk/gitcito/issues/74)) ([0ccbe044](https://github.com/MyAppDesk/gitcito/commit/0ccbe044a5cd84bb3c1c78067126a7be614d1149))

## [4.20.0](https://github.com/MyAppDesk/gitcito/compare/v4.19.0...v4.20.0) (2026-11-06)


### Features

* **ai:** scoped edit of a selected line range in the file viewer ([#73](https://github.com/MyAppDesk/gitcito/issues/73)) ([044a0ab](https://github.com/MyAppDesk/gitcito/commit/044a0abeafb8d4eb8d97f7c9d9caaebbfb186ef5))


### Bug Fixes

* **terminal:** do not treat a resize clamp-to-max as output-follow ([#71](https://github.com/MyAppDesk/gitcito/issues/71)) ([3e8da36](https://github.com/MyAppDesk/gitcito/commit/3e8da366c0a7b92b2cd20996a63a6f4cbb445192))

## [4.19.0](https://github.com/MyAppDesk/gitcito/compare/v4.18.0...v4.19.0) (2026-11-05)


### Features

* **worktrees:** add worktree dialog with base branch and folder pickers ([7081757](https://github.com/MyAppDesk/gitcito/commit/70817571a9c5232848cd455a3fe1c6163c690a46))
* **worktrees:** index new worktrees with codegraph when parent is indexed ([ad8acdd](https://github.com/MyAppDesk/gitcito/commit/ad8acddb58d01d8d37859ee08b05e36008dacef5))
* **worktrees:** searchable branch picker popover in add-worktree modal ([c806331](https://github.com/MyAppDesk/gitcito/commit/c80633177069e3df7b487e8e0822c44d26ab1b0a))


### Bug Fixes

* **worktrees:** run codegraph without a shell and only when opted in ([a771850](https://github.com/MyAppDesk/gitcito/commit/a7718504a97269a8004a58758757fe51c2a51338))
* **worktrees:** styled branch picker, browse as parent folder, occupied-dir guard ([be1bf35](https://github.com/MyAppDesk/gitcito/commit/be1bf35647bb9c331666d8b2030904c613b2c1bf))
* **worktrees:** write portable relative gitdir paths for WSL/shells ([0e59161](https://github.com/MyAppDesk/gitcito/commit/0e59161e00513221892efc7f5214c6a496a4201f))

## [4.18.0](https://github.com/MyAppDesk/gitcito/compare/v4.17.1...v4.18.0) (2026-11-05)


### Features

* **ai:** support Devin CLI as a local agent backend ([e388ce6](https://github.com/MyAppDesk/gitcito/commit/e388ce6f634d160a88eb95f4bcc15fc92ac9ae4f))
* **terminal:** add clipboard copy/paste on Windows and Linux ([236f361](https://github.com/MyAppDesk/gitcito/commit/236f3615691303e0e91399468e9f878314d48264))


### Bug Fixes

* **ai:** run CLI transports inside the repository being discussed ([1bce2d8](https://github.com/MyAppDesk/gitcito/commit/1bce2d8d88d5b9eaa06d7ada936dc4b32c444651))
* **terminal:** paste with Ctrl+V and suppress duplicate native paste ([e9b1214](https://github.com/MyAppDesk/gitcito/commit/e9b12149f06ced519a66a014218050f3351c7ea0))
* **terminal:** preserve scroll position through resize, detach and reflow ([2211a50](https://github.com/MyAppDesk/gitcito/commit/2211a50e0e37cc7d584193053dc1be819c0cd74a))

## [4.17.1](https://github.com/MyAppDesk/gitcito/compare/v4.17.0...v4.17.1) (2026-11-05)


### Bug Fixes

* **hosting:** stop re-asking GitHub for CI on every graph poll ([222dae2](https://github.com/MyAppDesk/gitcito/commit/222dae21535ab397cabfaf35fff07a4824532481))
* **updates:** sign GitHub release calls in and keep the last list ([e7b67ce](https://github.com/MyAppDesk/gitcito/commit/e7b67ce32a8b37a530ff9fd328cf61e7f664a1cc))

## [4.17.0](https://github.com/MyAppDesk/gitcito/compare/v4.16.0...v4.17.0) (2026-10-31)


### Features

* close this repo and close others on a repository tab ([#58](https://github.com/MyAppDesk/gitcito/issues/58)) ([a28905a](https://github.com/MyAppDesk/gitcito/commit/a28905a05ce7223d527f6ca1ee44a2b5ebceaf95))
* pick group colours from the menu and add ungroup ([#62](https://github.com/MyAppDesk/gitcito/issues/62)) ([87e2da5](https://github.com/MyAppDesk/gitcito/commit/87e2da5c0fe3bf07b27772fc2ca2f2b3dc69a37c))


### Bug Fixes

* focus a repo already open in a group instead of opening it twice ([#61](https://github.com/MyAppDesk/gitcito/issues/61)) ([99e5f6f](https://github.com/MyAppDesk/gitcito/commit/99e5f6fbe618c19e7e2e313bfa29bda8a8ee866b))
* highlight only the file row whose diff is open ([#60](https://github.com/MyAppDesk/gitcito/issues/60)) ([b9074b3](https://github.com/MyAppDesk/gitcito/commit/b9074b33185cbe00a650925ece850e18f7b31984))
* keep word diff cheap on huge lines so the diff no longer crashes ([#59](https://github.com/MyAppDesk/gitcito/issues/59)) ([4c18714](https://github.com/MyAppDesk/gitcito/commit/4c18714546bf138de0d909d7e5e388ecebf12b78))
* **window:** reload by itself when the window goes blank ([#64](https://github.com/MyAppDesk/gitcito/issues/64)) ([12b2064](https://github.com/MyAppDesk/gitcito/commit/12b2064dc504e720ba8e58e9a95a5202a1c0f83e))


### Performance Improvements

* open the window without waiting for the shell PATH probe ([#63](https://github.com/MyAppDesk/gitcito/issues/63)) ([9e6cd3d](https://github.com/MyAppDesk/gitcito/commit/9e6cd3d21958674b2ae7313260902c61b8e65652))

## [4.16.0](https://github.com/MyAppDesk/gitcito/compare/v4.15.0...v4.16.0) (2026-10-19)


### Features

* add group tab functionality for repository management ([32fa7ed](https://github.com/MyAppDesk/gitcito/commit/32fa7edbfec7e2ad80f6e8b82ca992b48e528e5f))

## [4.15.0](https://github.com/MyAppDesk/gitcito/compare/v4.14.0...v4.15.0) (2026-10-18)


### Features

* add repository image picker and loading functionality ([bf7dd89](https://github.com/MyAppDesk/gitcito/commit/bf7dd89d5c5c61f4413f8d402356b5f3a43040fe))

## [4.14.0](https://github.com/MyAppDesk/gitcito/compare/v4.13.0...v4.14.0) (2026-10-17)


### Features

* **viewer:** show a deleted file as it was before the deletion ([64e73b8](https://github.com/MyAppDesk/gitcito/commit/64e73b80d1ae7fbe1ec4f7c24cf86b98fcdd8958))


### Bug Fixes

* **diff:** fold "No newline at end of file" into the line before it ([8e0bbb1](https://github.com/MyAppDesk/gitcito/commit/8e0bbb1085a47b556d79c24f597bd0b2dc549e9f))
* exact undo after a merged hunk, and settle a cancelled discard ([#57](https://github.com/MyAppDesk/gitcito/issues/57)) ([8352e6d](https://github.com/MyAppDesk/gitcito/commit/8352e6d7a2676d917135d122a68608886fea66cc))

## [4.13.0](https://github.com/MyAppDesk/gitcito/compare/v4.12.0...v4.13.0) (2026-10-13)


### Features

* **diff:** mark code that only moved within a file ([#55](https://github.com/MyAppDesk/gitcito/issues/55)) ([5314e4d](https://github.com/MyAppDesk/gitcito/commit/5314e4df27e4d6df0bff973bab0e2d6c08397f4d))
* make file discards undoable and remove new files on discard all ([#54](https://github.com/MyAppDesk/gitcito/issues/54)) ([3d43aba](https://github.com/MyAppDesk/gitcito/commit/3d43abae112b5cd57639f8845b897a89318c9b38))
* unstage, discard, revert and apply by hunk or line, with undo ([#56](https://github.com/MyAppDesk/gitcito/issues/56)) ([5ce4a21](https://github.com/MyAppDesk/gitcito/commit/5ce4a219670d5b5830fc3974b58a71e36e8e6a67))


### Bug Fixes

* keep an open file in step with git changes made outside the app ([#53](https://github.com/MyAppDesk/gitcito/issues/53)) ([2560faf](https://github.com/MyAppDesk/gitcito/commit/2560fafff2b1e10c0b48ed347e266335001b71f0))
* keep the files search responsive while typing ([#52](https://github.com/MyAppDesk/gitcito/issues/52)) ([c8ca607](https://github.com/MyAppDesk/gitcito/commit/c8ca607fdb60a6af3af8100053d54d318018bd71))

## [4.12.0](https://github.com/MyAppDesk/gitcito/compare/v4.11.1...v4.12.0) (2026-10-11)


### Features

* go to any open repository with cmd/ctrl+j ([#50](https://github.com/MyAppDesk/gitcito/issues/50)) ([779e8b7](https://github.com/MyAppDesk/gitcito/commit/779e8b7e3699b00987e7ba16bc78325cbf1739ff))
* list a fork's pull requests on its parent ([#48](https://github.com/MyAppDesk/gitcito/issues/48)) ([c7b3053](https://github.com/MyAppDesk/gitcito/commit/c7b3053aa2291731848880994dae41f4217003e0))
* open several repositories from one open repository pick ([#49](https://github.com/MyAppDesk/gitcito/issues/49)) ([0bc65a0](https://github.com/MyAppDesk/gitcito/commit/0bc65a05e42fa624ae4ce93eb95294945872f7b6))


### Bug Fixes

* **credentials:** stop stacking Keychain prompts from background polling ([#43](https://github.com/MyAppDesk/gitcito/issues/43)) ([55e1fc5](https://github.com/MyAppDesk/gitcito/commit/55e1fc5f6d04437d88dbfc6f4b25b0a4b147862d))
* keep tabs for moved or missing repository folders ([#45](https://github.com/MyAppDesk/gitcito/issues/45)) ([04a5e56](https://github.com/MyAppDesk/gitcito/commit/04a5e56c526e78eb2d863259be29bcdd1fd7a3ab))
* keep the toolbar picker chevron clear of long names ([#47](https://github.com/MyAppDesk/gitcito/issues/47)) ([cf39cdb](https://github.com/MyAppDesk/gitcito/commit/cf39cdbdbac7889ae6967e5d7e52630624da910d))
* let bounded number fields be typed into ([#46](https://github.com/MyAppDesk/gitcito/issues/46)) ([1dff977](https://github.com/MyAppDesk/gitcito/commit/1dff977b732a04327e87c58483e469e8c3622115))
* read both bisect wordings and stop tests depending on the default branch ([#42](https://github.com/MyAppDesk/gitcito/issues/42)) ([77231a3](https://github.com/MyAppDesk/gitcito/commit/77231a37a8d9907d398a37b813a7295d20cd74e6))
* report AI and GitHub errors in full and retry LiteLLM without the thinking toggle ([#51](https://github.com/MyAppDesk/gitcito/issues/51)) ([66c7758](https://github.com/MyAppDesk/gitcito/commit/66c7758ff04226b0447ee42b9b01080f384444f0)), closes [#39](https://github.com/MyAppDesk/gitcito/issues/39) [#41](https://github.com/MyAppDesk/gitcito/issues/41) [#40](https://github.com/MyAppDesk/gitcito/issues/40) [#39](https://github.com/MyAppDesk/gitcito/issues/39) [#40](https://github.com/MyAppDesk/gitcito/issues/40) [#41](https://github.com/MyAppDesk/gitcito/issues/41)
* **settings:** skip the Safe Storage prompt when there are no secrets ([#44](https://github.com/MyAppDesk/gitcito/issues/44)) ([bde2d8a](https://github.com/MyAppDesk/gitcito/commit/bde2d8a86ce752a0c9e7ff8d63be5a2e7ee7699a))

## [4.11.1](https://github.com/MyAppDesk/gitcito/compare/v4.11.0...v4.11.1) (2026-10-03)

## [4.11.0](https://github.com/MyAppDesk/gitcito/compare/v4.10.0...v4.11.0) (2026-10-03)

## [4.10.0](https://github.com/MyAppDesk/gitcito/compare/v4.9.0...v4.10.0) (2026-09-30)


### Features

* resolve launch input values from JSON and YAML files ([fd05721](https://github.com/MyAppDesk/gitcito/commit/fd057217b2bd87879f8140299ef55635da6574b4))

## [4.9.0](https://github.com/MyAppDesk/gitcito/compare/v4.8.1...v4.9.0) (2026-09-26)


### Features

* add close button to terminal container ([94f0c53](https://github.com/MyAppDesk/gitcito/commit/94f0c53f5fffa496d9d5213812995a1e9aa91986))

## [4.8.1](https://github.com/MyAppDesk/gitcito/compare/v4.8.0...v4.8.1) (2026-09-18)


### Features

* enhance macOS signing process in release workflow ([e33ef49](https://github.com/MyAppDesk/gitcito/commit/e33ef496501e26c2bb3e9a8986c2738f51885a31))

## [4.8.0](https://github.com/MyAppDesk/gitcito/compare/v4.7.0...v4.8.0) (2026-09-16)


### Features

* fold slash-separated refs into folders from the first branch ([1a22447](https://github.com/MyAppDesk/gitcito/commit/1a224472c916acc4f044468127c0f025feca9e9d))
* lay out the sidebar as equal-height panes ([7727211](https://github.com/MyAppDesk/gitcito/commit/772721197d2f03914739a34fb58a334926ae8185))
* list every known repository on one page ([1deb757](https://github.com/MyAppDesk/gitcito/commit/1deb7574db51a55209ed2e64f79280b98eda4122))
* split file-list headers by change kind ([cee6de7](https://github.com/MyAppDesk/gitcito/commit/cee6de75441a6874ff3058b7c0c20155ad1f0a88))


### Bug Fixes

* keep stashes beside their parent commit ([1e66435](https://github.com/MyAppDesk/gitcito/commit/1e6643585f30eae3d10579efafecb44ee8fcac67))
* sanitize spreadsheet preview HTML ([df1f908](https://github.com/MyAppDesk/gitcito/commit/df1f908aaf6f17989e5af810d3005d8f57522de0))

## [4.7.0](https://github.com/MyAppDesk/gitcito/compare/v4.6.1...v4.7.0) (2026-09-02)


### Features

* add functionality to handle remotes in dialogs ([3e1721c](https://github.com/MyAppDesk/gitcito/commit/3e1721c2ad109661254ed3d853c210c4238f4bee))

## [4.6.1](https://github.com/MyAppDesk/gitcito/compare/v4.6.0...v4.6.1) (2026-09-02)


### Bug Fixes

* handle errors in terminal write, resize, and kill methods ([0d639c3](https://github.com/MyAppDesk/gitcito/commit/0d639c32ce3deef53ea2b87c770690d4f5614104))

## [4.6.0](https://github.com/MyAppDesk/gitcito/compare/v4.5.0...v4.6.0) (2026-09-01)


### Bug Fixes

* make stage headers clickable to toggle collapse state ([2814eba](https://github.com/MyAppDesk/gitcito/commit/2814eba96ea4ea0635b6739b04f97dbbe030f589))
* update change gutter logic for wip and tree sources ([cd93d96](https://github.com/MyAppDesk/gitcito/commit/cd93d9613db3ee383ae5bc22c684cc70124caeff))

## [4.5.0](https://github.com/MyAppDesk/gitcito/compare/v4.4.0...v4.5.0) (2026-09-01)


### Features

* add functionality to rename running Android emulators ([b4bcd5d](https://github.com/MyAppDesk/gitcito/commit/b4bcd5d58a2eee0b9ada247966d18a0b8ea11303))

## [4.4.0](https://github.com/MyAppDesk/gitcito/compare/v4.3.1...v4.4.0) (2026-08-31)


### Features

* add change gutter and minimap components for file viewer ([c3de21e](https://github.com/MyAppDesk/gitcito/commit/c3de21eca543628c66a3dd6104ff91c18b1e51f6))

## [4.3.1](https://github.com/MyAppDesk/gitcito/compare/v4.3.0...v4.3.1) (2026-08-30)


### Bug Fixes

* handle resize errors in createPty function ([af6be7e](https://github.com/MyAppDesk/gitcito/commit/af6be7eabb31fcc8d319f33a178b15a7be1b9828))

## [4.3.0](https://github.com/MyAppDesk/gitcito/compare/v4.2.0...v4.3.0) (2026-08-28)


### Features

* improve desktop setup and sync feedback ([#38](https://github.com/MyAppDesk/gitcito/issues/38)) ([9bc58cb](https://github.com/MyAppDesk/gitcito/commit/9bc58cbd9f2df4719b3c66eee54be71fada7524e))

## [4.2.0](https://github.com/MyAppDesk/gitcito/compare/v4.1.0...v4.2.0) (2026-08-27)


### Features

* add Xcode and iOS project support ([5bc1f2d](https://github.com/MyAppDesk/gitcito/commit/5bc1f2da3b8dee6e6769d48709ab36fe4a1f9d05))

## [4.1.0](https://github.com/MyAppDesk/gitcito/compare/v4.0.1...v4.1.0) (2026-08-26)


### Bug Fixes

* Make DeepWiki generation robust with self-hosted models ([#37](https://github.com/MyAppDesk/gitcito/issues/37)) ([2361b36](https://github.com/MyAppDesk/gitcito/commit/2361b3656a8e80d764d75c75e76f0793bc9704b3))

## [4.0.1](https://github.com/MyAppDesk/gitcito/compare/v4.0.0...v4.0.1) (2026-08-26)


### Features

* add support for silent update checks and staged versions ([e75f1be](https://github.com/MyAppDesk/gitcito/commit/e75f1bed1bd5449de8cd9180e4c31e1fa6ecfe44))

## [4.0.0](https://github.com/MyAppDesk/gitcito/compare/v3.30.1...v4.0.0) (2026-08-26)


### Features

* a Problems dock for the project's own analyzers ([f0dee9d](https://github.com/MyAppDesk/gitcito/commit/f0dee9d9e3e85d19a37da4fbff8b2cd93c845ebe))
* a TODO tree beside the analyzer's problems ([37c64f1](https://github.com/MyAppDesk/gitcito/commit/37c64f125718bc00d9e73d320f31bd5117f749ca))
* add new moods to avatar and enhance repoMood logic ([0ad131f](https://github.com/MyAppDesk/gitcito/commit/0ad131f15075fa5b70c4743e5468e566e32453ac))
* add priority and status icons to todos in sidebar ([8884175](https://github.com/MyAppDesk/gitcito/commit/88841759a579f102da507ef5c0fe00b9151ce9e1))
* add setting to hide completed todos in sidebar and modal ([8b315c6](https://github.com/MyAppDesk/gitcito/commit/8b315c65716d5cddd1b2b65c3b7327f6df41ccb8))
* bookmark from the gutter, and embed more than Flutter's DevTools ([0505e6c](https://github.com/MyAppDesk/gitcito/commit/0505e6cf61d4e1d3b202131116c004f0e219939d))
* bookmarks that survive the line moving ([7e222b9](https://github.com/MyAppDesk/gitcito/commit/7e222b9bd793f71b9939135796e02750bfc11de3))
* chat can propose history, remote and stacked-PR actions ([e410e10](https://github.com/MyAppDesk/gitcito/commit/e410e101268defc5131504d59d4f2c4467ce951c))
* choose when the code analyzers may run ([c3f2289](https://github.com/MyAppDesk/gitcito/commit/c3f2289d9a1e8c2a29db7d1e10c3f37c3a717b25))
* embed Flutter DevTools in a tab ([9a57af8](https://github.com/MyAppDesk/gitcito/commit/9a57af8d871230234292ea9e4817d1ce346e50c6))
* fold the action bar into a More menu when the window narrows ([e59df5e](https://github.com/MyAppDesk/gitcito/commit/e59df5e21770f6a2d20bf3df2cf5a45990c4749b))
* give every settings sub-heading an icon ([f658fc1](https://github.com/MyAppDesk/gitcito/commit/f658fc14aadafd23318c48e9576bd3f59854a30d))
* hide completed todos by default ([6d7e0b8](https://github.com/MyAppDesk/gitcito/commit/6d7e0b8c11e54d41c5fbc5761e9912ef4e512897))
* pick the run target for a launch config ([72e8ef7](https://github.com/MyAppDesk/gitcito/commit/72e8ef7da587859ff93e51f308995023cb015d54))
* repo-scoped pages ride on the repository's tab (POC) ([7a2d77a](https://github.com/MyAppDesk/gitcito/commit/7a2d77a3e57e4360b47987512458a07f05cd3dde))
* send runtime hot keys from the debug toolbar ([66cc4c9](https://github.com/MyAppDesk/gitcito/commit/66cc4c9ddabdd514b5e7164ff0f8adfd62355912))
* the repo name looks like the way back while a page is open ([0777054](https://github.com/MyAppDesk/gitcito/commit/0777054eafd50b9d64f0cac1e156ba42249be978))


### Bug Fixes

* attach repo pages inside group tabs, on the selected repo's chip ([6b2e6da](https://github.com/MyAppDesk/gitcito/commit/6b2e6da64b28b7e463c540eccf5fc03b083c1185))
* clicking a repo's name in a group goes back to the repository ([77e3c1c](https://github.com/MyAppDesk/gitcito/commit/77e3c1c8a3d9e75d86cfc83bf2bcfcb6bbcf6993))
* keep generated output out of the Problems dock ([3efd4e0](https://github.com/MyAppDesk/gitcito/commit/3efd4e063a19fe8b90121b75b782ec10ab56ad85))
* keep the sidebar tab icons at their size ([c7fb058](https://github.com/MyAppDesk/gitcito/commit/c7fb0589e2511b1de4b0af6255e671a43be711e0))
* let the line menu remove a bookmark ([2e1c6f8](https://github.com/MyAppDesk/gitcito/commit/2e1c6f896d0771aa27b94c0704d2cd7a7faaf65c))
* opening a repo page must always open something ([561fcb0](https://github.com/MyAppDesk/gitcito/commit/561fcb02739a5d4ea2b7f7ab66430d6a71655266))
* replay launch output printed before the terminal mounts ([77ad838](https://github.com/MyAppDesk/gitcito/commit/77ad83851efde550a0f14d2519ae56b073fe6161))
* the problems counter says "not looked at yet", not "clean" ([2cd6a72](https://github.com/MyAppDesk/gitcito/commit/2cd6a72968054deb7eee6b1fb00dea37b83bd1b0))

## [3.30.1](https://github.com/MyAppDesk/gitcito/compare/v3.30.0...v3.30.1) (2026-08-26)


### Features

* enhance protected force push confirmation dialog ([3925a66](https://github.com/MyAppDesk/gitcito/commit/3925a66106022cd243b7425ae0c76359c9d4bb36))

## [3.30.0](https://github.com/MyAppDesk/gitcito/compare/v3.29.0...v3.30.0) (2026-08-25)


### Features

* add CLI features ([9b3a51b](https://github.com/MyAppDesk/gitcito/commit/9b3a51bae41aa0dd15b30a9662933a14ee9b09e0))

## [3.29.0](https://github.com/MyAppDesk/gitcito/compare/v3.28.0...v3.29.0) (2026-08-25)


### Features

* add .gitcito.json and repoConfig management ([d920be5](https://github.com/MyAppDesk/gitcito/commit/d920be5fee7aaa0ba0016dbb567e4c2936e098c5))

## [3.28.0](https://github.com/MyAppDesk/gitcito/compare/v3.27.1...v3.28.0) (2026-08-25)


### Features

* add private todos feature with multi-language support ([6ba9a4a](https://github.com/MyAppDesk/gitcito/commit/6ba9a4a1ea3c7edc6bae795a3de33a641ccc4634))
* add todos feature with status chip and modal ([6f275e4](https://github.com/MyAppDesk/gitcito/commit/6f275e40b00e1d5e0dd60c4fb5e13c0c6ade26c3))

## [3.27.1](https://github.com/MyAppDesk/gitcito/compare/v3.27.0...v3.27.1) (2026-08-25)


### Bug Fixes

* improve shell command execution for PATH resolution ([67cf117](https://github.com/MyAppDesk/gitcito/commit/67cf1174a9a0a3eaaee3bf00367bbbe8421e4a28))

## [3.27.0](https://github.com/MyAppDesk/gitcito/compare/v3.26.1...v3.27.0) (2026-08-25)


### Features

* add menu bar documentation in multiple languages ([7c53fa7](https://github.com/MyAppDesk/gitcito/commit/7c53fa731d01d38290159e4d7c6fa285d5ce580d))
* ask before opening pull requests, and report what happened ([89bfa44](https://github.com/MyAppDesk/gitcito/commit/89bfa449fe0df60dbc5602b0b9b68891cc3340ef))
* collapse a chain of pull requests into one row ([38bc57c](https://github.com/MyAppDesk/gitcito/commit/38bc57c4aacb87c120c3e0062a63619a9a905b2f))
* give a stack submit a screen of its own ([f6f2c04](https://github.com/MyAppDesk/gitcito/commit/f6f2c041ccbf719c6128f03fd3b6c7dd4fe46ebe))
* offer to push the branch a stack lands on ([6e3460f](https://github.com/MyAppDesk/gitcito/commit/6e3460f24cf8b045e390257b6ee08a76937ee963))
* read a pull-request stack the way GitHub draws it ([0964cc3](https://github.com/MyAppDesk/gitcito/commit/0964cc36e8785f1e3e6177316b6bce7f73ac3a81))
* rebuild the stack modal around pickers, arrows and mid-stack levels ([cc197cd](https://github.com/MyAppDesk/gitcito/commit/cc197cd11c8c1efa131f2b7bd4184ea628d1be56))
* register the chain as a native GitHub stack ([145afa5](https://github.com/MyAppDesk/gitcito/commit/145afa54bfc3eeb048d103097bf58ad56f63f5de))
* show which way a stacked pull request flows ([db8883d](https://github.com/MyAppDesk/gitcito/commit/db8883d842f72a14702692f6ef8bdef261ec0aac))


### Bug Fixes

* act on the stack the dialog is showing, not the one you stand on ([686be07](https://github.com/MyAppDesk/gitcito/commit/686be0786c7565e8c113625f366bd482def54d30))
* draw the stack route first, apply it once ([7c4f3b7](https://github.com/MyAppDesk/gitcito/commit/7c4f3b712512adb3c028a2c36c310f5d271f9866))
* ensure tasks always run in a subshell for isolation ([7e75e40](https://github.com/MyAppDesk/gitcito/commit/7e75e4008830f481e73eb245011fd801225ce07a))
* keep the stack on screen after applying a route ([ab6e838](https://github.com/MyAppDesk/gitcito/commit/ab6e838498159a436c9dec5b59a4b788dedd3228))
* offer a repair when a leftover lock blocks the repo ([65583c4](https://github.com/MyAppDesk/gitcito/commit/65583c4d5bf3d86da5b890aa43d7e2116682a90a))
* protected branches were empty everywhere they were never configured ([5978ae5](https://github.com/MyAppDesk/gitcito/commit/5978ae55f2b1663170446514b5b92cfc6e56ba0c))
* roll a conflicted route edit all the way back ([1350f51](https://github.com/MyAppDesk/gitcito/commit/1350f51c3a74de719d5ba97326943b9f080b92fc))
* say what GitHub refused, show submit progress, protect the trunk ([5462098](https://github.com/MyAppDesk/gitcito/commit/546209830b32a904f5d6bef5f083f089cf94baf5))
* show a stack when standing on the trunk, and spin a spinner ([8ec70db](https://github.com/MyAppDesk/gitcito/commit/8ec70dbd5b03a8a1b0aa629627fcec4277736467))

## [3.26.1](https://github.com/MyAppDesk/gitcito/compare/v3.26.0...v3.26.1) (2026-08-24)


### Features

* surface how long ago the repo last fetched ([3a09a8a](https://github.com/MyAppDesk/gitcito/commit/3a09a8abb381c705aa005c7b19cf7b20f986f13e))


### Bug Fixes

* stop the workspace painting over the fetch age ([20daede](https://github.com/MyAppDesk/gitcito/commit/20daedea9606b8be41f3ed3f422e26c246564257))

## [3.26.0](https://github.com/MyAppDesk/gitcito/compare/v3.25.0...v3.26.0) (2026-08-24)


### Features

* give fetch its own toolbar button ([1971f08](https://github.com/MyAppDesk/gitcito/commit/1971f08f8e57a14f1f25d35360dcc9c35b805372))
* offer the fix when a pull finds no tracking information ([cf94673](https://github.com/MyAppDesk/gitcito/commit/cf94673b32722d623b37c17cbe7ddc6375a20596))

## [3.25.0](https://github.com/MyAppDesk/gitcito/compare/v3.24.0...v3.25.0) (2026-08-24)

## [3.24.0](https://github.com/MyAppDesk/gitcito/compare/v3.23.0...v3.24.0) (2026-08-24)


### Features

* add graph focus modes to GraphView and SettingsPanel ([6dde908](https://github.com/MyAppDesk/gitcito/commit/6dde9086c034092cf934d4e0ed13bf84c88ef176))
* add star functionality for pinned branches in GraphView ([d21a2f9](https://github.com/MyAppDesk/gitcito/commit/d21a2f9d1cc23e9483dc6289ad37a186be5f8ee4))


### Bug Fixes

* prevent avatar nodes from lagging during column resizing ([1158d5f](https://github.com/MyAppDesk/gitcito/commit/1158d5f56b85ad40bada57e5bbb9bc4b46c3af5f))

## [3.23.0](https://github.com/MyAppDesk/gitcito/compare/v3.22.0...v3.23.0) (2026-08-24)

## [3.22.0](https://github.com/MyAppDesk/gitcito/compare/v3.21.1...v3.22.0) (2026-08-24)


### Features

* rename a branch from the graph and the palette ([4d15c80](https://github.com/MyAppDesk/gitcito/commit/4d15c80f336fbec72a408a50a8dcd348b3c46f3a))


### Bug Fixes

* go to the worktree that holds a branch instead of failing ([e2065d5](https://github.com/MyAppDesk/gitcito/commit/e2065d5e409ec35d7ebe94fc2a73ec6835527754))

## [3.21.1](https://github.com/MyAppDesk/gitcito/compare/v3.21.0...v3.21.1) (2026-08-23)


### Features

* implement mergeSecretStores to preserve credentials ([4f0ab09](https://github.com/MyAppDesk/gitcito/commit/4f0ab09484d9cf33f3aeb8119010c8edbb63ac9f))

## [3.21.0](https://github.com/MyAppDesk/gitcito/compare/v3.20.0...v3.21.0) (2026-08-22)


### Features

* implement draggable debug toolbar with portal rendering ([aeebd19](https://github.com/MyAppDesk/gitcito/commit/aeebd19d8f9d408ce6ee430ad4320a4b0ea10b79))


### Bug Fixes

* run shell tasks from tasks.json as full command lines ([0c38b60](https://github.com/MyAppDesk/gitcito/commit/0c38b609bfbf2a08365916c3facad956b1f8c167))

## [3.20.0](https://github.com/MyAppDesk/gitcito/compare/v3.19.0...v3.20.0) (2026-08-22)


### Features

* add CI checks popover with translations and styles ([62f7f34](https://github.com/MyAppDesk/gitcito/commit/62f7f3410a501da89901c7c7bd5800722f39d2ef))

## [3.19.0](https://github.com/MyAppDesk/gitcito/compare/v3.18.0...v3.19.0) (2026-08-21)


### Features

* add repository context menu, graph amend/undo/reset, and file path copy ([#12](https://github.com/MyAppDesk/gitcito/issues/12)) ([be619f2](https://github.com/MyAppDesk/gitcito/commit/be619f25f6402754a861eb03ab2f8f38491ef675))

## [3.18.0](https://github.com/MyAppDesk/gitcito/compare/v3.17.1...v3.18.0) (2026-08-21)


### Features

* add draggable functionality to debug toolbar ([f33f0c9](https://github.com/MyAppDesk/gitcito/commit/f33f0c9659be45716f6432c055f1dbcb02fca5af))
* enhance terminal title handling with OSC support ([38b01b0](https://github.com/MyAppDesk/gitcito/commit/38b01b06699dc22c63e6e9420be2345b0a8c1dfe))
* handle unreadable secrets and vault files gracefully ([5902e65](https://github.com/MyAppDesk/gitcito/commit/5902e653607256d484a8550f4e1353b85e33b491))


### Bug Fixes

* handle missing githubToken gracefully in repo store ([b268be6](https://github.com/MyAppDesk/gitcito/commit/b268be671e3b9c3d268835d2d9288e54a3e74117))

## [3.17.1](https://github.com/MyAppDesk/gitcito/compare/v3.17.0...v3.17.1) (2026-08-20)

## [3.17.0](https://github.com/MyAppDesk/gitcito/compare/v3.16.0...v3.17.0) (2026-08-20)


### Features

* add bundled textconv support for Word, Excel, and JSON ([1f69fb1](https://github.com/MyAppDesk/gitcito/commit/1f69fb18820d121c6b3040ca4e9a4e51340cbae1))
* add filter driver management and dry run functionality ([92f19e4](https://github.com/MyAppDesk/gitcito/commit/92f19e4143cecdfe498af2bc57abbae15cfed773))
* add GitLab support for pull request handling ([51ab11b](https://github.com/MyAppDesk/gitcito/commit/51ab11b07c2c1f7b4dcbb48ba23a06d9588a2cd9))
* add support for running workflows across multiple commits ([7ae89e9](https://github.com/MyAppDesk/gitcito/commit/7ae89e939908c34fad9666d976cf7af9c62527d2))
* enhance accessibility with ARIA roles and labels ([fe46298](https://github.com/MyAppDesk/gitcito/commit/fe46298a3a58ed10c62ef2ec3ef341a55c532480))
* enhance git notes handling and bundle structure ([914030f](https://github.com/MyAppDesk/gitcito/commit/914030fb864c8e1dcc7671e8cc6b4872a6999919))

## [3.16.0](https://github.com/MyAppDesk/gitcito/compare/v3.15.0...v3.16.0) (2026-08-20)


### Features

* add branch dropdown context actions ([#11](https://github.com/MyAppDesk/gitcito/issues/11)) ([49be7bd](https://github.com/MyAppDesk/gitcito/commit/49be7bd62bc497dae90bc4f2c54e3b2ad30f58c6))
* add context menus for PRs, issues, milestones, and releases ([ec4b99b](https://github.com/MyAppDesk/gitcito/commit/ec4b99b52478c5d09304204c8bcd67a93e6c46b0))


### Bug Fixes

* update landing page features and translations ([58057de](https://github.com/MyAppDesk/gitcito/commit/58057dedfb3fd65fab29488bd50425ebd21f45b4))


### Performance Improvements

* optimize memory usage with byte-bound LRU cache ([a053513](https://github.com/MyAppDesk/gitcito/commit/a053513c6ba40ab69ccba2c19c261deb3666fbb7))

## [3.15.0](https://github.com/MyAppDesk/gitcito/compare/v3.14.0...v3.15.0) (2026-08-19)


### Features

* add branch folder bulk delete and persistent sidebar state ([4760e56](https://github.com/MyAppDesk/gitcito/commit/4760e5651f03582308fde23ffd4b47d6b3651a03))
* add commit editing functionality with preview and apply ([6d682a3](https://github.com/MyAppDesk/gitcito/commit/6d682a3b6cd606459d8cb53253bb247bf224bf9a))
* add line wrapping and sync scrolling options in ConflictResolver ([60e605a](https://github.com/MyAppDesk/gitcito/commit/60e605a011802159e022f87b5934d3d014eeb28d))
* add opt-in local CI via act ([a28ad4b](https://github.com/MyAppDesk/gitcito/commit/a28ad4b433caa4c20029b1c9a1d49f4d0f5903d8))
* add safe file actions to repository chat ([#10](https://github.com/MyAppDesk/gitcito/issues/10)) ([f10221d](https://github.com/MyAppDesk/gitcito/commit/f10221daf6159f04ad99d7beaa80af11b089f80a))
* add stack PR planning and merging helpers ([009a1a9](https://github.com/MyAppDesk/gitcito/commit/009a1a9385a70a73208796453c550f89996702fd))
* add teammate radar feature for remote awareness ([551e468](https://github.com/MyAppDesk/gitcito/commit/551e468c4d360b395f3e184b492ff63dee8192c2))
* detect squash-merged stack bottoms via GitHub ([99c0dd9](https://github.com/MyAppDesk/gitcito/commit/99c0dd92145d44cbef15b85268fc520f7bbb5378))
* enhance subject display with hover effects ([43c40ba](https://github.com/MyAppDesk/gitcito/commit/43c40ba5f5fa616385e43e09757fcfa2cf4f3ebb))
* expand label on hover for graph reference badges ([35e592d](https://github.com/MyAppDesk/gitcito/commit/35e592d0391f59c6df2cf55eacf89ddd3c0b4621))
* extend multi-select with shift and arrow keys across panels ([617ca63](https://github.com/MyAppDesk/gitcito/commit/617ca63af60869a973a4bac3a52c96750d8c7124))
* implement snapshot management features in git service ([659bc99](https://github.com/MyAppDesk/gitcito/commit/659bc994f594b281ac0a90293b6a256f7b4d5ff6))
* improve playground repo setup and parallel execution ([d8137e2](https://github.com/MyAppDesk/gitcito/commit/d8137e24a3d69837592c4625019d2f0506748d68))
* pin local CI verdicts to commits on the graph ([d40375c](https://github.com/MyAppDesk/gitcito/commit/d40375cc573afe139970e32de7ac61e5776c1211))
* prune merged stack bottoms on submit ([9cd3e08](https://github.com/MyAppDesk/gitcito/commit/9cd3e08d683ed400353e2e10d85a29feed419090))
* restore commit files to the working tree and stash selected files ([8bef90d](https://github.com/MyAppDesk/gitcito/commit/8bef90d3f0912f4f02f2d5bb76e832de662b61a4))


### Bug Fixes

* prevent icons from shrinking in ref badge ([e6f8e84](https://github.com/MyAppDesk/gitcito/commit/e6f8e8491c0a1eb3aaec6e635f4286bb03e8f9e7))

## [3.14.0](https://github.com/MyAppDesk/gitcito/compare/v3.13.0...v3.14.0) (2026-08-18)


### Features

* add repo chat action strings across all locales ([e8f5795](https://github.com/MyAppDesk/gitcito/commit/e8f5795b95fddab8e3314a384c8cc2386514252e))

## [3.13.0](https://github.com/MyAppDesk/gitcito/compare/v3.12.0...v3.13.0) (2026-08-18)


### Features

* improves chat menu with preview and links ([fd23514](https://github.com/MyAppDesk/gitcito/commit/fd23514b9ae849717597b6a1eb3af151836e163e))

## [3.12.0](https://github.com/MyAppDesk/gitcito/compare/v3.11.0...v3.12.0) (2026-08-18)


### Features

* add launch input modal for user prompts ([321d9e2](https://github.com/MyAppDesk/gitcito/commit/321d9e25302a580f7a1255b0ddc21ffb5aca867e))

## [3.11.0](https://github.com/MyAppDesk/gitcito/compare/v3.10.0...v3.11.0) (2026-08-18)


### Features

* add support for running tasks and compound session management ([e8f5f30](https://github.com/MyAppDesk/gitcito/commit/e8f5f309676da2a0b69ebd08eae760d8f9f58aa8))

## [3.10.0](https://github.com/MyAppDesk/gitcito/compare/v3.9.0...v3.10.0) (2026-08-18)


### Features

* add close button for terminal panel ([637ee86](https://github.com/MyAppDesk/gitcito/commit/637ee866af4402ad516fdb554c9382f63fdb26f8))


### Bug Fixes

* handle npm command execution on Windows ([92dbfb8](https://github.com/MyAppDesk/gitcito/commit/92dbfb8600529f08903b961246943014778bb4f9))

## [3.9.0](https://github.com/MyAppDesk/gitcito/compare/v3.8.0...v3.9.0) (2026-08-18)


### Features

* add ahead checkout modal for local branches ([7008df5](https://github.com/MyAppDesk/gitcito/commit/7008df5fb383f99302e14ceba46770fb35737b97))
* add open-source licenses page and generation script ([121047b](https://github.com/MyAppDesk/gitcito/commit/121047be56a8943059d9054ae37fb2676457ecb6))
* crop a screenshot to a selector, and shoot the avatar mood ([b0cb14d](https://github.com/MyAppDesk/gitcito/commit/b0cb14dde4a72a11a530ef1e669070c0afa51675))
* draw generated avatars as blobatars with repo-state expressions ([e0526bf](https://github.com/MyAppDesk/gitcito/commit/e0526bfd1cd5966101527dec2ee09866c851ed73))
* fit the split diff to its pane, with wrap and linked-scroll toggles ([5911be2](https://github.com/MyAppDesk/gitcito/commit/5911be2f1607b69d21d9e973664b63cf35094495))


### Bug Fixes

* adjust button icon sizes for better alignment ([8e29088](https://github.com/MyAppDesk/gitcito/commit/8e29088fc8d6a2a2ecc0c3bee7dac6da2ff74b47))

## [3.8.0](https://github.com/MyAppDesk/gitcito/compare/v3.7.0...v3.8.0) (2026-08-16)


### Features

* add multiple AI accounts with live model lists ([a9ba77f](https://github.com/MyAppDesk/gitcito/commit/a9ba77f7250690cbbd5359673a09bdb44294e173))

## [3.7.0](https://github.com/MyAppDesk/gitcito/compare/v3.6.0...v3.7.0) (2026-08-16)


### Features

* add grounded repository chat and workspace shortcuts ([#9](https://github.com/MyAppDesk/gitcito/issues/9)) ([be3ef11](https://github.com/MyAppDesk/gitcito/commit/be3ef1185bce132c05aea5cc173087b6df364e50))

## [3.6.0](https://github.com/MyAppDesk/gitcito/compare/v3.5.0...v3.6.0) (2026-08-15)


### Features

* add additional languages and RTL support ([3018710](https://github.com/MyAppDesk/gitcito/commit/3018710989849b3a2162582dff9660dd23f01b75))

## [3.5.0](https://github.com/MyAppDesk/gitcito/compare/v3.4.0...v3.5.0) (2026-08-15)


### Features

* add attributes management UI and related functionality ([6ecb7a7](https://github.com/MyAppDesk/gitcito/commit/6ecb7a7d66c9c0799eead9fdfd146ecfa86d8edc))
* add clean preview and clean functionality for untracked files ([efb204c](https://github.com/MyAppDesk/gitcito/commit/efb204c3ac93fc3da34e351fcc7bb1b09df87965))
* add credential management for git helpers ([3d2670e](https://github.com/MyAppDesk/gitcito/commit/3d2670e9920d91eba8d5edf80191cefc92617142))
* add git replace functionality with UI support ([95e4fac](https://github.com/MyAppDesk/gitcito/commit/95e4fac2dc2c595d2dddec4f3f679dce920611e3))
* add merge options modal and conflict commit history ([18524ac](https://github.com/MyAppDesk/gitcito/commit/18524acb6a3295c260ef251d97f5f3e47953dafe))
* add object explorer for git objects and refs ([a4fbdf8](https://github.com/MyAppDesk/gitcito/commit/a4fbdf86825b47a31e68996b55aa5b23f34c4b8c))
* add repository maintenance features and UI ([f3cde30](https://github.com/MyAppDesk/gitcito/commit/f3cde303e298fd6f47ea757a44c0d810843aefbb))
* add support for git bisect run with output streaming ([f7ba3c1](https://github.com/MyAppDesk/gitcito/commit/f7ba3c10a0df4a225bdbab00fa7253a2ef7c2013))
* enhance toolbar with grouped tools and new icons ([ebaeaeb](https://github.com/MyAppDesk/gitcito/commit/ebaeaeb9dc57d93cbde1b79a0ff054eb8b95fb5f))
* implement bundle and archive functionalities in git service ([5ad01f4](https://github.com/MyAppDesk/gitcito/commit/5ad01f46d9c346e98f0c9e0d6661982ec487ea01))

## [3.4.0](https://github.com/MyAppDesk/gitcito/compare/v3.3.0...v3.4.0) (2026-08-15)


### Features

* add advanced options for git clone including branches ([7869b95](https://github.com/MyAppDesk/gitcito/commit/7869b95cceb8c711c5406593448a1713cda0974c))
* add commit notes feature to annotate pushed commits ([5a7de0b](https://github.com/MyAppDesk/gitcito/commit/5a7de0b0f6946e0cc0ed80fa09544234c76bd21f))
* add external diff and merge tool integration ([00a95fe](https://github.com/MyAppDesk/gitcito/commit/00a95fe3c09584caaf8e3971822d8e74c263f0bd))
* add external editor integration for improved workflow ([6ec4cfa](https://github.com/MyAppDesk/gitcito/commit/6ec4cfa7ca973497334baff2270dfb681cd4bc71))
* add gitflow support with modal and commands ([8d3a8cb](https://github.com/MyAppDesk/gitcito/commit/8d3a8cba354ff580dab564d73229a17c0903a2c7))
* add history purge functionality for sensitive data ([77993d3](https://github.com/MyAppDesk/gitcito/commit/77993d301d21aaa3762eed07d2f06a1d987e2828))
* add SSH key management functionality ([0f1bcfe](https://github.com/MyAppDesk/gitcito/commit/0f1bcfe21ff2e500fb268412291ca96d41794d1c))
* add subtree management functionality ([e1475ed](https://github.com/MyAppDesk/gitcito/commit/e1475edb8020292ce8e0aa1f9e21f98e461344d3))
* add support for git rerere to manage conflict resolutions ([1dbcc00](https://github.com/MyAppDesk/gitcito/commit/1dbcc00c0deda1c18a41e32ca58d72e99451cadb))
* add support for pushing to multiple remotes ([14119b6](https://github.com/MyAppDesk/gitcito/commit/14119b6796a7e4c1926b6260c4a4d3002739c761))
* implement drag-and-drop for branch management ([a788c5e](https://github.com/MyAppDesk/gitcito/commit/a788c5e6b11ba8b65cde6d52125badde5df05dda))

## [3.3.0](https://github.com/MyAppDesk/gitcito/compare/v3.2.2...v3.3.0) (2026-08-14)


### Features

* add tab and settings keyboard shortcuts ([#8](https://github.com/MyAppDesk/gitcito/issues/8)) ([1eb7d27](https://github.com/MyAppDesk/gitcito/commit/1eb7d271599fd015470e3a246818441a427a5359))


### Bug Fixes

* improve tab closing behavior with shortcuts ([c5536b1](https://github.com/MyAppDesk/gitcito/commit/c5536b15e7628b95aed7a5bca0c6b03f934366a0))

## [3.2.2](https://github.com/MyAppDesk/gitcito/compare/v3.2.1...v3.2.2) (2026-08-14)


### Bug Fixes

* retrieve active profile AI API key ([54a7135](https://github.com/MyAppDesk/gitcito/commit/54a7135212c8734d0d6c958a1dcdd5af196f406d))

## [3.2.1](https://github.com/MyAppDesk/gitcito/compare/v3.2.0...v3.2.1) (2026-08-14)

## [3.2.0](https://github.com/MyAppDesk/gitcito/compare/v3.1.1...v3.2.0) (2026-08-13)


### Features

* add PR preview functionality with resolve and preview methods ([2482170](https://github.com/MyAppDesk/gitcito/commit/24821706ff477489fdbe764842297ecb7d0dc6f6))
* add repository and tab-switching keyboard shortcuts ([#7](https://github.com/MyAppDesk/gitcito/issues/7)) ([5c03dfc](https://github.com/MyAppDesk/gitcito/commit/5c03dfc41dfdc39451cb4ca9661aa09b82900060))

## [3.1.1](https://github.com/MyAppDesk/gitcito/compare/v3.1.0...v3.1.1) (2026-08-13)


### Bug Fixes

* reset lastPoint on mouse leave to avoid stale coordinates ([fb3c6e1](https://github.com/MyAppDesk/gitcito/commit/fb3c6e1b516d143eac9789fdab81676aff4f8430))

## [3.1.0](https://github.com/MyAppDesk/gitcito/compare/v3.0.2...v3.1.0) (2026-08-13)


### Bug Fixes

* allow file media in markdown rendering for packaged app ([5502f3d](https://github.com/MyAppDesk/gitcito/commit/5502f3de1c83e3d0c8cf201a46f8b28511a192e3))

## [3.0.2](https://github.com/MyAppDesk/gitcito/compare/v3.0.1...v3.0.2) (2026-08-13)


### Bug Fixes

* set initial state of open to false in SemanticSummary ([7470537](https://github.com/MyAppDesk/gitcito/commit/747053780157215036339e4f55b2bb598a91fcc0))

## [3.0.1](https://github.com/MyAppDesk/gitcito/compare/v3.0.0...v3.0.1) (2026-08-13)


### Bug Fixes

* dismiss mission control on tab actions ([75abb71](https://github.com/MyAppDesk/gitcito/commit/75abb719af6acbf01002001170fd7c6fe5900e99))

## [3.0.0](https://github.com/MyAppDesk/gitcito/compare/v2.12.0...v3.0.0) (2026-08-13)


### Features

* add Conflict Radar to visualize merge conflicts ([21d3bea](https://github.com/MyAppDesk/gitcito/commit/21d3bea42c3fb0de3bfcfddaf115f308a7a75155))
* add GitHub Pages workflow and site generation script ([8708c74](https://github.com/MyAppDesk/gitcito/commit/8708c748a1cf1e0eda2f366b3e901944a3d33a25))
* add i18n commands and hooks for locale management ([cf5cb40](https://github.com/MyAppDesk/gitcito/commit/cf5cb40833d2ea9228565e94454f405c3e4362ef))
* add Mission Control panel and integrate with Command Palette ([ec8c2a0](https://github.com/MyAppDesk/gitcito/commit/ec8c2a0f4afcbf07caae916c27e1f0a659d4031c))
* add range-diff feature to compare commit changes ([9fc519f](https://github.com/MyAppDesk/gitcito/commit/9fc519f6a5c78f0e42f4b7c80c7cc6975649c21e))
* add semantic-diff script and update .gitignore ([339a240](https://github.com/MyAppDesk/gitcito/commit/339a2409a06f83b01ae53ab9143b82d501a059d2))
* add Time Machine feature for browsing commit history ([9b9b625](https://github.com/MyAppDesk/gitcito/commit/9b9b625457d945b09baf429f69f01406fde04048))
* add timelapseData for visualizing commit history ([bdd6b81](https://github.com/MyAppDesk/gitcito/commit/bdd6b814f2fa24ee05c5f9d3d360a11ae6b6a6d9))
* implement absorb feature for staged review fixes ([e7dac6d](https://github.com/MyAppDesk/gitcito/commit/e7dac6d0d315a13308e6828877b1ccacb2056a7e))


### Bug Fixes

* update documentation for linting and verification process ([f77d6ac](https://github.com/MyAppDesk/gitcito/commit/f77d6accb19ff50df883a9a1864cfed13fe01a84))

## [2.12.0](https://github.com/MyAppDesk/gitcito/compare/v2.11.0...v2.12.0) (2026-08-13)


### Features

* add file navigation with keyboard support for file lists ([cae0de2](https://github.com/MyAppDesk/gitcito/commit/cae0de26564c8cc0b8b85c2baf9ce78747063a9a))
* add host-remotes scenario for credential resolution ([efb5abb](https://github.com/MyAppDesk/gitcito/commit/efb5abb8d76cfeece6e52121ef49803b49746bfd))
* add line-level search for file and commit contents ([ae9a2a7](https://github.com/MyAppDesk/gitcito/commit/ae9a2a733865e596b618d218affe1f8060485844))

## [2.11.0](https://github.com/MyAppDesk/gitcito/compare/v2.10.0...v2.11.0) (2026-08-13)


### Features

* add AI review feature with grounded findings ([2fd4c7b](https://github.com/MyAppDesk/gitcito/commit/2fd4c7bc8d17ae85b86303cc71d0444013bd2fce))
* add hover-to-explain feature for code identifiers ([8ea6b1a](https://github.com/MyAppDesk/gitcito/commit/8ea6b1a633e4c767b0ca063edc9a2738688a7c2d))
* add nested folders support for group tabs with repos ([742d6e2](https://github.com/MyAppDesk/gitcito/commit/742d6e24dde2eeefdcbf36cbc830cea24be9e4be))
* add wiki generation functionality and related handlers ([8470268](https://github.com/MyAppDesk/gitcito/commit/8470268e67b045e36d36e6171d6327903eb3df97))
* enhance conflict resolver with detailed navigation features ([ef190e0](https://github.com/MyAppDesk/gitcito/commit/ef190e0677ee05a86adfe70bbaaf20eda4812cdb))
* expand hover explanations in place, and let the card be pinned ([d76be10](https://github.com/MyAppDesk/gitcito/commit/d76be10f3dae746635f3de7eac78707bbe0ee19f))
* export the generated wiki into the repo as Markdown ([79adce8](https://github.com/MyAppDesk/gitcito/commit/79adce85d1d5df6889af1d0c840681c449499236))
* implement encrypted storage for profile credentials ([7504c7e](https://github.com/MyAppDesk/gitcito/commit/7504c7e27cf5a6c1c79769b23cc9c0bb4f21baae))


### Bug Fixes

* make Insights hotspots open the file they name ([cd7d38b](https://github.com/MyAppDesk/gitcito/commit/cd7d38ba341ff0ad94fa3104c85ee4490db16df0))
* silence drag & drop tracing by default ([78cdce0](https://github.com/MyAppDesk/gitcito/commit/78cdce0106352b3a40a7d3a2f0b4715a936d280a))

## [2.10.0](https://github.com/MyAppDesk/gitcito/compare/v2.9.0...v2.10.0) (2026-08-12)


### Features

* add folder staging and unstaging functionality ([c831f93](https://github.com/MyAppDesk/gitcito/commit/c831f936bc034bf6e0d2c608d2569007b08b1800))

## [2.9.0](https://github.com/MyAppDesk/gitcito/compare/v2.8.0...v2.9.0) (2026-08-11)


### Features

* add pinned branches to sidebar ([#6](https://github.com/MyAppDesk/gitcito/issues/6)) ([265d1e8](https://github.com/MyAppDesk/gitcito/commit/265d1e847e4c539f4b5589e9f5a71a8c4ea8d5c8))


### Bug Fixes

* prevent overwriting user data in development mode ([1689321](https://github.com/MyAppDesk/gitcito/commit/1689321ffa67f7e32ec790d2e1c3f3a70fa89a39))

## [2.8.0](https://github.com/MyAppDesk/gitcito/compare/v2.7.0...v2.8.0) (2026-08-06)


### Features

* add dev environment seeding and launch configurations ([aef20e2](https://github.com/MyAppDesk/gitcito/commit/aef20e22754b3b9af99751f41805bf9d3788256d))
* add scenario for newer branch merge behavior ([36ce504](https://github.com/MyAppDesk/gitcito/commit/36ce50401ab92c260fad8af47d40d00e4e6b2725))

## [2.7.0](https://github.com/MyAppDesk/gitcito/compare/v2.6.0...v2.7.0) (2026-08-01)


### Features

* add drag and drop functionality to reorder workspaces ([356383f](https://github.com/MyAppDesk/gitcito/commit/356383f33f16f510d301356927d82cee832208e3))

## [2.6.0](https://github.com/MyAppDesk/gitcito/compare/v2.5.0...v2.6.0) (2026-08-01)


### Features

* add sidebar toggle for left and right docked positions ([5fcc56a](https://github.com/MyAppDesk/gitcito/commit/5fcc56a409f9bf2d8447d1148d9d09140672be7a))

## [2.5.0](https://github.com/MyAppDesk/gitcito/compare/v2.4.0...v2.5.0) (2026-07-28)


### Features

* implement drag & drop functionality for files and folders ([d6c24a7](https://github.com/MyAppDesk/gitcito/commit/d6c24a79044b1e53e7d05d2d4330b1e45f032af6))

## [2.4.0](https://github.com/MyAppDesk/gitcito/compare/v2.3.0...v2.4.0) (2026-07-22)


### Features

* add tree-badges for collapsed folders in Files tab ([443d81e](https://github.com/MyAppDesk/gitcito/commit/443d81e902452dd9b38aae3d2d414824fa50a718))
* add workspace-share scenario for multi-section .gitcito ([d34786f](https://github.com/MyAppDesk/gitcito/commit/d34786f667334f3ec5443fed14f26297bce63ff3))

## [2.3.0](https://github.com/MyAppDesk/gitcito/compare/v2.2.0...v2.3.0) (2026-07-12)


### Features

* implement secure-share for encrypted .gitcito bundles ([d2007a8](https://github.com/MyAppDesk/gitcito/commit/d2007a853973ccb7a1a0db92bb3f1eb6f4263efc))

## [2.2.0](https://github.com/MyAppDesk/gitcito/compare/v2.1.0...v2.2.0) (2026-07-11)


### Features

* add sidebar toggle functionality and animations ([838ee9d](https://github.com/MyAppDesk/gitcito/commit/838ee9dc305168ffaba7ffbf42c0fe4b168dfc74))

## [2.1.0](https://github.com/MyAppDesk/gitcito/compare/v2.0.1...v2.1.0) (2026-07-09)


### Features

* add configurable workspace layout with terminal and sidebar ([ecb1ecc](https://github.com/MyAppDesk/gitcito/commit/ecb1ecc94dd456ef1621d9d719967b5607b399e6))
* remember terminal pane visibility per repo/tab ([3c040d4](https://github.com/MyAppDesk/gitcito/commit/3c040d435771b92a65a7d953f4b00933466b9076))

## [2.0.1](https://github.com/MyAppDesk/gitcito/compare/v2.0.0...v2.0.1) (2026-07-09)


### Features

* add submenu support to context menu for better navigation ([0832b5e](https://github.com/MyAppDesk/gitcito/commit/0832b5ef6c53e103873c6fe5565d3c3c433fb4b8))
* enhance drag-and-drop functionality for tabs and repos ([c426a30](https://github.com/MyAppDesk/gitcito/commit/c426a30a0e71a0095d270f77da4e38712db73719))

## [2.0.0](https://github.com/MyAppDesk/gitcito/compare/v1.25.0...v2.0.0) (2026-07-09)


### Features

* add filesToPush method to identify files for publishing ([63acfb8](https://github.com/MyAppDesk/gitcito/commit/63acfb87e45767d8ec852a5d2a51ce7b39153c85))
* add open with menu items to commit and stash details ([87bf251](https://github.com/MyAppDesk/gitcito/commit/87bf2512c09c12e68f383c8df0fdd450c958fc25))
* add workspaces feature to settings panel ([359653e](https://github.com/MyAppDesk/gitcito/commit/359653e37a69c859a98bab77a74263f56b234377))
* group aggregate ahead/behind badge and quick fetch-all button ([b3299b6](https://github.com/MyAppDesk/gitcito/commit/b3299b6e0ddb2ace19a051d704a9850203c15349))
* jump to any open repo from the command palette ([7dde77f](https://github.com/MyAppDesk/gitcito/commit/7dde77f615146391db510c6b04acb2f30e30ae30))
* translate workspace UI strings (en/es) ([613c36a](https://github.com/MyAppDesk/gitcito/commit/613c36a61078c62ddd2daf477efd6f987e78bcec))
* workspaces, saveable tab layouts you can switch between ([bedd516](https://github.com/MyAppDesk/gitcito/commit/bedd516a3479b80e9f4c4acb2cf0e5b7ba463cff))


### Bug Fixes

* improve screenshot capture reliability with retries ([4146d00](https://github.com/MyAppDesk/gitcito/commit/4146d00d1d4cf3fc8f973bbfb8342ef3667bde86))

## [1.25.0](https://github.com/MyAppDesk/gitcito/compare/v1.24.2...v1.25.0) (2026-07-09)


### Performance Improvements

* implement LRU caching and read/write locks for git operations ([ecdc2ae](https://github.com/MyAppDesk/gitcito/commit/ecdc2aefdc6bf6939da96e778bd12d5b95b91795))

## [1.24.2](https://github.com/MyAppDesk/gitcito/compare/v1.24.1...v1.24.2) (2026-07-06)

## [1.24.1](https://github.com/MyAppDesk/gitcito/compare/v1.24.0...v1.24.1) (2026-07-05)

## [1.24.0](https://github.com/MyAppDesk/gitcito/compare/v1.23.2...v1.24.0) (2026-07-04)


### Features

* add support for pptx file previews in the renderer ([5401e34](https://github.com/MyAppDesk/gitcito/commit/5401e34232ea3e796afae874017e466135dfbdd3))

## [1.23.2](https://github.com/MyAppDesk/gitcito/compare/v1.23.1...v1.23.2) (2026-07-04)


### Bug Fixes

* handle detached HEAD in graph visualization ([7fa0b69](https://github.com/MyAppDesk/gitcito/commit/7fa0b6916ecabf55d4db6ed15afbb9a19c1f6f84))

## [1.23.1](https://github.com/MyAppDesk/gitcito/compare/v1.23.0...v1.23.1) (2026-07-04)


### Features

* add headTipHash to layoutGraph for better branch display ([78ddbeb](https://github.com/MyAppDesk/gitcito/commit/78ddbebfedc9c46e3b1c2fc4c4626e03a680c22d))

## [1.23.0](https://github.com/MyAppDesk/gitcito/compare/v1.22.0...v1.23.0) (2026-07-03)


### Bug Fixes

* set terminal container background to match theme ([018822a](https://github.com/MyAppDesk/gitcito/commit/018822ae1e86ae62731f566b74e95186fb8a916a))

## [1.22.0](https://github.com/MyAppDesk/gitcito/compare/v1.21.1...v1.22.0) (2026-07-03)


### Features

* add stash layout option (full / simple / minimal) ([23da515](https://github.com/MyAppDesk/gitcito/commit/23da515766ed0cea7cbcb4796806a675e575e407))
* redesign stash provenance and rails ([3e6e449](https://github.com/MyAppDesk/gitcito/commit/3e6e44977f575fdaae86647088b3b5029982f934))

## [1.21.1](https://github.com/MyAppDesk/gitcito/compare/v1.21.0...v1.21.1) (2026-07-03)


### Bug Fixes

* adds org to ADO Integration ([4478db6](https://github.com/MyAppDesk/gitcito/commit/4478db6ce7290a98ff3cb9b9c4090734cdba2738))

## [1.21.0](https://github.com/MyAppDesk/gitcito/compare/v1.20.0...v1.21.0) (2026-07-03)


### Features

* add fetchConnectedAccount function for user info retrieval ([d822599](https://github.com/MyAppDesk/gitcito/commit/d822599e4165988077ac7ab247a5975775c8959c))

## [1.20.0](https://github.com/MyAppDesk/gitcito/compare/v1.19.4...v1.20.0) (2026-07-03)


### Features

* enhance gitcito CLI with name and group options ([e43c16d](https://github.com/MyAppDesk/gitcito/commit/e43c16d914bdeb9553b567b8a0f52a534e9af18f))

## [1.19.4](https://github.com/MyAppDesk/gitcito/compare/v1.19.3...v1.19.4) (2026-07-03)


### Features

* add CLI support for gitcito with installation and handling ([f5e7694](https://github.com/MyAppDesk/gitcito/commit/f5e769482695664cac407637442c5566373a49a2))

## [1.19.3](https://github.com/MyAppDesk/gitcito/compare/v1.19.2...v1.19.3) (2026-07-02)


### Features

* add initHere method for initializing existing repos ([0be95a9](https://github.com/MyAppDesk/gitcito/commit/0be95a954a7c33d8b6531bd9b1b5bc47dee91565))

## [1.19.2](https://github.com/MyAppDesk/gitcito/compare/v1.19.1...v1.19.2) (2026-07-02)

## [1.19.1](https://github.com/MyAppDesk/gitcito/compare/v1.19.0...v1.19.1) (2026-07-02)


### Features

* adds copy folder path option ([d4c2876](https://github.com/MyAppDesk/gitcito/commit/d4c2876c9c334e31cb06a86b9fb1a31b36baf773))
* copy branch name, folder, and file options ([9af1a24](https://github.com/MyAppDesk/gitcito/commit/9af1a245f771b72c67a1a7f76eb07e901e0a0400))


### Bug Fixes

* stashes with local changed warning ([c60bc56](https://github.com/MyAppDesk/gitcito/commit/c60bc5649b0642e4f23336c74ff6454d6ef4d009))

## [1.19.0](https://github.com/MyAppDesk/gitcito/compare/v1.18.0...v1.19.0) (2026-07-01)


### Features

* add copy SHA functionality to commit details and graph view ([3074d2c](https://github.com/MyAppDesk/gitcito/commit/3074d2c8cfab46258b2983837d057c88b1b77631))
* enhance commit details with co-authors and refs display ([607ec95](https://github.com/MyAppDesk/gitcito/commit/607ec95fd7da5c23c2c9f1a2900247b414b7f00f))

## [1.18.0](https://github.com/MyAppDesk/gitcito/compare/v1.17.0...v1.18.0) (2026-07-01)


### Features

* add 'Open With' functionality for files and folders ([4e0ac7f](https://github.com/MyAppDesk/gitcito/commit/4e0ac7f2c334f0a755836f180119cd4b1f2a5a8d))
* add drag-and-drop functionality for merging terminal groups ([3026fa0](https://github.com/MyAppDesk/gitcito/commit/3026fa0a25b2856dd88c88c6aec0cb014f79850f))

## [1.17.0](https://github.com/MyAppDesk/gitcito/compare/v1.16.2...v1.17.0) (2026-07-01)


### Features

* add bug report button and functionality ([7d70150](https://github.com/MyAppDesk/gitcito/commit/7d701501e0c53bbb11738e4a254bc674f9672941))
* add commitBranches method to retrieve branches for a commit ([2931e2b](https://github.com/MyAppDesk/gitcito/commit/2931e2b7bae1f7326f235c10f7c7bbd50324f034))
* add remote parameter to checkoutRemote functionality ([4627dc6](https://github.com/MyAppDesk/gitcito/commit/4627dc6907e29c2e09a5ad2ef023af197935bd9e))
* enhance commit branches and tags display in UI ([88e9536](https://github.com/MyAppDesk/gitcito/commit/88e953627b9ce2fcba5f523157324bbb7aac4530))


### Bug Fixes

* update sidebar remote title to use original name ([67d8256](https://github.com/MyAppDesk/gitcito/commit/67d8256eb1ec25e30f6f01515536f133b35ebb58))

## [1.16.2](https://github.com/MyAppDesk/gitcito/compare/v1.16.1...v1.16.2) (2026-06-30)


### Bug Fixes

* handle deletion of stale remote tracking branches ([a45efcd](https://github.com/MyAppDesk/gitcito/commit/a45efcd240a33d1f3aa8ac6a95a335101478279b))

## [1.16.1](https://github.com/MyAppDesk/gitcito/compare/v1.16.0...v1.16.1) (2026-06-30)


### Bug Fixes

* improve styling for GraphView component and popup ([afc63f4](https://github.com/MyAppDesk/gitcito/commit/afc63f4d0100d14dc7a3ea94119e6865d51b8ff9))

## [1.16.0](https://github.com/MyAppDesk/gitcito/compare/v1.15.1...v1.16.0) (2026-06-30)


### Features

* add compact mode for graph view with dot representation ([459122e](https://github.com/MyAppDesk/gitcito/commit/459122ea31e902b3899381a764825692fa51be8a))
* add per-repository layout overrides for graph and sidebar ([a3b1389](https://github.com/MyAppDesk/gitcito/commit/a3b1389a473af15690577974969bbedb15e7ce25))
* add warn on close setting for repository tabs ([b461ece](https://github.com/MyAppDesk/gitcito/commit/b461eceb9d719e6783a5221304d7dd638670be94))

## [1.15.1](https://github.com/MyAppDesk/gitcito/compare/v1.15.0...v1.15.1) (2026-06-29)


### Features

* add empty-repo scenario with staged files for WIP demo ([a1a81de](https://github.com/MyAppDesk/gitcito/commit/a1a81de3c7aa326a1fcdc556d84334dfaffbceaf))

## [1.15.0](https://github.com/MyAppDesk/gitcito/compare/v1.14.0...v1.15.0) (2026-06-28)


### Features

* enhance launch.json with interactive input prompts and background tasks ([b31a0bf](https://github.com/MyAppDesk/gitcito/commit/b31a0bfa4b2cb55412c34b8b19b95b5232d6f1bb))
* support compound launch configurations in VS Code ([b271fca](https://github.com/MyAppDesk/gitcito/commit/b271fca050f2c844b729bfa77a5d74a37f4622d5))


### Bug Fixes

* update README for launch.json settings navigation ([c386c3b](https://github.com/MyAppDesk/gitcito/commit/c386c3b859e2424d814addb7e229b458a7af55be))

## [1.14.0](https://github.com/MyAppDesk/gitcito/compare/v1.13.0...v1.14.0) (2026-06-26)


### Features

* add LAUNCH picker for .vscode/launch.json configurations ([915ba0e](https://github.com/MyAppDesk/gitcito/commit/915ba0e55de16aabe3b69663d4d94866d29393b7))

## [1.13.0](https://github.com/MyAppDesk/gitcito/compare/v1.12.1...v1.13.0) (2026-06-26)


### Features

* add advanced commit style options in composer ([fab5497](https://github.com/MyAppDesk/gitcito/commit/fab5497f3f5a6efc37f727d6587dad5480f09d3d))
* add GitHub check for PR detail and issue creation ([a09d36e](https://github.com/MyAppDesk/gitcito/commit/a09d36e64ffd5b6953391973070ff33e77b00528))
* add GitHub-specific features to GraphView and Sidebar ([e25fc23](https://github.com/MyAppDesk/gitcito/commit/e25fc232cae2d531cacfe851b71b62185e5b6622))


### Bug Fixes

* resolve 'No changes to display' bug in commitFileDiff ([ab2ab2f](https://github.com/MyAppDesk/gitcito/commit/ab2ab2ff4eafcee4bf69c62589172a589470bd0f))

## [1.12.1](https://github.com/MyAppDesk/gitcito/compare/v1.12.0...v1.12.1) (2026-06-25)


### Features

* add silent recheck for updater to prevent UI flicker ([6d54017](https://github.com/MyAppDesk/gitcito/commit/6d54017f780d82d698abd18bcafcb30356503adc))

## [1.12.0](https://github.com/MyAppDesk/gitcito/compare/v1.11.2...v1.12.0) (2026-06-25)


### Features

* add merge, rebase, and reset options in GraphView ([58fffd0](https://github.com/MyAppDesk/gitcito/commit/58fffd03a2d99b8a6b0f03785b8dcbafdac7de86))
* add missing i18n ([773b709](https://github.com/MyAppDesk/gitcito/commit/773b709a02e67353b32ffdc3f4a58f1cd49178bd))

## [1.11.2](https://github.com/MyAppDesk/gitcito/compare/v1.11.1...v1.11.2) (2026-06-24)


### Features

* add file path handling for drag-and-drop in terminal ([645d64e](https://github.com/MyAppDesk/gitcito/commit/645d64e6fc72d124e0cd8a133db1a35647bc293f))

## [1.11.1](https://github.com/MyAppDesk/gitcito/compare/v1.11.0...v1.11.1) (2026-06-23)


### Features

* enhance branch grouping with tags and remote support ([c2d9d2d](https://github.com/MyAppDesk/gitcito/commit/c2d9d2d619be2f8aa2e5596743b4929eee048f12))

## [1.11.0](https://github.com/MyAppDesk/gitcito/compare/v1.10.0...v1.11.0) (2026-06-23)


### Features

* add branch grouping by prefix setting and functionality ([2be8ad1](https://github.com/MyAppDesk/gitcito/commit/2be8ad15a2e300233e1ded0ff5e31d4e1170bf6d))

## [1.10.0](https://github.com/MyAppDesk/gitcito/compare/v1.9.0...v1.10.0) (2026-06-23)


### Features

* add customizable graph style settings with live preview ([29df173](https://github.com/MyAppDesk/gitcito/commit/29df17322b90cc0c287bc7bef157dbae7e32ef4d))
* enhance stash node visualization in GraphView ([13ec500](https://github.com/MyAppDesk/gitcito/commit/13ec500217cd1e1e5586f622555b538729cffad1))

## [1.9.0](https://github.com/MyAppDesk/gitcito/compare/v1.8.0...v1.9.0) (2026-06-23)


### Features

* add diverged checkout handling with user dialog ([6876088](https://github.com/MyAppDesk/gitcito/commit/68760885986dfae7ca0f730e5c72eebfa2122694))
* add loading indicators for toolbar operations ([f18d97f](https://github.com/MyAppDesk/gitcito/commit/f18d97fa4d5532fea242c4f5cfeb918d5ff6c5c7))
* add profile selection for cloned repositories ([64e7328](https://github.com/MyAppDesk/gitcito/commit/64e732854fcc87b648cfbb0360152b3956a61bea))
* auto-switch active profile based on active repo ([5fa03e1](https://github.com/MyAppDesk/gitcito/commit/5fa03e13400d289f098c9145ac2d30914041981a))


### Bug Fixes

* profile switching error ([9c05b57](https://github.com/MyAppDesk/gitcito/commit/9c05b57f4464dc27f01405d8ef46c5920846e479))

## [1.8.0](https://github.com/MyAppDesk/gitcito/compare/v1.7.0...v1.8.0) (2026-06-22)


### Features

* add clone progress tracking and UI updates ([e992704](https://github.com/MyAppDesk/gitcito/commit/e992704406a16cfe96dfff6424a61d7ad7a171b6))

## [1.7.0](https://github.com/MyAppDesk/gitcito/compare/v1.6.0...v1.7.0) (2026-06-22)


### Features

* add --autostash option to git merge and pull commands ([1943f2b](https://github.com/MyAppDesk/gitcito/commit/1943f2b312783c4062f26a8efc273af74b26b7d5))
* add auto-stash functionality for git operations ([4feda48](https://github.com/MyAppDesk/gitcito/commit/4feda48cfcde381b123031e6853d62f57ad67086))
* add terminal naming with auto and manual options ([6b5e1b1](https://github.com/MyAppDesk/gitcito/commit/6b5e1b1a943539b21a20ac64f6e875233f475abe))
* implement stable numbering for terminal groups ([987c29e](https://github.com/MyAppDesk/gitcito/commit/987c29e802cfd9c1a22b3524119e730d4a0acdee))


### Bug Fixes

* improve stash handling and layout in GraphView ([1753d40](https://github.com/MyAppDesk/gitcito/commit/1753d403ee5b2dd4d0356c2116881238a6e8c91d))

## [1.6.0](https://github.com/MyAppDesk/gitcito/compare/v1.5.0...v1.6.0) (2026-06-22)


### Features

* add bulk import of secrets from pasted .env file ([ff4675c](https://github.com/MyAppDesk/gitcito/commit/ff4675c06738649bf5389860b368227e46dad06e))

## [1.5.0](https://github.com/MyAppDesk/gitcito/compare/v1.4.0...v1.5.0) (2026-06-22)


### Features

* add info handlers and UI for repository metadata management ([8872148](https://github.com/MyAppDesk/gitcito/commit/887214816175efb929129229dc8114eb9342ae27))

## [1.4.0](https://github.com/MyAppDesk/gitcito/compare/v1.3.0...v1.4.0) (2026-06-22)


### Features

* add support for stash, discard, branch, checkout, and tag actions ([0e2f377](https://github.com/MyAppDesk/gitcito/commit/0e2f3778a45188606b676496f7eaf168bf1a43b7))

## [1.3.0](https://github.com/MyAppDesk/gitcito/compare/v1.2.0...v1.3.0) (2026-06-22)


### Features

* add changelog stepper for browsing releases ([1cb6043](https://github.com/MyAppDesk/gitcito/commit/1cb60430c83474ca6c6a2fe7106760499d2e5181))

## [1.2.0](https://github.com/MyAppDesk/gitcito/compare/v1.1.1...v1.2.0) (2026-06-22)


### Features

* add fixPath function to restore full PATH for GUI apps ([a6e103a](https://github.com/MyAppDesk/gitcito/commit/a6e103acbf6894ce5396e36f8a33f97342b4500a))
* enhance onboarding wizard with keyboard navigation ([d7a5197](https://github.com/MyAppDesk/gitcito/commit/d7a51971d4de8255e4111b9759bacadb52453d38))

## [1.1.1](https://github.com/MyAppDesk/gitcito/compare/v1.1.0...v1.1.1) (2026-06-22)


### Chores

* exercise the in-app auto-update flow end to end — no functional changes.


## [1.1.0](https://github.com/MyAppDesk/gitcito/compare/v1.0.0...v1.1.0) (2026-06-22)


### Features

* **in-app auto-update** — Gitcito now checks for new versions on launch and updates itself: a polished banner walks you from "update available" through download progress to "restart & install", a download badge sits beside the version in the status bar, and Settings shows an "Update to vX" entry. Skip a version to silence it until the next one ships.
* the What’s-new page now shows the notes for your installed version, with a callout on top when a newer release is available.


## [1.0.0](https://github.com/MyAppDesk/gitcito/compare/v0.23.0...v1.0.0) (2026-06-22)

First stable release. Signed and notarized macOS builds with the rounded app icon; no functional changes since 0.23.0.


## [0.23.0](https://github.com/MyAppDesk/gitcito/compare/v0.22.0...v0.23.0) (2026-06-22)


### Features

* add a co-author picker to the commit composer ([0278dc4](https://github.com/MyAppDesk/gitcito/commit/0278dc418c865bb2f61f8ee5371314ecac49b3ee))
* add a conventional-commit type dropdown to the composer ([d0fc498](https://github.com/MyAppDesk/gitcito/commit/d0fc49812c901906d845a264b68c381754cff264))
* add a first-parent linear view toggle to the graph ([4b9822b](https://github.com/MyAppDesk/gitcito/commit/4b9822b4a167326f5c66d99f5aea765759865eee))
* add a gitmoji picker to the composer for the gitmoji commit style ([838059e](https://github.com/MyAppDesk/gitcito/commit/838059e98224a112d66be014bff194a116122e42))
* add a ticket-key field to the composer for the ticket commit style ([9374adb](https://github.com/MyAppDesk/gitcito/commit/9374adbeea6532e52b06a86d2bd034a953a86b16))
* compare any two refs from a ref picker ([4de182d](https://github.com/MyAppDesk/gitcito/commit/4de182d6d4cdfe96c6a333f0e223fe401f535330))
* copy a host permalink to a file at the viewed commit ([a280134](https://github.com/MyAppDesk/gitcito/commit/a280134fbb2f259e2261d0926ff1da6c109d961d))
* create a branch from a stash entry ([96c7b76](https://github.com/MyAppDesk/gitcito/commit/96c7b768e862212a46fb87019f00d3d7231eefc4))
* create annotated and signed tags ([8441d7f](https://github.com/MyAppDesk/gitcito/commit/8441d7f7ba03b372b90421abb5843ec94666516c))
* file-by-file viewed checklist in the PR detail ([bbd6485](https://github.com/MyAppDesk/gitcito/commit/bbd6485e46930a8c23c9face8ed08582ef40e15f))
* find within a diff with match navigation ([6c901de](https://github.com/MyAppDesk/gitcito/commit/6c901de2babf1fa5248b6992ad6a968f88fe6fee))
* mark commits that arrived in the last fetch or pull ([ca9f87c](https://github.com/MyAppDesk/gitcito/commit/ca9f87cdfe0507adbeb32f0b4438544693426cd4))
* move commit-style choice to profile preferences and gate the type dropdown ([a548a6e](https://github.com/MyAppDesk/gitcito/commit/a548a6e915461529daa7f8295814b9233aae8aa4))
* move repository insights into the repo settings dialog ([0388b04](https://github.com/MyAppDesk/gitcito/commit/0388b0478ceaef715909bcf9ff7ac6474b308871))
* multi-select commits in the graph for batch cherry-pick and patch export ([a9a21e9](https://github.com/MyAppDesk/gitcito/commit/a9a21e95a5e25765ec3b31511580e26d338a8817))
* navigate commits in the graph with arrow keys and j/k ([8aed544](https://github.com/MyAppDesk/gitcito/commit/8aed54404edcfc8a1afb814cca056c030c26ab84))
* optional desktop notifications for review-requested and CI inbox items ([03d80a0](https://github.com/MyAppDesk/gitcito/commit/03d80a0bb788f6d328896561af48c5309b1d15ee))
* rename a branch and move it on the remote in one step ([6191070](https://github.com/MyAppDesk/gitcito/commit/6191070ddfcd880ccfb3c4d2b68243a5fc689f70))
* show contributor avatars in the co-author picker and tidy the toolbar divider ([e6a5397](https://github.com/MyAppDesk/gitcito/commit/e6a5397cdc76755f7e147fad7932bb581ad37cb8))
* show only the emoji in the collapsed gitmoji picker ([f0bdf52](https://github.com/MyAppDesk/gitcito/commit/f0bdf527c46eef2c905fdd6c8d01912c3a819797))
* squash a contiguous multi-selection of commits into one ([563794f](https://github.com/MyAppDesk/gitcito/commit/563794f6e9ca1d3e2fbbb2525eaf80691de58636))
* stash a selected subset of changes ([74b472a](https://github.com/MyAppDesk/gitcito/commit/74b472a18283a1deab5692ce882ad32e3acb662e))
* support the edit action in interactive rebase ([ffc1840](https://github.com/MyAppDesk/gitcito/commit/ffc1840024b7a6cca79b53fe12afde18a3c37d97))
* update all submodules from the sidebar in one click ([8b48caf](https://github.com/MyAppDesk/gitcito/commit/8b48cafb8f05a1d1b96ad1eaf7d37a567fc3670a))
* walk blame backwards by reblaming before a line's commit ([a52fee6](https://github.com/MyAppDesk/gitcito/commit/a52fee662b97fd75c41fe64b8635eb80f496e5cd))


### Bug Fixes

* guard squash at the root commit and harden desktop notifications ([88629f8](https://github.com/MyAppDesk/gitcito/commit/88629f86b1f71a6c3a20dc1c40b1ce6cda2cb8f4))

## [0.22.0](https://github.com/MyAppDesk/gitcito/compare/v0.21.0...v0.22.0) (2026-06-21)


### Features

* filter the commit graph by path ([2755ab8](https://github.com/MyAppDesk/gitcito/commit/2755ab8f14fd8b134e08ab2fc79376aadc8eba17))
* open a branch in a worktree from the sidebar ([ae0d15c](https://github.com/MyAppDesk/gitcito/commit/ae0d15c238fac22de3dbfa976689e086f267c37c))
* recall recent commit messages with up/down in the composer ([2237764](https://github.com/MyAppDesk/gitcito/commit/223776487fbf24c5b617de79fcf271bf01b30bc5))
* show an unread badge on the notifications bell ([07b9a25](https://github.com/MyAppDesk/gitcito/commit/07b9a256f46972df1742270912e76e9ca7d53ad3))
* show CI checks in the PR detail ([dd7b275](https://github.com/MyAppDesk/gitcito/commit/dd7b275cd65b62924fdaf531a6f84443d5499d0a))
* translate the code-search, stack, snapshots and changelog dialogs ([d0cdaa0](https://github.com/MyAppDesk/gitcito/commit/d0cdaa052c1ddd2e23af9fe8c594e9676b5cc1b9))
* translate the command palette and keyboard cheatsheet ([155ce10](https://github.com/MyAppDesk/gitcito/commit/155ce10c4f5fda7a03579e471b26a29c840fb417))
* translate the vault, insights and notifications pages ([f1912b0](https://github.com/MyAppDesk/gitcito/commit/f1912b0ace19883335e3a9eaffc6e00317d8dfda))


### Performance Improvements

* virtualize the commit graph for large repos ([2f75dd9](https://github.com/MyAppDesk/gitcito/commit/2f75dd997a6d1f95e2e4e3a9924506379b81c770))

## [0.21.0](https://github.com/MyAppDesk/gitcito/compare/v0.20.0...v0.21.0) (2026-06-21)


### Features

* add a New issue button to the sidebar Issues section ([0a786ef](https://github.com/MyAppDesk/gitcito/commit/0a786ef8598902dbbf2417598d0c2f30f97cb153))
* add an AI assistant entry to the command palette ([0508cf1](https://github.com/MyAppDesk/gitcito/commit/0508cf18dcc36f0680b0a2303ae72a95e5b86ea4))
* add settings deep-links to the command palette ([d384e2d](https://github.com/MyAppDesk/gitcito/commit/d384e2dd2747fe66bfafb464f77df1041f46b5d1))
* create GitHub issues and set PR reviewers/labels/assignees ([b79619e](https://github.com/MyAppDesk/gitcito/commit/b79619e31ef722e78445e8235aaf315bec00de07))
* drop the AI tab from repo settings, keep the toolbar Run button ([5f5e833](https://github.com/MyAppDesk/gitcito/commit/5f5e833e04925f3cf888cd1c8c2177e8ddd88394))
* fixup and autosquash from the commit graph ([ce6f87b](https://github.com/MyAppDesk/gitcito/commit/ce6f87bbd66322305688835689066f6bc0b2aeba))
* make protected branches per-repo with a repo-settings panel ([28bccff](https://github.com/MyAppDesk/gitcito/commit/28bccffaa9b66d9a48416810166818ca80e2ffa8))
* reorganize repo settings tabs and move the AI assistant into settings ([f8b72b7](https://github.com/MyAppDesk/gitcito/commit/f8b72b7de1f365880de325515a3c56bef2900e51))
* show the repo's operation log inline in repo settings ([46f56c7](https://github.com/MyAppDesk/gitcito/commit/46f56c7e0c03dcaf055bd56861023b29c744ee61))
* split AI into a Run button and a repo-settings AI tab ([d1fab85](https://github.com/MyAppDesk/gitcito/commit/d1fab85784de545bb070073e7413ecff07fad569))
* translate the repository-settings and create-issue dialogs ([cb6edc8](https://github.com/MyAppDesk/gitcito/commit/cb6edc89b6ac5f1eb0f9c3c6a9ce11e1fcdc3765))
* warn before committing or force-pushing to a protected branch ([2fbdf4b](https://github.com/MyAppDesk/gitcito/commit/2fbdf4b4c151bf4316fc9d88d8c768371a428afd))


### Bug Fixes

* autosquash failing with a PAGER env error ([be3468c](https://github.com/MyAppDesk/gitcito/commit/be3468c2cbbd00b35ed2f4f893eac2c1cb9b07e6))
* label the repository settings toolbar button ([cd3679c](https://github.com/MyAppDesk/gitcito/commit/cd3679cc74c1f36af8253e4088902a013363173e))
* run autosquash via execFile to bypass simple-git editor guard ([737ccb7](https://github.com/MyAppDesk/gitcito/commit/737ccb7c5bdeaa64175d16a0eb366f977c05b739))

## [0.20.0](https://github.com/MyAppDesk/gitcito/compare/v0.19.0...v0.20.0) (2026-06-21)


### Features

* add customizable keyboard shortcuts and cheatsheet ([a4bbd3c](https://github.com/MyAppDesk/gitcito/commit/a4bbd3cfe5ce7cd9b4051da2a10df826d56337cc))
* add ignore-whitespace toggle to the diff viewer ([4075f44](https://github.com/MyAppDesk/gitcito/commit/4075f447f590b8f0fc61ce31d248d0c54dcb5a23))
* add Security and Shortcuts tabs to settings ([a33981d](https://github.com/MyAppDesk/gitcito/commit/a33981dcc62a1cfd774a7521b6c1264bdcbf5583))
* add side-by-side (split) diff view ([1877d75](https://github.com/MyAppDesk/gitcito/commit/1877d756cba34932391fda257100428a4b242a42))
* autolink issue/PR refs and [@mentions](https://github.com/mentions) ([2f8b87b](https://github.com/MyAppDesk/gitcito/commit/2f8b87b874ec8ac4c6682d048cf13959541056ae)), closes [#123](https://github.com/MyAppDesk/gitcito/issues/123)
* draft PR title and description with AI ([72477dc](https://github.com/MyAppDesk/gitcito/commit/72477dc8599ed47d0a3e4e22edf17bbad66aa8e3))
* guard against committing large or binary files ([9f8a1e7](https://github.com/MyAppDesk/gitcito/commit/9f8a1e74fb41227f8f4d8019b73a6e66bbf65af4))
* reopen the last closed tab with cmd+shift+t ([757dd11](https://github.com/MyAppDesk/gitcito/commit/757dd1174394a08257814bcb4620af5e14e8dc8e))
* surface recent and frequent commands in the palette ([d20aa88](https://github.com/MyAppDesk/gitcito/commit/d20aa882e9855a040fa5145f33671471d450d5f5))

## [0.19.0](https://github.com/MyAppDesk/gitcito/compare/v0.18.0...v0.19.0) (2026-06-20)


### Features

* add secret masking and guard for sensitive files ([d30bb7d](https://github.com/MyAppDesk/gitcito/commit/d30bb7d5b11b01e636d2be02c2676b3690f3792a))
* add secure local vault for managing secrets ([ba01368](https://github.com/MyAppDesk/gitcito/commit/ba013682dcd361339fd219263298861f099fd0ff))
* add support for GitLab and Bitbucket in PR handling ([3bfc7a1](https://github.com/MyAppDesk/gitcito/commit/3bfc7a16e71c530574edb1cd7e9dbc8c7eb6734e))


### Bug Fixes

* update tab class logic for changelog type ([68a37ac](https://github.com/MyAppDesk/gitcito/commit/68a37ac3c4bf790168783267bed36e6f09e4ab75))

## [0.18.0](https://github.com/MyAppDesk/gitcito/compare/v0.17.0...v0.18.0) (2026-06-20)


### Features

* add changelog generator and UI for changelog creation ([39c0e5b](https://github.com/MyAppDesk/gitcito/commit/39c0e5b2a535c0d9f4d00fc1d223148cefd1c794))
* add code search feature with working tree and history ([e97e67d](https://github.com/MyAppDesk/gitcito/commit/e97e67dedf2c9e614f4b50d593067f982c833c50))
* add command palette for fuzzy navigation of branches, commits, files ([5f7a533](https://github.com/MyAppDesk/gitcito/commit/5f7a533088348a2752443f7a0274997e6212fc03))
* add drag-and-drop for branch merge and rebase operations ([777915f](https://github.com/MyAppDesk/gitcito/commit/777915ff5a5ab6908825063fc30f4a4554420831))
* add GitHub notifications inbox and related functionality ([c5c973c](https://github.com/MyAppDesk/gitcito/commit/c5c973c03a7aeb65c79d66e37fdb8c7976e20064))
* add inline review threads for pull requests ([4f3dcb4](https://github.com/MyAppDesk/gitcito/commit/4f3dcb41acc2b3b3f47a0434b4740b28cb2402de))
* add repository insights dashboard and related components ([845bfe5](https://github.com/MyAppDesk/gitcito/commit/845bfe593219b83d28997ce653e21161867cc905))
* add script to clear stale git lock before release ([5b216ff](https://github.com/MyAppDesk/gitcito/commit/5b216ffd411585147dcf45a4431ae22d9660e304))
* add stacked branches feature with UI support ([0dcaca4](https://github.com/MyAppDesk/gitcito/commit/0dcaca4ebdfb99c2b782225c10477934b5d36cd7))
* add WIP snapshots for uncommitted work safety net ([cca0b6b](https://github.com/MyAppDesk/gitcito/commit/cca0b6b9e9343f2d21f7fdb23b6bc52db5e4512a))
* add word-level diff toggle to highlight changed tokens ([97c9376](https://github.com/MyAppDesk/gitcito/commit/97c9376376229cd0f1e74446bf2112bda859d91f))


### Bug Fixes

* handle undefined reviewThreads in PRDetailModal ([937645c](https://github.com/MyAppDesk/gitcito/commit/937645c57096a849585a97efdcc22021ef16431e))

## [0.17.0](https://github.com/MyAppDesk/gitcito/compare/v0.16.0...v0.17.0) (2026-06-19)


### Features

* add ignore and untrack functionality in IgnoreModal ([17d72c1](https://github.com/MyAppDesk/gitcito/commit/17d72c1ae6dfc9d020b8bbf1eb4485ccef3748f6))
* add rename stash functionality to git service and UI ([2e7046d](https://github.com/MyAppDesk/gitcito/commit/2e7046d2c8b08cba321140957ce95b5e1d6dcf76))


### Bug Fixes

* handle readdir errors gracefully in listDir method ([ab02907](https://github.com/MyAppDesk/gitcito/commit/ab02907e614ad1f8da681f8533b9ba13a4863954))

## [0.16.0](https://github.com/MyAppDesk/gitcito/compare/v0.15.1...v0.16.0) (2026-06-19)


### Features

* add .gitignore handling and file search functionality ([4e564d6](https://github.com/MyAppDesk/gitcito/commit/4e564d6983b507c239575525e3574dcc8a7e2368))
* add project-tree scenario for file status visualization ([cd041fe](https://github.com/MyAppDesk/gitcito/commit/cd041fef58e4adb6f326e02970848331f2849cce))

## [0.15.1](https://github.com/MyAppDesk/gitcito/compare/v0.15.0...v0.15.1) (2026-06-18)


### Bug Fixes

* improve GIF capture timing for accurate playback ([85bc1bb](https://github.com/MyAppDesk/gitcito/commit/85bc1bbaa100e340af4d63785cf9c54f363648ae))

## [0.15.0](https://github.com/MyAppDesk/gitcito/compare/v0.14.0...v0.15.0) (2026-06-18)


### Features

* add AI branch naming feature to CreateBranchModal ([bca4977](https://github.com/MyAppDesk/gitcito/commit/bca49775868ce3bcdef976bb4a9d2336ba80bfd0))
* add bisect functionality with UI integration ([6ed8522](https://github.com/MyAppDesk/gitcito/commit/6ed852203d987114412541aa9470581e357f4fcb))
* add branch and repository switcher in toolbar ([a8d09b4](https://github.com/MyAppDesk/gitcito/commit/a8d09b4838b62cbc7e4da8d2666924ac5caab05a))
* add commit template support for prefilled commit messages ([f4aa924](https://github.com/MyAppDesk/gitcito/commit/f4aa9242804724e07bc5ad9772fe8f020097a62a))
* add Create PR functionality with modal support ([1720d58](https://github.com/MyAppDesk/gitcito/commit/1720d58ae3de414ba6a7d684c630af179898e7fd))
* add Git LFS support with tracking and management UI ([babb915](https://github.com/MyAppDesk/gitcito/commit/babb915639a4faa4ee78c2163de5b678aea040a4))
* add hooks management with pre-commit and commit-msg hooks ([ae1f71a](https://github.com/MyAppDesk/gitcito/commit/ae1f71ab136b7d62c038af593e348b352564d264))
* add ignore modal for selecting patterns and locations ([9bfd3df](https://github.com/MyAppDesk/gitcito/commit/9bfd3df747942eea3fb6bb0fd849fb36b6a82c24))
* add issue detail and state management functionality ([46bbac5](https://github.com/MyAppDesk/gitcito/commit/46bbac5de605334af990a223346c5bd8fc3b0127))
* add milestone management features and UI components ([b9670f4](https://github.com/MyAppDesk/gitcito/commit/b9670f48f9da0a05b1a19dfbcab84bdf0cb105bc))
* add patch apply functionality with export and import ([959a441](https://github.com/MyAppDesk/gitcito/commit/959a4414d346a1ebb4ff56eb9e2333d310b54b4a))
* add pull request detail, comment, review, and merge functions ([9e99f6e](https://github.com/MyAppDesk/gitcito/commit/9e99f6e610548abefe0f9a0f3cbac533588f1811))
* add reflog functionality for recovering lost commits ([e2c5f17](https://github.com/MyAppDesk/gitcito/commit/e2c5f179d1bcef671753b38c027a0bfa617ecb20))
* add sparse-checkout functionality with UI support ([0ebdf3a](https://github.com/MyAppDesk/gitcito/commit/0ebdf3a0e9afaea55e04d3c4d4f6079b95a69ece))
* add support for commit signing with SSH and badges ([d0cfb9a](https://github.com/MyAppDesk/gitcito/commit/d0cfb9ae78bf2eb5482a5951de0f02095ad3a81f))
* enhance checkoutRemote to handle existing local branches ([2cac993](https://github.com/MyAppDesk/gitcito/commit/2cac993f5f12e3533165e09315a74ec384ae3e93))
* enhance create PR modal with branch selection and validation ([39518ca](https://github.com/MyAppDesk/gitcito/commit/39518ca3d3726cadb3ca439e827fc5700cf011cd))
* implement line-level staging for individual diff lines ([07c1017](https://github.com/MyAppDesk/gitcito/commit/07c101775eeae13520b9d8e6dca86d663cc448d2))

## [0.14.0](https://github.com/MyAppDesk/gitcito/compare/v0.13.2...v0.14.0) (2026-06-17)


### Features

* add functionality to manage .gitignore and untrack files ([6e96a11](https://github.com/MyAppDesk/gitcito/commit/6e96a1135402dfd7464b6d4604dff6b4fe10d873))


### Bug Fixes

* update gitignore-untrack scenario and improve RTL handling ([aa999c1](https://github.com/MyAppDesk/gitcito/commit/aa999c1b2317cdef641ffc299d82698a5b83098c))

## [0.13.2](https://github.com/MyAppDesk/gitcito/compare/v0.13.1...v0.13.2) (2026-06-17)


### Features

* add repository renaming functionality in TitleBar ([407a793](https://github.com/MyAppDesk/gitcito/commit/407a79395047e7a8175b6c84867c2cb1f66d435f))

## [0.13.1](https://github.com/MyAppDesk/gitcito/compare/v0.13.0...v0.13.1) (2026-06-17)


### Features

* add reset panel option to sidebar ([e21e43a](https://github.com/MyAppDesk/gitcito/commit/e21e43ab0124baf9bb71c4488cd9e24c37d9f652))

## [0.13.0](https://github.com/MyAppDesk/gitcito/compare/v0.12.0...v0.13.0) (2026-06-17)


### Bug Fixes

* enhance style tag for cleaner screenshot frames ([50d9c74](https://github.com/MyAppDesk/gitcito/commit/50d9c7488f8b4c0ad6433ce105598ac795695ede))
* improve styling for GraphView component and popup ([c5b9784](https://github.com/MyAppDesk/gitcito/commit/c5b97848521e962c45e1e9ef5275ad477f470db6))

## [0.12.0](https://github.com/MyAppDesk/gitcito/compare/v0.11.0...v0.12.0) (2026-06-17)


### Features

* add function to clean stash messages in git service ([5dc5d40](https://github.com/MyAppDesk/gitcito/commit/5dc5d407523af85f7bb04afd688847d96407b19a))
* parse stash subjects to separate branch and message ([5742cb9](https://github.com/MyAppDesk/gitcito/commit/5742cb97a23638b19d8ae3de5e787637a5244e2a))

## [0.11.0](https://github.com/MyAppDesk/gitcito/compare/v0.10.0...v0.11.0) (2026-06-17)


### Features

* add profile switcher component to the title bar ([66d3282](https://github.com/MyAppDesk/gitcito/commit/66d32820cc0057cf8f6946a29973e4c350c8b180))

## [0.10.0](https://github.com/MyAppDesk/gitcito/compare/v0.9.1...v0.10.0) (2026-06-17)


### Features

* add file content search functionality in commit panel ([45e4161](https://github.com/MyAppDesk/gitcito/commit/45e4161cc6d8aedf7f9c175883e9cf494a8ac262))
* add full-page operation log component ([8def956](https://github.com/MyAppDesk/gitcito/commit/8def95607b2e0c253d98b608771c09477cd6a1a4))
* add logging functionality and display app version ([918a9b1](https://github.com/MyAppDesk/gitcito/commit/918a9b13a268a0f36b405630749996b49f5e36e1))
* add operation log section and zoom control component ([883f7a3](https://github.com/MyAppDesk/gitcito/commit/883f7a3b91a6369ae37be30044532961231d992a))
* add release management functionality and UI components ([ce9e179](https://github.com/MyAppDesk/gitcito/commit/ce9e179aaacf21d4e470b21d0acebbbfd9886c8d))
* add submodule management in sidebar and git service ([d9e7b1b](https://github.com/MyAppDesk/gitcito/commit/d9e7b1b0cc6c93c3df628cf37d87567483aef106))
* add tag web link functionality and improve sidebar UI ([2b09cf5](https://github.com/MyAppDesk/gitcito/commit/2b09cf53de2dcfa70974944b7045315da54d0d0b))

## [0.9.1](https://github.com/MyAppDesk/gitcito/compare/v0.9.0...v0.9.1) (2026-06-17)

## [0.9.0](https://github.com/MyAppDesk/gitcito/compare/v0.8.0...v0.9.0) (2026-06-17)


### Features

* add image-showcase scenario for before/after image diff ([9744fa7](https://github.com/MyAppDesk/gitcito/commit/9744fa7746f536b997a8121cc90d1c1fdc34840d))
* add shimmer effect for unread 'What's new' tab ([ec9f0da](https://github.com/MyAppDesk/gitcito/commit/ec9f0da1de25711285b7ef75ca149c46b67d9b9a))

## [0.8.0](https://github.com/MyAppDesk/gitcito/compare/v0.7.0...v0.8.0) (2026-06-17)


### Features

* open external links in default browser instead of app ([5cbf10d](https://github.com/MyAppDesk/gitcito/commit/5cbf10dd7213c00fe6ba2b1384666468ee142ff1))

## [0.7.0](https://github.com/MyAppDesk/gitcito/compare/v0.6.0...v0.7.0) (2026-06-17)


### Features

* add analytics for AI usage and git activity events ([9ab8742](https://github.com/MyAppDesk/gitcito/commit/9ab87422c17105dc963bc631240263586214f15a))
* add analytics tracking and changelog components ([69368c3](https://github.com/MyAppDesk/gitcito/commit/69368c3cae3b39394d4d27d8da415979fe7caf2e))
* add polling for CI statuses in GraphView component ([81b812f](https://github.com/MyAppDesk/gitcito/commit/81b812f70ad74a15fc98689512e9bb553b0b1d08))


### Bug Fixes

* update README and enhance text visibility in Scene ([3c17c4f](https://github.com/MyAppDesk/gitcito/commit/3c17c4ffba1b578f7b4567fafa05021dc4d001a4))

## [0.6.0](https://github.com/MyAppDesk/gitcito/compare/v0.5.0...v0.6.0) (2026-06-17)


### Features

* add AI theme generation and improve theme management ([922e775](https://github.com/MyAppDesk/gitcito/commit/922e7754de2d3c0dd671417fee0967932e752e04))
* add screenshot automation and new launch configurations ([4b6e065](https://github.com/MyAppDesk/gitcito/commit/4b6e0654694e1083c9804374aa894b645dc671d6))

## [0.5.0](https://github.com/MyAppDesk/gitcito/compare/v0.4.0...v0.5.0) (2026-06-17)


### Features

* add copy functionality and expand/collapse toasts ([8c0a4cb](https://github.com/MyAppDesk/gitcito/commit/8c0a4cb59ed113debb984539b291b0e89ef3431c))
* add GraphHeaderFilter component for filtering options ([e53c249](https://github.com/MyAppDesk/gitcito/commit/e53c249f2baf6271fa777d96e5d3d8f4a4c3ff09))
* implement drag-and-drop functionality for tabs and repos ([19d3a12](https://github.com/MyAppDesk/gitcito/commit/19d3a1245e9e64517337d758bb089c1d31c09b20))

## [0.4.0](https://github.com/MyAppDesk/gitcito/compare/v0.3.0...v0.4.0) (2026-06-17)


### Features

* add group color selection modal and functionality ([e3cf9a2](https://github.com/MyAppDesk/gitcito/commit/e3cf9a2b07aad367562dabe60b1e5ba4eaec3412))
* add group tab status indicators for non-active repos ([4c200af](https://github.com/MyAppDesk/gitcito/commit/4c200affc45bcbfd4bd054766fe22d4b471e61da))
* add playground lib and scenarios for git operations ([d35f46d](https://github.com/MyAppDesk/gitcito/commit/d35f46dfcea7ab274bb904151ed39030189ca651))
* add statusLabel function for file status representation ([c8403c4](https://github.com/MyAppDesk/gitcito/commit/c8403c4aad35a767488adca9215f8a3d9553b68a))


### Bug Fixes

* adjust toast animation position for better visibility ([e8ba0cd](https://github.com/MyAppDesk/gitcito/commit/e8ba0cdcaae755c19d2589998e7fa02e3a5964bb))
* handle empty tabs when removing repo from group ([0caecaa](https://github.com/MyAppDesk/gitcito/commit/0caecaa5bc3858b40978601fe2eace449a32a672))
* suppress commit-message editor during git operations ([d1b795d](https://github.com/MyAppDesk/gitcito/commit/d1b795d079bd4e08394829c98c8720eb095d3e59))

## [0.3.0](https://github.com/MyAppDesk/gitcito/compare/v0.2.0...v0.3.0) (2026-06-17)


### Features

* enhance release workflow to include changelog extraction ([4edbf92](https://github.com/MyAppDesk/gitcito/commit/4edbf927ec99504301cc4c31aab562c7ce6e96e6))

## [0.2.0](https://github.com/MyAppDesk/gitcito/compare/v0.1.1...v0.2.0) (2026-06-16)


### Features

* add AI PR review feature with structured feedback ([8a6d21b](https://github.com/MyAppDesk/gitcito/commit/8a6d21ba5372cab4e345dd915d6146aa6d1cf9e0))
* add AI theme and branch name generation features ([0e44ae1](https://github.com/MyAppDesk/gitcito/commit/0e44ae121311e2ddcc2abfa3b586901983a9612d))
* add CreateBranchModal component for branch creation ([8940a39](https://github.com/MyAppDesk/gitcito/commit/8940a39856d32385b973da60c9831d8c8d97d36c))

## [0.1.1](https://github.com/MyAppDesk/gitcito/compare/v0.1.0...v0.1.1) (2026-06-16)


### Bug Fixes

* allow lowercase subject in PR title check ([c575155](https://github.com/MyAppDesk/gitcito/commit/c575155af901bfda1bc05481ce40a51726fdf89f))

## 0.1.0 (2026-06-16)


### Features

* add AI configuration generation and suggestion ([3d1aef0](https://github.com/MyAppDesk/gitcito/commit/3d1aef087627465b967abe6449a9007b1d0014ab))
* add amend feature to CommitComposer ([35695ee](https://github.com/MyAppDesk/gitcito/commit/35695ee9a2f22402e67b995f2e8c72e92a6a946f))
* add file system watcher for repository changes ([ae154f6](https://github.com/MyAppDesk/gitcito/commit/ae154f6a45f3dc12d2864e728efe21b8cbe20d10))
* add light refresh option and last fetch timestamps ([e3ba34a](https://github.com/MyAppDesk/gitcito/commit/e3ba34aed455fb8dc38977b3e966b3d6b22b3b69))
* add MIME type handling for various file formats ([cffb238](https://github.com/MyAppDesk/gitcito/commit/cffb238f3b27c3b30078b4eafd715d25fd256bb5))
* add option to disable AI features ([f47df30](https://github.com/MyAppDesk/gitcito/commit/f47df30f3fdb8f12a50b620391599ef613911eeb))
* add refresh on focus for FileViewer and PreviewPane ([3261775](https://github.com/MyAppDesk/gitcito/commit/326177570f52c00b7584cda3b7a303d357682360))
* add remote tag fetching and improve tag management UI ([961b9ef](https://github.com/MyAppDesk/gitcito/commit/961b9ef669c959db564091090c1d41a22b362257))
* add support for custom explain and conflict styles ([b01f115](https://github.com/MyAppDesk/gitcito/commit/b01f1156f230777203c6e52fb7d689d8390ab66f))
* format date to include time in GraphView ([0a573ab](https://github.com/MyAppDesk/gitcito/commit/0a573abac52c7cb8122c26e16cc9f16662b8a833))


### Bug Fixes

* remove invalid tagArgs from release-it config ([96fecb2](https://github.com/MyAppDesk/gitcito/commit/96fecb2788057fc61e223876550ca31c5ce1ecb3))
