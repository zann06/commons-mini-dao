# Smart Contract Specification

This document describes expected behavior, not an audited implementation.

## Voting token

Use an ERC20Votes-compatible token with historical checkpoints. Demo minting may be enabled only in local/test deployment. Production token issuance policy must be explicit.

## Proposal data

A proposal should record:

- proposer
- description / metadata reference
- snapshot block
- start and end time or block
- quorum requirement
- approval threshold
- action target(s)
- action value(s)
- action calldata(s)
- execution state

Do not allow governance parameters that affect a proposal to be silently changed after creation.

## Snapshot

At proposal creation, capture a valid past block checkpoint. Ensure the snapshot is strictly earlier than the current block if required by the selected token checkpoint implementation. Test this boundary carefully.

Voting power is read from historical checkpoints at the recorded snapshot block.

## Vote casting

- Support For, Against, Abstain.
- Require active proposal.
- Require current time / block within voting period.
- Require non-zero voting power unless governance explicitly supports otherwise.
- Require `hasVoted[proposalId][voter] == false`.
- Mark vote before any external interaction.
- Use checks-effects-interactions and reentrancy protections where relevant.

## Outcome

Quorum participation includes For + Against + Abstain.
Approval rate uses For / (For + Against), with zero denominator handled as failure.
Passed only when quorum and approval threshold are both satisfied after voting ends.

Document whether threshold comparisons are inclusive (`>=`) and test exact-boundary values.

## Execution

- Only Succeeded / Queued proposals may execute according to configured delay.
- Execution is once-only.
- Failed / active / already executed proposals revert.
- Restrict actions to proposal payload committed at creation.
- Use a timelock for sensitive actions.
- Demo treasury action must target a mock treasury with test tokens only.

## Election (implemented in `CommonsElection.sol`)

An election is a separate contract, not a proposal action type. It holds no value and grants
no on-chain role; it only records ballots and certifies a result.

Election data should record:

- creator and creation timestamp
- title and description
- start time, end time, and snapshot block
- quorum basis points and the derived absolute quorum
- candidates (name, bio) fixed at creation
- per-address ballots (hasVoted, abstained, candidateIndex, weight)
- tally flags (finalized, quorumReached, tie, winnerIndex, winningVotes, validVotes, abstainVotes)

Rules:

- The snapshot is `block.number - 1` at construction; all weights come from historical checkpoints.
- The creator must hold voting power at creation, so spam elections cost a stake.
- Candidate count is bounded (2–32) and candidate names must be non-empty and unique.
- One address casts exactly one ballot: a candidate index or an explicit abstention.
- Zero-weight ballots revert; the voting window is exclusive at `endTime`.
- `tally()` and `getResults()` revert with `ResultsSealed` before the deadline.
- Quorum counts valid votes + abstentions. Abstentions never add to a candidate total.
- The winner is the strictly greatest candidate total. A tie for first certifies no winner.
- `finalize()` is permissionless and once-only, and is required before a winner exists.
- There is no owner, no pause, no vote editing, and no admin override.

## Required contract tests

- Proposal creation and snapshot.
- Historical voting power.
- Transfer after snapshot does not alter voting weight.
- One vote per address.
- Voting before start / after deadline rejected.
- Quorum met / not met.
- Approval threshold met / not met.
- Abstain included in quorum but excluded from approval denominator.
- Zero For + Against handling.
- Failed proposal cannot execute.
- Successful proposal can execute.
- Double execution rejected.
- Invalid target / calldata handling.
- Timelock delay enforcement.
- Unauthorized treasury action rejected.
- Election: tally sealed before the deadline, revealed after it.
- Election: duplicate ballot and zero-weight ballot rejected.
- Election: out-of-range candidate index and duplicate candidate names rejected.
- Election: plurality winner certified; tie for first certifies no winner.
- Election: missed quorum finalizes with no winner.
- Election: finalize is permissionless and a second finalize reverts.

## Security note

Do not deploy this implementation to mainnet or use it to custody valuable assets without independent security review and audit.
