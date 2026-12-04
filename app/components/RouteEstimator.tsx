"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import { Vehicle } from "@/app/types/vehicle";
import {
  EfficiencyScenario,
  EfficiencyWeather,
  VehicleEfficiencySummary,
} from "@/app/lib/efficiency";
import { UK_CHARGING_NETWORKS } from "@/app/lib/chargingNetworks";
import { submitEfficiencyAction } from "@/app/actions/efficiency";

export interface RouteEstimatorProps {
  vehicles: Vehicle[];
  efficiencySummaries?: Record<string, VehicleEfficiencySummary>;
  homeOffPeakRatePence: number;
  homeTariffName: string;
  useCommunityData?: boolean;
  initialDistance?: number;
  initialScenario?: EfficiencyScenario;
  initialTowedWeightKg?: number;
  initialWeather?: EfficiencyWeather;
  onParamsChange?: (params: {
    miles: number;
    scenario: EfficiencyScenario;
    weight: number;
    weather: EfficiencyWeather;
  }) => void;
}

interface VehicleJourneyResult {
  vehicle: Vehicle;
  accentColor: "cyan" | "green";
  journeyEfficiency: number;
  effectiveRange: number;
  dataSourceLabel: string;
  isCommunitySourced: boolean;
  towWarning: string | null;
  stopCount: number;
  noStop: boolean;
  displayedArrivalPct: number;
  energyUsedKwh: number;
  topUpKwh: number;
  homeChargeCost: number;
  rapidChargeCost: number;
  totalJourneyCost: number;
  estimatedChargeMins: number | null;
}

const SCENARIO_OPTIONS: {
  id: EfficiencyScenario;
  label: string;
  icon: string;
  description: string;
}[] = [
  {
    id: "solo",
    label: "Solo Driving",
    icon: "🚗",
    description: "Standard unladen motorway & A-road touring",
  },
  {
    id: "roof_box",
    label: "Roof Box / Bikes",
    icon: "🧳",
    description: "Aerodynamic drag penalty (~12% efficiency drop)",
  },
  {
    id: "trailer",
    label: "Box / Utility Trailer",
    icon: "🛻",
    description: "Low-profile trailer (~28–35% efficiency drop)",
  },
  {
    id: "caravan",
    label: "Touring Caravan",
    icon: "🏕️",
    description: "Full-height frontal drag + weight (~40–48% drop)",
  },
];

const WEATHER_OPTIONS: {
  id: EfficiencyWeather;
  label: string;
  multiplier: number;
}[] = [
  { id: "mild", label: "Mild & Dry (12°C+)", multiplier: 1.0 },
  { id: "wet_windy", label: "Wet & Windy", multiplier: 0.92 },
  { id: "cold", label: "Cold / Winter (<7°C)", multiplier: 0.86 },
];

function computeFallbackEfficiency(
  baseSoloEff: number,
  scenario: EfficiencyScenario,
  towedWeightKg: number,
  weather: EfficiencyWeather
): { efficiency: number; label: string } {
  const weatherMod =
    WEATHER_OPTIONS.find((w) => w.id === weather)?.multiplier ?? 1.0;

  let scenarioMod = 1.0;
  let scenarioDesc = "Baseline";

  if (scenario === "roof_box") {
    scenarioMod = 0.88;
    scenarioDesc = "Est. Roof Box (-12%)";
  } else if (scenario === "trailer") {
    const weightPenalty = Math.min(0.1, Math.max(0, (towedWeightKg / 1500) * 0.08));
    scenarioMod = 0.72 - weightPenalty;
    scenarioDesc = `Est. Trailer (${towedWeightKg} kg)`;
  } else if (scenario === "caravan") {
    const weightPenalty = Math.min(0.12, Math.max(0, ((towedWeightKg - 1000) / 1000) * 0.08));
    scenarioMod = 0.58 - weightPenalty;
    scenarioDesc = `Est. Caravan (${towedWeightKg} kg)`;
  }

  const combined = Math.max(0.8, baseSoloEff * scenarioMod * weatherMod);
  const weatherSuffix = weather !== "mild" ? ` • ${weather === "cold" ? "Cold" : "Wet/Windy"}` : "";

  return {
    efficiency: Math.round(combined * 100) / 100,
    label: `${scenarioDesc}${weatherSuffix}`,
  };
}

export default function RouteEstimator({
  vehicles,
  efficiencySummaries = {},
  homeOffPeakRatePence,
  homeTariffName,
  useCommunityData = true,
  initialDistance = 180,
  initialScenario = "solo",
  initialTowedWeightKg = 1400,
  initialWeather = "mild",
  onParamsChange,
}: RouteEstimatorProps) {
  const [journeyDistance, setJourneyDistance] = useState(initialDistance);
  const [scenario, setScenario] = useState<EfficiencyScenario>(initialScenario);
  const [towedWeightKg, setTowedWeightKg] = useState(initialTowedWeightKg);
  const [weather, setWeather] = useState<EfficiencyWeather>(initialWeather);
  const [startSocPct, setStartSocPct] = useState(100);
  const [targetArrivalPct, setTargetArrivalPct] = useState(20);
  const [selectedNetworkId, setSelectedNetworkId] = useState("tesla-open");
  const [customRapidPence, setCustomRapidPence] = useState(70);

  // Post-Trip Feedback Form State
  const [showLogForm, setShowLogForm] = useState(false);
  const [logVehicleSlug, setLogVehicleSlug] = useState(vehicles[0]?.slug ?? "");
  const [logEfficiency, setLogEfficiency] = useState("");
  const [logSuccess, setLogSuccess] = useState(false);
  const [logError, setLogError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isTowingScenario = scenario === "caravan" || scenario === "trailer";

  const selectedNetwork =
    UK_CHARGING_NETWORKS.find((n) => n.id === selectedNetworkId) ??
    UK_CHARGING_NETWORKS[0];

  const activeRapidPence =
    selectedNetwork.id === "custom"
      ? customRapidPence
      : selectedNetwork.ratePence;

  const rapidRateGbp = activeRapidPence / 100;
  const homeRateGbp = homeOffPeakRatePence / 100;

  const notifyChange = (
    nextMiles: number,
    nextScenario: EfficiencyScenario,
    nextWeight: number,
    nextWeather: EfficiencyWeather
  ) => {
    onParamsChange?.({
      miles: nextMiles,
      scenario: nextScenario,
      weight: nextWeight,
      weather: nextWeather,
    });
  };

  const handleDistanceChange = (miles: number) => {
    setJourneyDistance(miles);
    notifyChange(miles, scenario, towedWeightKg, weather);
  };

  const handleScenarioChange = (nextScenario: EfficiencyScenario) => {
    setScenario(nextScenario);
    const defaultWeight =
      nextScenario === "caravan"
        ? 1450
        : nextScenario === "trailer"
          ? 750
          : 0;
    const nextWeight =
      nextScenario === "caravan" || nextScenario === "trailer"
        ? towedWeightKg > 0
          ? towedWeightKg
          : defaultWeight
        : 0;
    setTowedWeightKg(nextWeight);
    notifyChange(journeyDistance, nextScenario, nextWeight, weather);
  };

  const handleWeightChange = (weight: number) => {
    setTowedWeightKg(weight);
    notifyChange(journeyDistance, scenario, weight, weather);
  };

  const handleWeatherChange = (nextWeather: EfficiencyWeather) => {
    setWeather(nextWeather);
    notifyChange(journeyDistance, scenario, towedWeightKg, nextWeather);
  };

  // Calculate route metrics for each passed vehicle (1 or 2)
  const results: VehicleJourneyResult[] = vehicles.slice(0, 2).map((vehicle, idx) => {
    const accentColor: "cyan" | "green" = idx === 0 ? "cyan" : "green";
    const summary = efficiencySummaries[vehicle.slug];
    const batteryKwh = vehicle.batterySize ?? 0;
    const listedEff = vehicle.efficiency ?? 3.8;

    const communitySolo =
      summary && summary.validSubmissions > 0
        ? (summary.soloAverage ?? summary.overallAverage)
        : null;

    const baseSoloEff =
      useCommunityData && communitySolo !== null ? communitySolo : listedEff;

    // Look for exact scenario match in community logs
    const matchingScenarioLog = summary?.byScenario.find(
      (s) => s.scenario === scenario
    );

    let journeyEfficiency = baseSoloEff;
    let dataSourceLabel =
      useCommunityData && communitySolo !== null
        ? `Community Solo (${summary?.validSubmissions ?? 0} logs)`
        : "GridMiles Baseline";
    let isCommunitySourced = useCommunityData && communitySolo !== null;

    if (
      useCommunityData &&
      matchingScenarioLog &&
      matchingScenarioLog.sampleCount > 0
    ) {
      const weatherMod =
        WEATHER_OPTIONS.find((w) => w.id === weather)?.multiplier ?? 1.0;
      journeyEfficiency =
        Math.round(matchingScenarioLog.average * weatherMod * 100) / 100;
      dataSourceLabel = `Community ${matchingScenarioLog.label} (${matchingScenarioLog.sampleCount} ${matchingScenarioLog.sampleCount === 1 ? "log" : "logs"})`;
      isCommunitySourced = true;
    } else if (scenario !== "solo" || weather !== "mild") {
      const fallback = computeFallbackEfficiency(
        baseSoloEff,
        scenario,
        towedWeightKg,
        weather
      );
      journeyEfficiency = fallback.efficiency;
      dataSourceLabel = fallback.label;
      isCommunitySourced = false;
    }

    const effectiveRange = Math.max(
      1,
      batteryKwh > 0
        ? Math.round(journeyEfficiency * batteryKwh)
        : Math.round((vehicle.rangeReal ?? 200) * (journeyEfficiency / listedEff))
    );

    // Towing legality & plated limit check
    let towWarning: string | null = null;
    if (isTowingScenario) {
      if (!vehicle.towLimit || vehicle.towLimit <= 0) {
        towWarning = "Not officially homologated for towing in the UK.";
      } else if (towedWeightKg > vehicle.towLimit) {
        towWarning = `Exceeds plated ${vehicle.towLimit.toLocaleString()} kg braked tow limit by ${(towedWeightKg - vehicle.towLimit).toLocaleString()} kg.`;
      }
    }

    // Battery & stop calculations
    const usableStartPct = Math.max(0, startSocPct - targetArrivalPct);
    const firstLegMiles = effectiveRange * (usableStartPct / 100);

    // Subsequent legs typically charge 10% -> 80% (70% usable) on rapid chargers
    const rapidLegMiles = Math.max(1, effectiveRange * 0.7);

    let stopCount = 0;
    if (journeyDistance > firstLegMiles) {
      const remainingMiles = journeyDistance - firstLegMiles;
      stopCount = Math.ceil(remainingMiles / rapidLegMiles);
    }

    const noStop = stopCount === 0;
    const energyUsedKwh = journeyDistance / journeyEfficiency;

    const availableStartKwh = batteryKwh * (startSocPct / 100);
    const reserveKwh = batteryKwh * (targetArrivalPct / 100);

    const topUpKwh = Math.max(0, energyUsedKwh + reserveKwh - availableStartKwh);
    const homeConsumedKwh = Math.min(availableStartKwh, energyUsedKwh);

    const homeChargeCost = homeConsumedKwh * homeRateGbp;
    const rapidChargeCost = topUpKwh * rapidRateGbp;
    const totalJourneyCost = homeChargeCost + rapidChargeCost;

    const arrivalSocIfNoStop =
      batteryKwh > 0
        ? Math.max(0, startSocPct - (energyUsedKwh / batteryKwh) * 100)
        : Math.max(0, startSocPct - (journeyDistance / effectiveRange) * 100);

    const displayedArrivalPct = noStop ? arrivalSocIfNoStop : targetArrivalPct;

    // Rough rapid charging dwell time estimate (assuming ~65% of peak DC curve average)
    const estimatedChargeMins =
      !noStop && vehicle.dcCharge && vehicle.dcCharge > 0
        ? Math.max(8, Math.round((topUpKwh / (vehicle.dcCharge * 0.65)) * 60))
        : null;

    return {
      vehicle,
      accentColor,
      journeyEfficiency,
      effectiveRange,
      dataSourceLabel,
      isCommunitySourced,
      towWarning,
      stopCount,
      noStop,
      displayedArrivalPct,
      energyUsedKwh,
      topUpKwh,
      homeChargeCost,
      rapidChargeCost,
      totalJourneyCost,
      estimatedChargeMins,
    };
  });

  // Determine head-to-head winner when 2 vehicles are present
  const isDualMode = results.length === 2;
  let winnerIndex: number | null = null;
  let isDraw = false;

  if (isDualMode) {
    const [a, b] = results;
    let scoreA = 0;
    let scoreB = 0;

    if (a.towWarning && !b.towWarning) scoreB += 6;
    if (b.towWarning && !a.towWarning) scoreA += 6;

    if (a.stopCount < b.stopCount) scoreA += 5;
    if (b.stopCount < a.stopCount) scoreB += 5;

    if (a.totalJourneyCost < b.totalJourneyCost) scoreA += 3;
    if (b.totalJourneyCost < a.totalJourneyCost) scoreB += 3;

    if (a.effectiveRange > b.effectiveRange) scoreA += 2;
    if (b.effectiveRange > a.effectiveRange) scoreB += 2;

    if (Math.abs(scoreA - scoreB) <= 1) {
      isDraw = true;
    } else {
      winnerIndex = scoreA > scoreB ? 0 : 1;
    }
  }

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLogError(null);
    setLogSuccess(false);

    const targetSlug = logVehicleSlug || vehicles[0]?.slug;
    const parsedEff = parseFloat(logEfficiency);

    if (!targetSlug) {
      setLogError("Please select a vehicle.");
      return;
    }

    if (!Number.isFinite(parsedEff) || parsedEff < 0.5 || parsedEff > 8.0) {
      setLogError("Please enter a valid efficiency between 0.5 and 8.0 mi/kWh.");
      return;
    }

    startTransition(async () => {
      const res = await submitEfficiencyAction({
        vehicleSlug: targetSlug,
        efficiency: parsedEff,
        scenario,
        towedWeightKg: isTowingScenario ? towedWeightKg : null,
        weather,
        distanceMiles: journeyDistance,
      });

      if (!res.ok) {
        setLogError(res.error ?? "Could not save efficiency log.");
      } else {
        setLogSuccess(true);
        setLogEfficiency("");
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Control Panel */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-white">
              Route, Load & Rapid Network Setup
            </h2>
            <p className="text-sm text-slate-400">
              Configure your load profile, weather, and preferred UK rapid
              charging network.
            </p>
          </div>
          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
            Home start rate: {homeOffPeakRatePence}p/kWh ({homeTariffName})
          </span>
        </div>

        {/* Scenario Presets */}
        <div className="mb-6">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            1. Load & Aerodynamic Profile
          </label>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SCENARIO_OPTIONS.map((opt) => {
              const active = scenario === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleScenarioChange(opt.id)}
                  className={`cursor-pointer rounded-xl border p-3.5 text-left transition ${
                    active
                      ? "border-cyan-400 bg-cyan-500/15 text-white"
                      : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <div className="mb-1 flex items-center gap-2 font-semibold">
                    <span>{opt.icon}</span>
                    <span>{opt.label}</span>
                  </div>
                  <p className="text-xs text-slate-400">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Towed Weight Slider (Shown when Caravan or Trailer is selected) */}
        {isTowingScenario && (
          <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-medium text-amber-200">
                {scenario === "caravan"
                  ? "Caravan MTPLM / Laden Weight"
                  : "Trailer Laden Weight"}
              </label>
              <span className="rounded-lg bg-slate-950 px-3 py-1 text-sm font-bold text-amber-300">
                {towedWeightKg.toLocaleString()} kg
              </span>
            </div>
            <input
              type="range"
              min={300}
              max={2500}
              step={50}
              value={towedWeightKg}
              onChange={(e) => handleWeightChange(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
            <div className="mt-1 flex justify-between text-xs text-slate-500">
              <span>300 kg (Lightweight)</span>
              <span>1,450 kg (4-Berth Tourer)</span>
              <span>2,500 kg (Heavy Twin-Axle)</span>
            </div>
          </div>
        )}

        {/* Distance, Weather, Start SOC, Reserve */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Trip Distance (miles)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={10}
                max={1200}
                step={5}
                value={journeyDistance}
                onChange={(e) =>
                  handleDistanceChange(Math.max(1, Number(e.target.value)))
                }
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-white"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[100, 180, 250, 350].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleDistanceChange(preset)}
                  className={`cursor-pointer rounded-md px-2 py-0.5 text-xs transition ${
                    journeyDistance === preset
                      ? "bg-cyan-500 font-semibold text-black"
                      : "bg-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {preset} mi
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Weather Conditions
            </label>
            <select
              value={weather}
              onChange={(e) =>
                handleWeatherChange(e.target.value as EfficiencyWeather)
              }
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            >
              {WEATHER_OPTIONS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Departure Battery (%)
            </label>
            <select
              value={startSocPct}
              onChange={(e) => setStartSocPct(Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            >
              <option value={100}>100% (Full home charge)</option>
              <option value={90}>90%</option>
              <option value={80}>80% (Daily cap)</option>
              <option value={70}>70%</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Arrival Reserve Buffer
            </label>
            <select
              value={targetArrivalPct}
              onChange={(e) => setTargetArrivalPct(Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            >
              <option value={10}>10% (Tight)</option>
              <option value={15}>15% (Balanced)</option>
              <option value={20}>20% (Recommended)</option>
              <option value={25}>25% (Cautious)</option>
              <option value={30}>30% (Remote site)</option>
            </select>
          </div>
        </div>

        {/* UK Rapid Charging Network Pricing Tiers */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            2. En-Route UK Rapid Charging Network
          </label>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {UK_CHARGING_NETWORKS.map((net) => {
              const active = selectedNetworkId === net.id;
              return (
                <button
                  key={net.id}
                  type="button"
                  onClick={() => setSelectedNetworkId(net.id)}
                  className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                    active
                      ? "border-emerald-400 bg-emerald-500/15 text-white"
                      : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-300">
                      {net.id === "custom"
                        ? `${customRapidPence}p/kWh`
                        : `${net.ratePence}p/kWh`}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {net.typicalSpeedKw}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-semibold">
                    {net.shortName}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">
                    {net.notes}
                  </p>
                </button>
              );
            })}
          </div>

          {selectedNetworkId === "custom" && (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <label className="text-xs text-slate-300">
                Custom Rapid Rate (p/kWh):
              </label>
              <input
                type="number"
                min={10}
                max={150}
                value={customRapidPence}
                onChange={(e) =>
                  setCustomRapidPence(Math.max(1, Number(e.target.value)))
                }
                className="h-9 w-24 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-sm font-semibold text-white"
              />
            </div>
          )}
        </div>
      </div>

      {/* Journey Results Section */}
      <div className="rounded-2xl bg-gradient-to-r from-cyan-600/20 to-green-600/20 p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Journey & Charging Breakdown
            </h2>
            <p className="text-sm text-slate-300">
              {journeyDistance} miles •{" "}
              {SCENARIO_OPTIONS.find((s) => s.id === scenario)?.label}
              {isTowingScenario ? ` (${towedWeightKg.toLocaleString()} kg)` : ""}{" "}
              • En-route rate: {activeRapidPence}p/kWh ({selectedNetwork.shortName})
            </p>
          </div>
        </div>

        <div
          className={`grid gap-6 ${
            isDualMode ? "md:grid-cols-2" : "grid-cols-1"
          }`}
        >
          {results.map((res, idx) => {
            const isWinner = isDualMode && !isDraw && winnerIndex === idx;
            const borderClass = isWinner
              ? "border-amber-400 shadow-lg shadow-amber-500/20"
              : res.accentColor === "cyan"
                ? "border-cyan-500"
                : "border-green-500";

            const titleColor =
              res.accentColor === "cyan" ? "text-cyan-400" : "text-green-400";
            const barColor =
              res.accentColor === "cyan" ? "bg-cyan-400" : "bg-green-400";

            return (
              <div
                key={res.vehicle.slug}
                className={`rounded-2xl border bg-slate-900/70 p-6 ${borderClass}`}
              >
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <h3 className={`text-lg font-bold ${titleColor}`}>
                    {res.vehicle.make} {res.vehicle.model} {res.vehicle.variant}
                  </h3>
                  {isWinner && (
                    <span className="rounded-full bg-amber-500/20 px-2.5 py-1 text-xs font-semibold text-amber-300">
                      Journey Winner
                    </span>
                  )}
                </div>

                <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>
                    Efficiency: <strong>{res.journeyEfficiency.toFixed(2)} mi/kWh</strong>
                  </span>
                  <span>•</span>
                  <span
                    className={
                      res.isCommunitySourced ? "text-emerald-300" : "text-slate-400"
                    }
                  >
                    {res.dataSourceLabel}
                  </span>
                </div>

                {res.towWarning && (
                  <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                    ⚠️ <strong>Towing Alert:</strong> {res.towWarning}
                  </div>
                )}

                <div className="mb-5 grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-center">
                  <div>
                    <div className="text-xs text-slate-400">Rapid Stops</div>
                    <div className="mt-0.5 text-lg font-bold text-white">
                      {res.noStop
                        ? "0 Stops"
                        : `${res.stopCount} Stop${res.stopCount > 1 ? "s" : ""}`}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Effective Range</div>
                    <div className="mt-0.5 text-lg font-bold text-white">
                      {res.effectiveRange} mi
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Total Trip Cost</div>
                    <div className="mt-0.5 text-lg font-bold text-emerald-400">
                      £{res.totalJourneyCost.toFixed(2)}
                    </div>
                  </div>
                </div>

                <ul className="space-y-3 text-sm text-slate-300">
                  <li>
                    {res.noStop
                      ? `✅ Completes ${journeyDistance} miles non-stop with ${res.displayedArrivalPct.toFixed(0)}% arrival battery`
                      : `⚡ Requires ${res.stopCount} rapid charge stop${res.stopCount > 1 ? "s" : ""} to maintain ${targetArrivalPct}% arrival reserve`}
                  </li>

                  <li>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Estimated Arrival SOC</span>
                      <span className="font-semibold text-white">
                        {res.displayedArrivalPct.toFixed(0)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all ${barColor}`}
                        style={{
                          width: `${Math.min(100, Math.max(4, res.displayedArrivalPct))}%`,
                        }}
                      />
                    </div>
                  </li>

                  <li className="flex justify-between border-t border-slate-800/80 pt-2.5">
                    <span className="text-slate-400">Total Energy Consumed</span>
                    <span className="font-medium text-white">
                      {res.energyUsedKwh.toFixed(1)} kWh
                    </span>
                  </li>

                  <li className="flex justify-between">
                    <span className="text-slate-400">
                      Home Start Energy ({homeOffPeakRatePence}p/kWh)
                    </span>
                    <span className="font-medium text-white">
                      £{res.homeChargeCost.toFixed(2)}
                    </span>
                  </li>

                  {!res.noStop && (
                    <>
                      <li className="flex justify-between">
                        <span className="text-slate-400">
                          En-Route Rapid Top-Up ({res.topUpKwh.toFixed(0)} kWh @{" "}
                          {activeRapidPence}p)
                        </span>
                        <span className="font-medium text-amber-300">
                          £{res.rapidChargeCost.toFixed(2)}
                        </span>
                      </li>
                      {res.estimatedChargeMins !== null && (
                        <li className="flex justify-between">
                          <span className="text-slate-400">
                            Est. Rapid Charge Dwell Time
                          </span>
                          <span className="font-medium text-slate-200">
                            ~{res.estimatedChargeMins} mins ({res.vehicle.dcCharge} kW peak)
                          </span>
                        </li>
                      )}
                    </>
                  )}
                </ul>

                {isTowingScenario && (
                  <p className="mt-4 rounded-lg bg-slate-950/70 p-2.5 text-xs text-slate-400">
                    💡 <strong>Towing Tip:</strong> Most UK motorway rapid bays
                    require unhitching a {towedWeightKg.toLocaleString()} kg rig
                    unless using a drive-through hub (e.g. select Gridserve
                    forecourts or Tesla V4 sites).
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Dual-Mode Winner Banner */}
        {isDualMode && (
          <div className="mt-6">
            {isDraw ? (
              <div className="rounded-2xl border border-amber-500 bg-amber-500/10 p-6 text-center">
                <div className="mb-1 text-lg font-semibold text-amber-400">
                  🏁 Too Close To Call
                </div>
                <h3 className="mb-2 text-2xl font-bold text-white">
                  Both Vehicles Perform Similarly On This Route
                </h3>
                <p className="text-sm text-slate-300">
                  Neither EV holds a decisive advantage on stops, cost, or
                  towing compliance for this {journeyDistance}-mile trip.
                </p>
              </div>
            ) : (
              winnerIndex !== null && (
                <div className="rounded-2xl border border-green-500 bg-green-500/10 p-6 text-center">
                  <div className="mb-1 text-sm font-semibold uppercase tracking-wider text-green-400">
                    Best Vehicle For This Route
                  </div>
                  <h3 className="mb-2 text-2xl font-bold text-white">
                    {results[winnerIndex].vehicle.make}{" "}
                    {results[winnerIndex].vehicle.model}{" "}
                    {results[winnerIndex].vehicle.variant}
                  </h3>
                  <p className="text-sm text-slate-300">
                    Completes the {journeyDistance}-mile{" "}
                    {SCENARIO_OPTIONS.find((s) => s.id === scenario)?.label.toLowerCase()}{" "}
                    route for{" "}
                    <strong>
                      £{results[winnerIndex].totalJourneyCost.toFixed(2)}
                    </strong>{" "}
                    with{" "}
                    <strong>
                      {results[winnerIndex].stopCount} rapid stop
                      {results[winnerIndex].stopCount === 1 ? "" : "s"}
                    </strong>
                    .
                  </p>
                  <Link
                    href={`/vehicles/${results[winnerIndex].vehicle.slug}`}
                    className="mt-3 inline-block text-sm font-medium text-cyan-400 hover:text-cyan-300"
                  >
                    View Full Vehicle Specs & Community Logs →
                  </Link>
                </div>
              )
            )}
          </div>
        )}

        {/* Inline Post-Trip Community Efficiency Logger */}
        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-950/90 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white">
                Just completed a similar trip? Log your actual efficiency
              </h3>
              <p className="text-xs text-slate-400">
                Your real-world mi/kWh updates GridMiles community averages
                immediately for solo and towing drivers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowLogForm((prev) => !prev);
                setLogSuccess(false);
                setLogError(null);
              }}
              className="cursor-pointer rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
            >
              {showLogForm ? "Hide Form" : "+ Log Actual Efficiency"}
            </button>
          </div>

          {showLogForm && (
            <form
              onSubmit={handleLogSubmit}
              className="mt-5 grid gap-4 border-t border-slate-800 pt-5 sm:grid-cols-3"
            >
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">
                  Vehicle Driven
                </label>
                <select
                  value={logVehicleSlug || vehicles[0]?.slug || ""}
                  onChange={(e) => setLogVehicleSlug(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                >
                  {vehicles.map((v) => (
                    <option key={v.slug} value={v.slug}>
                      {v.make} {v.model} {v.variant}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-slate-400">
                  Achieved Efficiency (mi/kWh)
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="0.5"
                  max="8.0"
                  required
                  placeholder={isTowingScenario ? "e.g. 2.15" : "e.g. 3.85"}
                  value={logEfficiency}
                  onChange={(e) => setLogEfficiency(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                />
              </div>

              <div className="flex flex-col justify-end">
                <button
                  type="submit"
                  disabled={isPending}
                  className="h-11 cursor-pointer rounded-xl bg-emerald-500 px-5 text-sm font-bold text-black transition hover:bg-emerald-400 disabled:opacity-50"
                >
                  {isPending ? "Saving..." : "Submit Trip Data"}
                </button>
              </div>

              <div className="sm:col-span-3">
                <p className="text-xs text-slate-500">
                  Logging under current route profile:{" "}
                  <strong className="text-slate-300">
                    {SCENARIO_OPTIONS.find((s) => s.id === scenario)?.label}
                  </strong>
                  {isTowingScenario ? ` (${towedWeightKg} kg)` : ""} •{" "}
                  <strong className="text-slate-300">
                    {WEATHER_OPTIONS.find((w) => w.id === weather)?.label}
                  </strong>{" "}
                  • <strong className="text-slate-300">{journeyDistance} miles</strong>
                </p>

                {logError && (
                  <p className="mt-2 text-xs font-medium text-red-400">
                    {logError}
                  </p>
                )}

                {logSuccess && (
                  <p className="mt-2 text-xs font-medium text-emerald-400">
                    ✅ Logged! Thank you—your trip data has been added to
                    GridMiles community averages.
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
