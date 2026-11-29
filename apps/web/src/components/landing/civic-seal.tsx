"use client";

import { useId } from "react";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Civic seal.
 *
 * A circular rubber stamp: double rule, ring of mono caps, and a ballot check knocked
 * out of the middle. It replaces the old wireframe orb because a seal is something a
 * civic institution actually owns — it marks a decision as recorded, which is what this
 * product does. The ring turns very slowly; everything else stays still so the mark
 * still reads as ink on paper.
 */
export function CivicSeal({ ringLabel, className }: { ringLabel: string; className?: string }) {
  const rawId = useId();
  const pathId = `seal-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const reduced = useReducedMotion();
  const ring = `${ringLabel} · COMMONS · ${ringLabel} · COMMONS · `;

  return (
    <svg
      viewBox="0 0 220 220"
      role="presentation"
      aria-hidden
      focusable="false"
      className={cn("overflow-visible", className)}
    >
      <defs>
        <path id={pathId} d="M110,110 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" fill="none" />
      </defs>

      <circle cx="110" cy="110" r="106" fill="#FBFAF6" stroke="#262622" strokeWidth="1.7" />
      <circle cx="110" cy="110" r="98" fill="none" stroke="#185C3D" strokeWidth="2.6" />
      <circle
        cx="110"
        cy="110"
        r="93"
        fill="none"
        stroke="#262622"
        strokeWidth="0.9"
        strokeDasharray="1.4 3.6"
      />

      <g
        className={reduced ? undefined : "animate-seal-spin"}
        style={{ transformOrigin: "110px 110px" }}
      >
        <text
          fill="#24426E"
          fontFamily="var(--font-jetbrains-mono), ui-monospace, monospace"
          fontSize="9"
          fontWeight="600"
          letterSpacing="2"
        >
          <textPath href={`#${pathId}`} startOffset="0" textLength="510" lengthAdjust="spacing">
            {ring}
          </textPath>
        </text>
      </g>

      <circle cx="110" cy="110" r="62" fill="none" stroke="#262622" strokeWidth="0.9" />
      <path
        d="M84 110.5 102 128.5 139 87"
        fill="none"
        stroke="#185C3D"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M84 110.5 102 128.5 139 87"
        fill="none"
        stroke="#FBFAF6"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.4"
      />
      <text
        x="110"
        y="154"
        textAnchor="middle"
        fill="#262622"
        fontFamily="var(--font-jetbrains-mono), ui-monospace, monospace"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="3.2"
      >
        COMMONS
      </text>
      <circle cx="110" cy="30" r="3" fill="#E8C56A" stroke="#262622" strokeWidth="0.8" />
    </svg>
  );
}

/**
 * The landing hero plate: a specimen ballot with a seal pressed over its corner.
 *
 * Everything on the slip is deliberately generic — the rows say "Candidate A/B/C" and
 * the card is stamped SPECIMEN, so no visitor can mistake the illustration for a live
 * election result. Real numbers live in `LandingStats`, which reads the contracts.
 */
export function BallotPlate() {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const rows = ["A", "B", "C"];

  return (
    <div className="relative mx-auto w-full max-w-[430px] pb-10 lg:mr-2">
      {/* Turmeric offset sheet: a second colour pass slightly out of register. */}
      <div
        className="absolute inset-x-2 bottom-12 top-2 translate-x-2.5 translate-y-2.5 bg-highlight/55"
        aria-hidden
      />

      <div className="crop-marks relative border-[1.5px] border-ink bg-surface px-5 pb-4 pt-6 shadow-[7px_7px_0_rgba(38,38,34,0.08)] sm:px-6">
        <span className="tape -top-3 left-8 -rotate-2" aria-hidden />

        <div className="flex items-start justify-between gap-3 border-b-[3px] border-ink pb-3">
          <div className="min-w-0">
            <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.26em] text-civic">
              Commons / {t("shell.masthead")}
            </p>
            <p className="font-display text-[26px] font-semibold leading-none tracking-[-0.04em] text-ink">
              {t("election.ballotHeader")}
            </p>
          </div>
          <span className="stamp shrink-0 text-danger">{t("landing.specimen")}</span>
        </div>

        <div className="flex items-center justify-between gap-2 border-b border-ink/20 py-2 font-mono text-[8px] uppercase tracking-[0.16em] text-text-secondary">
          <span>{t("landing.heroSerial")} 0001</span>
          <span className="text-civic">Anvil · 31337</span>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-text-secondary">
          {t("landing.ballotInstruction")}
        </p>

        <ul className="mt-3 space-y-1 border-y border-dashed border-ink/25 py-2.5">
          {rows.map((letter, index) => {
            const selected = index === 0;
            return (
              <li key={letter} className="flex items-center gap-3 px-1 py-1.5">
                <span className="punch shrink-0" data-selected={selected ? "true" : "false"} />
                <span className="font-mono text-[9px] tabular-nums text-text-secondary">
                  0{index + 1}
                </span>
                <span
                  className={cn(
                    "flex-1 border-b border-ink/25 pb-0.5 text-[13px] text-ink",
                    selected && "marker",
                  )}
                >
                  {t("landing.ballotOption", { letter })}
                </span>
                {selected ? (
                  <span className="font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-success">
                    {t("election.stampSelected")}
                  </span>
                ) : (
                  <span className="h-3 w-3 border border-ink/20" aria-hidden />
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-3 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="hand text-[19px] leading-none text-primary">{t("landing.heroNote")}</p>
            <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.18em] text-text-secondary">
              {t("landing.ballotIssued")}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <span className="barcode w-24" aria-hidden />
            <span className="font-mono text-[8px] tracking-[0.2em] text-text-secondary">
              0 0 0 1 · A N V
            </span>
          </div>
        </div>

        <div className="perforated mt-4 pt-3">
          <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.18em] text-text-secondary">
            <span>{t("landing.folio")}</span>
            <span className="text-civic">MIT · 2026</span>
          </div>
        </div>
      </div>

      <CivicSeal
        ringLabel={t("shell.masthead")}
        className={cn(
          "absolute -bottom-2 -left-4 w-[118px] sm:-left-8 sm:w-[132px]",
          !reduced && "animate-stamp-press",
        )}
      />
    </div>
  );
}
