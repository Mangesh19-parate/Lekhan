import { ImageResponse } from "next/og";

export const alt = "Lekhan · Document studio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f6f6f0",
          color: "#173b32",
          padding: "72px 84px",
          border: "14px solid #124938",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 16,
              background: "#124938",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 42,
              fontWeight: 700,
            }}
          >
            L
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              letterSpacing: "-0.03em",
            }}
          >
            Lekhan
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#69796f",
              fontFamily: "sans-serif",
            }}
          >
            DOCUMENT STUDIO
          </div>
          <div
            style={{
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Every detail in its place.
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#61716a",
              fontFamily: "sans-serif",
            }}
          >
            Prepare editable Word drafts in Marathi, Hindi and English.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
