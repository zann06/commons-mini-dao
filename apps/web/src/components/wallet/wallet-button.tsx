"use client";

import { useState } from "react";
import { ChevronDown, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWallet } from "./wallet-provider";
import { WalletDialog } from "./wallet-dialog";
import { shortAddress } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function WalletButton({ className }: { className?: string }) {
  const { address, isConnected, isWrongNetwork, label, mounted } = useWallet();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  const caption = isWrongNetwork
    ? t("wallet.wrongNetwork")
    : isConnected
      ? label
      : t("wallet.connect");

  if (!mounted) {
    return (
      <Button
        variant="secondary"
        size="md"
        disabled
        className={className}
        aria-label={t("wallet.connect")}
      >
        <Wallet className="h-4 w-4" aria-hidden />
        <span className="hidden sm:inline">{t("wallet.connect")}</span>
      </Button>
    );
  }

  return (
    <>
      <Button
        variant={isWrongNetwork ? "danger" : isConnected ? "secondary" : "primary"}
        size="md"
        onClick={() => setOpen(true)}
        className={cn("gap-2", className)}
        data-testid="wallet-button"
      >
        <Wallet className="h-4 w-4" aria-hidden />
        <span className="hidden sm:inline">{caption}</span>
        <span className="sr-only">{caption}</span>
        {isConnected && address ? (
          <span className="mono hidden text-[11px] font-normal opacity-70 lg:inline">
            {shortAddress(address)}
          </span>
        ) : null}
        <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden />
      </Button>
      <WalletDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
