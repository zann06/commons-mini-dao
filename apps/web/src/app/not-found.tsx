"use client";

import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Brand } from "@/components/brand/brand";
import { ButtonLink } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useI18n();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b-[1.5px] border-ink/25">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6">
          <Brand />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm border-[1.5px] border-ink/40 bg-elevated text-primary">
            <Compass className="h-6 w-6" aria-hidden />
          </div>
          <p className="hand mt-5 text-[26px] leading-none text-primary">{t("notFound.hand")}</p>
          <h1 className="mt-2 text-balance text-2xl font-semibold tracking-tight text-ink">
            {t("notFound.title")}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">{t("notFound.body")}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/dashboard" icon={<ArrowLeft className="h-4 w-4" aria-hidden />}>
              {t("notFound.back")}
            </ButtonLink>
            <ButtonLink href="/" variant="secondary">
              {t("notFound.landing")}
            </ButtonLink>
          </div>
          <p className="mt-6 text-xs text-text-secondary">
            {t("notFound.orReadPre")}{" "}
            <Link href="/docs" className="text-primary hover:underline">
              {t("notFound.docs")}
            </Link>
            {t("notFound.orReadPost")}
          </p>
        </div>
      </main>
    </div>
  );
}
