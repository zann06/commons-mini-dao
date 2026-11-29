"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpen,
  FileText,
  LayoutDashboard,
  Menu,
  Plus,
  Shield,
  Vault,
  Vote,
} from "lucide-react";
import { Brand } from "@/components/brand/brand";
import { GithubMark } from "@/components/brand/github-mark";
import { ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ChainBadge } from "./chain-badge";
import { ChainTicker } from "./chain-ticker";
import { LanguageToggle } from "./language-toggle";
import { NavPendingIndicator } from "./nav-pending-indicator";
import { NetworkBanner } from "./network-banner";
import { PageTransition } from "./page-transition";
import { RouteProgress } from "./route-progress";
import { TimeTravelButton } from "./time-travel";
import { WalletButton } from "@/components/wallet/wallet-button";
import { useWallet } from "@/components/wallet/wallet-provider";
import { NAV_ITEMS, PROJECT } from "@/lib/constants";
import { deployment } from "@/lib/deployment";
import { shortAddress } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ICONS = {
  LayoutDashboard,
  FileText,
  Vault,
  Activity,
  BookOpen,
  Vote,
} as const;

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav className="space-y-0.5" aria-label={t("nav.primary")}>
      {NAV_ITEMS.map((item, index) => {
        const Icon = ICONS[item.icon as keyof typeof ICONS] ?? FileText;
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            data-active={active ? "true" : "false"}
            className={cn(
              "nav-tab group flex items-center gap-2.5 px-2.5 py-2 text-sm transition-colors",
              active
                ? "font-semibold text-ink"
                : "text-text-secondary hover:bg-elevated/60 hover:text-ink",
            )}
          >
            <span
              className={cn(
                "w-4 shrink-0 font-mono text-[8.5px] tabular-nums tracking-[0.08em]",
                active ? "text-civic" : "text-text-secondary/60",
              )}
              aria-hidden
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <Icon
              className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "text-text-secondary")}
              aria-hidden
            />
            <span className="min-w-0 flex-1 truncate">{t(item.labelKey)}</span>
            <NavPendingIndicator active={active} />
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Sidebar membership slip.
 *
 * When a wallet is connected this shows the actual address and label from the wallet
 * provider; otherwise it says so plainly. It never invents a member name or balance.
 */
function CitizenCard() {
  const { t } = useI18n();
  const { address, isConnected, label, mounted } = useWallet();
  const connected = mounted && isConnected;

  return (
    <div className="relative border-[1.5px] border-ink/40 bg-background/80 p-3 pt-4">
      <span className="absolute -top-2 left-3 bg-surface px-1 font-mono text-[7.5px] font-semibold uppercase tracking-[0.2em] text-text-secondary">
        {t("shell.memberCard")}
      </span>
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-ink/40 bg-surface font-display text-sm font-bold text-primary">
          {connected ? label.slice(0, 1).toUpperCase() : "?"}
        </span>
        <div className="min-w-0">
          <p className="truncate font-mono text-[10px] font-semibold text-ink">
            {connected ? label : t("wallet.notConnected")}
          </p>
          <p className="truncate font-mono text-[8px] uppercase tracking-[0.14em] text-text-secondary">
            {connected && address ? shortAddress(address, 6) : t("shell.localDemo")}
          </p>
        </div>
      </div>
      <div className="barcode mt-2.5" aria-hidden />
      <div className="mt-2 flex items-center justify-between gap-2">
        <Badge variant="outline">{t("common.unaudited")}</Badge>
        <TimeTravelButton />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useI18n();
  const pathname = usePathname();
  const activeItem = NAV_ITEMS.find((item) => isActive(pathname, item.href));
  const sectionLabel = activeItem ? t(activeItem.labelKey) : t("shell.governanceWorkspace");

  return (
    <div className="min-h-screen" data-testid="app-shell">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-r-[1.5px] border-ink/25 bg-surface/70 backdrop-blur-sm lg:flex">
        {/* Green spine: the bound edge of the printed sheet. */}
        <div className="w-1.5 shrink-0 bg-primary" aria-hidden />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="border-b border-ink/15 px-5 pb-4 pt-5">
            <div className="flex items-center justify-between font-mono text-[8px] font-semibold uppercase tracking-[0.22em] text-text-secondary">
              <span>{t("shell.masthead")}</span>
              <span className="text-civic">No. 01</span>
            </div>
            <Brand className="mt-3" />
          </div>

          <div className="px-3 pt-4">
            <div className="mb-2 flex items-center justify-between px-2 font-mono text-[8px] font-semibold uppercase tracking-[0.2em] text-text-secondary">
              <span>{t("shell.demoDao")}</span>
              <span className="inline-flex items-center gap-1 text-success">
                <span className="h-1.5 w-1.5 bg-success" aria-hidden />
                {t("shell.tickerLive")}
              </span>
            </div>
            <NavLinks />
            <div className="mt-4 px-1">
              <ButtonLink
                href="/dao/demo/proposals/create"
                size="md"
                className="w-full"
                icon={<Plus className="h-4 w-4" aria-hidden />}
              >
                {t("shell.createProposal")}
              </ButtonLink>
            </div>
          </div>

          <div className="mt-auto space-y-3 p-3">
            <CitizenCard />
            <div className="flex items-center gap-2 px-2 font-mono text-[7.5px] uppercase tracking-[0.16em] text-text-secondary">
              <Shield className="h-3 w-3 shrink-0" aria-hidden />
              <a
                href={`${PROJECT.url}/blob/main/LICENSE`}
                target="_blank"
                rel="noreferrer noopener"
                className="underline decoration-ink/25 decoration-dotted underline-offset-4 hover:text-ink hover:decoration-solid"
              >
                {t("shell.mitLicensed")}
              </a>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-20 border-b-[1.5px] border-ink/25 bg-background/90 backdrop-blur-sm">
          <RouteProgress />
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="rounded-sm p-2 text-text-secondary hover:bg-elevated hover:text-ink lg:hidden"
                aria-label={t("shell.openMenu")}
              >
                <Menu className="h-5 w-5" aria-hidden />
              </button>

              <div className="hidden min-w-0 items-center gap-3 sm:flex">
                <div className="min-w-0">
                  <p className="font-mono text-[7.5px] font-semibold uppercase tracking-[0.22em] text-civic">
                    {t("shell.masthead")} · {t("shell.demoDao")}
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <Link
                      href="/dashboard"
                      className="truncate font-display text-[15px] font-semibold leading-none tracking-[-0.03em] text-ink hover:text-primary"
                    >
                      {sectionLabel}
                    </Link>
                    <span className="hidden h-px w-6 shrink-0 bg-ink/25 md:block" aria-hidden />
                    <span className="hidden truncate font-mono text-[7.5px] uppercase tracking-[0.16em] text-text-secondary md:block">
                      {t("shell.edition", { chainId: deployment.chainId })}
                    </span>
                  </div>
                </div>
              </div>

              <Brand
                href="/"
                className="sm:hidden"
                subtitle={false}
                // The wordmark needs ~134px. Below 480px the header only has ~97px for
                // the brand once the language toggle, time-travel button and wallet have
                // taken their space, so the mark stands alone rather than overlapping them.
                wordmarkClassName="hidden min-[480px]:block"
              />
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {/* The chain badge is redundant on phones: the ticker below the header
                  reports offline state, and the sidebar card carries the chain id. */}
              <span className="hidden sm:block">
                <ChainBadge />
              </span>
              <LanguageToggle />
              {/* Time travel is also in the mobile drawer's citizen card, so the header
                  keeps it only from `sm` up: at 320px the row cannot hold the hamburger,
                  brand, language toggle, time travel and wallet at once. */}
              <span className="hidden sm:block">
                <TimeTravelButton />
              </span>
              <WalletButton />
            </div>
          </div>

          <ChainTicker />
          <NetworkBanner />
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <PageTransition>{children}</PageTransition>
        </main>

        <footer className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-ink/20 pt-3 font-mono text-[7.5px] uppercase tracking-[0.16em] text-text-secondary">
            <span className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-primary" aria-hidden />
                {t("shell.colophon")}
              </span>
              <span className="hidden h-3 w-px bg-ink/20 sm:inline-block" aria-hidden />
              <a
                href={PROJECT.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 underline decoration-ink/25 decoration-dotted underline-offset-4 hover:text-ink hover:decoration-solid"
              >
                <GithubMark className="h-3 w-3 shrink-0" />
                {t("shell.builtBy", { author: PROJECT.author })}
              </a>
            </span>
            <span className="hand text-[17px] normal-case tracking-normal text-text-secondary">
              {t("shell.decideTogether")}
            </span>
            <span>{t("shell.demoDataOnly")}</span>
          </div>
        </footer>
      </div>

      <Dialog
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title={<Brand href="/" subtitle={false} />}
        description={t("shell.navigateDemo")}
      >
        <div className="space-y-4">
          <NavLinks onNavigate={() => setMenuOpen(false)} />
          <ButtonLink
            href="/dao/demo/proposals/create"
            className="w-full"
            icon={<Plus className="h-4 w-4" aria-hidden />}
          >
            {t("shell.createProposal")}
          </ButtonLink>
          <CitizenCard />
          <WalletButton className="w-full" />
        </div>
      </Dialog>
    </div>
  );
}
