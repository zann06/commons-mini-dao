# Product Requirements Document — COMMONS

**Version:** 1.0  
**Product:** COMMONS — Mini DAO Governance Platform  
**Tagline:** Decide together. Build together.  
**Category:** Web3 / DAO Governance  
**License direction:** MIT  
**Primary deployment:** Local-first, self-hostable web application

## 1. Product overview

COMMONS is an open-source mini DAO governance platform. It enables a community to create a governance space, publish proposals, vote using token-based voting power, inspect transparent outcomes, and execute approved actions through a smart contract.

The MVP intentionally focuses on the fundamental governance lifecycle rather than becoming a broad DAO marketplace or social network.

## 2. Problem

Communities often make decisions through informal chat polls or spreadsheets. These processes can be difficult to audit, may depend on a central administrator, and do not provide a verifiable link between voting rights, results, and execution.

COMMONS provides a verifiable governance workflow using EVM smart contracts.

## 3. Goals

- Demonstrate a complete DAO proposal and voting lifecycle.
- Make voting power and governance rules understandable.
- Prevent voting-power manipulation after proposal creation through snapshot-based voting.
- Make passed proposals executable under explicit contract rules.
- Provide a free local demo and self-hosting path.
- Make the codebase approachable for open-source contributors.

## 4. Non-goals for MVP

- Multi-chain production support.
- Fiat payments or token trading.
- DAO marketplace and plugin marketplace.
- Anonymous/private voting or zero-knowledge voting.
- Full identity / proof-of-personhood system.
- Production-grade treasury management for valuable assets.
- Paid relayer or gas sponsorship dependency.
- Complex delegation and quadratic voting unless added after MVP.

## 5. Target users

- Campus clubs and student organizations.
- Online communities.
- Open-source project teams.
- Small project groups.
- Developers learning DAO governance.

### Roles

**DAO creator:** creates the DAO and configures governance parameters.  
**Member:** holds governance tokens and can vote when eligible.  
**Public visitor:** can inspect public DAO and proposal information.

The creator must not be able to silently alter votes or override finalized results.

## 6. Core features

### 6.1 Wallet connection

- Connect and disconnect an EVM wallet.
- Display connected address and selected chain.
- Detect unsupported network.
- Explain transaction signing before prompting the wallet.
- Provide clear pending, success, rejected, and failed transaction states.

### 6.2 DAO creation / demo DAO

For the MVP, support a straightforward DAO creation flow or a seeded demo DAO deployed by the local development script.

DAO configuration:

- Name and description.
- Governance token address.
- Voting duration.
- Quorum percentage.
- Approval threshold.
- Execution delay.
- Optional treasury address.

If fully permissionless DAO deployment makes the MVP too complex, prioritize a seeded demo DAO and document the limitation. Do not fake successful on-chain creation.

### 6.3 Proposal creation

Proposal fields:

- Title.
- Description.
- Proposed action type.
- Target contract (for contract-call proposals).
- Calldata or structured action parameters.
- Voting duration.
- Optional discussion link or off-chain comments.

The UI must explain that binding proposal actions are immutable once submitted, unless the contract explicitly supports a safe cancellation process.

### 6.4 Token-weighted voting

Voting options:

- For.
- Against.
- Abstain.

Voting power is derived from the member's governance-token balance at the proposal's snapshot block. Each address may vote once per proposal. A vote must not be weighted using the current token balance if the proposal uses a historical snapshot.

### 6.5 Snapshot voting

At proposal creation, record the snapshot block. Use a checkpoint-enabled token such as an ERC20Votes-compatible token or an equivalent tested historical-balance mechanism.

The contract must query historical voting power at the snapshot. Transferring or acquiring tokens after the snapshot must not change voting power for that proposal.

### 6.6 Voting period and outcome

Each proposal has:

- Start block or timestamp.
- End block or timestamp.
- Snapshot block.
- Quorum threshold.
- Approval threshold.

Recommended calculation:

- `participation = forVotes + againstVotes + abstainVotes`
- `quorumReached = participation >= quorumAmount`
- `approvalRate = forVotes / (forVotes + againstVotes)` when the denominator is non-zero.
- Proposal passes only if the voting period has ended, quorum is reached, and approval rate meets the configured threshold.

Abstain counts toward quorum but not toward the For/Against approval denominator. This rule must be visible in the UI and tests.

### 6.7 Proposal statuses

Use clear, deterministic states:

- Active
- Defeated
- Succeeded / Passed
- Queued (if timelock is enabled)
- Executed
- Canceled (only if cancellation is supported by contract rules)
- Expired (if a queued proposal misses its execution window)

Do not display Passed and Executed as interchangeable states.

### 6.8 Execution

- Only passed proposals may be queued or executed.
- Execution must be permissionless where appropriate: any account may trigger an eligible proposal.
- Contract validates status and execution conditions.
- Execution can happen only once.
- For sensitive actions, use an execution delay / timelock.
- MVP action types should be constrained and explicit, such as a demo treasury transfer to a recipient or a call to a mock target contract.
- Never allow arbitrary unreviewed calldata to drain a treasury in the demo.

### 6.9 Proposal list and detail

List filters:

- All
- Active
- Passed
- Defeated
- Queued
- Executed

Proposal detail displays:

- Title and description.
- Proposer.
- Snapshot block.
- Voting start and end.
- Quorum and approval thresholds.
- For / Against / Abstain totals.
- Current user's voting eligibility and snapshot voting power.
- Transaction hashes and explorer/local chain links where available.
- Execution status.

### 6.10 Treasury demo

Show token/native balance and a history of governance-approved demo actions. Treasury functionality must be clearly labeled as a local/test environment until independently reviewed.

### 6.11 Activity history

Show proposal created, vote cast, voting ended, proposal queued, and proposal executed events. Indexed UI data may be cached off-chain, but contract events/state remain the source of truth.

## 7. Hybrid architecture

**On-chain authoritative data**

- Governance configuration that affects voting.
- Proposal snapshot block and deadlines.
- Binding votes.
- Vote totals / outcome.
- Queue and execution state.
- Treasury actions.

**Off-chain convenience data**

- User display preferences.
- Proposal long-form metadata if content-addressed or referenced safely.
- Discussion and comments.
- Cached activity feed and analytics.

Do not treat an off-chain database value as authoritative for binding vote totals or execution eligibility.

For MVP, on-chain voting is the default binding mechanism. Off-chain signed polling may be a later optional mode, but must be clearly distinguished from binding on-chain votes and must include signature, nonce, chain/domain, deadline, and replay protection.

## 8. User journeys

### Create proposal

1. Connect wallet.
2. Open DAO.
3. Select Create Proposal.
4. Enter title, description, action, and duration.
5. Review snapshot and governance rules.
6. Submit transaction.
7. See pending / confirmed status and proposal details.

### Vote

1. Open active proposal.
2. UI reads snapshot voting power.
3. Select For, Against, or Abstain.
4. Review vote weight.
5. Confirm wallet transaction.
6. UI waits for receipt and updates from contract state/events.

### Finalize and execute

1. Voting deadline passes.
2. Contract outcome is calculated.
3. Failed proposal becomes Defeated.
4. Successful proposal becomes Succeeded.
5. If timelock is enabled, queue it and wait for delay.
6. Anyone can call execute once eligible.
7. UI shows transaction receipt and Executed status.

## 9. Pages

- `/` — landing page
- `/dashboard` — governance overview
- `/explore` — DAO / proposal discovery (simple MVP list)
- `/dao/[id]` — DAO overview
- `/dao/[id]/proposals` — proposal list
- `/dao/[id]/proposals/create` — proposal creation
- `/proposal/[id]` — proposal detail and voting
- `/treasury` — demo treasury
- `/activity` — event history
- `/docs` — user and developer documentation

## 10. Success metrics

- A new developer can run the local demo using documented commands.
- A user can complete proposal → vote → outcome → execute without paid services.
- Contract tests cover snapshot, quorum, threshold, double-vote prevention, deadline, and execution.
- UI accurately reflects on-chain state.
- A contributor can understand project structure and submit a focused change.

## 11. Product statement

COMMONS enables communities to make transparent collective decisions through token-weighted governance, snapshot voting, and programmable execution, powered by open-source EVM infrastructure.
