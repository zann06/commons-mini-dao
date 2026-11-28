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
 * The hero orb, restyled as a technical drawing.
 *
 * Instead of a glowing sphere it is a graphite wireframe inside pencilled
 * construction rings, with crosshair axes and corner annotations — the way an
 * engineering plate marks a part. The 3D scene still drives the geometry; the
 * rings, axes and labels are plain DOM so they render before the canvas loads
 * and remain when WebGL is unavailable.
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
    <div className="relative mx-auto aspect-square w-full max-w-[520px]" aria-hidden>
      {/* Construction rings: dashed, hand-wobbled, no glow. */}
      <div className="orb-drift absolute inset-[8%] rounded-full border-[1.5px] border-dashed border-ink/30" />
      <div className="orb-drift-slow absolute inset-[2%] rounded-full border border-ink/15" />
      <div className="absolute inset-[15%] rounded-full orb-fallback" />
      <div className="absolute inset-[9%] rounded-full orb-grid opacity-40" />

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
      <div className="absolute left-1/2 top-1/2 h-px w-[112%] -translate-x-1/2 -translate-y-1/2 bg-ink/15" />
      <div className="absolute left-1/2 top-1/2 h-[112%] w-px -translate-x-1/2 -translate-y-1/2 bg-ink/15" />

      {/* Measurement ticks on the axes. */}
      <span className="absolute left-1/2 top-[3%] h-2 w-px -translate-x-1/2 bg-ink/40" />
      <span className="absolute bottom-[3%] left-1/2 h-2 w-px -translate-x-1/2 bg-ink/40" />
      <span className="absolute left-[3%] top-1/2 h-px w-2 -translate-y-1/2 bg-ink/40" />
      <span className="absolute right-[3%] top-1/2 h-px w-2 -translate-y-1/2 bg-ink/40" />

      {/* Orbit nodes echoed as ink dots so the fallback keeps the same vocabulary. */}
      <span className="absolute left-[8%] top-[24%] h-1.5 w-1.5 rounded-full bg-primary" />
      <span className="absolute right-[12%] top-[62%] h-1 w-1 rounded-full bg-ink/50" />
      <span className="absolute bottom-[18%] left-[30%] h-1 w-1 rounded-full bg-ink/50" />

      <div className="absolute inset-x-10 bottom-1 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-text-secondary">
        <span>{t("hero.snapshot")}</span>
        <span className="hand text-[15px] normal-case tracking-normal text-primary">
          {t("hero.oneOutcome")}
        </span>
        <span>{t("hero.execute")}</span>
      </div>
    </div>
  );
}
