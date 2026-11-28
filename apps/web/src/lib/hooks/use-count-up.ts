"use client";

import { useEffect, useRef, useState } from "react";
import anime from "animejs";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Animates a bigint counter toward its new value.
 *
 * Token amounts carry 18 decimals, far beyond JavaScript's safe integer range. The tween
 * therefore runs over a normalized float and the value is reconstructed with exact bigint
 * math, so the final rendered number is never off by a rounding error.
 */
export function useCountUp(target: bigint | undefined, duration = 700) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState<bigint>(target ?? 0n);
  const from = useRef<bigint>(target ?? 0n);

  useEffect(() => {
    if (target === undefined) return;

    if (reduced) {
      from.current = target;
      setDisplay(target);
      return;
    }

    const start = from.current;
    if (start === target) {
      setDisplay(target);
      return;
    }

    const scale = 1e6;
    const startFloat = Number(start) / 1e18;
    const endFloat = Number(target) / 1e18;
    const state = { value: startFloat };

    const animation = anime({
      targets: state,
      value: endFloat,
      duration,
      easing: "easeOutCubic",
      update: () => {
        const scaled = Math.round(state.value * scale);
        setDisplay((BigInt(scaled) * 10n ** 18n) / BigInt(scale));
      },
      complete: () => {
        from.current = target;
        setDisplay(target);
      },
    });

    return () => animation.pause();
  }, [duration, reduced, target]);

  return display;
}
