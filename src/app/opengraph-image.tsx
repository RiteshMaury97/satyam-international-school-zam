import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Satyam International School, Lodipur, Zamania";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 88, background: "#03045E", color: "#FFFFFF", fontFamily: "Inter, sans-serif" }}>
      <div style={{ display: "flex", width: 96, height: 96, borderRadius: 24, background: "#CAF0F8", color: "#03045E", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 700 }}>SIS</div>
      <div style={{ marginTop: 42, fontSize: 58, fontWeight: 700, lineHeight: 1.12 }}>Satyam International School</div>
      <div style={{ marginTop: 24, fontSize: 30, color: "#CAF0F8" }}>Devi Dayal Marg, Lodipur, Zamania</div>
      <div style={{ marginTop: 12, fontSize: 24, color: "#CAF0F8" }}>Uttar Pradesh 232326, India</div>
    </div>,
    size
  );
}
