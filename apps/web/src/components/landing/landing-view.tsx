"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileText,
  Gavel,
  Landmark,
  Lock,
  ShieldCheck,
  Terminal,
  Users,
  Vote,
} from "lucide-react";
import { Brand } from "@/components/brand/brand";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CommandBlock } from "@/components/ui/command-block";
import { Reveal } from "@/components/ui/reveal";
import { ChainBadge } from "@/components/layout/chain-badge";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { NetworkBanner } from "@/components/layout/network-banner";
import { WalletButton } from "@/components/wallet/wallet-button";
import { HeroVisual } from "@/components/landing/hero-visual";
import { LandingStats } from "@/components/landing/landing-stats";
import { useI18n, type TranslationKey } from "@/lib/i18n";

const STEP_KEYS: Array<{
  icon: typeof FileText;
  titleKey: TranslationKey;
  bodyKey: TranslationKey;
}> = [
  { icon: FileText, titleKey: "landing.step1Title", bodyKey: "landing.step1Body" },
  { icon: Vote, titleKey: "landing.step2Title", bodyKey: "landing.step2Body" },
  { icon: Gavel, titleKey: "landing.step3Title", bodyKey: "landing.step3Body" },
];

const FEATURE_KEYS: Array<{
  icon: typeof FileText;
  titleKey: TranslationKey;
  bodyKey: TranslationKey;
}> = [
  { icon: Clock3, titleKey: "landing.feature1Title", bodyKey: "landing.feature1Body" },
  { icon: Users, titleKey: "landing.feature2Title", bodyKey: "landing.feature2Body" },
  { icon: Lock, titleKey: "landing.feature3Title", bodyKey: "landing.feature3Body" },
  { icon: Landmark, titleKey: "landing.feature4Title", bodyKey: "landing.feature4Body" },
  { icon: ShieldCheck, titleKey: "landing.feature5Title", bodyKey: "landing.feature5Body" },
  { icon: Terminal, titleKey: "landing.feature6Title", bodyKey: "landing.feature6Body" },
];

const PROMISE_KEYS: TranslationKey[] = [
  "landing.noApiKeys",
  "landing.noPaidRpc",
  "landing.noRealFunds",
];

const QUICKSTART_BULLET_KEYS: TranslationKey[] = [
  "landing.quickstartBullet1",
  "landing.quickstartBullet2",
  "landing.quickstartBullet3",
];

export function LandingView() {
  const { t } = useI18n();

  return (
    <div className="relative overflow-hidden">
      <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Brand
            // The full lockup needs ~163px. On phones the language toggle and wallet
            // button take priority, so the mark stands alone below 480px.
            wordmarkClassName="hidden min-[480px]:block"
          />
          <nav
            className="hidden items-center gap-6 text-sm text-text-secondary md:flex"
            aria-label={t("landing.navLabel")}
          >
            <Link href="/dashboard" className="transition-colors hover:text-ink">
              {t("nav.dashboard")}
            </Link>
            <Link href="/dao/demo/proposals" className="transition-colors hover:text-ink">
              {t("nav.proposals")}
            </Link>
            <Link href="/treasury" className="transition-colors hover:text-ink">
              {t("nav.treasury")}
            </Link>
            <Link href="/docs" className="transition-colors hover:text-ink">
              {t("nav.docs")}
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <ChainBadge className="hidden sm:inline-flex" />
            {/* Always visible: language is a visitor preference, not a desktop-only
                affordance. The wordmark below gives up its space first instead. */}
            <LanguageToggle />
            <WalletButton />
          </div>
        </div>
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="rule opacity-70" aria-hidden />
        </div>
        <NetworkBanner />
      </header>

      <main>
        <section className="grid-backdrop relative">
          <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:pb-24 lg:pt-20">
            <div>
              <Reveal delay={0}>
                <Badge variant="violet" dot>
                  {t("landing.badge")}
                </Badge>
              </Reveal>
              <Reveal delay={80}>
                <h1 className="mt-5 max-w-xl text-balance text-[clamp(40px,6vw,64px)] font-semibold leading-[0.98] tracking-[-0.03em] text-ink">
                  {t("landing.titleLine1")}{" "}
                  <span className="scribble">
                    {t("landing.titleAccent")}
                    <svg
                      viewBox="0 0 300 24"
                      preserveAspectRatio="none"
                      aria-hidden
                      focusable="false"
                    >
                      <path pathLength="1" d="M3 15C50 9 110 7 170 10s90 3 127-2" />
                      <path pathLength="1" d="M16 20c54-5 134-6 198-4s56 0 76-2" />
                    </svg>
                  </span>
                  .<span className="mt-1 block text-primary">{t("landing.titleLine2")}</span>
                </h1>
              </Reveal>
              <Reveal delay={160}>
                <p className="mt-5 max-w-xl text-balance text-base leading-relaxed text-text-secondary sm:text-lg">
                  {t("landing.lede")}
                </p>
              </Reveal>
              <Reveal delay={240}>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <ButtonLink
                    href="/dashboard"
                    size="lg"
                    icon={<ArrowRight className="h-4 w-4" aria-hidden />}
                  >
                    {t("landing.ctaDemo")}
                  </ButtonLink>
                  <ButtonLink
                    href="/docs"
                    variant="secondary"
                    size="lg"
                    icon={<BookOpen className="h-4 w-4" aria-hidden />}
                  >
                    {t("landing.ctaDocs")}
                  </ButtonLink>
                </div>
              </Reveal>
              <Reveal delay={320}>
                <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-text-secondary">
                  {PROMISE_KEYS.map((key) => (
                    <li key={key} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-hidden />
                      {t(key)}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
            <Reveal delay={180} className="relative">
              <HeroVisual />
            </Reveal>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <LandingStats />
          <p className="hand mt-2 text-right text-[17px] leading-none text-text-secondary">
            {t("landing.liveState")}
          </p>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="max-w-2xl">
            <p className="section-label">{t("landing.lifecycleLabel")}</p>
            <h2 className="mt-3 text-balance text-[clamp(30px,4vw,42px)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
              {t("landing.lifecycleTitle")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              {t("landing.lifecycleBody")}
            </p>
          </div>

          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {STEP_KEYS.map((step, index) => (
              <Reveal key={step.titleKey} delay={index * 90}>
                <div className="panel panel-interactive h-full p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-sm border-[1.5px] border-ink/60 text-primary">
                      <step.icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="hand text-[22px] leading-none text-primary">0{index + 1}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-ink">{t(step.titleKey)}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                    {t(step.bodyKey)}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="relative bg-surface/50">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="rule" aria-hidden />
          </div>
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="section-label">{t("landing.rulesLabel")}</p>
                <h2 className="mt-3 text-balance text-[clamp(30px,4vw,42px)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
                  {t("landing.rulesTitle")}
                </h2>
              </div>
              <ButtonLink
                href="/docs"
                variant="ghost"
                size="sm"
                icon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                {t("landing.rulesCta")}
              </ButtonLink>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURE_KEYS.map((feature, index) => (
                <Reveal key={feature.titleKey} delay={index * 60}>
                  <div className="panel panel-interactive h-full p-5">
                    <feature.icon className="h-5 w-5 text-primary" aria-hidden />
                    <h3 className="mt-3 text-base font-semibold text-ink">{t(feature.titleKey)}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                      {t(feature.bodyKey)}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="rule opacity-70" aria-hidden />
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-24">
          <div>
            <p className="section-label">{t("landing.quickstartLabel")}</p>
            <h2 className="mt-3 text-balance text-[clamp(30px,4vw,42px)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
              {t("landing.quickstartTitle")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              {t("landing.quickstartBody")}
            </p>
            <ul className="mt-5 space-y-2 text-sm text-text-secondary">
              {QUICKSTART_BULLET_KEYS.map((key) => (
                <li key={key} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                  {t(key)}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <CommandBlock
              title={t("landing.quickstartCommandTitle")}
              commands={["npm install", "npm run demo", "open http://127.0.0.1:3000"]}
            />
            <p className="mt-3 text-[11px] leading-relaxed text-text-secondary">
              {t("landing.quickstartNote")}
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
          <div className="panel relative overflow-hidden p-8 sm:p-10">
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-xl">
                <p className="hand text-[20px] leading-none text-primary">{t("landing.ctaHand")}</p>
                <h2 className="mt-2 text-balance text-2xl font-semibold text-ink sm:text-[30px] sm:leading-tight">
                  {t("landing.ctaTitle")}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {t("landing.ctaBody")}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/dashboard" size="lg" icon={<ArrowRight className="h-4 w-4" />}>
                  {t("landing.ctaDashboard")}
                </ButtonLink>
                <ButtonLink href="/docs" size="lg" variant="secondary">
                  {t("landing.ctaHow")}
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="rule opacity-70" aria-hidden />
          <div className="flex flex-wrap items-center justify-between gap-3 py-8 text-xs text-text-secondary">
            <div className="flex items-center gap-2">
              <Brand href="/" subtitle={false} />
              <span className="ml-2">{t("landing.footerLicensed")}</span>
            </div>
            <p className="hand text-[18px] leading-none text-text-secondary">
              {t("landing.footerNote")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
