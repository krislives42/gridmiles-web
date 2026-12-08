import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { ImageResponse } from "next/og";

import { getMappedVehicles } from "@/app/lib/vehicles";
import {
  parseMatcherParams,
  scoreVehiclesForMatcher,
} from "@/app/lib/evMatcher";

async function getLogoDataUrl(): Promise<string | null> {
  try {
    const logoPath = join(process.cwd(), "public", "GridMiles-Logo.png");
    const buffer = await readFile(logoPath);
    return `data:image/png;base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const rawParams: Record<string, string> = {};
  request.nextUrl.searchParams.forEach((value, key) => {
    rawParams[key] = value;
  });

  const [vehicles, logoDataUrl] = await Promise.all([
    getMappedVehicles(),
    getLogoDataUrl(),
  ]);

  const parsed = parseMatcherParams(rawParams);
  const matches = scoreVehiclesForMatcher(vehicles, parsed);
  const winner = matches[0];
  const runnersUp = matches.slice(1, 3);

  const routeBadge =
    parsed.buyingRoute === "salary-sacrifice"
      ? "Company Car / 4% BiK"
      : parsed.buyingRoute === "used"
        ? "Approved Used"
        : "New / Lease";

  const criteriaSummary = [
    `Up to £${parsed.maxPrice.toLocaleString()} (${routeBadge})`,
    `${parsed.annualMileage.toLocaleString()} mi/yr`,
    parsed.towingNeed === "caravan"
      ? "Caravan Towing"
      : parsed.towingNeed === "light"
        ? "Light Trailer"
        : null,
    parsed.preferHeatPump ? "Heat Pump" : null,
    parsed.preferV2l ? "V2L" : null,
  ]
    .filter(Boolean)
    .join(" • ");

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
            "radial-gradient(circle at 85% 15%, rgba(6, 182, 212, 0.22), transparent 45%), radial-gradient(circle at 15% 85%, rgba(16, 185, 129, 0.18), transparent 45%)",
          color: "#ffffff",
          padding: "16px 60px 44px 60px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Bar: Official GridMiles Logo + Match Badge */}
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
                  letterSpacing: "1px",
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
              gap: "10px",
              backgroundColor: "rgba(16, 185, 129, 0.16)",
              border: "2px solid rgba(16, 185, 129, 0.45)",
              borderRadius: "999px",
              padding: "10px 22px",
              color: "#6ee7b7",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            <span>
              {winner
                ? `🏆 #1 Match • ${winner.matchPercentage}% Fit`
                : `UK EV Finder • ${vehicles.length} Models`}
            </span>
          </div>
        </div>

        {/* Middle Section: Winner Vehicle & Criteria */}
        {winner ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginBottom: "10px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "22px",
                color: "#38bdf8",
                fontWeight: 600,
                marginBottom: "8px",
              }}
            >
              <span>{criteriaSummary}</span>
            </div>

            <div
              style={{
                display: "flex",
                fontSize:
                  `${winner.vehicle.make} ${winner.vehicle.model}`.length > 24
                    ? "54px"
                    : "64px",
                fontWeight: 800,
                lineHeight: 1.08,
                color: "#ffffff",
                letterSpacing: "-1px",
              }}
            >
              {winner.vehicle.make} {winner.vehicle.model}
            </div>

            <div
              style={{
                display: "flex",
                fontSize: "26px",
                color: "#94a3b8",
                fontWeight: 600,
                marginTop: "8px",
              }}
            >
              <span>
                {winner.vehicle.variant} • £
                {winner.effectivePrice.toLocaleString()}
                {winner.fourYearMonthlyTco
                  ? ` • Est. £${winner.fourYearMonthlyTco}/mo 4-yr TCO`
                  : ""}
              </span>
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "56px",
                fontWeight: 800,
                color: "#ffffff",
              }}
            >
              Find the Right UK EV for Your Life
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "26px",
                color: "#38bdf8",
                marginTop: "10px",
              }}
            >
              Real-world range, charging tariffs, 4% BiK tax &amp; caravan towing
            </div>
          </div>
        )}

        {/* Bottom Stats / Runners-Up Row */}
        {winner ? (
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              gap: "20px",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                backgroundColor: "#0f172a",
                border: "2px solid rgba(16, 185, 129, 0.55)",
                borderRadius: "20px",
                padding: "20px 24px",
              }}
            >
              <span
                style={{ fontSize: "18px", color: "#94a3b8", fontWeight: 600 }}
              >
                Real-World Range
              </span>
              <span
                style={{
                  fontSize: "38px",
                  fontWeight: 800,
                  color: "#34d399",
                  marginTop: "6px",
                }}
              >
                {winner.vehicle.rangeReal ?? winner.vehicle.rangeWltp ?? "N/A"}{" "}
                mi
              </span>
              <span
                style={{ fontSize: "16px", color: "#64748b", marginTop: "2px" }}
              >
                {winner.vehicle.efficiency
                  ? `${winner.vehicle.efficiency} mi/kWh`
                  : "UK real-world"}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                backgroundColor: "#0f172a",
                border: "2px solid #1e293b",
                borderRadius: "20px",
                padding: "20px 24px",
              }}
            >
              <span
                style={{ fontSize: "18px", color: "#94a3b8", fontWeight: 600 }}
              >
                Rapid DC Charge
              </span>
              <span
                style={{
                  fontSize: "38px",
                  fontWeight: 800,
                  color: "#ffffff",
                  marginTop: "6px",
                }}
              >
                {winner.vehicle.dcCharge
                  ? `${winner.vehicle.dcCharge} kW`
                  : "N/A"}
              </span>
              <span
                style={{ fontSize: "16px", color: "#64748b", marginTop: "2px" }}
              >
                {winner.rapidTopUpMinutes
                  ? `~${winner.rapidTopUpMinutes} mins (10–80%)`
                  : "DC peak"}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1.35,
                backgroundColor: "#0f172a",
                border: "2px solid #1e293b",
                borderRadius: "20px",
                padding: "20px 24px",
              }}
            >
              <span
                style={{ fontSize: "18px", color: "#94a3b8", fontWeight: 600 }}
              >
                Shortlisted Runners-Up
              </span>
              {runnersUp.length > 0 ? (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    marginTop: "10px",
                    fontSize: "20px",
                    fontWeight: 700,
                    color: "#e2e8f0",
                  }}
                >
                  {runnersUp.map((r, i) => (
                    <span key={r.vehicle.slug}>
                      #{i + 2} {r.vehicle.make} {r.vehicle.model} (
                      {r.matchPercentage}%)
                    </span>
                  ))}
                </div>
              ) : (
                <span
                  style={{
                    fontSize: "24px",
                    fontWeight: 700,
                    color: "#22d3ee",
                    marginTop: "12px",
                  }}
                >
                  gridmiles.co.uk/recommend
                </span>
              )}
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              color: "#67e8f9",
              fontWeight: 700,
            }}
          >
            <span>gridmiles.co.uk/recommend</span>
          </div>
        )}
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
