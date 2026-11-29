import type { TranslationKey } from "@/lib/i18n";

export const PROPOSAL_STATE = {
  Active: 0,
  Defeated: 1,
  Succeeded: 2,
  Queued: 3,
  Executed: 4,
} as const;

export type ProposalStateValue = (typeof PROPOSAL_STATE)[keyof typeof PROPOSAL_STATE];

/**
 * English labels, kept as plain constants.
 *
 * Components render localized text through the `*_KEY` maps below and `useI18n()`.
 * These literals remain because they are the canonical English names used in tests
 * and in a few non-React helpers that run outside the provider.
 */
export const PROPOSAL_STATE_LABEL: Record<number, string> = {
  0: "Active",
  1: "Defeated",
  2: "Passed",
  3: "Queued",
  4: "Executed",
};

export const PROPOSAL_STATE_DESCRIPTION: Record<number, string> = {
  0: "Voting is open. The contract will calculate the result after the deadline.",
  1: "The proposal did not meet quorum or the approval threshold.",
  2: "The proposal passed. Queue it to begin the execution delay.",
  3: "The proposal is queued and waiting for its execution delay.",
  4: "The proposal action was executed on-chain.",
};

export const PROPOSAL_STATE_KEY: Record<number, TranslationKey> = {
  0: "state.active",
  1: "state.defeated",
  2: "state.passed",
  3: "state.queued",
  4: "state.executed",
};

export const PROPOSAL_STATE_DESCRIPTION_KEY: Record<number, TranslationKey> = {
  0: "state.activeDescription",
  1: "state.defeatedDescription",
  2: "state.passedDescription",
  3: "state.queuedDescription",
  4: "state.executedDescription",
};

export const VOTE_TYPE = {
  Against: 0,
  For: 1,
  Abstain: 2,
} as const;

export const VOTE_LABEL: Record<number, string> = {
  0: "Against",
  1: "For",
  2: "Abstain",
};

export const VOTE_DESCRIPTION: Record<number, string> = {
  0: "Voting against this proposal.",
  1: "Voting in favor of this proposal.",
  2: "Counts toward quorum, but not toward the For / Against approval ratio.",
};

export const VOTE_KEY: Record<number, TranslationKey> = {
  0: "vote.against",
  1: "vote.for",
  2: "vote.abstain",
};

export const VOTE_DESCRIPTION_KEY: Record<number, TranslationKey> = {
  0: "vote.againstDescription",
  1: "vote.forDescription",
  2: "vote.abstainDescription",
};

export const ACTION_TYPE = {
  Signal: 0,
  TreasuryGrant: 1,
} as const;

export const ACTION_LABEL: Record<number, string> = {
  0: "Signal",
  1: "Treasury grant",
};

export const ACTION_KEY: Record<number, TranslationKey> = {
  0: "action.signal",
  1: "action.treasuryGrant",
};

export const GOVERNANCE = {
  bpsDenominator: 10_000,
  defaultAdvanceSeconds: 120,
} as const;

/**
 * Project attribution, in one place.
 *
 * The footer credits the maintainer and links to the source, so the repository
 * URL appears in the UI, not only in `package.json`. Keeping the handle and the
 * URL here means they cannot drift apart between the landing page, the
 * workspace footer and the README.
 */
export const PROJECT = {
  /** GitHub handle of the maintainer. */
  author: "zann06",
  repo: "commons-mini-dao",
  url: "https://github.com/zann06/commons-mini-dao",
  license: "MIT",
} as const;

/**
 * Sidebar entries. `labelKey` is what the shell renders; `label` stays as the
 * English fallback so the array is still readable without the provider.
 */
export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", labelKey: "nav.dashboard", icon: "LayoutDashboard" },
  { href: "/dao/demo/proposals", label: "Proposals", labelKey: "nav.proposals", icon: "FileText" },
  { href: "/elections", label: "Elections", labelKey: "nav.elections", icon: "Vote" },
  { href: "/treasury", label: "Treasury", labelKey: "nav.treasury", icon: "Vault" },
  { href: "/activity", label: "Activity", labelKey: "nav.activity", icon: "Activity" },
  { href: "/docs", label: "Docs", labelKey: "nav.docs", icon: "BookOpen" },
] as const;
