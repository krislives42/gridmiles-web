"use client";

import { useState } from "react";
import Link from "next/link";

import { Vehicle } from "@/app/types/vehicle";
import {
  EfficiencyWeather,
  VehicleEfficiencySummary,
} from "@/app/lib/efficiency";

interface WinterRangeChargeCardProps {
  vehicle: Vehicle;
  efficiencySummary: VehicleEfficiencySummary;
}

const WEATHER_MODES: {
  id: EfficiencyWeather;
  label: string;
  shortLabel: string;
  tempBadge: string;
  icon: string;
}[] = [
  {
    id: "mild",
    label: "Mild & Dry",
    shortLabel: "Mild",
    tempBadge: "12°C+",
    icon: "☀️",
  },
  {
    id: "wet_windy",
    label: "Wet & Windy",
    shortLabel: "Wet/Windy",
    tempBadge: "8–12°C",
    icon: "🌧️",
  },
  {
    id: "cold",
    label: "Cold / Winter",
    shortLabel: "Winter",
    tempBadge: "<7°C",
    icon: "❄️",
  },
];

function getWeatherMultiplier(
  weather: EfficiencyWeather,
  hasHeatPump: boolean
): number {
  if (weather === "cold") {
    return hasHeatPump ? 0.91 : 0.86;
  }
  if (weather === "wet_windy") {
    return 0.92;
  }
  return 1.0;
}

export default function WinterRangeChargeCard({
  vehicle,
  efficiencySummary,
}: WinterRangeChargeCardProps) {
  const [selectedWeather, setSelectedWeather] =
    useState<EfficiencyWeather>("mild");

  const batteryKwh = vehicle.batterySize ?? 0;
  const hasCommunitySolo =
    efficiencySummary.validSubmissions > 0 &&
    efficiencySummary.soloAverage !== null;

  const baseMildEff = hasCommunitySolo
    ? (efficiencySummary.soloAverage as number)
    : vehicle.efficiency && vehicle.efficiency > 0
      ? vehicle.efficiency
      : vehicle.rangeReal && batteryKwh > 0
        ? Math.round((vehicle.rangeReal / batteryKwh) * 100) / 100
        : 3.6;

    const mildRange =
    !hasCommunitySolo && vehicle.rangeReal && vehicle.rangeReal > 0
      ? vehicle.rangeReal
      : batteryKwh > 0
        ? Math.round(baseMildEff * batteryKwh)
        : (vehicle.rangeReal ?? vehicle.rangeWltp ?? 0);


  // Check if community logs exist for the selected weather condition
  const communityWeatherEntry = efficiencySummary.byWeather.find(
    (w) => w.weather === selectedWeather && w.sampleCount > 0
  );

  const multiplier = getWeatherMultiplier(
    selectedWeather,
    vehicle.heatPumpStandard
  );

  const activeEfficiency = communityWeatherEntry
    ? communityWeatherEntry.average
    : Math.round(baseMildEff * multiplier * 100) / 100;

    const activeRange = communityWeatherEntry
    ? batteryKwh > 0
      ? Math.round(communityWeatherEntry.average * batteryKwh)
      : Math.round(mildRange * multiplier)
    : Math.round(mildRange * multiplier);


  const rangeDelta = activeRange - mildRange;
  const rangePctOfWltp =
    vehicle.rangeWltp && vehicle.rangeWltp > 0
      ? Math.min(100, Math.round((activeRange / vehicle.rangeWltp) * 100))
      : null;

  // Heat pump winter advantage comparison
  const winterRangeWithHp =
    batteryKwh > 0
      ? Math.round(baseMildEff * 0.91 * batteryKwh)
      : Math.round(mildRange * 0.91);
  const winterRangeWithoutHp =
    batteryKwh > 0
      ? Math.round(baseMildEff * 0.86 * batteryKwh)
      : Math.round(mildRange * 0.86);
  const heatPumpWinterGainMiles = Math.max(
    0,
    winterRangeWithHp - winterRangeWithoutHp
  );

  // 10-80% Rapid Charging Calculations
  const dcPeakKw = vehicle.dcCharge ?? 0;
  const kwh10to80 = batteryKwh > 0 ? batteryKwh * 0.7 : 0;

  const charge10to80Mins =
    vehicle.charging10to80Mins && vehicle.charging10to80Mins > 0
      ? vehicle.charging10to80Mins
      : kwh10to80 > 0 && dcPeakKw > 0
        ? Math.round((kwh10to80 / (dcPeakKw * 0.76)) * 60)
        : null;

  const isEstimatedChargeTime =
    !vehicle.charging10to80Mins && charge10to80Mins !== null;

  const sustainedAvgKw =
    kwh10to80 > 0 && charge10to80Mins && charge10to80Mins > 0
      ? Math.round(kwh10to80 / (charge10to80Mins / 60))
      : null;

  const milesAdded10to80 =
    activeRange > 0 ? Math.round(activeRange * 0.7) : null;

  const milesAddedIn15Mins =
    milesAdded10to80 && charge10to80Mins && charge10to80Mins > 0
      ? Math.round(milesAdded10to80 * (15 / charge10to80Mins))
      : null;

  // Full 0-100% home overnight charge cost at 6.5p/kWh smart tariff
  const smartHomeFullChargeGbp =
    batteryKwh > 0 ? ((batteryKwh * 1.08 * 6.5) / 100).toFixed(2) : null;

  const dataSourceText = communityWeatherEntry
    ? `Based on ${communityWeatherEntry.sampleCount} UK owner ${
        communityWeatherEntry.sampleCount === 1 ? "log" : "logs"
      } in ${communityWeatherEntry.label.toLowerCase()} conditions`
    : hasCommunitySolo
      ? `Adjusted from ${efficiencySummary.soloAverage?.toFixed(2)} mi/kWh community solo average`
      : vehicle.heatPumpStandard
        ? "Adjusted using standard-fit heat pump thermal curve (-9% winter)"
        : "Adjusted using resistive cabin heater thermal curve (-14% winter)";

  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6 lg:p-8">
      {/* Header + Weather Toggle */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-white">
              UK Weather Range &amp; 10–80% Rapid Charge Curve
            </h2>
            {vehicle.heatPumpStandard ? (
              <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-0.5 text-xs font-medium text-amber-300">
                🌡️ Heat Pump Standard (+~{heatPumpWinterGainMiles} mi winter
                buffer)
              </span>
            ) : (
              <span className="rounded-full border border-slate-700 bg-slate-800/80 px-3 py-0.5 text-xs font-medium text-slate-300">
                No Standard Heat Pump
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Toggle UK driving conditions to see real-world motorway range,
            efficiency and how many miles a 10–80% rapid stop actually adds.
          </p>
        </div>

        {/* Segmented Weather Control */}
        <div
          role="group"
          aria-label="Select UK weather condition"
          className="inline-flex rounded-2xl border border-slate-800 bg-slate-950 p-1"
        >
          {WEATHER_MODES.map((mode) => {
            const active = selectedWeather === mode.id;
            return (
                            <button
                key={mode.id}
                type="button"
                onClick={() => setSelectedWeather(mode.id)}
                className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? mode.id === "cold"
                      ? "bg-sky-500 text-slate-950"
                      : mode.id === "wet_windy"
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-emerald-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <span>{mode.icon}</span>
                <span>{mode.shortLabel}</span>
                <span
                  className={`hidden whitespace-nowrap text-[11px] sm:inline ${
                    active ? "text-slate-900/80" : "text-slate-500"
                  }`}
                >
                  ({mode.tempBadge})
                </span>
              </button>

            );
          })}
        </div>
      </div>

      {/* Main 4-Column Metric Grid */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Active Weather Range */}
        <div
          className={`rounded-2xl border p-4 transition ${
            selectedWeather === "cold"
              ? "border-sky-500/40 bg-sky-500/10"
              : selectedWeather === "wet_windy"
                ? "border-cyan-500/40 bg-cyan-500/10"
                : "border-emerald-500/35 bg-emerald-500/10"
          }`}
        >
          <div className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-300">
            <span>
              {WEATHER_MODES.find((m) => m.id === selectedWeather)?.label} Range
            </span>
            {rangeDelta !== 0 && (
              <span className="font-bold text-amber-300">
                {rangeDelta > 0 ? `+${rangeDelta}` : rangeDelta} mi
              </span>
            )}
          </div>
          <div className="mt-1 text-3xl font-bold text-white">
            {activeRange > 0 ? `${activeRange} mi` : "N/A"}
          </div>
          <div className="mt-1 text-xs text-slate-300">
            {vehicle.rangeWltp
              ? `${rangePctOfWltp}% of ${vehicle.rangeWltp} mi WLTP`
              : batteryKwh > 0
                ? `${batteryKwh} kWh usable pack`
                : "Estimated UK range"}
          </div>
        </div>

        {/* 2. Real-World Efficiency */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <div className="text-xs uppercase tracking-wide text-slate-400">
            Est. Efficiency
          </div>
          <div className="mt-1 text-3xl font-bold text-cyan-400">
            {activeEfficiency.toFixed(2)}{" "}
            <span className="text-base font-semibold text-slate-400">
              mi/kWh
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {smartHomeFullChargeGbp
              ? `Full 0–100% smart home fill: £${smartHomeFullChargeGbp}`
              : `Mild baseline: ${baseMildEff.toFixed(2)} mi/kWh`}
          </div>
        </div>

        {/* 3. 10-80% Rapid Stop Time */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <div className="text-xs uppercase tracking-wide text-slate-400">
            10–80% Rapid Stop
          </div>
          <div className="mt-1 text-3xl font-bold text-white">
            {charge10to80Mins
              ? `${isEstimatedChargeTime ? "~" : ""}${charge10to80Mins} mins`
              : "N/A"}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {dcPeakKw > 0 ? `${dcPeakKw} kW peak` : "DC rapid"}
            {sustainedAvgKw ? ` • ~${sustainedAvgKw} kW avg` : ""}
          </div>
        </div>

        {/* 4. Miles Added Per Rapid Stop in Selected Weather */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <div className="text-xs uppercase tracking-wide text-slate-400">
            Range Added (10–80%)
          </div>
          <div className="mt-1 text-3xl font-bold text-emerald-400">
            {milesAdded10to80 ? `+${milesAdded10to80} mi` : "N/A"}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {milesAddedIn15Mins
              ? `~+${milesAddedIn15Mins} mi in a 15-min splash`
              : "Motorway top-up"}
          </div>
        </div>
      </div>

      {/* Visual Range Comparison Bar (Mild vs Active vs WLTP) */}
      {mildRange > 0 && (
        <div className="mt-5 rounded-2xl border border-slate-800/90 bg-slate-950/70 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-300">{dataSourceText}</span>
            <span className="text-slate-400">
              Mild: <strong className="text-white">{mildRange} mi</strong>
              {vehicle.rangeWltp ? ` • WLTP: ${vehicle.rangeWltp} mi` : ""}
            </span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                selectedWeather === "cold"
                  ? "bg-sky-400"
                  : selectedWeather === "wet_windy"
                    ? "bg-cyan-400"
                    : "bg-emerald-400"
              }`}
                            style={{
                width: `${Math.min(
                  100,
                  Math.max(
                    12,
                    Math.round((activeRange / Math.max(mildRange, 1)) * 100)
                  )
                )}%`,
              }}

            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              💡 Tip: Pre-conditioning the battery before arriving at a rapid
              charger helps hit the {dcPeakKw > 0 ? `${dcPeakKw} kW` : "peak"}{" "}
              curve even below 7°C.
            </span>
            <Link
              href={`/route-estimator?vehicle=${vehicle.slug}`}
              className="font-semibold text-cyan-400 hover:text-cyan-300"
            >
              Simulate a UK Winter Route →
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
