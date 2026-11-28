"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Deterministic "paper portrait" placeholder avatar for election candidates.
 *
 * `CommonsElection` stores only a name and a bio — there is no image field on chain, and
 * there is no off-chain metadata service in this project. Rather than ship stock photos of
 * people who do not exist (which reads as deception) or leave an empty grey circle, each
 * candidate gets a generated pencil sketch: a bust silhouette, a hatch backdrop, and a
 * hand-wobbled frame, all in the paper palette.
 *
 * The drawing is derived from a hash of the candidate name, so:
 *  - the same candidate always renders the same portrait, across reloads and machines;
 *  - it survives a chain reset because it never depends on the candidate index;
 *  - no network request, no asset file, no `next/image` config.
 *
 * It is purely decorative: the candidate's name is always rendered as adjacent text, so
 * the SVG is `aria-hidden`. The ballot card carries a one-line note stating these are
 * placeholders.
 */

const INK = "#262622";

/** Accent palette, sampled from the theme so avatars never introduce a new hue. */
const ACCENTS = [
  { stroke: "#185C3D", wash: "rgba(24, 92, 61, 0.10)" },
  { stroke: "#8A6118", wash: "rgba(138, 97, 24, 0.11)" },
  { stroke: "#A33B32", wash: "rgba(163, 59, 50, 0.10)" },
  { stroke: "#3A3934", wash: "rgba(38, 38, 34, 0.07)" },
] as const;

/** FNV-1a. Small, stable, and dependency-free; good enough to pick a variant. */
function hashSeed(seed: string): number {
  let value = 0x811c9dc5;
  for (let index = 0; index < seed.length; index += 1) {
    value ^= seed.charCodeAt(index);
    value = Math.imul(value, 0x01000193);
  }
  return value >>> 0;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 1).toUpperCase();
  return (parts[0]!.slice(0, 1) + parts[parts.length - 1]!.slice(0, 1)).toUpperCase();
}

/**
 * Four bust variants. Paths are drawn on a 96x96 grid with the head centred near
 * (48, 42) and the shoulders meeting the bottom edge, so every variant fills the frame
 * the same way and rows stay aligned.
 */
function Bust({ variant, accent, wash }: { variant: number; accent: string; wash: string }) {
  const shoulders = "M18 96c0-13 10-22 22-24.5h16C68 74 78 83 78 96";

  if (variant === 1) {
    // Bun.
    return (
      <>
        <circle cx="48" cy="20" r="7.5" fill={wash} stroke={accent} strokeWidth="1.6" />
        <ellipse cx="48" cy="44" rx="16.5" ry="18" fill={wash} stroke={accent} strokeWidth="1.7" />
        <path
          d="M32 38c1.5-9 8-15 16-15s14.5 6 16 15"
          fill="none"
          stroke={accent}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path d={shoulders} fill={wash} stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
        <Face accent={accent} />
      </>
    );
  }

  if (variant === 2) {
    // Flat cap.
    return (
      <>
        <ellipse cx="48" cy="45" rx="16" ry="17.5" fill={wash} stroke={accent} strokeWidth="1.7" />
        <path
          d="M31.5 37c2-9 8.5-14 16.5-14s14.5 5 16.5 14z"
          fill={wash}
          stroke={accent}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M28 37.5h40" fill="none" stroke={accent} strokeWidth="2.1" strokeLinecap="round" />
        <path d={shoulders} fill={wash} stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
        <Face accent={accent} />
      </>
    );
  }

  if (variant === 3) {
    // Long hair framing the face.
    return (
      <>
        <path
          d="M30 40c0-13 8-21 18-21s18 8 18 21v20c0 5-3.5 7-6.5 4.5-2-1.6-2.4-5-2.4-9.5V44c-3-4.5-6.4-6.5-9.1-6.5S42.4 39.5 39.4 44v11c0 4.5-.4 7.9-2.4 9.5C34 67 30 65 30 60z"
          fill={wash}
          stroke={accent}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d={shoulders} fill={wash} stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
        <Face accent={accent} />
      </>
    );
  }

  // Short hair (default).
  return (
    <>
      <ellipse cx="48" cy="44" rx="16.5" ry="18" fill={wash} stroke={accent} strokeWidth="1.7" />
      <path
        d="M31.5 39c0-11 7.4-18.5 16.5-18.5S64.5 28 64.5 39c-3.2-5.4-7.4-8-11.6-8.6-3.6 3.2-8.2 4.5-12.4 3.9-3.4-.5-6.6.9-9 4.7z"
        fill={wash}
        stroke={accent}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d={shoulders} fill={wash} stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
      <Face accent={accent} />
    </>
  );
}

function Face({ accent }: { accent: string }) {
  return (
    <g stroke={accent} strokeWidth="1.6" strokeLinecap="round" fill="none">
      <path d="M41.5 44.5h.01M54.5 44.5h.01" strokeWidth="2.6" />
      <path d="M43.5 52.5c1.6 1.7 3 2.5 4.5 2.5s2.9-.8 4.5-2.5" />
    </g>
  );
}

export function PaperAvatar({
  name,
  variantIndex,
  size = 64,
  className,
  showInitials = false,
}: {
  /** Candidate name. The hash of this string drives the hand-drawn details. */
  name: string;
  /**
   * Position of the candidate on the ballot.
   *
   * Face and accent are chosen from this rather than the name hash on purpose: with three
   * or four candidates on one ballot, hashing names collided and two candidates rendered
   * as near-identical portraits. Indexing guarantees every candidate in the same election
   * looks distinct, which is the whole point of showing a portrait at all.
   */
  variantIndex?: number;
  /** Rendered edge length in px. */
  size?: number;
  className?: string;
  /** Print the initials in the corner, like a hand-annotated ID card. */
  showInitials?: boolean;
}) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, "");
  const grainId = `grain-${uid}`;
  const wobbleId = `wobble-${uid}`;
  const clipId = `clip-${uid}`;

  const seed = hashSeed(name);
  const slot = variantIndex ?? seed;
  const variant = ((slot % 4) + 4) % 4;
  const accent = ACCENTS[((slot % ACCENTS.length) + ACCENTS.length) % ACCENTS.length]!;
  // Hatch angle comes from the name, so it varies even when two candidates share a slot.
  const hatchAngle = -30 - ((seed >>> 5) % 40);

  return (
    <svg
      aria-hidden
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 96 96"
      className={cn("shrink-0 select-none", className)}
      data-testid="paper-avatar"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="2" y="2" width="92" height="92" rx="4" />
        </clipPath>

        {/* Paper grain, matching the page background. */}
        <filter id={grainId} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.16  0 0 0 0 0.15  0 0 0 0 0.12  0 0 0 0.22 0"
          />
        </filter>

        {/* Pencil wobble for the frame, so no two frames are identical. */}
        <filter id={wobbleId} x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="3" />
          <feDisplacementMap
            in="SourceGraphic"
            scale="2.4"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <pattern
          id={`hatch-${uid}`}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform={`rotate(${hatchAngle})`}
        >
          <line x1="0" y1="0" x2="0" y2="6" stroke={INK} strokeOpacity="0.16" strokeWidth="1.1" />
        </pattern>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="96" height="96" fill="#F4F1E9" />
        <rect x="0" y="0" width="96" height="96" fill={`url(#hatch-${uid})`} />
        <rect x="0" y="0" width="96" height="96" filter={`url(#${grainId})`} />
        <Bust variant={variant} accent={accent.stroke} wash={accent.wash} />
        <rect x="0" y="0" width="96" height="96" filter={`url(#${grainId})`} opacity="0.6" />
      </g>

      {/* Hand-wobbled frame. */}
      <rect
        x="2"
        y="2"
        width="92"
        height="92"
        rx="4"
        fill="none"
        stroke={INK}
        strokeWidth="1.6"
        strokeOpacity="0.75"
        filter={`url(#${wobbleId})`}
      />

      {showInitials ? (
        <text
          x="86"
          y="90"
          textAnchor="end"
          fontFamily="var(--font-caveat), cursive"
          fontSize="17"
          fontWeight="700"
          fill={accent.stroke}
        >
          {initialsOf(name)}
        </text>
      ) : null}
    </svg>
  );
}
