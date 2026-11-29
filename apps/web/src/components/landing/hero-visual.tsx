"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { useI18n } from "@/lib/i18n";

const HeroScene = dynamic(() => import("./hero-scene"), {
  ssr: false,
  loading: () => null,
});

/**
 * The hero orb, framed as a technical plate on the broadsheet.
 *
 * The 3D scene is the part that makes the front page feel alive, so it stays:
 * a graphite wireframe shell with orbit nodes that mark the governance
 * lifecycle. What changes is the framing — the orb now sits on a printed
 * plate with crop marks, a folio line and mono annotations, so it reads as an
 * illustration the sheet is running rather than a floating widget.
 *
 * The rings, axes and labels are plain DOM, so they paint before the canvas
 * chunk arrives and remain when WebGL is unavailable or motion is reduced.
 */
export function HeroVisual() {
  const reduced = useReducedMotion();
  const { t } = useI18n();
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      setWebgl(Boolean(context));
    } catch {
      setWebgl(false);
    }
  }, []);

  const showScene = webgl === true && !reduced;

  return (
    <figure className="crop-marks relative mx-auto w-full max-w-[460px] border-[1.5px] border-ink/70 bg-surface/40 px-3 pb-3 pt-2.5">
      {/* Plate header: the sheet's own labelling for the illustration. */}
      <figcaption className="flex items-center justify-between gap-2 border-b border-ink/20 pb-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.2em] text-text-secondary">
        <span className="text-civic">{t("hero.plate")}</span>
        <span>Fig. 01</span>
      </figcaption>

      {/*
       * Lifecycle legend sits at the top, directly under the plate label. It used to
       * live at the bottom, where the inset ballot slip covered it.
       */}
      <div className="flex items-center justify-between gap-2 border-b border-ink/15 py-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-text-secondary">
        <span>{t("hero.snapshot")}</span>
        <span className="h-px flex-1 bg-ink/15" aria-hidden />
        <span className="hand text-[15px] normal-case tracking-normal text-primary">
          {t("hero.oneOutcome")}
        </span>
        <span className="h-px flex-1 bg-ink/15" aria-hidden />
        <span>{t("hero.execute")}</span>
      </div>

      <div className="relative mt-2 aspect-square w-full" aria-hidden>
        {/* Construction rings: dashed, hand-wobbled, no glow. */}
        <div className="orb-drift absolute inset-[8%] rounded-full border-[1.5px] border-dashed border-ink/30" />
        <div className="orb-drift-slow absolute inset-[2%] rounded-full border border-ink/15" />
        <div className="orb-fallback absolute inset-[15%] rounded-full" />
        <div className="orb-grid absolute inset-[9%] rounded-full opacity-40" />

        {showScene ? (
          <div className="absolute inset-0">
            <HeroScene />
          </div>
        ) : (
          /* 2D fallback: concentric rings instead of a shaded sphere. */
          <div className="absolute inset-[18%] rounded-full border-[1.5px] border-ink/60">
            <div className="absolute inset-[16%] rounded-full border border-dashed border-ink/40" />
            <div className="absolute inset-[34%] rounded-full border border-ink/30 bg-primary/5" />
          </div>
        )}

        {/* Crosshair axes, drawn as solid hairlines rather than gradients. */}
        <div className="absolute left-1/2 top-1/2 h-px w-[104%] -translate-x-1/2 -translate-y-1/2 bg-ink/15" />
        <div className="absolute left-1/2 top-1/2 h-[104%] w-px -translate-x-1/2 -translate-y-1/2 bg-ink/15" />

        {/* Measurement ticks on the axes. */}
        <span className="absolute left-1/2 top-[1%] h-2 w-px -translate-x-1/2 bg-ink/40" />
        <span className="absolute bottom-[1%] left-1/2 h-2 w-px -translate-x-1/2 bg-ink/40" />
        <span className="absolute left-[1%] top-1/2 h-px w-2 -translate-y-1/2 bg-ink/40" />
        <span className="absolute right-[1%] top-1/2 h-px w-2 -translate-y-1/2 bg-ink/40" />

        {/* Orbit nodes echoed as ink dots so the fallback keeps the same vocabulary. */}
        <span className="absolute left-[8%] top-[24%] h-1.5 w-1.5 rounded-full bg-primary" />
        <span className="absolute right-[12%] top-[62%] h-1 w-1 rounded-full bg-ink/50" />
        <span className="absolute bottom-[18%] left-[30%] h-1 w-1 rounded-full bg-ink/50" />
      </div>
    </figure>
  );
}
