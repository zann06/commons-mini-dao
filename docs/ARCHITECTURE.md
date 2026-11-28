# Architecture

## System shape

```text
Next.js (App Router, client components)
   │  wagmi hooks / viem clients
   ├─ injected wallet connector  ──┐
   └─ local demo signers (viem)  ──┤
                                   ▼
                    Anvil chain 31337 @ 127.0.0.1:8545
                                   │
           ┌────────────────────────┼─────────────────────────┬──────────────────┐
           ▼                        ▼                         ▼                  ▼
    CommonsToken             CommonsGovernor             MockTreasury     CommonsElection
    (ERC20Votes)        (proposals, votes, queue,     (immutable governor,  (plurality vote,
                         execute; deploys treasury)    ETH grants only)     sealed tally)
```

There is no backend, database, indexer, or hosted RPC. The browser reads contract state directly over JSON-RPC and writes real transactions. Activity history is reconstructed from event logs starting at the deployment block.

## Contracts

### `CommonsToken.sol`

- OpenZeppelin `ERC20` + `ERC20Permit` + `ERC20Votes`.
- `owner` may mint during local seeding; ownership is renounced by the deploy script, so the demo supply is fixed at 200 CMNS.
- Checkpoints power `getPastVotes(voter, blockNumber)` used by the governor.

### `CommonsGovernor.sol`

- Stores `Proposal` records with proposer, timestamps, `snapshotBlock`, `quorumRequired`, `approvalThresholdBps`, action fields, tallies, and state flags.
- Deploys its own `MockTreasury` in the constructor, so the treasury's governor address is immutable and there is no separate admin.
- `createProposal` requires active votes, captures `snapshotBlock = block.number - 1`, computes `quorumRequired` from the snapshot total supply, and bounds the voting duration.
- `castVote` validates the window, the one-vote-per-address rule, and non-zero historical weight; it stores a `VoteReceipt` and updates tallies.
- `state` derives Active/Defeated/Succeeded/Queued/Executed from timestamps, flags, and the outcome math.
- `queue` requires `Succeeded` and records `executeAfter = now + executionDelay`.
- `execute` requires `Queued` and `now >= executeAfter`, marks executed before the external call (checks-effects-interactions + `nonReentrant`), then either emits for a `Signal` or calls `treasury.executeGrant` for a `TreasuryGrant`.

### `MockTreasury.sol`

- Immutable `governor`; `receive()` accepts ETH and emits `Deposit`.
- `executeGrant` is governor-only, rejects zero address/amount and insufficient balance, records the grant before transferring, and is `nonReentrant`.
- No owner, no sweep, no arbitrary call, no upgrade path.

### `CommonsElection.sol`

- A standalone contract, deliberately **not** a governor action type. It moves no funds, has no timelock, and does not touch the treasury.
- Constructor takes the `IVotes` token, title, description, voting duration, `quorumBps`, and parallel candidate name/bio arrays. It captures `snapshotBlock = block.number - 1`, computes `quorumRequired` from the snapshot total supply, and registers 2–32 candidates.
- Creation is gated on the creator holding voting power at the current block, so spam elections cost a real stake.
- `castBallot(uint16 candidateIndex, bool abstain)` enforces the window, one ballot per address, in-range candidate index, and non-zero historical weight; it writes the `Ballot` before touching tallies.
- The tally accumulates `validVotes` and `abstainVotes` plus per-candidate totals, but `tally()` and `getResults()` revert with `ResultsSealed` before `endTime` so partial results stay hidden.
- `finalize()` is permissionless and once-only. It computes quorum over valid + abstain, finds the strictly greatest candidate total, and records `tie = true` (no winner) when two or more candidates share the top total — including the all-zero case.
- `state()` maps to Active / Finalized / Invalid from the recorded tally flags. There is no owner, no pause, no vote editing, and no tiebreak.

## Elections vs. proposals

They are separate systems on purpose:

|                   | Proposals (`CommonsGovernor`)          | Elections (`CommonsElection`)      |
| ----------------- | -------------------------------------- | ---------------------------------- |
| Purpose           | Decide and execute an action           | Elect one candidate                |
| Outcome           | Signal or bounded ETH grant            | A certified name, nothing else     |
| Voting            | For / Against / Abstain, weighted      | One candidate or abstain, weighted |
| Threshold         | Quorum **and** approval                | Quorum only, then plurality        |
| Result visibility | Live tallies as votes land             | Sealed until the deadline          |
| Execution         | Queue → delay → permissionless execute | Permissionless `finalize()`        |
| Tie handling      | Approval math decides                  | Tie certifies no winner            |

## Frontend

- **Providers** (`app/providers.tsx`): `WagmiProvider` → `QueryClientProvider` → `ToastProvider` → `WalletProvider`.
- **Wallet** (`components/wallet/`): supports an injected connector plus four deterministic local demo signers backed by viem `createWalletClient`. Demo signers are persisted in `localStorage` and are clearly labeled local-only.
- **Data hooks** (`lib/hooks/`): typed `readContract` calls via wagmi for proposals, treasury, DAO parameters, members, the connected wallet, and the election (`useElection`, `useElectionBallot`); `useActivity` parses governor/treasury/election logs; `useChainClock` reads the latest block timestamp so countdowns, execution eligibility, and the election deadline survive local time travel.
- **Writes** (`useGovernanceActions`): every write goes through one `send` helper that reports pending → confirmed/failed with the real transaction hash and invalidates React Query caches after mining. Election writes (`castBallot`, `finalizeElection`) use the same path.
- **Generated artifacts**: `lib/generated/abis.ts` and `lib/generated/deployment.json` are produced by `scripts/deploy-local.mjs` from compiled Foundry artifacts. The app refuses to pretend contracts exist when `isDeploymentConfigured` is false.

## Local time travel

`useTimeTravel` calls Anvil's `evm_increaseTime` and `evm_mine`. It is enabled only when the generated deployment targets Anvil and `NEXT_PUBLIC_ALLOW_TIME_TRAVEL !== "false"`. All deadline and execution-delay UI is derived from chain time (`useChainClock`), not wall-clock time, so the demo stays consistent after advancing.

## Testing layers

| Layer             | Tool                          | Scope                                                                                                  |
| ----------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------ |
| Contracts         | Foundry                       | Snapshot, quorum, approval, deadlines, duplicate votes, execution, treasury authorization, election    |
| Utilities/UI      | Vitest + Testing Library      | Formatting, governance constants vs deployment fixture, status/vote/quorum/approval components         |
| Browser lifecycle | Playwright                    | Proposals: create → three votes → advance → pass → queue → execute → treasury row                      |
| Browser lifecycle | Playwright                    | Elections: three ballots → sealed totals → advance → reveal → finalize → certified winner              |
| On-chain verifier | `scripts/verify-demo.mjs`     | Governor lifecycle plus rejected duplicate vote, zero-weight vote, and second execution                |
| On-chain verifier | `scripts/verify-election.mjs` | Sealed tally, duplicate ballot, zero weight, quorum, permissionless finalize, second finalize rejected |

## Design decisions and tradeoffs

- **Custom governor instead of OpenZeppelin Governor** — the PRD's rules (abstain semantics, bounded actions, queue delay) are small enough to implement explicitly and test directly. OpenZeppelin `ERC20Votes` is still used for checkpoints.
- **Governor-deployed treasury instead of `TimelockController`** — keeps the call graph minimal and auditable: one immutable owner, one bounded action, one delay. The delay lives in the governor.
- **Timestamp deadlines, block-number snapshots** — deadlines must be advanceable for the demo; snapshots must be block-based to use ERC20Votes checkpoints. Both are documented and tested.
- **No indexer** — `getLogs` from the deployment block is enough for a local demo and avoids infrastructure. A production system would need a resilient indexer.
- **Election as a separate contract** — folding an election into the governor would either bloat the action enum or force a fake treasury-shaped action. Keeping `CommonsElection` standalone means the proposal path stays tiny, and the election holds no value and no privileged role.
- **Sealed tally in the contract, not the UI** — hiding results in React would be a lie; anyone could read the contract. Reverting `tally()`/`getResults()` until `endTime` makes the seal a real on-chain property, and the UI simply renders the resulting zeroes.
- **No admin tiebreak** — a tie for first certifies no winner. An override would need an owner key, which is exactly the trust assumption this project avoids. A production system might prefer an explicit runoff election instead.
- **Motion is progressive** — Anime.js reveals run on `IntersectionObserver` and are skipped entirely under `prefers-reduced-motion`. The hero 3D scene falls back to a static CSS orb when WebGL is unavailable or reduced motion is requested, so no content depends on animation to become visible.
