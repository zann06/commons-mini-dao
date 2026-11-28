"use client";

import { AlertTriangle, RefreshCw, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChainStatus } from "@/lib/hooks/use-chain-status";
import { deployment, isDeploymentConfigured, rpcUrl } from "@/lib/deployment";
import { useI18n } from "@/lib/i18n";

export function NetworkBanner() {
  const { online, contractsReady, isLoading, refetch } = useChainStatus();
  const { t } = useI18n();

  if (isDeploymentConfigured && (isLoading || (online && contractsReady))) return null;

  const title = !isDeploymentConfigured
    ? t("chain.bannerNotDeployed")
    : t("chain.bannerNotReachable");
  const command = !isDeploymentConfigured ? "npm run demo" : "npm run chain";
  const hint = !isDeploymentConfigured
    ? t("chain.bannerNotDeployedHint")
    : t("chain.bannerNotReachableHint");

  return (
    <div
      className="flex flex-wrap items-center gap-3 border-b-[1.5px] border-warning/40 bg-warning/[0.07] px-4 py-2.5 text-xs text-warning sm:px-6"
      role="status"
      data-testid="network-banner"
    >
      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
      <p className="min-w-0 flex-1">
        <span className="font-semibold">{title}.</span>{" "}
        <span className="text-warning/85">
          {hint} {t("chain.rpcLabel")} <span className="mono">{rpcUrl}</span>
        </span>
      </p>
      <span className="mono hidden items-center gap-1.5 rounded-sm border border-warning/40 bg-surface px-2 py-1 text-[11px] sm:inline-flex">
        <Terminal className="h-3 w-3" aria-hidden />
        {command}
      </span>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => refetch()}
        icon={<RefreshCw className="h-3.5 w-3.5" aria-hidden />}
        className="text-warning hover:bg-warning/10 hover:text-warning"
      >
        {t("common.retry")}
      </Button>
      <span className="sr-only">
        {t("common.network")}: {deployment.network}. {t("chain.chainIdLabel")} {deployment.chainId}.
      </span>
    </div>
  );
}
