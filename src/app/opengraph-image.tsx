import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LOGO_COLORS, LOGO_SHAPES, WORD_PATH } from "@/components/logo";

export const alt = "JobTrack: your job search, finally organized";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const colors = {
  page: "#b5a4f2",
  titleBar: "#43269a",
  toolbar: "#ece8f5",
  window: "#ffffff",
  ink: "#000000",
};
const border = `3px solid ${colors.ink}`;

const columns = [
  { label: "Saved", color: "#ffffff", cards: ["Starling Labs", "Meridian Travel"] },
  { label: "Applied", color: "#ddd3ff", cards: ["Northwind Labs", "Brightline", "Cloudberry"] },
  { label: "Interview", color: "#d9f255", cards: ["Pixel & Pine", "Lumen Health"] },
  { label: "Offer", color: "#7fe0c4", cards: ["Quartzline"] },
];

export default async function OpengraphImage() {
  const plexMono = await readFile(join(process.cwd(), "assets/IBMPlexMono-Bold.ttf"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "44px 72px 0",
          background: colors.page,
          fontFamily: "IBM Plex Mono",
          fontWeight: 700,
          color: colors.ink,
        }}
      >
        <svg width="246" height="74" viewBox="0 0 123 37">
          {LOGO_SHAPES.map(({ color, ...rect }, index) => (
            <rect key={index} {...rect} fill={LOGO_COLORS[color]} />
          ))}
          <path d={WORD_PATH} fill={colors.ink} />
        </svg>
        <div style={{ marginTop: 26, fontSize: 50, letterSpacing: -1, lineHeight: 1.05 }}>
          Your job search, finally organized.
        </div>
        <div style={{ marginTop: 16, fontSize: 26 }}>
          Table or board · Spreadsheet import · Follow-up reminders
        </div>

        <div
          style={{
            marginTop: 38,
            display: "flex",
            flexDirection: "column",
            flex: 1,
            border,
            borderBottom: "none",
            background: colors.toolbar,
            boxShadow: `10px 10px 0 ${colors.ink}`,
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "10px 18px",
              borderBottom: border,
              background: colors.titleBar,
              color: colors.window,
              fontSize: 24,
            }}
          >
            Applications
          </div>
          <div style={{ display: "flex", flex: 1, gap: 16, padding: "18px 18px 0" }}>
            {columns.map((column) => (
              <div
                key={column.label}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  border,
                  borderBottom: "none",
                  background: colors.window,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    padding: "8px 14px",
                    borderBottom: border,
                    background: column.color,
                    fontSize: 20,
                  }}
                >
                  {column.label}
                </div>
                {column.cards.map((card) => (
                  <div
                    key={card}
                    style={{ display: "flex", padding: "12px 14px", borderBottom: border, fontSize: 18 }}
                  >
                    {card}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "IBM Plex Mono", data: plexMono, weight: 700 }] },
  );
}
