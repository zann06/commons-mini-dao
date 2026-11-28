# Security Policy

COMMONS is an educational and community governance project. The initial release is intended for local development and test environments.

## Never

- Commit private keys, seed phrases, API secrets, or production credentials.
- Use a frontend-only vote tally as authoritative.
- Trust current token balances when a proposal requires snapshot voting.
- Allow a proposal to execute arbitrary unreviewed actions.
- Allow duplicate voting or repeated execution.
- Treat an off-chain comment or poll as a binding on-chain vote.
- Present testnet or local tokens as real assets.
- Render an election "winner" before `finalize()` has written it on-chain.
- Add an admin override, pause switch, or vote-editing path to an election to resolve a tie.

## Required protections

- Historical voting checkpoints.
- One vote per address per proposal, and one ballot per address per election.
- Explicit quorum and approval logic.
- Deadline enforcement.
- Execution authorization and once-only execution.
- Timelock for sensitive actions.
- On-chain sealing of election totals until the deadline.
- Permissionless, once-only election finalization with no privileged tiebreak.
- Input validation.
- Safe handling of external contract calls.
- Clear chain and transaction verification.
- Contract tests and static analysis.

## Reporting

Add a private security reporting contact or GitHub Security Advisories instructions before public production deployment. Do not ask reporters to publish exploitable vulnerabilities in public issues.
