# Changelog

Notable changes to COMMONS. This project is a local-first demo; it has not been
audited and is not intended for public networks or real funds.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and
versions use [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

Nothing yet.

## [1.0.0] — 2026-11-29

First public release. A complete, self-hostable local demo of token-weighted DAO
governance and a single-winner election, running entirely on Anvil with no API
keys, hosted services, or real funds.

### Added

- **Governance contracts.** `CommonsToken` (ERC-20 with `Votes`), `CommonsGovernor`
  (propose, vote, queue, execute with snapshot voting power and quorum), and
  `MockTreasury` for execution targets.
- **Elections.** `CommonsElection` runs a single-winner ballot with sealed tallies:
  totals stay at zero until the deadline, then `finalize()` is permissionless and
  once-only. Ties certify no winner; a missed quorum certifies nothing.
- **Web app.** Next.js 15 App Router interface for dashboard, proposals, treasury,
  activity, elections, and docs, with a wallet flow for the deterministic demo
  signers.
- **Bilingual interface.** English and Indonesian, defaulting to Indonesian, with a
  header toggle that persists to `localStorage`.
- **Incremental log indexer.** Contract logs are read in 5,000-block chunks against a
  shared cursor per contract instead of rescanning from genesis on every poll.
- **On-chain verifiers.** `npm run demo:verify` and `node scripts/verify-election.mjs`
  drive the real lifecycles against a running deployment and assert the outcomes.
- **Test suites.** 62 Foundry tests, 56 Vitest tests, and 3 Playwright end-to-end
  tests covering the governance lifecycle, the election lifecycle, and the locale
  switch.
- **CI.** Three jobs (web, contracts, end-to-end) that gate every push to `main`.

### Changed

- **Visual identity.** The interface is a civic broadsheet: mastheads, folios, rubber
  stamps, ballot punch cards, perforated receipts, ledger rules, and crop marks, set
  in Space Grotesk, Inter, and JetBrains Mono. The hexagonal crest and the live 3D
  consensus plate are retained, reframed as printed plates.
- **Navigation feedback.** Internal navigation shows an indeterminate progress rail
  and a spinner on the clicked nav row, both announced through a polite live region
  and both degrading to a static mark under `prefers-reduced-motion`. This makes the
  dev-server compile wait visible rather than looking like a dropped click.
- **Attribution.** Both footers credit the maintainer and link to the source; the
  sidebar license line links to `LICENSE`.

### Fixed

- `Tally.quorumRequired` was declared but never assigned in `finalize()`, so the
  certified-outcome card rendered `160 / 0 CMNS`. Now pinned by a test assertion.
- The closing CTA band rendered as a blank box: `.crop-marks` and `.panel` both
  claimed `::before`/`::after`, collapsing the panel border, and `overflow-hidden`
  clipped the tape and stamp.
- The `LICENSE` file was truncated before the MIT liability paragraph, so GitHub
  detected the repository as `Other` rather than MIT.

### Security

- No audit. `SECURITY.md` documents the supported scope and the private reporting
  channel. The shipped configuration targets a local Anvil chain with test ETH only.

[Unreleased]: https://github.com/zann06/commons-mini-dao/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/zann06/commons-mini-dao/releases/tag/v1.0.0
