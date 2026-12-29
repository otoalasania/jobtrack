import { ImageResponse } from "next/og";
import { MARK_COLORS, MARK_SHAPES } from "@/components/logo";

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
          background: "#b5a4f2",
        }}
      >
        <svg width="128" height="128" viewBox="0 0 32 32">
          {MARK_SHAPES.map(({ color, ...rect }, index) => (
            <rect key={index} {...rect} fill={MARK_COLORS[color]} />
          ))}
        </svg>
      </div>
    ),
    size,
  );
}
