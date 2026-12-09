import { ImageResponse } from "next/og";

// The preview card people see when the link is shared in a DM or story.
export const alt = "Locale: consulting for local businesses";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PIN_PATH = "M12 32 L2.4 19.2 A12 12 0 1 1 21.6 19.2 Z";
const CURSOR_PATH = "M8.6 5.2 V19.4 L12 16.3 L14.3 21.2 L16.6 20.1 L14.3 15.3 L18.8 15 Z";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "80px",
          background: "#2a3fd6",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
          <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: -2 }}>locale</div>
          <div style={{ fontSize: 80, fontWeight: 800, lineHeight: 1.05, marginTop: 30, letterSpacing: -3 }}>
            Consulting for local businesses.
          </div>
          <div style={{ fontSize: 32, color: "#dfe3fb", marginTop: 28 }}>
            Content, social, Google, websites, and ads. Get a free custom plan.
          </div>
        </div>
        <svg width="210" height="280" viewBox="0 0 24 32">
          <path d={PIN_PATH} fill="#ffffff" />
          <path d={CURSOR_PATH} fill="#2a3fd6" />
        </svg>
      </div>
    ),
    size
  );
}
