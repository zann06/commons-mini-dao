# COMMONS Design System

## Direction

**Technical print** — warm paper, graphite ink, one bottle-green accent. The interface is
supposed to read like a printed specification sheet that someone annotated by hand, not
like a dashboard rendered on a screen.

Reference characteristics:

- Warm paper canvas (`#f4f1e9`) with a subtle grain texture.
- Graphite ink (`#262622`) for all text and outlines.
- A single bottle-green accent (`#185c3d`); everything else is a tint of paper or ink.
- Hand-drawn language: wobbled pencil borders, asymmetric corner radii, diagonal hatch
  shadows, wavy rules, dashed focus rings.
- Handwritten annotations (Caveat) for section labels and margin notes.
- Monospace (JetBrains Mono) for anything a machine would print: addresses, hashes, block
  numbers, durations, tallies.
- One technical-plate hero object, not decoration everywhere.

Avoid glows, gradients, glassmorphism, saturated red/green status toasts, soft drop
shadows, and perfectly straight borders. Nothing on the page should look moulded; it
should look cut, drawn, or stamped.

## Brand mark

The mark is an institutional seal, not an app icon: a flat-top hexagon crest filled in
bottle green with a graphite outline and a second inset hairline (the way a stamp is
struck twice), containing a geometric emblem of three member nodes converging on a single
apex node — many voters, one binding outcome.

Because the surface is now paper, the mark is re-inked rather than inverted: green fill,
graphite stroke, and white knocked-out nodes. It survives being printed in one colour and
still reads at 16px.

| Asset       | Source                                     | Notes                                                                                                                               |
| ----------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Inline mark | `components/brand/brand.tsx` → `BrandMark` | 40×40 viewBox, hard-coded ink/paper fills so it renders identically in both themes' contexts                                        |
| Wordmark    | `components/brand/brand.tsx` → `Brand`     | `font-brand` (Space Grotesk), uppercase, `0.16em` tracking, optional `Decide together` subline                                      |
| Favicon     | `app/icon.tsx`                             | 32px `ImageResponse` on a paper plate; keeps only the silhouette plus the apex node because the inset hairline vanishes at tab size |
| iOS icon    | `app/apple-icon.tsx`                       | 180px, solid paper background because iOS masks corners and ignores transparency                                                    |

Rules:

- One mark per viewport. Never repeat the crest as decoration inside content.
- Keep the clear space of half the mark's width on all sides.
- Do not add gradients, drop shadows, or extra outlines to the crest.
- The only motion is a small `-translate-y-0.5 -rotate-3` nudge on hover, like a stamp
  being lifted off the page. No spinning, no scaling.

## Color tokens

| Token          | Hex     | Use                                 |
| -------------- | ------- | ----------------------------------- |
| background     | #F4F1E9 | Paper canvas                        |
| surface        | #FBFAF6 | Sheets / cards                      |
| elevated       | #EFEBE0 | Hover / raised surfaces             |
| border         | #CFC9B8 | Default hairlines                   |
| ink            | #262622 | Text, outlines, primary button slab |
| ink-soft       | #3A3934 | Long-form body copy                 |
| text-primary   | #262622 | Main text                           |
| text-secondary | #6C6A61 | Secondary text                      |
| primary        | #185C3D | Accent, links, selected state       |
| primary-hover  | #0F4129 | Deeper green for hover/pressed      |
| success        | #1F6B4A | Passed / executed                   |
| warning        | #8A6118 | Pending / deadline warning          |
| danger         | #A33B32 | Failed / rejected                   |

Status colours are deliberately earthy. Saturated red and green read as an error toast on
paper; these stay legible without shouting. They are reserved for status and never become
decorative accents.

`ink` is the high-contrast element: primary buttons are solid graphite slabs, and green is
used for emphasis, links, and the selected state. There is no second accent colour.

## Typography

- Inter: headings, body, labels, buttons. Headings are tight (`-0.025em`) and use
  `text-wrap: balance`.
- Caveat: handwritten annotations only — section eyebrows, margin notes, the footer
  sign-off. Never for body copy or anything a user must read quickly.
- JetBrains Mono: addresses, hashes, block numbers, durations, tallies, and terminal
  excerpts. Always `tabular-nums` when the value can change.
- Space Grotesk: retained **only** for the wordmark, so the brand keeps its identity
  across the reskin.

## Shape and depth

- Radii are near-square: `2px` … `8px`. A printed card is cut, not moulded.
- `.panel` / `.btn-print` / `.badge-print` build their chrome from pseudo-elements:
  `::before` is the wobbled outline, `::after` is the diagonal hatch block offset behind
  it. Both are filtered with the SVG `#pencil` filters declared once in
  `components/ui/pencil-filters.tsx` and mounted in the root layout.
- Because `.panel` relies on `::before`/`::after` for its outline and shadow, it must not
  be given `overflow-hidden` where the hatch shadow needs to show.
- Shadows are hard offsets (`panel: 4px 4px 0`, `ink: 3px 3px 0`, `lift: 6px 6px 0`),
  never soft blur.

## Components

- Cards: pencil-ruled sheets with a hatch shadow that fades in on hover.
- Buttons: graphite slab (primary), paper sheet with pencil outline (secondary),
  underlined-on-hover (ghost), earthy red outline (danger).
- Inputs: paper field, `1.5px` ink border, green focus border, dashed focus ring.
- Tables: compact, readable, `ink/15` separators.
- Status badges: pill with a wobbled `currentColor` outline; the variant only picks the
  ink colour.
- Charts and meters: paper track with a thin ink border, green or earthy fills.

## Motion

- Anime.js: small interface transitions and micro-interactions.
- React Three Fiber / Three.js: hero technical plate only.
- Lenis: optional smooth scrolling; respect reduced motion.
- GSAP: only if a specific complex timeline needs it; do not duplicate animation
  responsibilities.

Motion requirements:

- Respect `prefers-reduced-motion`.
- Disable or simplify 3D on low-power devices.
- Do not block navigation or form submission with animation.
- Avoid perpetual high-intensity particle motion.
- Provide a static image / CSS fallback.

How motion is actually implemented:

| Layer            | Where                                           | Behavior                                                                                                            |
| ---------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Section reveal   | `components/ui/reveal.tsx` + `use-anime-reveal` | Anime.js fade + 18px lift, triggered by `IntersectionObserver`, reveal-once                                         |
| Route transition | `components/layout/page-transition.tsx`         | 380ms fade/lift on client-side navigations only; skipped on first paint                                             |
| Counter tween    | `lib/hooks/use-count-up.ts`                     | Tweens a normalized float, rebuilds an exact `bigint`, snaps to the exact target on complete                        |
| Tally bars       | `components/ui/animated-bar.tsx`                | Width eases from 0 to the real on-chain percentage when the bar scrolls into view                                   |
| Stat values      | `components/ui/stat-card.tsx`                   | Value fades/lifts in on first intersection; the string itself is always the contract value                          |
| Scribble         | `.scribble` in `globals.css`                    | Two pencil strokes draw in under the highlighted word via `stroke-dashoffset`                                       |
| Hover            | `.panel-interactive` in `globals.css`           | 2px lift plus the hatch shadow fading in, gated behind `(hover: hover)` and `prefers-reduced-motion: no-preference` |
| Hero orb         | `components/landing/hero-scene.tsx`             | Graphite particle shell, wireframe lattice, two orbit rings, green orbit nodes, damped pointer parallax             |
| Hero plate       | `components/landing/hero-visual.tsx`            | Construction rings, crosshair axes, measurement ticks, and 2D concentric-ring fallback                              |

Every Anime.js call checks `useReducedMotion()`. The reveal hook also treats a missing
`IntersectionObserver` as "show immediately", so content can never be trapped at
`opacity: 0` in a test environment or an old browser.

## Layout

- Desktop: persistent compact sidebar for app pages, separated by a `1.5px` ink rule.
- Mobile: responsive top bar and drawer.
- Content max-width should keep proposal text readable.
- Keep primary action visible without excessive scrolling.
- All key functions must work without the 3D scene.
- Decorative hairlines and section rules are wavy SVG strokes, not `border` lines, so
  they read as drawn.

## Accessibility

- Maintain readable contrast. Ink on paper is roughly 13:1; secondary text stays above
  4.5:1 on both `background` and `surface`.
- Never communicate proposal status through colour alone; every badge carries a label.
- Keyboard-accessible navigation and dialogs.
- Visible focus states: a `2px` dashed green ring with `4px` offset.
- Reduced-motion support, including the scribble underline, which renders complete
  rather than drawing in.
- Labels and helpful transaction errors.
