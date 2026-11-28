"use client";

import { cn } from "@/lib/utils";
import { useChainStatus } from "@/lib/hooks/use-chain-status";
import { isDeploymentConfigured } from "@/lib/deployment";
import { useI18n } from "@/lib/i18n";

export function ChainBadge({ className }: { className?: string }) {
  const { online, chainId, isLoading } = useChainStatus();
  const { t } = useI18n();

  const label = !isDeploymentConfigured
    ? t("chain.notDeployed")
    : isLoading
      ? t("chain.checking")
      : online
        ? `Anvil ${chainId ?? 31337}`
        : t("chain.offline");

  return (
    <span
      className={cn(
        "badge-print inline-flex h-8 items-center gap-2 rounded-full px-3 text-[11px] font-semibold",
        online ? "text-success" : isLoading ? "text-text-secondary" : "text-warning",
        className,
      )}
      data-testid="chain-status"
      title={online ? t("chain.connectedTitle") : t("chain.offlineTitle")}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          online ? "bg-success" : isLoading ? "bg-text-secondary animate-pulse-soft" : "bg-warning",
        )}
        aria-hidden
      />
      <span className="hidden sm:inline">{label}</span>
      <span className="sm:hidden">{online ? t("chain.local") : t("chain.offlineShort")}</span>
    </span>
  );
}
