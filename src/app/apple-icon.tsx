import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// The home screen icon on iPhones, same mark as the favicon.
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
          background: "linear-gradient(135deg, #0ea5e9, #10b981)",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 24 24" fill="white">
          <rect x="3.5" y="4" width="4.5" height="16" rx="1.5" />
          <rect x="9.75" y="4" width="4.5" height="11" rx="1.5" opacity="0.85" />
          <rect x="16" y="4" width="4.5" height="6" rx="1.5" opacity="0.7" />
        </svg>
      </div>
    ),
    size,
  );
}
