<div align="center">

<img src="docs/assets/logo.svg" width="88" height="88" alt="COMMONS crest" />

# COMMONS

**Mini DAO governance, on a real chain.**

Decide together. Build together.

[![License: MIT](https://img.shields.io/badge/License-MIT-185C3D?style=flat-square&labelColor=262622)](LICENSE)
[![Repo](https://img.shields.io/badge/repo-zann06%2Fcommons--mini--dao-185C3D?style=flat-square&labelColor=262622&logo=github&logoColor=white)](https://github.com/zann06/commons-mini-dao)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.28-185C3D?style=flat-square&labelColor=262622&logo=solidity&logoColor=white)](packages/contracts)
[![Foundry](https://img.shields.io/badge/Foundry-1.10.1-185C3D?style=flat-square&labelColor=262622)](https://book.getfoundry.sh/)
[![Next.js](https://img.shields.io/badge/Next.js-15-185C3D?style=flat-square&labelColor=262622&logo=nextdotjs&logoColor=white)](apps/web)
[![wagmi](https://img.shields.io/badge/wagmi-viem-185C3D?style=flat-square&labelColor=262622)](https://wagmi.sh/)
[![Tests](https://img.shields.io/badge/tests-62%20contract%20%C2%B7%2056%20unit%20%C2%B7%203%20e2e-185C3D?style=flat-square&labelColor=262622)](#verification)

[![Chain: Anvil](https://img.shields.io/badge/chain-Anvil%2031337-8A6118?style=flat-square&labelColor=262622)](#quickstart-fresh-clone)
[![Status: unaudited](https://img.shields.io/badge/status-unaudited-A33B32?style=flat-square&labelColor=262622)](#contributing--security)
[![No keys](https://img.shields.io/badge/no%20API%20keys-no%20paid%20RPC-185C3D?style=flat-square&labelColor=262622)](#configuration)
[![i18n](https://img.shields.io/badge/i18n-EN%20%7C%20ID-185C3D?style=flat-square&labelColor=262622)](#internationalisation)

</div>

---

<div align="center">
<img src="docs/assets/screenshots/01-landing.png" alt="COMMONS landing page: civic broadsheet layout with a hexagonal crest, a turmeric-highlighted headline, and the live consensus plate showing the 3D governance orb" width="880" />
</div>

COMMONS is an open-source, local-first mini DAO governance platform: a Next.js application over real Solidity contracts. Members create proposals, vote with snapshot token power, and execute passed proposals through a governor-enforced timelock and a bounded mock treasury. A separate election contract runs token-weighted plurality votes for a single office, with results sealed until the deadline.

Every proposal, vote, tally, state transition, treasury grant, ballot, and election result in the UI is read from or written to contracts on a local [Anvil](https://book.getfoundry.sh/anvil/) chain. There are no fake vote totals, no mocked transaction hashes, and no hosted services required.

> **Status:** reference/demo implementation. Contracts are **unaudited** and hold **test ETH only**. Do not use this project to custody real assets.

## Table of contents

- [What actually works](#what-actually-works)
- [Screenshots](#screenshots)
- [Stack](#stack)
- [Requirements](#requirements)
- [Quickstart (fresh clone)](#quickstart-fresh-clone)
- [Demo walkthrough](#demo-walkthrough)
- [Governance rules (contract source of truth)](#governance-rules-contract-source-of-truth)
- [Commands](#commands)
- [Verification](#verification)
- [Internationalisation](#internationalisation)
- [Project layout](#project-layout)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)
- [Development server latency](#development-server-latency)
- [Contributing & security](#contributing--security)
- [License](#license)

---

## What actually works

Verified on a clean local Anvil chain (see [Verification](#verification) for exact commands and results):

| Capability           | Implementation                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| Governance token     | OpenZeppelin `ERC20Votes` + `ERC20Permit`, fixed 200 CMNS supply, ownership renounced after seeding |
| Snapshot voting      | `snapshotBlock = block.number - 1`; weight from `getPastVotes(voter, snapshotBlock)`                |
| One vote per address | `AlreadyVoted` revert; the UI disables the vote buttons from the on-chain receipt                   |
| Deadlines            | Timestamp-based; voting is closed at `endTime` (exclusive end)                                      |
| Quorum               | `For + Against + Abstain >= snapshot total supply × quorumBps / 10_000` (50% in the demo)           |
| Approval             | `For / (For + Against) >= approvalThresholdBps` (50% in the demo); zero decisive votes fails        |
| Abstain semantics    | Counts toward quorum, excluded from the approval denominator                                        |
| Execution            | Passed → queue → 60s contract-enforced delay → permissionless execute, exactly once                 |
| Treasury             | `MockTreasury` deployed and owned by the governor; ETH grants only; no arbitrary calldata; no admin |
| Elections            | `CommonsElection`: plurality, one ballot per address, candidates fixed at creation, sealed tally    |
| Election quorum      | Valid votes + abstentions `>= snapshot supply × quorumBps / 10_000` (50% in the demo)               |
| Election finalize    | Permissionless and once-only after the deadline; a tie for first certifies no winner                |
| Activity             | Reconstructed from real governor/treasury/election event logs with transaction hashes               |
| Wallet               | Injected wallets plus deterministic local Anvil demo signers                                        |
| Time travel          | Local-only `evm_increaseTime` + `evm_mine` control for the demo                                     |

Out of scope (documented, not faked): permissionless DAO creation, election creation from the UI, proposal cancellation, upgrades, arbitrary contract calls, token-weighted delegation strategies, anonymous voting, ranked-choice or runoff elections, on-chain offices for election winners, hosted indexers, testnet/mainnet deployments.

---

## Screenshots

All captured from a running `npm run demo` instance, not mocked up.

### The workspace

Sidebar, wallet, office header, ballot, and live panel on one page — the same layout on desktop and mobile.

<img src="docs/assets/screenshots/03-election-overview.png" alt="Full elections page: sidebar navigation, office header with countdown, three-candidate ballot, and live participation panel" width="880" />

### The ballot

Three candidates, each with a generated pencil portrait. `CommonsElection` stores only a name and a bio, so the portraits are deterministic SVG sketches in the paper palette — clearly labelled as placeholders rather than passed off as photographs.

<img src="docs/assets/screenshots/02-ballot.png" alt="Election ballot: three candidates with pencil-sketch portraits, sealed tally badge, and per-candidate select buttons" width="880" />

### A real ballot, recorded on-chain

After Alice/Bob cast a ballot, the receipt is built from the `BallotCast` log: the actual transaction hash, the block that mined it, and the weight the contract recorded. Nothing here is fabricated.

<img src="docs/assets/screenshots/04-vote-receipt.png" alt="Vote receipt card showing a real transaction hash, the block that mined it, the recorded weight, and the chosen candidate portrait" width="880" />

### Live participation while the tally stays sealed

`tally()` and `getResults()` revert with `ResultsSealed` until the deadline, so the live panel reports what is genuinely public: ballots cast, total weight, turnout, and quorum progress — all reconstructed from `BallotCast` events.

<img src="docs/assets/screenshots/05-live-results.png" alt="Live provisional results panel: 3 ballots cast, 200 CMNS vote weight, 100% turnout, quorum reached" width="880" />

### Certified outcome

`finalize()` is permissionless and once-only. A tie for first certifies no winner. Here Bob Ramirez is certified with the exact on-chain weight, and the quorum line reads `200 / 100 CMNS` — 160 valid plus 40 abstained.

<img src="docs/assets/screenshots/07-certified-result.png" alt="Certified outcome panel: quorum 200 / 100 CMNS, 160 CMNS valid votes, 40 CMNS abstentions, winner Bob Ramirez" width="880" />

### Anyone can re-check the result

The UI never asks to be trusted. Every figure on the results card is reproducible with the calls below against the same contract.

<img src="docs/assets/screenshots/08-verify-on-chain.png" alt="Verify this yourself panel listing election.getResults(), election.tally(), election.getBallot(address), and election.finalize()" width="880" />

### Mobile

The same ballot at 390 px: portraits stay visible, nothing overflows horizontally.

<img src="docs/assets/screenshots/06-mobile-ballot.png" alt="Mobile ballot at 390px width showing three candidate cards with portraits and select buttons" width="300" />

---

## Stack

- **Contracts:** Solidity `0.8.28`, Foundry (`forge`/`anvil` 1.10.1), OpenZeppelin Contracts
- **App:** Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS
- **Web3:** wagmi + viem, injected connector from `@wagmi/core`
- **Motion:** Anime.js + Three.js / React Three Fiber (hero only, with reduced-motion and 2D fallback)
- **Tests:** Foundry, Vitest + Testing Library, Playwright

---

## Requirements

- Node.js **20.9+** (verified on Node 25.2.1, npm 11.6.2)
- [Foundry](https://book.getfoundry.sh/getting-started/installation) (`forge`, `anvil`) on `PATH`
- A browser for the UI; Chromium is installed automatically for Playwright via `npx playwright install chromium`

Foundry installs to `~/.foundry/bin`. If `forge`/`anvil` are not found in a fresh shell, add that directory to `PATH`. The repository scripts resolve the binaries from `~/.foundry/bin` automatically where they can.

---

## Quickstart (fresh clone)

```bash
git clone https://github.com/zann06/commons-mini-dao.git
cd commons-mini-dao
npm install
npm run demo
```

`npm run demo` starts Anvil on `127.0.0.1:8545` (chain `31337`), waits for RPC, compiles and deploys the contracts, seeds the demo accounts, funds the treasury, and starts Next.js on <http://127.0.0.1:3000>.

Then open <http://127.0.0.1:3000>.

### Run the steps separately

```bash
# terminal 1
npm run chain

# terminal 2 — once Anvil is up
npm run deploy:local

# terminal 3
npm run dev
```

`npm run deploy:local` writes the real addresses and ABIs to `apps/web/src/generated/deployment.json` and `apps/web/src/generated/abis.ts`. Restarting Anvil discards state; redeploy and reload the app.

### Seeded demo state

| Account | Address                                      | CMNS | Role                               |
| ------- | -------------------------------------------- | ---- | ---------------------------------- |
| Alice   | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` | 100  | Proposer / voter                   |
| Bob     | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` | 60   | Voter / grant recipient            |
| Charlie | `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC` | 40   | Abstain voter                      |
| Dave    | `0x90F79bf6EB2c4f870365E785982E1f101E93b906` | 0    | Observer; zero-weight votes revert |

- Total supply: **200 CMNS** (token ownership renounced, no further minting)
- Treasury: **10 test ETH**, deployed by and owned by the governor
- Quorum **50%** (100 CMNS), approval **50%** of For + Against
- Voting duration chosen per proposal (default 2 minutes), execution delay **60 seconds**
- Seeded election: "President of the Student Body 2026", 3 candidates, 600s window, 50% quorum

The private keys in `apps/web/src/lib/demo-accounts.ts` are the public, deterministic Anvil development keys. They only work against this local chain. Never send real funds to these addresses.

---

## Demo walkthrough

1. Open the wallet dialog and connect **Alice** (local demo signer, 100 CMNS).
2. Go to **Create proposal**, choose **Treasury grant**, set the recipient to Bob, the amount to `0.25`, add a purpose, and submit. This is a real transaction.
3. On the proposal page, confirm **Your snapshot power = 100 CMNS**, then click **For**.
4. Switch to **Bob** in the wallet dialog and vote **Against** (60 CMNS).
5. Switch to **Charlie** and vote **Abstain** (40 CMNS).
6. Switch back to **Alice**: the vote buttons are disabled and the on-chain receipt is shown. A second vote would revert with `AlreadyVoted`.
7. Click **Advance 2m** in the header. The state becomes **Passed** (participation 200 CMNS ≥ 100 quorum, approval 100/160 = 62.5% ≥ 50%).
8. Click **Queue proposal**. The 60-second execution delay starts. Queueing is permissionless — any account may do it.
9. Click **Advance 2m** again, then **Execute proposal**. The treasury sends 0.25 ETH to Bob exactly once; a second execution reverts with `AlreadyExecuted`.
10. Open **Treasury** and **Activity** to see the grant row and the real transaction hashes.

### Election walkthrough

1. Open **Elections**. The seeded office is "President of the Student Body 2026" with three candidates.
2. Connect **Alice** and select a candidate, then click **Cast ballot**. The transaction is real; the receipt reads back from `getBallot`.
3. Notice that every candidate total still shows `0`. That is the contract's sealed tally — `tally()` and `getResults()` revert with `ResultsSealed` until the deadline.
4. Switch to **Bob** and vote for a different candidate. Switch to **Charlie** and **Abstain** (his 40 CMNS counts toward quorum only).
5. Click **Advance 2m** repeatedly to pass the 600-second window. The real totals appear and the badge switches to **Awaiting finalize**.
6. Click **Finalize election**. Any account may do it, and only once. The winner is certified with their exact on-chain weight; a tie for first would certify no winner.

The same lifecycle is reproduced without a browser by `npm run demo:verify` (governor) and `scripts/verify-election.mjs` (election).

---

## Governance rules (contract source of truth)

- `CommonsGovernor.sol` stores proposals with `snapshotBlock`, `startTime`, `endTime`, `quorumRequired`, and `approvalThresholdBps`.
- Proposal creation requires the proposer to hold active votes at the current block; the snapshot is the previous block.
- Quorum is computed from the **snapshot total supply**, not the current supply.
- Votes are weighted by `getPastVotes(voter, snapshotBlock)`, so transfers after creation cannot change that proposal's result.
- Voting is closed at `block.timestamp >= endTime`; zero-weight votes revert with `NoVotingPower`.
- Approval is `For * 10_000 >= (For + Against) * approvalThresholdBps`; `For + Against == 0` always fails.
- Execution requires `state == Queued` and `block.timestamp >= executeAfter`; it is once-only and permissionless.
- The only value-moving action is `TreasuryGrant`: a fixed ETH amount to a fixed recipient with a required memo. The treasury rejects any caller that is not its immutable governor.

### Elections (`CommonsElection.sol`)

- A standalone contract, deliberately not a governor action type: an election moves no funds and has no timelock.
- `snapshotBlock = block.number - 1` at construction; every ballot weight comes from `getPastVotes(voter, snapshotBlock)`.
- Candidates are registered by the creator at construction. Names must be unique, and the count must be 2–32.
- `castBallot(uint16 candidateIndex, bool abstain)` allows exactly one ballot per address. `NoVotingPower` reverts a zero-weight ballot.
- Plurality, single choice. The strictly greatest weight wins. A tie for first place certifies no winner — no admin override, no second round.
- `tally()` and `getResults()` revert with `ResultsSealed` before `endTime`, so partial results cannot influence later voters.
- Quorum = `snapshot supply × quorumBps / 10_000`, measured over valid votes + abstentions. Abstentions never count toward a candidate.
- `finalize()` is permissionless and once-only. If quorum is missed, no winner is certified.

`docs/SMART_CONTRACT_SPEC.md`, `docs/ARCHITECTURE.md`, and `docs/SECURITY.md` describe the intended rules and threat model in more detail.

---

## Commands

| Command                            | What it does                                                                       |
| ---------------------------------- | ---------------------------------------------------------------------------------- |
| `npm run demo`                     | Anvil + build + deploy + seed + Next.js dev server                                 |
| `npm run chain`                    | Anvil only, chain 31337 on port 8545                                               |
| `npm run contracts:build`          | `forge build`                                                                      |
| `npm run contracts:test`           | Foundry test suite                                                                 |
| `npm run deploy:local`             | Compile, deploy, seed, regenerate ABIs/deployment JSON                             |
| `npm run dev`                      | Next.js dev server only                                                            |
| `npm run build`                    | Next.js production build                                                           |
| `npm run typecheck`                | TypeScript, no emit                                                                |
| `npm run lint`                     | ESLint, zero warnings allowed                                                      |
| `npm run test:web`                 | Vitest + Testing Library                                                           |
| `npm run test:e2e`                 | Starts Anvil, deploys, then runs the Playwright governance + election tests        |
| `npm run demo:verify`              | On-chain governor lifecycle verifier (requires a deployed chain)                   |
| `node scripts/verify-election.mjs` | On-chain election verifier (requires a deployed chain)                             |
| `npm run demo:advance -- 120`      | Advance local Anvil time by N seconds                                              |
| `npm run format`                   | Prettier + `forge fmt` (config in `.prettierrc.json`; generated artifacts ignored) |

`npm run test:e2e` requires port `8545` to be free; stop any running Anvil first. It starts its own chain and cleans up afterwards.

---

## Verification

These are the exact commands that were executed for this build, with their results:

```text
npm run contracts:test   → 62 passed, 0 failed (5 treasury, 8 token, 20 election, 29 governor)
npm run test:web         → 8 files, 56 tests passed (format helpers, governance config, i18n parity,
                           proposal UI, live region, error states, event indexer)
npm run typecheck        → clean
npm run lint             → clean (--max-warnings=0)
npm run build            → production build succeeded (11 page routes, including /elections)
npm run format           → clean; `prettier --check` and `forge fmt --check` both report no changes
npm run demo:verify      → on-chain governor lifecycle passed, including rejected duplicate vote,
                           rejected zero-weight vote, rejected second execution, and a
                           real 0.25 test ETH treasury grant
node scripts/verify-election.mjs
                         → on-chain election checks passed: sealed tally before the deadline,
                           duplicate ballot rejected, zero-weight ballot rejected, snapshot
                           weight 100, early finalize rejected, permissionless finalize, quorum
                           160 valid + 40 abstain, winner candidate 0 with 100 CMNS, and a
                           second finalize rejected
npm run test:e2e         → 3 Playwright tests passed
                           (a) governance: create → For/Against/Abstain → snapshot 100 CMNS →
                               advance → Passed → queue → advance → execute → treasury grant row
                           (b) election:   three ballots → totals sealed at 0 → advance →
                               totals revealed → finalize → certified winner → reload persistence
                           (c) language:   switch to Indonesian through the header, assert
                               `<html lang="id">`, and confirm the choice survives a reload
```

The Foundry suite covers proposal creation and snapshotting, historical voting power, post-snapshot transfers, duplicate votes, deadline boundaries, quorum and approval boundaries, abstain semantics, zero-decisive-vote failure, permissionless queue/execute, double execution, and treasury authorization/failure paths. The 20 election tests add sealed tallies, duplicate ballots, zero-weight ballots, out-of-range choices, duplicate candidate names, mismatched bio arrays, tie-for-first resolution, missed quorum, and once-only permissionless finalization.

Not covered by automated tests: injected browser-wallet signing against MetaMask (the Playwright tests use the deterministic demo signers), mobile viewport layouts (responsive CSS is implemented but not screenshot-tested), and creating a new election from the UI (there is no such form; elections are deployed by script).

> **Bug found while capturing the screenshots above:** `Tally.quorumRequired` was declared in the struct but never assigned in `finalize()`, so the certified-outcome card rendered `160 / 0 CMNS`. Fixed in `CommonsElection.finalize()` and pinned by an assertion in `testFinalizeCertifiesPluralityWinner`. The screenshots on this page were retaken after the fix.

---

## Internationalisation

The whole interface ships in **English** and **Indonesian**, defaulting to Indonesian, with a toggle in the header that persists to `localStorage`.

- Dictionaries live in `apps/web/src/lib/i18n/en.ts` and `id.ts`.
- `apps/web/src/lib/i18n/i18n.test.ts` enforces parity on every run: identical key sets, no duplicates, matching `{placeholder}` sets, and no one-sided blanks. A key added to only one language fails the suite.
- Components receive translation keys, never pre-built sentences, so wording stays with the component that owns the context.
- A Playwright test drives the real header control, asserts `<html lang="id">`, and checks the choice survives a reload.

---

## Project layout

```text
commons/
├── apps/web/                     Next.js app (route group `(app)` + standalone landing page)
│   ├── src/app/                  Pages: /, /dashboard, /explore, /dao/[id], /proposal/[id], /elections, ...
│   ├── src/components/           UI primitives, wallet, layout, proposal, election, landing components
│   ├── src/lib/                  wagmi config, hooks, formatting, constants, demo accounts
│   ├── src/generated/            Generated ABIs + deployment JSON (real, from Foundry artifacts)
│   ├── vitest.config.ts          Vitest + jsdom configuration
│   └── next.config.mjs
├── packages/contracts/
│   ├── src/CommonsToken.sol      ERC20Votes token
│   ├── src/CommonsGovernor.sol   Proposals, snapshot voting, quorum/approval, queue/execute
│   ├── src/MockTreasury.sol      Governor-owned ETH treasury with recorded grants
│   ├── src/CommonsElection.sol   Plurality election with a sealed tally
│   └── test/                     Foundry test suites
├── scripts/                      deploy, verify, e2e, advance-time helpers
├── tests/e2e/                    Playwright governance + election lifecycles
├── docs/                         PRD, architecture, design system, contract spec, security
│   └── assets/                   Logo + screenshots used by this README
├── .env.example                  All optional; the demo needs no variables
├── CONTRIBUTING.md
├── SECURITY.md
└── LICENSE                       MIT
```

### Routes

`/` landing · `/dashboard` overview · `/explore` DAO discovery · `/dao/[id]` DAO overview · `/dao/[id]/proposals` list · `/dao/[id]/proposals/create` create · `/proposal/[id]` detail + voting · `/elections` election + ballot · `/treasury` treasury · `/activity` event history · `/docs` in-app docs.

---

## Configuration

No environment variables are required. Copy `.env.example` to `apps/web/.env.local` only if you need to override the RPC URL, hide the local time-travel control (`NEXT_PUBLIC_ALLOW_TIME_TRAVEL=false`), or point at an optional explorer. There are no API keys, database URLs, or hosted services in this MVP.

---

## Troubleshooting

| Symptom                             | Fix                                                                                                                                                                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RPC offline`, empty data           | Start Anvil (`npm run chain` or `npm run demo`). After restarting the chain, run `npm run deploy:local` and reload.                                                                                                                                                 |
| `forge` / `anvil` not found         | Add `~/.foundry/bin` to `PATH`, or set `FORGE_BIN` / `ANVIL_BIN`.                                                                                                                                                                                                   |
| Port 8545 already in use            | Stop the existing Anvil instance; `npm run test:e2e` refuses to reuse a busy port.                                                                                                                                                                                  |
| Wrong network in an injected wallet | Add and switch to chain `31337`, RPC `http://127.0.0.1:8545`; the wallet dialog has both actions.                                                                                                                                                                   |
| `ProposerHasNoVotes`                | Self-delegate CMNS once from the dashboard, or use Alice/Bob/Charlie.                                                                                                                                                                                               |
| `ExecutionTooEarly`                 | Queue first, then advance past the 60s delay.                                                                                                                                                                                                                       |
| `InsufficientBalance` on a grant    | The treasury holds 10 test ETH; redeploy to re-seed.                                                                                                                                                                                                                |
| Election totals all read `0`        | Expected while voting is open: `tally()` reverts with `ResultsSealed`. Advance time past the window to reveal.                                                                                                                                                      |
| `ElectionNotOver` when finalizing   | Finalization is timestamp-gated; advance local time past the election deadline first.                                                                                                                                                                               |
| Playwright browser missing          | `npx playwright install chromium`.                                                                                                                                                                                                                                  |
| First visit to a page feels slow    | Expected in dev: `next dev` compiles each route on first request. A route can take 10–25s the first time and is cached after. Navigation shows a progress rail and a spinner on the clicked nav row; see [Development server latency](#development-server-latency). |

---

## Development server latency

`npm run demo` runs `next dev`, which compiles each route on its first request. That
compile is the reason a page can feel heavy the first time you open it: measured on
this machine, a cold navigation took **15–25s**, while the same navigation in a
production build (`npm run build` + `npm start`) took **200–590ms**.

This is a dev-server cost, not an application one. Two things make it visible rather
than confusing:

- **A progress rail** under the workspace header appears on any internal navigation and
  clears when the new route commits. It is deliberately indeterminate — the router only
  reports "started" and "committed", so the bar never claims to know how much is left.
- **A spinner on the clicked nav row**, driven by Next's own `useLinkStatus`, so the row
  you clicked is the one that shows it is working.

Both are announced through a polite live region, and both degrade to a static mark
under `prefers-reduced-motion`. The route-level `loading.tsx` skeletons still render
the page shape while the segment is fetched.

If you want navigation to feel like production while developing, run the built app:

```bash
npm run build
npm start
```

---

## Contributing & security

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md). Please do not report exploitable issues in public threads, and never commit private keys or real secrets.

Questions about running the demo are welcome in [Discussions](https://github.com/zann06/commons-mini-dao/discussions); bug reports and scoped feature requests belong in [Issues](https://github.com/zann06/commons-mini-dao/issues).

`main` is protected: a pull request needs all three CI jobs green (Web, Contracts, E2E), a branch up to date with `main`, and one approving review before it can merge. Admins can bypass that, which is deliberate while the project has a single maintainer — [CONTRIBUTING.md](CONTRIBUTING.md#pull-requests) spells out what that means.

## License

MIT — see [LICENSE](LICENSE). Copyright © 2026 [zann06](https://github.com/zann06). Dependencies retain their own licenses; OpenZeppelin Contracts is MIT.
