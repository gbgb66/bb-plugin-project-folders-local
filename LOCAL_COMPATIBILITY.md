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
