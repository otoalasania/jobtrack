import { ImageResponse } from "next/og";
import { ICON_SHAPES, LETTER_PATH, LOGO_COLORS } from "@/components/logo";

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
          background: "#b5a4f2",
        }}
      >
        <svg width="128" height="128" viewBox="0 0 32 32">
          {ICON_SHAPES.map(({ color, ...rect }, index) => (
            <rect key={index} {...rect} fill={LOGO_COLORS[color]} />
          ))}
          <path d={LETTER_PATH} fill="#000000" />
        </svg>
      </div>
    ),
    size,
  );
}
