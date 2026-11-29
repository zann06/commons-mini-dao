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
import { GithubMark } from "@/components/brand/github-mark";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CommandBlock } from "@/components/ui/command-block";
import { Reveal } from "@/components/ui/reveal";
import { ChainBadge } from "@/components/layout/chain-badge";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { NetworkBanner } from "@/components/layout/network-banner";
import { WalletButton } from "@/components/wallet/wallet-button";
import { BallotPlate } from "@/components/landing/civic-seal";
import { HeroVisual } from "@/components/landing/hero-visual";
import { LandingStats } from "@/components/landing/landing-stats";
import { PROJECT } from "@/lib/constants";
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
      {/* Nameplate strip: the green band a broadsheet prints above the masthead. */}
      <div className="bg-primary text-sheet">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.24em] sm:px-6 sm:text-[9px]">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-highlight" aria-hidden />
            {t("shell.masthead")}
          </span>
          <span className="truncate text-sheet/80">{t("landing.folio")}</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b-[1.5px] border-ink/25 bg-background/90 backdrop-blur-sm">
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
        <NetworkBanner />
      </header>

      <main>
        <section className="grid-backdrop relative">
          <div className="relative mx-auto w-full max-w-6xl px-4 pb-14 pt-8 sm:px-6 lg:pb-24 lg:pt-10">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-y border-ink/25 py-1.5 font-mono text-[8px] font-medium uppercase tracking-[0.22em] text-text-secondary sm:text-[9px]">
              <span className="inline-flex items-center gap-2 text-civic">
                <span className="h-1.5 w-1.5 bg-primary" aria-hidden />
                Commons · {t("shell.masthead")}
              </span>
              <span>{t("landing.folio")}</span>
            </div>

            <div className="grid gap-12 pt-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10 lg:pt-14">
              <div>
                <Reveal delay={0}>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="stamp stamp-lg text-primary">{t("landing.heroStamp")}</span>
                    <Badge variant="violet" dot>
                      {t("landing.badge")}
                    </Badge>
                  </div>
                </Reveal>
                <Reveal delay={80}>
                  <h1 className="mt-6 max-w-xl text-balance font-display text-[clamp(44px,6.5vw,72px)] font-semibold leading-[0.92] tracking-[-0.05em] text-ink">
                    {t("landing.titleLine1")}{" "}
                    <span className="marker">{t("landing.titleAccent")}</span>.
                    <span className="mt-2 block text-primary">{t("landing.titleLine2")}</span>
                  </h1>
                </Reveal>
                <Reveal delay={160}>
                  <p className="mt-6 max-w-xl text-balance text-base leading-relaxed text-text-secondary sm:text-lg">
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
                  <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-ink/15 pt-4 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-text-secondary">
                    {PROMISE_KEYS.map((key) => (
                      <li key={key} className="inline-flex items-center gap-2">
                        <span className="h-1.5 w-1.5 bg-success" aria-hidden />
                        {t(key)}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
              <Reveal delay={180} className="relative">
                {/*
                 * The live orb is the hero image: it is the element that makes the
                 * front page feel alive. The specimen ballot slip is not layered over
                 * it — any overlap covers the orb's centre — it runs as a specimen
                 * beside the lifecycle rules further down the sheet.
                 */}
                <HeroVisual />
              </Reveal>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <p className="section-label">{t("landing.statsLive")}</p>
            <p className="hand text-[17px] leading-none text-text-secondary">
              {t("landing.liveState")}
            </p>
          </div>
          <LandingStats />
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="border-t-[3px] border-ink pt-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="section-label">{t("landing.lifecycleLabel")}</p>
                <h2 className="mt-3 text-balance font-display text-[clamp(30px,4vw,44px)] font-semibold leading-[1.02] tracking-[-0.04em] text-ink">
                  {t("landing.lifecycleTitle")}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  {t("landing.lifecycleBody")}
                </p>
              </div>
              <p className="hand max-w-[14rem] rotate-[-2deg] text-[19px] leading-tight text-primary">
                {t("landing.lifecycleNote")}
              </p>
            </div>
          </div>

          <div className="mt-9 grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
            <div className="grid gap-4 md:grid-cols-3">
              {STEP_KEYS.map((step, index) => (
                <Reveal key={step.titleKey} delay={index * 90}>
                  <div className="panel panel-interactive relative h-full overflow-hidden p-5">
                    <span
                      className="absolute -right-1 -top-3 font-display text-[64px] font-bold leading-none tracking-[-0.06em] text-ink/[0.07]"
                      aria-hidden
                    >
                      0{index + 1}
                    </span>
                    <div className="relative flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center border-[1.5px] border-ink/60 text-primary">
                        <step.icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="stamp stamp-flat text-civic">0{index + 1}</span>
                    </div>
                    <h3 className="relative mt-5 font-display text-lg font-semibold text-ink">
                      {t(step.titleKey)}
                    </h3>
                    <p className="relative mt-1.5 text-sm leading-relaxed text-text-secondary">
                      {t(step.bodyKey)}
                    </p>
                    <p className="relative mt-4 border-t border-dashed border-ink/20 pt-2 font-mono text-[8px] uppercase tracking-[0.2em] text-text-secondary">
                      {t("common.onChain")}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            {/*
             * The specimen ballot runs as a plate beside the rules rather than over the
             * hero: at hero size it had to overlap the orb to fit, and covering the
             * orb's centre defeated the point of rendering it.
             */}
            <Reveal delay={240} className="hidden lg:block">
              <BallotPlate compact />
            </Reveal>
          </div>
        </section>

        <section className="relative border-y border-ink/20 bg-surface/60">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="border-t-[3px] border-ink pt-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <p className="section-label">{t("landing.rulesLabel")}</p>
                  <h2 className="mt-3 text-balance font-display text-[clamp(30px,4vw,44px)] font-semibold leading-[1.02] tracking-[-0.04em] text-ink">
                    {t("landing.rulesTitle")}
                  </h2>
                </div>
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <p className="hand text-[18px] leading-none text-text-secondary">
                    {t("landing.rulesNote")}
                  </p>
                  <ButtonLink
                    href="/docs"
                    variant="ghost"
                    size="sm"
                    icon={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    {t("landing.rulesCta")}
                  </ButtonLink>
                </div>
              </div>
            </div>

            <div className="mt-8 grid gap-px border-[1.5px] border-ink/70 bg-ink/15 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURE_KEYS.map((feature, index) => (
                <Reveal key={feature.titleKey} delay={index * 60}>
                  <div className="group h-full bg-surface p-5 transition-colors hover:bg-background/60">
                    <div className="flex items-center justify-between">
                      <feature.icon className="h-5 w-5 text-primary" aria-hidden />
                      <span className="font-mono text-[8px] tracking-[0.2em] text-text-secondary">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-base font-semibold text-ink">
                      {t(feature.titleKey)}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                      {t(feature.bodyKey)}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-24">
          <div className="border-t-[3px] border-ink pt-5">
            <p className="section-label">{t("landing.quickstartLabel")}</p>
            <h2 className="mt-3 text-balance font-display text-[clamp(30px,4vw,44px)] font-semibold leading-[1.02] tracking-[-0.04em] text-ink">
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
          {/*
           * `.crop-marks` owns `::before`/`::after` for the registration corners,
           * and `.panel` owns the same two pseudo-elements for the sheet border and
           * hatch. On one element the later rule wins, so the framed sheet silently
           * degrades to two 10px brackets — which is what made this band read as a
           * blank white box. The corners therefore go on a wrapper.
           *
           * The tape and the stamp also live on the wrapper rather than inside the
           * panel: they are deliberately offset past the panel edge, and the panel's
           * `overflow-hidden` was slicing them into slivers.
           */}
          <div className="crop-marks relative">
            <div className="panel relative overflow-hidden p-8 sm:p-10">
              <div className="relative flex flex-wrap items-center justify-between gap-6">
                <div className="max-w-xl">
                  <p className="section-label">{t("landing.heroStamp")}</p>
                  <h2 className="mt-3 text-balance font-display text-2xl font-semibold text-ink sm:text-[32px] sm:leading-[1.05]">
                    {t("landing.ctaTitle")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {t("landing.ctaBody")}
                  </p>
                </div>
                <div className="flex w-full flex-wrap gap-3 sm:w-auto">
                  <ButtonLink
                    href="/dashboard"
                    size="lg"
                    icon={<ArrowRight className="h-4 w-4" />}
                    className="w-full sm:w-auto"
                  >
                    {t("landing.ctaDashboard")}
                  </ButtonLink>
                  <ButtonLink
                    href="/docs"
                    size="lg"
                    variant="secondary"
                    className="w-full sm:w-auto"
                  >
                    {t("landing.ctaHow")}
                  </ButtonLink>
                </div>
              </div>
            </div>

            <span className="tape -top-3 right-10 rotate-2" aria-hidden />
            <span className="stamp stamp-lg absolute -bottom-3 right-6 hidden text-primary sm:inline-flex">
              {t("shell.tickerOpenSource")}
            </span>
          </div>
        </section>
      </main>

      <footer className="border-t-[3px] border-ink">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-8 text-xs text-text-secondary">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Brand href="/" subtitle={false} />
              <span className="hidden h-4 w-px bg-ink/20 sm:inline-block" aria-hidden />
              <span>{t("landing.footerLicensed")}</span>
              <span className="hidden h-4 w-px bg-ink/20 sm:inline-block" aria-hidden />
              <a
                href={PROJECT.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 underline decoration-ink/25 decoration-dotted underline-offset-4 hover:text-ink hover:decoration-solid"
              >
                <GithubMark />
                {t("landing.footerBy", { author: PROJECT.author })}
              </a>
            </div>
            <p className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-text-secondary">
              {t("landing.footerColophon")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
