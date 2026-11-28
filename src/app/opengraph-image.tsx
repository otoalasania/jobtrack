import { ImageResponse } from "next/og";

export const alt = "JobTrack: your job search, finally organized";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Same colors as the status dots in the app.
const columns = [
  { label: "Saved", dot: "#a1a1aa", cards: ["Starling Labs", "Meridian Travel"] },
  { label: "Applied", dot: "#0ea5e9", cards: ["Northwind Labs", "Brightline", "Cloudberry"] },
  { label: "Interview", dot: "#f59e0b", cards: ["Pixel & Pine", "Lumen Health"] },
  { label: "Offer", dot: "#10b981", cards: ["Quartzline"] },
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
          padding: "64px 72px 0",
          background: "linear-gradient(135deg, #f0f9ff 0%, #ffffff 45%, #fffbeb 100%)",
          fontFamily: "sans-serif",
          color: "#0a0a0a",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 600 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              background: "#0a0a0a",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
            }}
          >
            J
          </div>
          JobTrack
        </div>
        <div style={{ marginTop: 36, fontSize: 68, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>
          Your job search, finally organized.
        </div>
        <div style={{ marginTop: 18, fontSize: 28, color: "#52525b" }}>
          Table or board · Spreadsheet import · Follow-up reminders
        </div>

        {/* A slice of the board peeking up from the bottom edge. */}
        <div
          style={{
            marginTop: 44,
            display: "flex",
            gap: 16,
            padding: 20,
            borderRadius: "20px 20px 0 0",
            border: "1px solid #e4e4e7",
            borderBottom: "none",
            background: "white",
            boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
            flex: 1,
          }}
        >
          {columns.map((column) => (
            <div
              key={column.label}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                padding: 12,
                borderRadius: 14,
                background: "#fafafa",
                border: "1px solid #f4f4f5",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 20, fontWeight: 600 }}>
                <div style={{ width: 10, height: 10, borderRadius: 999, background: column.dot }} />
                {column.label}
              </div>
              {column.cards.map((card) => (
                <div
                  key={card}
                  style={{
                    display: "flex",
                    padding: "12px 14px",
                    borderRadius: 10,
                    background: "white",
                    border: "1px solid #e4e4e7",
                    fontSize: 18,
                    fontWeight: 500,
                  }}
                >
                  {card}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
