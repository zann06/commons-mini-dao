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
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ChainBadge } from "./chain-badge";
import { LanguageToggle } from "./language-toggle";
import { NetworkBanner } from "./network-banner";
import { PageTransition } from "./page-transition";
import { TimeTravelButton } from "./time-travel";
import { WalletButton } from "@/components/wallet/wallet-button";
import { NAV_ITEMS } from "@/lib/constants";
import { deployment } from "@/lib/deployment";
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

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav className="space-y-1" aria-label={t("nav.primary")}>
      {NAV_ITEMS.map((item) => {
        const Icon = ICONS[item.icon as keyof typeof ICONS] ?? FileText;
        const active =
          pathname === item.href ||
          (item.href !== "/dashboard" && pathname.startsWith(item.href)) ||
          (item.href === "/dashboard" && pathname === "/dashboard");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-sm px-3 py-2 text-sm transition-colors",
              active
                ? "bg-elevated font-semibold text-ink"
                : "text-text-secondary hover:bg-elevated/60 hover:text-ink",
            )}
          >
            <Icon
              className={cn("h-4 w-4", active ? "text-primary" : "text-text-secondary")}
              aria-hidden
            />
            <span
              className={cn(
                active && "underline decoration-primary decoration-2 underline-offset-4",
              )}
            >
              {t(item.labelKey)}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

function DemoCard() {
  const { t } = useI18n();

  return (
    <div className="rounded-sm border-[1.5px] border-ink/35 bg-background/70 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
          {t("shell.localDemo")}
        </span>
        <Badge variant="outline">{t("common.unaudited")}</Badge>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-text-secondary">
        {t("shell.chainSeeded", { chainId: deployment.chainId })}
      </p>
      <div className="mt-2.5">
        <TimeTravelButton />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useI18n();

  return (
    <div className="min-h-screen" data-testid="app-shell">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r-[1.5px] border-ink/25 bg-surface/60 backdrop-blur-sm lg:flex">
        <div className="px-5 pb-4 pt-6">
          <Brand />
        </div>
        <div className="px-3">
          <div className="mb-2 flex items-center justify-between px-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-text-secondary">
              {t("shell.demoDao")}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden />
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
          <DemoCard />
          <div className="flex items-center gap-2 px-2 text-[10px] text-text-secondary">
            <Shield className="h-3 w-3" aria-hidden />
            <span>{t("shell.mitLicensed")}</span>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b-[1.5px] border-ink/25 bg-background/85 backdrop-blur-sm">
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
              <div className="hidden items-center gap-2 text-xs text-text-secondary sm:flex">
                <Link href="/dashboard" className="hover:text-ink">
                  {t("shell.demoDao")}
                </Link>
                <span aria-hidden>/</span>
                <span className="text-ink">{t("shell.governanceWorkspace")}</span>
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
              {/* The chain badge is redundant on phones: the banner below the header reports
                  offline state, and the sidebar demo card carries the chain id. */}
              <span className="hidden sm:block">
                <ChainBadge />
              </span>
              <LanguageToggle />
              {/* Time travel is also in the mobile drawer's demo card, so the header keeps
                  it only from `sm` up: at 320px the row cannot hold the hamburger, brand,
                  language toggle, time travel and wallet at once. */}
              <span className="hidden sm:block">
                <TimeTravelButton />
              </span>
              <WalletButton />
            </div>
          </div>
          <NetworkBanner />
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <PageTransition>{children}</PageTransition>
        </main>

        <footer className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="rule-soft mb-3 opacity-60" aria-hidden />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-secondary">
            <span className="hand text-[17px] leading-none">{t("shell.decideTogether")}</span>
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
          <DemoCard />
          <WalletButton className="w-full" />
        </div>
      </Dialog>
    </div>
  );
}
