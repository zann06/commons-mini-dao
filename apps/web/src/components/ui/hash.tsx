"use client";

import { ExternalLink } from "lucide-react";
import { explorerAddressUrl, explorerTxUrl } from "@/lib/deployment";
import { shortAddress, shortHash } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

export function Address({
  address,
  chars = 4,
  copy = true,
  link = false,
  className,
}: {
  address: string | undefined;
  chars?: number;
  copy?: boolean;
  link?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  if (!address) return <span className="text-text-secondary">—</span>;
  const url = link ? explorerAddressUrl(address) : null;

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer noopener"
          className="mono text-xs text-ink underline-offset-4 hover:text-primary hover:underline"
          title={address}
        >
          {shortAddress(address, chars)}
        </a>
      ) : (
        <span className="mono text-xs text-ink" title={address}>
          {shortAddress(address, chars)}
        </span>
      )}
      {copy ? <CopyButton value={address} label={t("common.copyAddress")} /> : null}
    </span>
  );
}

export function TxHash({
  hash,
  chars = 6,
  copy = true,
  className,
}: {
  hash: string | undefined;
  chars?: number;
  copy?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  if (!hash) return <span className="text-text-secondary">—</span>;
  const url = explorerTxUrl(hash);

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer noopener"
          className="mono inline-flex items-center gap-1 text-xs text-primary underline-offset-4 hover:underline"
          title={hash}
        >
          {shortHash(hash, chars)}
          <ExternalLink className="h-3 w-3" aria-hidden />
        </a>
      ) : (
        <span className="mono text-xs text-text-secondary" title={hash}>
          {shortHash(hash, chars)}
        </span>
      )}
      {copy ? <CopyButton value={hash} label={t("common.copyTxHash")} /> : null}
    </span>
  );
}
