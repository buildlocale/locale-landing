import { ImageResponse } from "next/og";

// The preview card people see when the link is shared in a DM or story.
export const alt = "Locale: marketing for local businesses";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#f7f8fd",
          color: "#1d1d1f",
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 800, color: "#2a3fd6" }}>Locale</div>
        <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05, marginTop: 28, display: "flex", flexWrap: "wrap" }}>
          Get found. Get more&nbsp;<span style={{ color: "#2a3fd6" }}>customers.</span>
        </div>
        <div style={{ fontSize: 34, color: "#57534e", marginTop: 28 }}>
          Marketing for local businesses. Get a free custom plan.
        </div>
      </div>
    ),
    size
  );
}
