import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { getMappedVehicles } from "@/app/lib/vehicles";
import { getAllEfficiencySummaries } from "@/app/lib/efficiency";
import { UK_TAX_CONSTANTS_2026_27 } from "@/app/lib/ukTaxConstants";
import { formatVehicleName } from "@/app/lib/comparePairs";
import { Vehicle } from "@/app/types/vehicle";

export const alt = "GridMiles UK Head-to-Head Electric Vehicle Comparison";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

type Props = {
  params: Promise<{ slug: string }>;
};

async function getLogoDataUrl(): Promise<string | null> {
  try {
    const logoPath = join(process.cwd(), "public", "GridMiles-Logo.png");
    const buffer = await readFile(logoPath);
    return `data:image/png;base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

function parseCompareSlug(rawSlug: string): {
  slugA: string;
  slugB: string;
} | null {
  const parts = rawSlug.split("-vs-");
  if (parts.length !== 2 || !parts[0] || !parts[1] || parts[0] === parts[1]) {
    return null;
  }
  return { slugA: parts[0], slugB: parts[1] };
}

function calcMonthlyBik40(p11dPrice: number | null): string {
  if (!p11dPrice) return "N/A";
  const monthly =
    (p11dPrice * UK_TAX_CONSTANTS_2026_27.bikRateCurrent * 0.4) / 12;
  return `£${Math.round(monthly)}/mo`;
}

function computeDisplayRange(
  v: Vehicle,
  communitySolo: number | null
): number {
  const battery = v.batterySize ?? 0;
  if (communitySolo !== null && battery > 0) {
    return Math.round(communitySolo * battery);
  }
  return v.rangeReal ?? v.rangeWltp ?? 0;
}

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const parsed = parseCompareSlug(slug);

  const [vehicles, efficiencySummaries, logoDataUrl] = await Promise.all([
    getMappedVehicles(),
    getAllEfficiencySummaries(),
    getLogoDataUrl(),
  ]);

  const vA = parsed ? vehicles.find((v) => v.slug === parsed.slugA) : undefined;
  const vB = parsed ? vehicles.find((v) => v.slug === parsed.slugB) : undefined;

  if (!vA || !vB) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#020617",
            color: "#ffffff",
            fontFamily: "sans-serif",
          }}
        >
          {logoDataUrl ? (
            <img
              src={logoDataUrl}
              alt="GridMiles"
              width={560}
              height={200}
              style={{ width: "560px", height: "200px", objectFit: "contain" }}
            />
          ) : (
            <div
              style={{
                display: "flex",
                fontSize: 56,
                fontWeight: 800,
                color: "#22d3ee",
              }}
            >
              GRIDMILES
            </div>
          )}
          <div
            style={{
              display: "flex",
              fontSize: 28,
              color: "#94a3b8",
              marginTop: 20,
            }}
          >
            UK Electric Vehicle Head-to-Head Comparison
          </div>
        </div>
      ),
      { ...size }
    );
  }

  const summaryA = efficiencySummaries[vA.slug];
  const summaryB = efficiencySummaries[vB.slug];

  const communitySoloA =
    summaryA && summaryA.validSubmissions > 0
      ? (summaryA.soloAverage ?? summaryA.overallAverage)
      : null;
  const communitySoloB =
    summaryB && summaryB.validSubmissions > 0
      ? (summaryB.soloAverage ?? summaryB.overallAverage)
      : null;

  const rangeA = computeDisplayRange(vA, communitySoloA);
  const rangeB = computeDisplayRange(vB, communitySoloB);

  const bik40A = calcMonthlyBik40(vA.price);
  const bik40B = calcMonthlyBik40(vB.price);

  const towA =
    vA.towLimit && vA.towLimit > 0 ? `${vA.towLimit.toLocaleString()} kg` : "None";
  const towB =
    vB.towLimit && vB.towLimit > 0 ? `${vB.towLimit.toLocaleString()} kg` : "None";

  const titleA = `${vA.make} ${vA.model}`;
  const titleB = `${vB.make} ${vB.model}`;
  const fullNameA = formatVehicleName(vA);
  const fullNameB = formatVehicleName(vB);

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
            "radial-gradient(circle at 20% 25%, rgba(6, 182, 212, 0.2), transparent 45%), radial-gradient(circle at 80% 75%, rgba(16, 185, 129, 0.2), transparent 45%)",
          color: "#ffffff",
          padding: "16px 56px 42px 56px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Header */}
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
                width={540}
                height={190}
                style={{
                  width: "540px",
                  height: "190px",
                  objectFit: "contain",
                }}
              />
            ) : (
              <span
                style={{
                  fontSize: "40px",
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
              border: "2px solid rgba(6, 182, 212, 0.45)",
              borderRadius: "999px",
              padding: "10px 22px",
              color: "#67e8f9",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            <span>2026 UK EV Head-to-Head</span>
          </div>
        </div>

        {/* Split Comparison Cards */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "stretch",
            gap: "22px",
            width: "100%",
            marginTop: "6px",
          }}
        >
          {/* Contender A */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              flex: 1,
              backgroundColor: "#0f172a",
              border: "2px solid rgba(34, 211, 238, 0.55)",
              borderRadius: "24px",
              padding: "26px 28px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "#22d3ee",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                Contender 1
              </span>
              <span
                style={{
                  fontSize: titleA.length > 20 ? "34px" : "40px",
                  fontWeight: 800,
                  color: "#ffffff",
                  marginTop: "6px",
                  lineHeight: 1.1,
                }}
              >
                {titleA}
              </span>
              <span
                style={{
                  fontSize: "20px",
                  color: "#94a3b8",
                  marginTop: "6px",
                  fontWeight: 600,
                }}
              >
                {vA.variant}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: "24px",
                paddingTop: "18px",
                borderTop: "1px solid #1e293b",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "15px", color: "#64748b" }}>
                  Real Range
                </span>
                <span
                  style={{
                    fontSize: "28px",
                    fontWeight: 800,
                    color: "#ffffff",
                    marginTop: "2px",
                  }}
                >
                  {rangeA > 0 ? `${rangeA} mi` : "N/A"}
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "15px", color: "#64748b" }}>
                  Tow Limit
                </span>
                <span
                  style={{
                    fontSize: "28px",
                    fontWeight: 800,
                    color: "#ffffff",
                    marginTop: "2px",
                  }}
                >
                  {towA}
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "15px", color: "#64748b" }}>
                  40% BiK
                </span>
                <span
                  style={{
                    fontSize: "28px",
                    fontWeight: 800,
                    color: "#22d3ee",
                    marginTop: "2px",
                  }}
                >
                  {bik40A}
                </span>
              </div>
            </div>
          </div>

          {/* Center VS Pill */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "64px",
                height: "64px",
                borderRadius: "999px",
                backgroundColor: "#1e293b",
                border: "2px solid #334155",
                fontSize: "22px",
                fontWeight: 800,
                color: "#e2e8f0",
              }}
            >
              VS
            </div>
          </div>

          {/* Contender B */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              flex: 1,
              backgroundColor: "#0f172a",
              border: "2px solid rgba(52, 211, 153, 0.55)",
              borderRadius: "24px",
              padding: "26px 28px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "#34d399",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                Contender 2
              </span>
              <span
                style={{
                  fontSize: titleB.length > 20 ? "34px" : "40px",
                  fontWeight: 800,
                  color: "#ffffff",
                  marginTop: "6px",
                  lineHeight: 1.1,
                }}
              >
                {titleB}
              </span>
              <span
                style={{
                  fontSize: "20px",
                  color: "#94a3b8",
                  marginTop: "6px",
                  fontWeight: 600,
                }}
              >
                {vB.variant}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: "24px",
                paddingTop: "18px",
                borderTop: "1px solid #1e293b",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "15px", color: "#64748b" }}>
                  Real Range
                </span>
                <span
                  style={{
                    fontSize: "28px",
                    fontWeight: 800,
                    color: "#ffffff",
                    marginTop: "2px",
                  }}
                >
                  {rangeB > 0 ? `${rangeB} mi` : "N/A"}
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "15px", color: "#64748b" }}>
                  Tow Limit
                </span>
                <span
                  style={{
                    fontSize: "28px",
                    fontWeight: 800,
                    color: "#ffffff",
                    marginTop: "2px",
                  }}
                >
                  {towB}
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "15px", color: "#64748b" }}>
                  40% BiK
                </span>
                <span
                  style={{
                    fontSize: "28px",
                    fontWeight: 800,
                    color: "#34d399",
                    marginTop: "2px",
                  }}
                >
                  {bik40B}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer URL & Subtitle */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            marginTop: "14px",
            fontSize: "18px",
            color: "#94a3b8",
          }}
        >
          <span>
            {fullNameA} vs {fullNameB} — Range, Charging, BiK &amp; Towing
          </span>
          <span style={{ color: "#38bdf8", fontWeight: 700 }}>
            gridmiles.co.uk
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
