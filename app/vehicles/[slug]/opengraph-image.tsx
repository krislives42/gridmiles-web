import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getVehicleBySlug, mapVehicle } from "@/app/lib/vehicles";
import { getVehicleEfficiencySummary } from "@/app/lib/efficiency";

export const alt = "GridMiles Electric Vehicle Real-World Specs & Efficiency";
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

export default async function Image({ params }: Props) {
  const { slug } = await params;

  const [rawVehicle, efficiencySummary, logoDataUrl] = await Promise.all([
    getVehicleBySlug(slug),
    getVehicleEfficiencySummary(slug),
    getLogoDataUrl(),
  ]);

  if (!rawVehicle) {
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
            Independent UK Electric Vehicle Ownership & Towing Data
          </div>
        </div>
      ),
      { ...size }
    );
  }

  const vehicle = mapVehicle(rawVehicle);
  const hasCommunityLogs =
    efficiencySummary && efficiencySummary.validSubmissions > 0;
  const hasCommunitySolo =
    efficiencySummary && efficiencySummary.soloAverage !== null;

  const activeEfficiency = hasCommunitySolo
    ? (efficiencySummary.soloAverage as number)
    : (vehicle.efficiency ?? 0);

  const batteryKwh = vehicle.batterySize ?? 0;
  const computedRange =
    hasCommunitySolo && activeEfficiency > 0 && batteryKwh > 0
      ? Math.round(activeEfficiency * batteryKwh)
      : (vehicle.rangeReal ?? 0);

  const towingScenario = efficiencySummary?.byScenario.find(
    (s) => s.scenario === "caravan" || s.scenario === "trailer"
  );

  const fullTitle = `${vehicle.make} ${vehicle.model}`;
  const variantSubtitle = [
    vehicle.variant,
    vehicle.bodyType,
    vehicle.driveType,
    vehicle.year,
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
            "radial-gradient(circle at 85% 15%, rgba(6, 182, 212, 0.22), transparent 45%), radial-gradient(circle at 15% 85%, rgba(16, 185, 129, 0.16), transparent 45%)",
          color: "#ffffff",
          padding: "16px 60px 44px 60px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Bar: Official GridMiles Logo + Live Data Badge */}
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

          {hasCommunityLogs ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                backgroundColor: "rgba(16, 185, 129, 0.15)",
                border: "2px solid rgba(16, 185, 129, 0.45)",
                borderRadius: "999px",
                padding: "10px 22px",
                color: "#6ee7b7",
                fontSize: "20px",
                fontWeight: 700,
              }}
            >
              <span>
                ● Verified UK Owner Data ({efficiencySummary.validSubmissions}{" "}
                {efficiencySummary.validSubmissions === 1 ? "log" : "logs"})
              </span>
            </div>
          ) : (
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
              <span>UK Real-World EV Specs & Towing Data</span>
            </div>
          )}
        </div>

        {/* Middle Section: Vehicle Title & Variant */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: "0px",
            marginBottom: "10px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: fullTitle.length > 26 ? "54px" : "64px",
              fontWeight: 800,
              lineHeight: 1.1,
              color: "#ffffff",
              letterSpacing: "-1px",
            }}
          >
            {fullTitle}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "28px",
              color: "#38bdf8",
              fontWeight: 600,
              marginTop: "10px",
            }}
          >
            {variantSubtitle}
          </div>

          {towingScenario && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginTop: "14px",
                fontSize: "20px",
                color: "#fcd34d",
                fontWeight: 600,
              }}
            >
              <span>
                🏕️ Community Towing Avg: {towingScenario.average.toFixed(2)}{" "}
                mi/kWh ({towingScenario.sampleCount}{" "}
                {towingScenario.sampleCount === 1 ? "log" : "logs"})
              </span>
            </div>
          )}
        </div>

        {/* Bottom Stats Row */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: "20px",
            width: "100%",
          }}
        >
          {/* Stat 1: Efficiency */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              backgroundColor: "#0f172a",
              border: hasCommunitySolo
                ? "2px solid rgba(16, 185, 129, 0.55)"
                : "2px solid #1e293b",
              borderRadius: "20px",
              padding: "20px 24px",
            }}
          >
            <span
              style={{ fontSize: "18px", color: "#94a3b8", fontWeight: 600 }}
            >
              {hasCommunitySolo ? "Community Solo" : "Real Efficiency"}
            </span>
            <span
              style={{
                fontSize: "38px",
                fontWeight: 800,
                color: hasCommunitySolo ? "#34d399" : "#22d3ee",
                marginTop: "6px",
              }}
            >
              {activeEfficiency > 0 ? `${activeEfficiency.toFixed(2)}` : "N/A"}
            </span>
            <span
              style={{ fontSize: "16px", color: "#64748b", marginTop: "2px" }}
            >
              mi/kWh
            </span>
          </div>

          {/* Stat 2: Real-World Range */}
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
              style={{ fontSize: "16px", color: "#64748b", marginTop: "2px" }}
            >
              {vehicle.charging10to80Mins
                ? `10–80% in ${vehicle.charging10to80Mins} mins`
                : "Rapid peak"}
            </span>

            <span
              style={{ fontSize: "18px", color: "#94a3b8", fontWeight: 600 }}
            >
              Real-World Range
            </span>
            <span
              style={{
                fontSize: "38px",
                fontWeight: 800,
                color: "#ffffff",
                marginTop: "6px",
              }}
            >
              {computedRange > 0 ? `${computedRange} mi` : "N/A"}
            </span>
            <span
              style={{ fontSize: "16px", color: "#64748b", marginTop: "2px" }}
            >
              {batteryKwh > 0 ? `${batteryKwh} kWh battery` : "UK estimate"}
            </span>
          </div>

          {/* Stat 3: Rapid DC Charge */}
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
              Max DC Charge
            </span>
            <span
              style={{
                fontSize: "38px",
                fontWeight: 800,
                color: "#ffffff",
                marginTop: "6px",
              }}
            >
              {vehicle.dcCharge ? `${vehicle.dcCharge} kW` : "N/A"}
            </span>
            <span
              style={{ fontSize: "16px", color: "#64748b", marginTop: "2px" }}
            >
              Rapid peak
            </span>
          </div>

          {/* Stat 4: Plated Tow Limit */}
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
              Braked Tow Limit
            </span>
            <span
              style={{
                fontSize: "38px",
                fontWeight: 800,
                color:
                  vehicle.towLimit && vehicle.towLimit >= 1500
                    ? "#38bdf8"
                    : "#ffffff",
                marginTop: "6px",
              }}
            >
              {vehicle.towLimit && vehicle.towLimit > 0
                ? `${vehicle.towLimit.toLocaleString()} kg`
                : "Not Rated"}
            </span>
            <span
              style={{ fontSize: "16px", color: "#64748b", marginTop: "2px" }}
            >
              {vehicle.towLimit && vehicle.towLimit > 0
                ? "UK homologated"
                : "Solo driving only"}
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
