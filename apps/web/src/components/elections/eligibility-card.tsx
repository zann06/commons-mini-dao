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
 * Voter eligibility panel — the mockup's "Terverifikasi" badge.
 *
 * There is no whitelist in CommonsElection: eligibility is decided by
 * `token.getPastVotes(voter, snapshotBlock) > 0`, the exact call `castBallot` makes.
 * The panel shows that weight and the block it came from, so the badge is a readout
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

  const tone =
    state.kind === "eligible" || state.kind === "voted"
      ? "border-success/50 bg-success/[0.06]"
      : state.kind === "ineligible"
        ? "border-warning/50 bg-warning/[0.06]"
        : "border-ink/30 bg-surface/60";

  const Icon =
    state.kind === "eligible" || state.kind === "voted"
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
      className={cn("rounded-sm border-[1.5px] p-4", tone)}
      data-testid="eligibility-card"
      data-eligibility={state.kind}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={cn(
              "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[1.5px]",
              state.kind === "eligible" || state.kind === "voted"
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
              <p
                className={cn(
                  "text-sm font-semibold",
                  state.kind === "eligible" || state.kind === "voted"
                    ? "text-success"
                    : state.kind === "ineligible"
                      ? "text-warning"
                      : "text-ink",
                )}
                data-testid="eligibility-status"
              >
                {title}
              </p>
              {state.kind === "eligible" || state.kind === "voted" ? (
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
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-text-secondary">{body}</p>
            {address ? (
              <p className="mono mt-1.5 text-[11px] text-text-secondary">
                {shortAddress(address, 6)}
              </p>
            ) : null}
          </div>
        </div>

        {state.kind === "eligible" || state.kind === "voted" ? (
          <dl className="flex shrink-0 gap-5 text-right">
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-text-secondary">
                {t("election.statusWeight")}
              </dt>
              <dd
                className="mono mt-0.5 text-sm font-semibold tabular-nums text-ink"
                data-testid="eligibility-weight"
              >
                {formatToken(state.weight, 18, 2, intlLocale)} CMNS
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-text-secondary">
                {t("election.statusSnapshot")}
              </dt>
              <dd className="mono mt-0.5 text-sm font-semibold tabular-nums text-ink">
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
