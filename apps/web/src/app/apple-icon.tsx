import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/**
 * iOS home-screen icon. Rendered on a solid paper background because iOS masks
 * the corners itself and does not honour transparency.
 */
export default function AppleIcon() {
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
      <svg viewBox="0 0 40 40" width="132" height="132" fill="none">
        <path
          d="M37 20 28.5 34.72H11.5L3 20 11.5 5.28H28.5Z"
          fill="#185C3D"
          stroke="#262622"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M33.6 20 26.8 31.78H13.2L6.4 20l6.8-11.78h13.6Z"
          stroke="#FBFAF6"
          strokeOpacity="0.42"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <g stroke="#FBFAF6" strokeOpacity="0.75" strokeWidth="1.5" strokeLinecap="round">
          <path d="M13.6 26.6 20 13.6" />
          <path d="M20 26.6V13.6" />
          <path d="M26.4 26.6 20 13.6" />
        </g>
        <circle cx="20" cy="13.6" r="3.1" fill="#FBFAF6" />
        <circle cx="13.6" cy="26.6" r="2.3" fill="#FBFAF6" />
        <circle cx="20" cy="26.6" r="2.3" fill="#FBFAF6" />
        <circle cx="26.4" cy="26.6" r="2.3" fill="#FBFAF6" />
      </svg>
    </div>,
    size,
  );
}
