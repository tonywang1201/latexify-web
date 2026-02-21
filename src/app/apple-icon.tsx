import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 38,
          background: "linear-gradient(135deg, #1a1614, #2a2420)",
        }}
      >
        {/* Integral symbol using SVG path for reliable rendering */}
        <svg
          width="90"
          height="140"
          viewBox="0 0 90 140"
          fill="none"
        >
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e8a84c" />
              <stop offset="100%" stopColor="#c47a2a" />
            </linearGradient>
          </defs>
          <path
            d="M62 8 C52 8, 42 16, 40 30 L28 110 C26 124, 20 132, 10 132 L10 132"
            stroke="url(#g)"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="62" cy="8" r="6" fill="#e8a84c" />
          <circle cx="10" cy="132" r="6" fill="#c47a2a" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
