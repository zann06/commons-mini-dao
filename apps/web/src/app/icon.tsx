import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/**
 * Browser-tab favicon. Same crest geometry as `BrandMark`, but redrawn at 32px
 * with heavier strokes: the inset hairline and the thin emblem lines disappear
 * at this size, so the tab icon keeps only the silhouette plus the apex node.
 *
 * Ink-on-paper: a paper-coloured plate so the mark does not vanish into a light
 * browser chrome, with the crest in bottle green and the nodes knocked out white.
 */
export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#F4F1E9",
      }}
    >
      <svg viewBox="0 0 40 40" width="27" height="27" fill="none">
        <path
          d="M37 20 28.5 34.72H11.5L3 20 11.5 5.28H28.5Z"
          fill="#185C3D"
          stroke="#262622"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <g stroke="#FBFAF6" strokeWidth="2" strokeLinecap="round">
          <path d="M15 24.6 20 16.6" />
          <path d="M20 24.6V16.6" />
          <path d="M25 24.6 20 16.6" />
        </g>
        <circle cx="20" cy="15.2" r="3.4" fill="#FBFAF6" />
        <circle cx="14.6" cy="25.6" r="2.5" fill="#FBFAF6" />
        <circle cx="20" cy="25.6" r="2.5" fill="#FBFAF6" />
        <circle cx="25.4" cy="25.6" r="2.5" fill="#FBFAF6" />
      </svg>
    </div>,
    size,
  );
}
