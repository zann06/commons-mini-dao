"use client";

import { useState } from "react";
import { AlertTriangle, Check, ChevronRight, Copy, LogOut, Plug, Wallet } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Address } from "@/components/ui/hash";
import { useWallet } from "./wallet-provider";
import { useDemoBalances } from "@/lib/hooks/use-demo-balances";
import { formatToken } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function WalletDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    address,
    demoAccount,
    demoAccounts,
    mode,
    isDemo,
    isWrongNetwork,
    injectedAvailable,
    connectInjected,
    connectDemo,
    disconnect,
    switchToAnvil,
    addAnvilChain,
    isSwitching,
    isConnecting,
    label,
  } = useWallet();
  const { balances } = useDemoBalances();
  const { t, intlLocale } = useI18n();
  const [copied, setCopied] = useState(false);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t("wallet.dialogTitle")}
      description={t("wallet.dialogDescription")}
      testId="wallet-dialog"
    >
      <div className="space-y-5">
        {address ? (
          <div className="rounded-sm border-[1.5px] border-ink/40 bg-background/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-ink/30 bg-elevated text-primary">
                  <Wallet className="h-4 w-4" aria-hidden />
                </span>
                <div>
                  <p className="flex items-center gap-2 text-sm font-medium text-ink">
                    {label}
                    <Badge variant={isDemo ? "violet" : "success"}>
                      {isDemo ? t("wallet.localDemo") : t("wallet.injected")}
                    </Badge>
                  </p>
                  <div className="mt-0.5 flex items-center gap-1">
                    <Address address={address} chars={6} copy={false} />
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(address);
                          setCopied(true);
                          window.setTimeout(() => setCopied(false), 1500);
                        } catch {
                          // Clipboard may be unavailable.
                        }
                      }}
                      className="rounded-sm p-1 text-text-secondary hover:bg-elevated hover:text-ink"
                      aria-label={t("wallet.copyWalletAddress")}
                    >
                      {copied ? (
                        <Check className="h-3 w-3 text-success" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={disconnect}
                icon={<LogOut className="h-3.5 w-3.5" />}
              >
                {t("wallet.disconnect")}
              </Button>
            </div>

            {isWrongNetwork ? (
              <div className="mt-3 rounded-sm border border-danger/45 bg-danger/5 p-3">
                <p className="flex items-center gap-2 text-xs font-medium text-danger">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
                  {t("wallet.wrongNetwork")}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {t("wallet.wrongNetworkBody")}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => switchToAnvil()} loading={isSwitching}>
                    {t("wallet.switchToAnvil")}
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => addAnvilChain()}>
                    {t("wallet.addNetwork")}
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
            {t("wallet.browserWallet")}
          </p>
          <button
            type="button"
            onClick={() => connectInjected()}
            disabled={isConnecting}
            className="flex w-full items-center justify-between rounded-sm border-[1.5px] border-ink/40 bg-background/60 px-4 py-3 text-left transition-colors hover:border-primary hover:bg-elevated/60 disabled:opacity-50"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-ink/25 bg-elevated text-ink">
                <Plug className="h-4 w-4" aria-hidden />
              </span>
              <span>
                <span className="block text-sm font-medium text-ink">
                  {t("wallet.injectedWallet")}
                </span>
                <span className="block text-xs text-text-secondary">
                  {injectedAvailable ? t("wallet.metamaskOrOther") : t("wallet.noInjected")}
                </span>
              </span>
            </span>
            <ChevronRight className="h-4 w-4 text-text-secondary" aria-hidden />
          </button>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
              {t("wallet.demoSigners")}
            </p>
            <Badge variant="warning">{t("wallet.localChainOnly")}</Badge>
          </div>
          <div className="space-y-2">
            {demoAccounts.map((account) => {
              const active = demoAccount?.key === account.key;
              const liveBalance = balances.get(account.address);
              return (
                <button
                  key={account.key}
                  type="button"
                  onClick={() => {
                    connectDemo(account.key);
                    onClose();
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-sm border-[1.5px] px-4 py-3 text-left transition-colors",
                    active
                      ? "border-primary bg-primary/10"
                      : "border-ink/30 bg-background/60 hover:border-primary hover:bg-elevated/60",
                  )}
                  data-testid={`demo-account-${account.key}`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                        active
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-ink/30 bg-elevated text-text-secondary",
                      )}
                    >
                      {account.label.slice(0, 1)}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-sm font-medium text-ink">
                        {account.label}
                        {active ? <Check className="h-3.5 w-3.5 text-primary" aria-hidden /> : null}
                      </span>
                      <span className="mono block truncate text-[11px] text-text-secondary">
                        {account.address}
                      </span>
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="mono block text-sm font-medium tabular-nums text-ink">
                      {liveBalance === undefined
                        ? "—"
                        : formatToken(liveBalance, 18, 2, intlLocale)}
                    </span>
                    <span className="block text-[10px] uppercase tracking-wider text-text-secondary">
                      CMNS
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-text-secondary">
            {t("wallet.demoKeysNote")}
          </p>
        </div>

        {mode === "none" ? (
          <p className="rounded-sm border-[1.5px] border-ink/25 bg-background/60 p-3 text-xs leading-relaxed text-text-secondary">
            {t("wallet.browseNote")}
          </p>
        ) : null}
      </div>
    </Dialog>
  );
}
