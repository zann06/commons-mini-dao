# Contributing to COMMONS

Thanks for helping improve COMMONS. This is a small, local-first reference implementation; focused changes with tests are the most welcome.

## Before you start

- Read [`README.md`](README.md), [`docs/PRD.md`](docs/PRD.md), and [`docs/MVP_SCOPE.md`](docs/MVP_SCOPE.md).
- Read [`SECURITY.md`](SECURITY.md) before touching contracts or the treasury call path.
- Search existing issues and pull requests before starting large work.
- For anything that changes governance rules, execution semantics, or contract storage, open an issue first.

## Local setup

```bash
npm install
npm run demo
```

Requirements: Node.js 20.9+ and Foundry (`forge`, `anvil`) on `PATH`. No API keys or hosted services are needed.

Useful commands:

```bash
npm run contracts:test     # Foundry suites
npm run test:web           # Vitest + Testing Library
npm run test:e2e           # Anvil + deploy + Playwright governance and election flows (port 8545 must be free)
npm run demo:verify        # On-chain governor lifecycle verifier against a running deployment
node scripts/verify-election.mjs  # On-chain election verifier against a running deployment
npm run typecheck
npm run lint
npm run build
```

After changing contracts, run `npm run deploy:local` to regenerate `apps/web/src/generated/abis.ts` and `deployment.json`. Do not hand-edit generated files.

## What makes a good contribution

- Accessibility improvements (keyboard, focus, contrast, screen-reader labels).
- Responsive layout fixes, especially on small screens.
- Documentation, setup, and troubleshooting improvements.
- Additional Foundry edge-case tests (boundaries, reverts, state transitions).
- Small, well-scoped UI components that reuse the existing design tokens.
- Demo usability improvements that stay honest about on-chain state.

## Ground rules

- **No fake data.** Do not hard-code vote totals, transaction hashes, proposal states, election results, or success messages. Read contract state and surface real transaction results. Election totals must stay at the contract's sealed value until the deadline.
- **No arbitrary execution.** Keep proposal actions constrained. Do not add a general "call any contract with any calldata" path to the demo treasury.
- **No privileged tiebreaks.** Election ties certify no winner by design. Do not add an owner-only override to resolve them.
- **No secrets.** Never commit private keys, seed phrases, API keys, or real credentials. The demo signer keys are public Anvil test keys and must stay clearly labeled.
- **Respect the design system.** Civic broadsheet: warm paper canvas, graphite ink, bottle green for decisions, blue pencil for editorial structure, turmeric marker used sparingly. Status colours are reserved for status. See [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md).
- **Respect motion preferences.** Anything animated must honor `prefers-reduced-motion` and must not block interaction.
- **Tests are part of the change.** New governance behavior needs Foundry coverage; new UI logic needs Vitest coverage.

## Contract changes

Any change to snapshotting, quorum, approval, deadlines, queueing, or execution must:

1. Keep the on-chain rules authoritative and documented in the contract comments and `docs/SMART_CONTRACT_SPEC.md`.
2. Add or update Foundry tests covering the happy path **and** the rejection path (e.g. duplicate vote, early execution, second execution, zero-weight vote, insufficient treasury balance).
3. Keep the generated ABIs in sync by running `npm run deploy:local`.

Run formatting with `npm run format` (Prettier + `forge fmt`) before opening a PR.

## Pull requests

`main` is protected. A pull request cannot merge until:

- All three CI jobs pass — `Web (format, types, lint, unit, build)`,
  `Contracts (build, test)`, and `E2E (Anvil + Playwright)`.
- The branch is up to date with `main` (strict: a stale branch has to be rebased or merged
  before the checks count).
- One review has approved it, and any review is dismissed when new commits are pushed.
- Every review conversation is resolved.

Force pushes and branch deletion are disabled.

**The maintainer can bypass all of this.** `enforce_admins` is off, on purpose: the project
has one maintainer, and requiring a second approver would lock `main` rather than protect
it. The practical consequence, stated plainly so nobody is surprised by it: outside
contributors are genuinely gated by CI and review, and the maintainer is not. If the project
gains a second maintainer, turning `enforce_admins` on is the right next step — the setting
exists and only needs flipping.

Include in the description:

- What changed and why.
- Screenshots or a short recording for UI changes.
- The exact commands you ran and their results (do not claim untested behavior).
- Security or governance implications.
- Known limitations or follow-up work.

Keep PRs focused. Large refactors should be discussed in an issue first.

## Commit style

Short imperative subject lines, e.g. `governor: reject zero-weight votes`, `web: fix mobile wallet drawer`, `docs: document execution delay`. Reference the relevant issue when there is one.

## Code of conduct

Be respectful, assume good intent, and give constructive feedback. See [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md). Harassment and discrimination are not tolerated.

## License

By contributing you agree that your contributions are licensed under the MIT License (see [`LICENSE`](LICENSE)).
