## What changed

<!-- One paragraph. What behaviour is different after this PR? -->

## Why

<!-- The problem this solves. Link the issue if there is one: "Closes #12". -->

## How it was verified

<!--
Paste the commands you ran and their result. "Should work" is not verification —
this repo's README makes claims about test counts and on-chain behaviour, and those
claims are only allowed to stay true if changes are actually run.
-->

```text
npm run typecheck   →
npm run lint        →
npm run test:web    →
npm run build       →
```

If this touches contracts:

```text
npm run contracts:test →
```

If this touches a user-visible flow:

```text
npm run test:e2e →
```

## Checklist

- [ ] No new runtime dependency on a paid service, API key, hosted database, or mainnet
- [ ] Works on a local Anvil chain with the seeded demo accounts
- [ ] No real secrets, private keys, or seed phrases added
- [ ] UI copy added to **both** `en.ts` and `id.ts` (the parity test fails otherwise)
- [ ] Screenshots in `docs/assets/screenshots/` retaken if the UI changed
- [ ] README updated if a command, count, or behaviour claim changed

## Screenshots

<!-- Before/after for anything visual. Delete this section if not applicable. -->
