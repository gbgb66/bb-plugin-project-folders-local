# Our Projects & Sections plugin

Read `README.md` and `MAINTENANCE.md` before changing this plugin.

- Own repository: https://github.com/gbgb66/bb-plugin-project-folders-local.
- Permanent checkout: `/Users/iv/bb/plugins/bb-plugin-project-folders-local`.
- Keep package name `bb-plugin-project-folders-local`, plugin ID `project-folders-local`, and CLI `bb project-folders` stable. This preserves data and sidebar preferences.
- Retain the original MIT license and attribution. Upstream changes are optional; never merge, pull, or deploy upstream automatically.
- Use the SDK declarations shipped with the running BB. Do not widen engine ranges without checking types, behavior, and a live BB session.
- Run `npm run check` before release. Tests use a fake host; never use the live plugin database as a test fixture.
- Back up live data before deployment. Never remove/reinstall the plugin or reset its database to fix an upgrade.
- Build before `bb plugin reload project-folders-local`, then verify plugin status and the sidebar. Keep schema migrations additive and document rollback limits.
- Keep credentials, database files, chat exports, local backups, `node_modules`, and generated `dist` out of Git.
