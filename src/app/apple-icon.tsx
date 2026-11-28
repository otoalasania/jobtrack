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
          background: "#0a0a0a",
        }}
      >
        {/* The logo's three columns, white on the black tile. */}
        <svg width="180" height="180" viewBox="0 0 24 24" fill="white">
          <rect x="5.25" y="5.5" width="3.5" height="13" rx="1.25" />
          <rect x="10.25" y="5.5" width="3.5" height="9" rx="1.25" />
          <rect x="15.25" y="5.5" width="3.5" height="5" rx="1.25" />
        </svg>
      </div>
    ),
    size,
  );
}
