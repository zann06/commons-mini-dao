# MVP Scope & Acceptance Criteria

## Release objective

Deliver a fully working local DAO voting demo that does not require paid services, mainnet funds, a hosted RPC provider, or a paid API.

## Must ship

1. Local EVM chain startup (Anvil).
2. Deploy demo governance token and governance contract.
3. Mint demo tokens to several local test accounts.
4. Connect a browser wallet to the local chain.
5. Display DAO and token information.
6. Create proposal with title, description, duration, and supported action.
7. Record snapshot block at proposal creation.
8. Read historical voting power.
9. Cast For / Against / Abstain votes.
10. Prevent duplicate votes.
11. Enforce voting deadline.
12. Enforce quorum and approval threshold.
13. Show Passed / Defeated state.
14. Execute eligible passed proposal.
15. Show transaction hashes and event history.
16. Provide seed/reset scripts and a clear demo walkthrough.
17. Run a token-weighted election for a single office with a sealed tally and a permissionless finalize.

## Election requirement (added scope)

- Standalone `CommonsElection` contract: plurality, single choice.
- Candidates are registered by the election creator at creation time (2–32, unique names).
- One address casts one ballot: a candidate index, or an explicit abstention.
- Ballot weight comes from the token checkpoint at the election's snapshot block.
- `tally()` / `getResults()` revert with `ResultsSealed` until the deadline.
- Quorum = snapshot supply × `quorumBps`, measured over valid votes + abstentions.
- The strictly greatest candidate total wins. A tie for first certifies no winner.
- `finalize()` is permissionless and once-only after the deadline.
- The UI shows the real sealed state, then the real revealed totals, then the certified result.

## Demo scenario

Seed at least three local accounts:

- Alice: 100 governance tokens.
- Bob: 60 governance tokens.
- Charlie: 40 governance tokens.

Create one proposal with:

- Quorum: 50% of eligible snapshot voting power.
- Approval threshold: 50% of For + Against votes, or a clearly documented alternative.
- Voting duration: short configurable local demo duration.
- Action: call a safe mock treasury/target contract.

Demonstrate:

- Alice votes For.
- Bob votes Against.
- Charlie votes Abstain.
- Attempting a second vote from Alice is rejected.
- A post-snapshot token transfer does not change the proposal's recorded voting power.
- After deadline, outcome is calculated.
- If passed and any delay is satisfied, anyone can execute.
- If defeated, execution reverts.

The seed values are demonstration fixtures, not real users or real funds.

## Acceptance criteria

Implemented and verified in this repository (see `README.md` → Verification):

- [x] Fresh clone can install dependencies using documented commands.
- [x] Local chain can start without an API key.
- [x] Contracts deploy locally through a single documented script.
- [x] Demo token balances are seeded deterministically.
- [x] Wallet can connect to the local chain.
- [x] Proposal creation writes contract state.
- [x] Snapshot block is stored and used for voting power.
- [x] Each address votes at most once per proposal.
- [x] Vote weight equals historical voting power.
- [x] Voting is rejected before start or after deadline as appropriate.
- [x] Quorum calculation is covered by tests.
- [x] Approval calculation is covered by tests.
- [x] Abstain behavior is documented and tested.
- [x] Failed proposals cannot execute.
- [x] Successful proposals execute only once.
- [x] UI distinguishes transaction submitted, confirmed, reverted, and rejected.
- [x] UI does not show fake live data as blockchain data.
- [x] Responsive layout works on mobile and desktop.
- [x] Reduced-motion and 2D fallback are available.
- [x] README includes setup, demo steps, architecture, and limitations.
- [x] Election: candidates are fixed at creation and unique names are enforced on-chain.
- [x] Election: one ballot per address; a second ballot reverts.
- [x] Election: zero-weight ballots revert; weight is the snapshot checkpoint.
- [x] Election: totals are sealed on-chain until the deadline.
- [x] Election: quorum counts valid + abstain; abstain never adds to a candidate.
- [x] Election: plurality winner certified; a tie for first certifies no winner.
- [x] Election: finalize is permissionless and once-only.
- [x] Election: the browser test covers sealed totals → reveal → finalize → certified winner.

Notes on scope:

- "Wallet can connect" is verified with the deterministic local demo signers in the
  Playwright lifecycle tests. Injected browser wallets (e.g. MetaMask) are supported in
  the UI but are not covered by automated tests.
- Responsive layouts are implemented with Tailwind breakpoints but are not
  screenshot-tested in CI.
- DAO creation is a seeded demo DAO only; permissionless DAO deployment is deferred.
- Election creation is a deploy-script step. The contract constructor is public, but there
  is no in-app form for creating a new election.

## Explicitly defer

- Mainnet deployment.
- Paid RPC / hosted indexer requirements.
- Gas sponsorship.
- Cross-chain governance.
- DAO marketplace.
- Plugin marketplace.
- Anonymous voting.
- Advanced delegation.
- Real-value treasury custody.
- Ranked-choice, approval, or runoff elections; election creation from the UI; granting
  the winner an on-chain role.
