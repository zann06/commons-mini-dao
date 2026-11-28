import { BaseError, ContractFunctionRevertedError, UserRejectedRequestError } from "viem";
import { translate, type Translate, type TranslationKey } from "@/lib/i18n";

/**
 * Maps a Solidity custom error name to a translation key.
 *
 * Errors are matched by the contract's error selector name, so the copy can change
 * without touching this table. Unknown names fall through to the raw viem reason.
 */
const ERROR_KEYS: Record<string, TranslationKey> = {
  AlreadyVoted: "error.AlreadyVoted",
  NoVotingPower: "error.NoVotingPower",
  ProposerHasNoVotes: "error.ProposerHasNoVotes",
  VotingClosed: "error.VotingClosed",
  VotingNotStarted: "error.VotingNotStarted",
  ProposalNotSucceeded: "error.ProposalNotSucceeded",
  ProposalNotQueued: "error.ProposalNotQueued",
  AlreadyExecuted: "error.AlreadyExecuted",
  ExecutionTooEarly: "error.ExecutionTooEarly",
  ProposalNotFound: "error.ProposalNotFound",
  InvalidRecipient: "error.InvalidRecipient",
  InvalidAmount: "error.InvalidAmount",
  InvalidMemo: "error.InvalidMemo",
  InvalidTitle: "error.InvalidTitle",
  InvalidDescription: "error.InvalidDescription",
  InvalidVotingDuration: "error.InvalidDuration",
  InvalidDuration: "error.InvalidDuration",
  InsufficientBalance: "error.InsufficientBalance",
  TransferFailed: "error.TransferFailed",
  NotGovernor: "error.NotGovernor",
  ZeroAddress: "error.InvalidAddress",
  ZeroAmount: "error.InvalidAmount",
  InvalidQuorum: "error.InvalidQuorum",
  InvalidThreshold: "error.InvalidThreshold",
  InvalidExecutionDelay: "error.InvalidDelay",
  InvalidToken: "error.InvalidToken",
  EmptyName: "error.EmptyName",
  EmptyDaoDescription: "error.EmptyDescription",
  InvalidAction: "error.InvalidAction",
  EmptySnapshot: "error.EmptySnapshot",
  AlreadyFinalized: "error.AlreadyFinalized",
  ElectionNotOver: "error.ElectionNotOver",
  NotFinalized: "error.NotFinalized",
  ResultsSealed: "error.ResultsSealed",
  InvalidChoice: "error.InvalidChoice",
  DuplicateCandidate: "error.DuplicateCandidate",
  InvalidCandidateCount: "error.InvalidCandidateCount",
  InvalidCandidateName: "error.InvalidCandidateName",
  InvalidCandidateBio: "error.InvalidCandidateBio",
  InvalidSnapshot: "error.InvalidSnapshot",
};

export function getRevertName(error: unknown): string | undefined {
  if (!(error instanceof BaseError)) return undefined;
  const reverted = error.walk((cause) => cause instanceof ContractFunctionRevertedError);
  if (reverted instanceof ContractFunctionRevertedError) {
    return reverted.data?.errorName ?? reverted.reason ?? undefined;
  }
  return undefined;
}

/**
 * Turn any thrown value into one short, human-readable sentence.
 *
 * `t` is optional so non-React callers (and tests) can use the English defaults.
 * Every message is generated from the active locale when a translator is supplied.
 */
export function getErrorMessage(error: unknown, t?: Translate): string {
  const translateKey = (key: TranslationKey) => (t ? t(key) : translate("en", key));

  if (error instanceof BaseError) {
    const rejected = error.walk((cause) => cause instanceof UserRejectedRequestError);
    if (rejected) return translateKey("error.userRejected");

    const revertName = getRevertName(error);
    if (revertName && ERROR_KEYS[revertName]) {
      return translateKey(ERROR_KEYS[revertName]);
    }

    const reverted = error.walk((cause) => cause instanceof ContractFunctionRevertedError);
    if (reverted instanceof ContractFunctionRevertedError) {
      return reverted.reason
        ? `${translateKey("error.reverted")} (${reverted.reason})`
        : translateKey("error.reverted");
    }

    return error.shortMessage || error.message;
  }

  if (error instanceof Error) return error.message;
  return translateKey("error.unknown");
}

export function isUserRejection(error: unknown): boolean {
  return (
    error instanceof BaseError &&
    Boolean(error.walk((cause) => cause instanceof UserRejectedRequestError))
  );
}
