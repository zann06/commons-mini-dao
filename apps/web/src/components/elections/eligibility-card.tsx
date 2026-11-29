"use client";

import { CheckCircle2, CircleDashed, ShieldCheck, ShieldQuestion, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n";
import { formatToken, shortAddress } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { VoterEligibility } from "@/lib/hooks/use-election";

export type EligibilityState =
  | { kind: "disconnected" }
  | { kind: "loading" }
  | { kind: "eligible"; weight: bigint; snapshotBlock: bigint }
  | { kind: "ineligible"; snapshotBlock: bigint }
  | {
      kind: "voted";
      weight: bigint;
      snapshotBlock: bigint;
      abstained: boolean;
      candidateName?: string;
    };

/**
 * Voter card — the mockup's "Terverifikasi" badge, redrawn as a printed membership slip.
 *
 * There is no whitelist in CommonsElection: eligibility is decided by
 * `token.getPastVotes(voter, snapshotBlock) > 0`, the exact call `castBallot` makes.
 * The panel shows that weight and the block it came from, so the stamp is a readout
 * of contract state rather than an assertion the UI invents.
 */
export function EligibilityCard({
  address,
  eligibility,
  isLoading,
  hasVoted,
  abstained,
  candidateName,
}: {
  address: string | undefined;
  eligibility: VoterEligibility | undefined;
  isLoading: boolean;
  hasVoted: boolean;
  abstained?: boolean;
  candidateName?: string;
}) {
  const { t, intlLocale } = useI18n();

  const state: EligibilityState = !address
    ? { kind: "disconnected" }
    : hasVoted && eligibility
      ? {
          kind: "voted",
          weight: eligibility.weight,
          snapshotBlock: eligibility.snapshotBlock,
          abstained: Boolean(abstained),
          candidateName,
        }
      : isLoading || !eligibility
        ? { kind: "loading" }
        : eligibility.eligible
          ? {
              kind: "eligible",
              weight: eligibility.weight,
              snapshotBlock: eligibility.snapshotBlock,
            }
          : { kind: "ineligible", snapshotBlock: eligibility.snapshotBlock };

  const verified = state.kind === "eligible" || state.kind === "voted";

  const tone = verified
    ? "border-success/50 bg-success/[0.05]"
    : state.kind === "ineligible"
      ? "border-warning/50 bg-warning/[0.05]"
      : "border-ink/30 bg-surface/60";

  const barTone = verified
    ? "bg-success"
    : state.kind === "ineligible"
      ? "bg-warning"
      : "bg-ink/25";

  const stampTone = verified
    ? "text-success"
    : state.kind === "ineligible"
      ? "text-warning"
      : "text-text-secondary";

  const Icon = verified
    ? ShieldCheck
    : state.kind === "ineligible"
      ? ShieldQuestion
      : state.kind === "disconnected"
        ? Wallet
        : CircleDashed;

  const title =
    state.kind === "disconnected"
      ? t("election.statusNotConnected")
      : state.kind === "loading"
        ? t("election.statusVerifying")
        : state.kind === "ineligible"
          ? t("election.statusIneligible")
          : state.kind === "voted"
            ? t("election.statusVoted")
            : t("election.statusVerified");

  const body =
    state.kind === "disconnected"
      ? t("election.statusNotConnectedBody")
      : state.kind === "loading"
        ? t("election.statusVerifyingBody", {
            block: eligibility?.snapshotBlock.toString() ?? "…",
          })
        : state.kind === "ineligible"
          ? t("election.statusIneligibleBody", { block: state.snapshotBlock.toString() })
          : state.kind === "voted"
            ? t("election.statusVotedBody")
            : t("election.statusVerifiedBody", { block: state.snapshotBlock.toString() });

  return (
    <div
      className={cn("relative overflow-hidden border-[1.5px] p-4 pl-5", tone)}
      data-testid="eligibility-card"
      data-eligibility={state.kind}
    >
      <span className={cn("absolute inset-y-0 left-0 w-1.5", barTone)} aria-hidden />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[8px] uppercase tracking-[0.18em] text-text-secondary">
            <span className="font-semibold text-civic">{t("election.voterCard")}</span>
            <span className="h-px w-5 bg-ink/20" aria-hidden />
            <span>{t("election.voterSerial")} 01</span>
            {address ? (
              <>
                <span className="h-px w-5 bg-ink/20" aria-hidden />
                <span className="mono normal-case tracking-normal text-ink">
                  {shortAddress(address, 6)}
                </span>
              </>
            ) : null}
          </div>

          <div className="mt-3 flex items-start gap-3">
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center border-[1.5px]",
                verified
                  ? "border-success/60 text-success"
                  : state.kind === "ineligible"
                    ? "border-warning/60 text-warning"
                    : "border-ink/35 text-text-secondary",
              )}
            >
              <Icon
                className={cn("h-4 w-4", state.kind === "loading" && "animate-spin")}
                aria-hidden
              />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("stamp", stampTone)} data-testid="eligibility-status">
                  {title}
                </span>
                {verified ? (
                  <Badge variant="success" dot>
                    {t("election.yourEligibility")}
                  </Badge>
                ) : null}
                {state.kind === "voted" ? (
                  <Badge variant="success">
                    <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden />
                    {t("election.stepDone")}
                  </Badge>
                ) : null}
              </div>
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-text-secondary">{body}</p>
            </div>
          </div>
        </div>

        {verified ? (
          <dl className="flex w-full shrink-0 gap-6 border-t border-ink/15 pt-3 text-left sm:w-auto sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0 sm:text-right">
            <div>
              <dt className="font-mono text-[8px] uppercase tracking-[0.16em] text-text-secondary">
                {t("election.statusWeight")}
              </dt>
              <dd
                className="mt-1 font-display text-xl font-semibold tabular-nums leading-none text-ink"
                data-testid="eligibility-weight"
              >
                {formatToken(state.weight, 18, 2, intlLocale)} CMNS
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[8px] uppercase tracking-[0.16em] text-text-secondary">
                {t("election.statusSnapshot")}
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-ink">
                #{state.snapshotBlock.toString()}
              </dd>
            </div>
          </dl>
        ) : null}
      </div>

      {state.kind === "ineligible" ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-warning/25 pt-3 text-[11px] text-text-secondary">
          <span>
            {t("election.statusIneligibleReason")}:{" "}
            <code className="mono text-warning">{t("election.statusIneligibleReasonValue")}</code>
          </span>
          <span aria-hidden>·</span>
          <span>
            {t("election.statusSource")}{" "}
            <code className="mono text-ink">{t("election.statusSourceValue")}</code>
          </span>
        </div>
      ) : null}

      {state.kind === "loading" ? <Skeleton className="mt-3 h-1.5 w-40" /> : null}
    </div>
  );
}
