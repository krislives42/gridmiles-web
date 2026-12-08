import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const alt = "GridMiles Electric Car Finder — Find the Right UK EV";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

async function getLogoDataUrl(): Promise<string | null> {
  try {
    const logoPath = join(process.cwd(), "public", "GridMiles-Logo.png");
    const buffer = await readFile(logoPath);
    return `data:image/png;base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function Image() {
  const [vehicles, logoDataUrl] = await Promise.all([
    getMappedVehicles(),
    getLogoDataUrl(),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#020617",
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(6, 182, 212, 0.22), transparent 45%), radial-gradient(circle at 15% 85%, rgba(16, 185, 129, 0.16), transparent 45%)",
          color: "#ffffff",
          padding: "16px 60px 44px 60px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginLeft: "-150px",
              marginTop: "-24px",
              marginBottom: "-24px",
            }}
          >
            {logoDataUrl ? (
              <img
                src={logoDataUrl}
                alt="GridMiles"
                width={560}
                height={200}
                style={{
                  width: "560px",
                  height: "200px",
                  objectFit: "contain",
                }}
              />
            ) : (
              <span
                style={{
                  fontSize: "42px",
                  fontWeight: 800,
                  color: "#ffffff",
                  marginLeft: "150px",
                }}
              >
                GRIDMILES
              </span>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "rgba(6, 182, 212, 0.14)",
              border: "2px solid rgba(6, 182, 212, 0.4)",
              borderRadius: "999px",
              padding: "10px 22px",
              color: "#67e8f9",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            <span>{vehicles.length} UK EVs Ranked</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: "60px",
              fontWeight: 800,
              lineHeight: 1.1,
              color: "#ffffff",
            }}
          >
            Find the Right EV for Your Life
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "28px",
              color: "#38bdf8",
              fontWeight: 600,
              marginTop: "14px",
            }}
          >
            5 real-world UK questions • 4% BiK &amp; TCO • Winter range • Caravan towing
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "20px",
            width: "100%",
          }}
        >
          {[
            { label: "1. Funding & Tax", value: "New, Used & 4% BiK" },
            { label: "2. Charging Setup", value: "6.5p Smart vs Public" },
            { label: "3. Real Journeys", value: "Winter Motorway Buffer" },
            { label: "4. Space & Towing", value: "Boot Litres & Tow Kg" },
          ].map((pill) => (
            <div
              key={pill.label}
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                backgroundColor: "#0f172a",
                border: "2px solid #1e293b",
                borderRadius: "18px",
                padding: "18px 20px",
              }}
            >
              <span
                style={{ fontSize: "16px", color: "#94a3b8", fontWeight: 600 }}
              >
                {pill.label}
              </span>
              <span
                style={{
                  fontSize: "22px",
                  fontWeight: 800,
                  color: "#34d399",
                  marginTop: "6px",
                }}
              >
                {pill.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
