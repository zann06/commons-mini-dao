import type { TranslationKey } from "@/lib/i18n/en";

export type HexAddress = `0x${string}`;
export type HexHash = `0x${string}`;
export type Proposal = {
  id: bigint;
  proposer: HexAddress;
  createdAt: bigint;
  startTime: bigint;
  endTime: bigint;
  snapshotBlock: bigint;
  executeAfter: bigint;
  actionType: number;
  queued: boolean;
  executed: boolean;
  forVotes: bigint;
  againstVotes: bigint;
  abstainVotes: bigint;
  quorumRequired: bigint;
  approvalThresholdBps: bigint;
  recipient: HexAddress;
  amount: bigint;
  title: string;
  description: string;
  memo: string;
};

export type ProposalWithState = Proposal & {
  state: number;
};

export type VoteReceipt = {
  hasVoted: boolean;
  support: number;
  weight: bigint;
};

export type ProposalOutcome = {
  quorumReached: boolean;
  approvalReached: boolean;
  participation: bigint;
  approvalBps: bigint;
  quorumRequired: bigint;
  currentState: number;
};

export type Grant = {
  proposalId: bigint;
  recipient: HexAddress;
  amount: bigint;
  timestamp: bigint;
  memo: string;
};

export type DaoInfo = {
  name: string;
  description: string;
  tokenAddress: HexAddress;
  treasuryAddress: HexAddress;
  quorumBps: bigint;
  approvalThresholdBps: bigint;
  executionDelay: bigint;
  minVotingDuration: bigint;
  maxVotingDuration: bigint;
  proposalCount: bigint;
  tokenName: string;
  tokenSymbol: string;
  tokenDecimals: number;
  totalSupply: bigint;
};

export type ActivityKind =
  | "proposal-created"
  | "vote-cast"
  | "proposal-queued"
  | "proposal-executed"
  | "grant-executed"
  | "treasury-funded"
  | "election-created"
  | "ballot-cast"
  | "election-finalized";

export type ElectionCandidate = {
  index: number;
  name: string;
  bio: string;
  votes: bigint;
};

export type ElectionBallot = {
  hasVoted: boolean;
  abstained: boolean;
  candidateIndex: number;
  weight: bigint;
};

export type ElectionTally = {
  finalized: boolean;
  quorumReached: boolean;
  tie: boolean;
  winnerIndex: number;
  validVotes: bigint;
  abstainVotes: bigint;
  quorumRequired: bigint;
  winningVotes: bigint;
};

export type ElectionInfo = {
  address: HexAddress;
  title: string;
  description: string;
  creator: HexAddress;
  createdAt: bigint;
  startTime: bigint;
  endTime: bigint;
  snapshotBlock: bigint;
  quorumBps: bigint;
  quorumRequired: bigint;
  candidateCount: number;
  candidates: ElectionCandidate[];
  state: number;
  tally: ElectionTally | null;
};

export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  /**
   * Translation keys rather than finished sentences: the hook reads the chain, the
   * components own the wording. Without this the event feed would be the one surface
   * that stayed English after switching locale.
   */
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  descriptionVars?: Record<string, string | number>;
  proposalId?: bigint;
  actor?: HexAddress;
  recipient?: HexAddress;
  amount?: bigint;
  support?: number;
  weight?: bigint;
  timestamp?: bigint;
  blockNumber: bigint;
  txHash: HexHash;
  logIndex: number;
};
