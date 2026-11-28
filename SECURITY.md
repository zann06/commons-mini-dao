# Security Policy

COMMONS is an **educational and demo** governance application. It is **not audited**, and the shipped configuration targets a local Anvil chain with test ETH only. Do not deploy it to a public network or use it to custody real assets without an independent security review.

## Supported scope

| Component                                         | Status                                                         |
| ------------------------------------------------- | -------------------------------------------------------------- |
| `CommonsGovernor`, `CommonsToken`, `MockTreasury` | Demo / reference. No audit. Local chain only.                  |
| `CommonsElection`                                 | Demo / reference. No audit. Holds no funds.                    |
| Next.js application                               | Demo / reference. Not hardened for hostile production traffic. |
| Deployment scripts                                | Local Anvil only. They do not support testnet or mainnet.      |

## Reporting a vulnerability

- Do **not** open a public issue for an exploitable vulnerability.
- Use GitHub Security Advisories (private vulnerability reporting) on the repository, or contact the maintainers privately.
- Include: affected contract/file, a description of the issue, reproduction steps (a Foundry test or script is ideal), and the impact you believe it has.
- Please allow reasonable time for a fix before disclosure.

There is no bug bounty. This project holds no real funds.

## Known limitations (by design)

- Contracts are unaudited and intentionally small; they are a teaching reference.
- Only one seeded DAO exists. There is no permissionless DAO factory.
- Only one seeded election is shown in the UI. `CommonsElection`'s constructor is public so a script can deploy more, but there is no in-app election creation form.
- Only two proposal action types exist: `Signal` (no funds move) and `TreasuryGrant` (fixed ETH amount to a fixed recipient with a required memo). **Arbitrary target/calldata execution is not implemented.**
- There is no proposal cancellation, no upgrade path, and no admin override of votes or outcomes.
- Elections certify a name only. Nothing in the protocol grants the winner an on-chain role, token, or spending power. Treat a certified winner as an off-chain signal.
- Election candidates are fixed at construction time; there is no add-candidate function and no way to edit or remove one afterwards.
- The demo signer private keys in `apps/web/src/lib/demo-accounts.ts` are the public deterministic Anvil keys. They are intentionally public and are only valid on a local chain. Never fund them.
- Voting deadlines use block timestamps while voting power uses block-number checkpoints. This is deliberate and documented; it assumes a local chain with predictable block production.
- Activity history is read directly from JSON-RPC logs starting at the deployment block. There is no resilient indexer, so very long-running chains or pruned RPC nodes may lose history.
- The local "Advance time" control calls `evm_increaseTime`/`evm_mine`. It only renders when the generated deployment targets Anvil and can be disabled with `NEXT_PUBLIC_ALLOW_TIME_TRAVEL=false`.

## Security properties the implementation does enforce

These are covered by the Foundry suite in `packages/contracts/test/`:

- **Snapshot integrity** — vote weight comes from `getPastVotes(voter, snapshotBlock)`. Transfers and mints after the snapshot do not change a proposal's weights or quorum requirement.
- **One vote per address** — a second `castVote` from the same address reverts with `AlreadyVoted`.
- **Zero-weight votes rejected** — addresses with no checkpointed power revert with `NoVotingPower`.
- **Deadline enforcement** — votes revert before `startTime` and at/after `endTime`.
- **Quorum and approval math** — quorum counts For + Against + Abstain; approval uses For / (For + Against); a zero decisive denominator always fails; comparisons are inclusive (`>=`) and tested at the boundary.
- **Execution authorization** — only `Succeeded → Queued → Executed` is possible; defeated or active proposals cannot queue or execute; execution before `executeAfter` reverts with `ExecutionTooEarly`; a second execution reverts with `AlreadyExecuted`.
- **Permissionless queue/execute** — any account may trigger these, but the contract enforces every precondition.
- **Bounded treasury authority** — `MockTreasury` has an immutable governor, no owner, no sweep, and no arbitrary call path. `executeGrant` reverts for any other caller (`NotGovernor`), records effects before transferring, and is `nonReentrant`. The governor marks the proposal executed before calling out, and a revert rolls the whole transaction back.
- **Input validation** — title/description/memo byte limits, non-zero recipient and amount, bounded voting duration, and bounded execution delay are enforced on-chain.

### Election-specific properties

- **Snapshot integrity** — `snapshotBlock = block.number - 1` at construction. Every ballot weight is `getPastVotes(voter, snapshotBlock)`, so later transfers cannot change an election.
- **One ballot per address** — a second `castBallot` reverts with `AlreadyVoted`.
- **Zero-weight ballots rejected** — `NoVotingPower` when the snapshot weight is zero.
- **Sealed results** — `tally()` and `getResults()` revert with `ResultsSealed` before `endTime`, so partial totals cannot influence later voters. The UI renders zeroed rows rather than guessing.
- **No admin override** — there is no owner, no pause, no vote-editing function, and no way to change the winner after `finalize()`.
- **Tie handling** — a tie for first place certifies no winner and moves the election to `Invalid`. There is no second round and no privileged tiebreak.
- **Missed quorum** — participation below `quorumRequired` finalizes with no winner; `state()` returns `Invalid`.
- **Permissionless, once-only finalize** — any account may call `finalize()` after the deadline; a second call reverts with `AlreadyFinalized`.
- **Creation constraints** — the creator must hold voting power (`ProposerHasNoVotes`), candidate count is 2–32, candidate names must be non-empty and unique (`DuplicateCandidate`), and the snapshot supply must be non-zero (`EmptySnapshot`).
- **Abstention isolation** — abstentions add to `abstainVotes` (quorum) but never to a candidate's total.
- **No value at risk** — `CommonsElection` holds no ETH, has no payable function, and cannot call out to other contracts.

## Secure contribution rules

- Never commit private keys, seed phrases, API secrets, or production credentials.
- Never present a frontend-only tally as authoritative; contract state must remain the source of truth. This includes elections: never render a "winner" before `finalize()` has written it on-chain.
- Do not add arbitrary-call execution to the demo treasury without a design review and tests.
- Any change to quorum, approval, snapshot, execution, or election tally logic must ship with Foundry tests covering the boundary cases listed above.
- Do not claim a feature works unless it has been executed against a real local chain.

## Before any public deployment

At minimum:

1. Independent audit of the contracts, including the treasury call path, the governor state machine, and the election tally/finalization path.
2. Replace the mock treasury with a reviewed, purpose-built treasury or timelock.
3. Replace demo signers with a real wallet flow and remove public keys from the bundle.
4. Add a resilient indexer or subgraph for activity history.
5. Re-evaluate timestamp-vs-block semantics for the target chain.
6. Add monitoring, incident response, and an explicit upgrade/ownership policy.

See also [docs/SECURITY.md](docs/SECURITY.md) for the original threat-model checklist.
