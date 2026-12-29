import { ImageResponse } from "next/og";
import { MARK_COLORS, MARK_SHAPES, WORD_PATH } from "@/components/logo";

export const alt = "JobTrack: your job search, finally organized";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// This image can't read CSS variables, so these repeat the light theme from globals.css.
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

// The picture people see when the link is shared on LinkedIn, Slack, WhatsApp…
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "52px 72px 0",
          background: colors.page,
          fontFamily: "sans-serif",
          color: colors.ink,
        }}
      >
        {/* The same logo as the site header. */}
        <svg width="330" height="60" viewBox="0 0 176 32">
          {MARK_SHAPES.map(({ color, ...rect }, index) => (
            <rect key={index} {...rect} fill={MARK_COLORS[color]} />
          ))}
          <path d={WORD_PATH} fill={colors.ink} />
        </svg>
        <div style={{ marginTop: 30, fontSize: 66, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>
          Your job search, finally organized.
        </div>
        <div style={{ marginTop: 16, fontSize: 28 }}>
          Table or board · Spreadsheet import · Follow-up reminders
        </div>

        {/* A slice of the board peeking up from the bottom edge. */}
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
              fontWeight: 700,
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
                    fontWeight: 700,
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
    size,
  );
}
