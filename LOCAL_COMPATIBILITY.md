# Local BB 0.47 compatibility repair

Based on upstream `b063411978f9e37471a7bd1fc0657510e5c384d1`, version 0.6.45.
Initial repair: 0.6.46-local.1; maintained release: 0.7.0. Host: BB 0.47.1, SDK 0.6.79.

The managed release refuses BB 0.47.1 and imports the removed
`experimental_useSidebarThreadActions` frontend hook.

Changes:
- Use public SDK thread mutations and navigation; run archive/delete through host actions to retain confirmation.
- Use navigation `target` and `badge` instead of `openInSplit` and accessories.
- Page timeline exports using `olderCursor`; the removed `hasOlderRows` flag truncated history.
- Validate provider reasoning values against the existing supported values.
- Rebuild server, app, and host bundles with SDK 0.6.79.

No database migration or data removal is introduced. BB refuses replacing a
managed Git registration with a local path. The original plugin is disabled;
the repaired fork uses plugin ID `project-folders-local`. Its database is an
exact copy of the original. The sidebar navigation and thread-list provider
preferences point to the new ID. The `bb project-folders` command stays the same.
A pre-activation SQLite backup is stored in this thread storage under
`project-folders-repair/data-before.db`.

This checkout is pinned. Automatic upstream Git updates are not applied;
future upgrades require checking compatibility and switching source deliberately.

Validation: `npm run typecheck`, `npm test`, `bb plugin build`,
`npm run verify:build`, followed by live plugin status and read-only RPC checks.

Permanent checkout: `/Users/iv/bb/plugins/bb-plugin-project-folders-local`.
Own repository: https://github.com/gbgb66/bb-plugin-project-folders-local
See [MAINTENANCE.md](MAINTENANCE.md) for independent maintenance and rollback.

## BB 0.49 repair — 2026-11-16

- Local version: 0.7.2. BB: 0.49.0. SDK: 0.6.132.
- Cause: engines.bb rejected BB 0.49.0; the selected sidebar tree could not load.
- Replaced the retired thread-header slot with a thread-scoped composer banner for the section label.
- Updated SDK and runtime-shim type dependencies to the running BB contract.
- Validation: typecheck, 351 tests, build, verify:build and live local BB sidebar.
- Live state: the original Olympus group, six member projects and thread IDs are retained. No database migration was added.
- Backup: /Users/iv/.bb/thread-storage/thr_t22sks63yf/olymp-repair/data-before.db.
- Source snapshot and verification report are in the same directory. No changes were pushed upstream.
- Rollback on BB 0.49 requires a compatible build; restoring the old manifest alone disables the tree again. Database restoration is unnecessary for this repair.

## BB 0.50.1 repair — 2026-11-27

- Local version: 0.7.3. BB: 0.50.1. SDK: 0.6.157.
- Cause: `engines.bb` allowed only `>=0.49.0 <0.50.0`, so after the BB 0.50.1
  update the server refused the plugin: `not loaded (incompatible)`. The
  sidebar tree, project groups and section folders disappeared.
- Widened `engines.bb` to `>=0.49.0 <0.51.0` and `engines.bbPluginSdk` to
  `>=0.6.157 <0.7.0`; repinned `@get-bb/plugin-sdk` to 0.6.157 with
  `bb plugin types`.
- No source change was needed: the 0.49 repair already matches the 0.50.1
  contract. Server, app and host bundles were rebuilt and the plugin enabled.
- Validation: typecheck, 351 tests, build, verify:build and a live check of
  the sidebar tree in BB 0.50.1 (groups, god icons, chats and nested chats).
- Live state: the Olympus group, member projects, sections and chat IDs are
  retained. No database migration was added.
- Backup: /Users/iv/.bb/thread-storage/thr_5qwvcedrf5/pf-repair/data-before-0.50.1.db.

## Open-ended compatibility ranges — 2026-11-27

- Local version: 0.7.4. BB: 0.50.1. SDK: 0.6.157.
- Cause: the closed ranges `>=0.49.0 <0.50.0` and `>=0.6.132 <0.7.0` made
  every BB or SDK update disable the plugin until it was repaired by hand.
  Every other local plugin in this BB already uses open ranges
  (`bb>=0.45`, `bbPluginSdk>=0.6.15`).
- Change: `engines.bb` is `>=0.49.0` and `engines.bbPluginSdk` is
  `>=0.6.157`, with no upper bound. BB keeps retired APIs working for
  installed plugins, so a future update loads the plugin instead of
  refusing it.
- Consequence: BB updates no longer block the plugin, but a future BB that
  retires an API this plugin uses needs a repair. `bb plugin types` repins
  the SDK, `npm run check` validates the build, and the sidebar tree in a
  live BB shows whether the tree still loads.
- No source change, no database migration.
