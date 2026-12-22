import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/* Site-wide share image — rendered to PNG because Facebook, X, LinkedIn and
   WhatsApp don't display SVG previews. Child routes inherit it.
*/

export const alt = "TechBuddy — From Business Pain Point to Working Software";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(path.join(process.cwd(), "public/logo-mark.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 72px",
          background: "linear-gradient(135deg, #FBF9F8 0%, #EEF4FF 100%)",
          borderBottom: "14px solid #1E3A8A",
        }}
      >
        {/* Top Row: Logo + Free Tools Badge */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={260} height={94} alt="" />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "rgba(16, 185, 129, 0.14)",
              border: "2px solid rgba(16, 185, 129, 0.35)",
              color: "#047857",
              borderRadius: 999,
              padding: "10px 24px",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            19 Free Tools · No Sign-Up
          </div>
        </div>

        {/* Center Headline: Pain Point → Solution */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 62, fontWeight: 800, color: "#1C1917", lineHeight: 1.06, letterSpacing: -2 }}>
            Stop losing customers to
          </div>
          <div style={{ fontSize: 62, fontWeight: 800, color: "#1E3A8A", lineHeight: 1.06, letterSpacing: -2 }}>
            manual work &amp; slow tech.
          </div>
          <div style={{ fontSize: 26, color: "#57534E", marginTop: 8 }}>
            WhatsApp Automation · Paystack &amp; Flutterwave Verification · Web &amp; Mobile Apps
          </div>
        </div>

        {/* Footer Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(28, 25, 23, 0.1)",
            paddingTop: 22,
            fontSize: 22,
            fontWeight: 600,
            color: "#1E3A8A",
          }}
        >
          <div>cataltech.space</div>
          <div style={{ color: "#6B6560" }}>Lagos, Nigeria · Global Delivery</div>
        </div>
      </div>
    ),
    size,
  );
}
