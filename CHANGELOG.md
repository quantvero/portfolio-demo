# Changelog

Every update to Quantvero Portfolio, newest first. The live demo always runs the latest version: https://quantvero.github.io/portfolio-demo/

Versions follow MAJOR.MINOR.PATCH: a new feature raises MINOR, fixes and improvements raise PATCH.

## [1.1.2] - 2026-12-02

### Changed

- "Pending" on alternate fund pages now reads "still to be called", so it cannot be mistaken for a pending payout.
- Improvements to screens and layout.

### Fixed

- Alternate fund pages no longer show an empty red bar under the statement upload, and say plainly when no payout has been recorded, with buttons to record one.

## [1.1.1] - 2026-12-02

### Changed

- Internal improvements.

## [1.1.0] - 2026-12-02

### Added

- Version history: every update now gets a version number, an entry in CHANGELOG.md and a GitHub release.

### Changed

- Improvements to price and NAV updates, reading AIF and PMS statements, recording transactions, screens and layout, sign-in and security, storage, tax and capital gains and the public demo.
- Internal improvements.

## [1.0.0] - 2026-11-26

### Added

- First public demo: a made-up family's portfolio with every holding, XIRR against each holding's own benchmark, look-through, alternates on TVPI and IRR, tax views and a data-hygiene queue.
- The demo is rebuilt every night, so its dates stay current; everything in it is invented.
- Self-hosted security: an access gate that hides even the sign-in page, required two-factor sign-in and encrypted off-server backups with a monthly restore test.
