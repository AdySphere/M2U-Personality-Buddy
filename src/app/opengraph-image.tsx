import { ImageResponse } from "next/og";

export const alt = "M2U Personality Buddy — The Art of Becoming";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "linear-gradient(135deg, #101A2B 0%, #17283D 70%, #641C35 140%)", color: "white" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 800 }}>
          <div style={{ width: 56, height: 56, borderRadius: 999, border: "4px solid #16A6AD", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 22, height: 22, borderRadius: 999, background: "white" }} />
          </div>
          <span>M2U</span>
          <span style={{ color: "#16A6AD" }}>Personality Buddy</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 88, fontWeight: 800, letterSpacing: -2 }}>The Art of Becoming</div>
          <div style={{ fontSize: 34, color: "#D7E0E5", marginTop: 16 }}>Your journey starts with you.</div>
        </div>
      </div>
    ),
    size,
  );
}
