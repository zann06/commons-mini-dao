"use client";

import { Badge } from "@/components/ui/badge";
import { PROPOSAL_STATE_DESCRIPTION_KEY, PROPOSAL_STATE_KEY } from "@/lib/constants";
import { useI18n } from "@/lib/i18n";

export function proposalStateVariant(
  state: number,
): "violet" | "success" | "warning" | "danger" | "neutral" {
  if (state === 0) return "violet";
  if (state === 1) return "danger";
  if (state === 2) return "success";
  if (state === 3) return "warning";
  return "neutral";
}

export function ProposalStatusBadge({
  state,
  className,
  testId,
}: {
  state: number | undefined;
  className?: string;
  testId?: string;
}) {
  const { t } = useI18n();
  const value = state ?? -1;
  const label =
    value < 0
      ? t("common.loading")
      : PROPOSAL_STATE_KEY[value]
        ? t(PROPOSAL_STATE_KEY[value])
        : t("common.unknown");

  return (
    <Badge
      variant={value < 0 ? "neutral" : proposalStateVariant(value)}
      dot
      className={className}
      data-testid={testId}
    >
      {label}
    </Badge>
  );
}

export function ProposalStateDescription({ state }: { state: number | undefined }) {
  const { t } = useI18n();
  if (state === undefined) return null;
  const key = PROPOSAL_STATE_DESCRIPTION_KEY[state];
  return <p className="text-xs leading-relaxed text-text-secondary">{key ? t(key) : ""}</p>;
}
