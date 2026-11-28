/**
 * The pencil filters behind every "hand-drawn" edge in the UI.
 *
 * `feTurbulence` generates a noise field, `feDisplacementMap` pushes the source
 * pixels along it, so a perfectly straight border comes out slightly wobbly.
 * The last two composites break up only the dark strokes with grain, which keeps
 * fills solid while the outline looks drawn rather than printed.
 *
 * Rendered once, hidden, at the top of the document. Referenced from CSS as
 * `filter: url(#pencil)`.
 */
export function PencilFilters() {
  return (
    <svg
      aria-hidden
      focusable="false"
      className="pointer-events-none absolute h-0 w-0 overflow-hidden"
    >
      <defs>
        <filter
          id="pencil"
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.035"
            numOctaves="2"
            seed="4"
            result="wobble"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="wobble"
            scale="3.2"
            xChannelSelector="R"
            yChannelSelector="G"
            result="drawn"
          />
          <feColorMatrix
            in="drawn"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.1 -1.1 -1.1 0 2.9"
            result="dark"
          />
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed="11"
            result="noise"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.1 0 0 0 -0.3"
            result="grain"
          />
          <feComposite
            in="dark"
            in2="grain"
            operator="arithmetic"
            k1="1"
            k2="-1"
            k3="0"
            k4="1"
            result="keep"
          />
          <feComposite in="drawn" in2="keep" operator="in" />
        </filter>

        {/* Wider tolerance for long horizontal borders, which wobble less per unit. */}
        <filter
          id="pencil-long"
          x="-4%"
          y="-20%"
          width="108%"
          height="140%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012"
            numOctaves="2"
            seed="9"
            result="wobble"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="wobble"
            scale="2.6"
            xChannelSelector="R"
            yChannelSelector="G"
            result="drawn"
          />
          <feColorMatrix
            in="drawn"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.1 -1.1 -1.1 0 2.9"
            result="dark"
          />
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed="23"
            result="noise"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.1 0 0 0 -0.3"
            result="grain"
          />
          <feComposite
            in="dark"
            in2="grain"
            operator="arithmetic"
            k1="1"
            k2="-1"
            k3="0"
            k4="1"
            result="keep"
          />
          <feComposite in="drawn" in2="keep" operator="in" />
        </filter>

        {/* Rough fill edge for solid buttons. */}
        <filter id="rough" x="-10%" y="-20%" width="120%" height="140%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.04"
            numOctaves="2"
            seed="2"
            result="wobble"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="wobble"
            scale="3"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
