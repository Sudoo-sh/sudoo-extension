# Changelog

All notable changes to the Sudoo.sh browser extension. The version follows the Sudoo.sh release it was made for.

## Unreleased

### Fixed

- **Changing a panel's address and its token is one step.** While the saved tokens are locked, nothing is changed and the
  page asks to unlock first; a token is used only with the address it was saved for.

### Documentation

- **README:** `npm run lint` also runs the docs check, `npm test` also covers the GitHub box, the docs
  check, and the optional host permissions are all three local addresses, not only `http://localhost`.
- **README test:** `tests/readme.test.ts` fails when the README misses a permission or host permission of the manifest,
  the Chrome version, an npm script, or a button name that the screens show.

### Changed

- **Docs check:** `scripts/check-docs.mjs` (run by `npm run lint`, `npm run check` and the pre-commit hook) fails when a
  source file has no header comment, or a function, class, type, interface, enum, constant or field has no `/** */`
  comment. It reads comments and layout with a small lexer, not a TypeScript parser. No dependencies, no behaviour change.
- **Documentation in the code:** a header comment in every source file and TSDoc on every function, class, type and
  interface field, in the source, tests, build scripts and mock panel. Comments only: the built extension is
  byte-identical. No behaviour change.
- **Formatting and lint setup:** an `.editorconfig` and a pre-commit configuration (Biome and `tsc`). Biome was
  already clean, so no file was reformatted. No behaviour change.

## 3.0.0 - 2026-11-18

First release.

### Added

- Popup: every connected panel with its projects and instances, their status, stage, branch and Odoo version;
  search; English and Arabic (right to left) with the panel's words; light and dark following the system.
- Quick actions with job progress: open Odoo, open in the panel, start, pause, restart, get latest code; production
  instances ask for a second click.
- "This tab": the instance whose address is the active tab's comes first, with Open in panel, Restart and Odoo log.
- GitHub box (optional): on pages of a repository that is a project on a connected panel, the branch's instance and
  **Create development instance**, without any GitHub token; hidden per repository on request.
- Notifications (optional, off by default): finished and failed jobs and panel alerts, checked once a minute with
  backoff when a panel cannot be reached.
- Signed requests (token, timestamp, nonce, HMAC-SHA256) as the panel's API requires; tokens in memory only by
  default, or encrypted with a passphrase (AES-256-GCM, PBKDF2 600,000 rounds).
- Minimal permissions: storage, alarms, activeTab and scripting; each panel's address, github.com and notifications
  are asked for when needed.
- Chrome Web Store and Firefox packages from `npm run build` (reproducible zips), a mock panel and tests.
