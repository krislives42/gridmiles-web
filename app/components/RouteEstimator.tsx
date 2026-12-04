"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import Link from "next/link";

import { Vehicle } from "@/app/types/vehicle";
import {
  EfficiencyScenario,
  EfficiencyWeather,
  VehicleEfficiencySummary,
} from "@/app/lib/efficiency";
import {
  UK_CHARGING_NETWORKS,
  UK_RAPID_CHARGER_AVERAGE_PENCE,
} from "@/app/lib/chargingNetworks";
import { submitEfficiencyAction } from "@/app/actions/efficiency";
import type { RouteChargerHub } from "@/app/api/chargers/route";
import RouteMap from "@/app/components/routemap";

export interface ResolvedRouteData {
  origin: { label: string; lat: number; lng: number };
  destination: { label: string; lat: number; lng: number };
  distanceMiles: number;
  durationMinutes: number;
  geometry: {
    type: "LineString";
    coordinates: [number, number][];
  } | null;
}

export interface RouteEstimatorProps {
  vehicles: Vehicle[];
  efficiencySummaries?: Record<string, VehicleEfficiencySummary>;
  homeOffPeakRatePence: number;
  homeTariffName: string;
  useCommunityData?: boolean;
  initialFrom?: string;
  initialTo?: string;
  initialDistance?: number;
  initialScenario?: EfficiencyScenario;
  initialTowedWeightKg?: number;
  initialWeather?: EfficiencyWeather;
  onParamsChange?: (params: {
    from?: string;
    to?: string;
    miles: number;
    scenario: EfficiencyScenario;
    weight: number;
    weather: EfficiencyWeather;
  }) => void;
  onRouteResolved?: (route: ResolvedRouteData | null) => void;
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
  firstLegMiles: number;
  displayedArrivalPct: number;
  energyUsedKwh: number;
  topUpKwh: number;
  homeChargeCost: number;
  rapidChargeCost: number;
  totalJourneyCost: number;
  estimatedChargeMins: number | null;
  usedRealChargeCurve: boolean;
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
    description: "Aerodynamic drag penalty (~12% drop)",
  },
  {
    id: "trailer",
    label: "Box / Utility Trailer",
    icon: "🛻",
    description: "Low-profile trailer (~28–35% drop)",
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
  shortLabel: string;
  multiplier: number;
}[] = [
  { id: "mild", label: "Mild & Dry (12°C+)", shortLabel: "Mild", multiplier: 1.0 },
  { id: "wet_windy", label: "Wet & Windy", shortLabel: "Wet/Windy", multiplier: 0.92 },
  { id: "cold", label: "Cold / Winter (<7°C)", shortLabel: "Cold", multiplier: 0.86 },
];

function getWeatherMultiplier(
  weather: EfficiencyWeather,
  hasHeatPump: boolean
): number {
  if (weather === "cold") {
    return hasHeatPump ? 0.91 : 0.86;
  }
  return WEATHER_OPTIONS.find((w) => w.id === weather)?.multiplier ?? 1.0;
}

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  return `${hrs}h ${mins}m`;
}

function interpolatePointAtFraction(
  coordinates: [number, number][],
  fraction: number
): { lat: number; lng: number } | null {
  if (!coordinates || coordinates.length === 0) return null;
  const clamped = Math.min(0.95, Math.max(0.05, fraction));
  const index = Math.min(
    coordinates.length - 1,
    Math.max(0, Math.floor(coordinates.length * clamped))
  );
  const [lng, lat] = coordinates[index];
  return { lat, lng };
}

function computeFallbackEfficiency(
  baseSoloEff: number,
  scenario: EfficiencyScenario,
  towedWeightKg: number,
  weather: EfficiencyWeather,
  hasHeatPump: boolean
): { efficiency: number; label: string } {
  const weatherMod = getWeatherMultiplier(weather, hasHeatPump);

  let scenarioMod = 1.0;
  let scenarioDesc = "Baseline";

  if (scenario === "roof_box") {
    scenarioMod = 0.88;
    scenarioDesc = "Est. Roof Box (-12%)";
  } else if (scenario === "trailer") {
    const weightPenalty = Math.min(
      0.1,
      Math.max(0, (towedWeightKg / 1500) * 0.08)
    );
    scenarioMod = 0.72 - weightPenalty;
    scenarioDesc = `Est. Trailer (${towedWeightKg} kg)`;
  } else if (scenario === "caravan") {
    const weightPenalty = Math.min(
      0.12,
      Math.max(0, ((towedWeightKg - 1000) / 1000) * 0.08)
    );
    scenarioMod = 0.58 - weightPenalty;
    scenarioDesc = `Est. Caravan (${towedWeightKg} kg)`;
  }

  const combined = Math.max(0.8, baseSoloEff * scenarioMod * weatherMod);
  const weatherSuffix =
    weather !== "mild"
      ? ` • ${
          weather === "cold"
            ? hasHeatPump
              ? "Cold (Heat Pump)"
              : "Cold"
            : "Wet/Windy"
        }`
      : "";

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
  initialFrom = "",
  initialTo = "",
  initialDistance = 180,
  initialScenario = "solo",
  initialTowedWeightKg = 1400,
  initialWeather = "mild",
  onParamsChange,
  onRouteResolved,
}: RouteEstimatorProps) {
  const hasUrlRoute = Boolean(initialFrom.trim() && initialTo.trim());

  // UK Postcode / Town Route Lookup State
  const [fromInput, setFromInput] = useState(initialFrom);
  const [toInput, setToInput] = useState(initialTo);
  const [resolvedRoute, setResolvedRoute] = useState<ResolvedRouteData | null>(
    null
  );
  const [isRouting, setIsRouting] = useState(hasUrlRoute);
  const [routeError, setRouteError] = useState<string | null>(null);

  // Controls whether results are shown (true once route calculated, hydrated from URL, or custom settings used)
  const [hasActivatedTrip, setHasActivatedTrip] = useState(hasUrlRoute);

  // Progressive disclosure toggle for advanced/custom settings
  const [showCustomSettings, setShowCustomSettings] = useState(false);

  // Suggested Chargers along Route State
  const [suggestedHubs, setSuggestedHubs] = useState<RouteChargerHub[]>([]);
  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);
  const [targetStopMile, setTargetStopMile] = useState<number | null>(null);
  const [isLoadingHubs, setIsLoadingHubs] = useState(false);

  // Core Route Parameters
  const [journeyDistance, setJourneyDistance] = useState(initialDistance);
  const [scenario, setScenario] = useState<EfficiencyScenario>(initialScenario);
  const [towedWeightKg, setTowedWeightKg] = useState(initialTowedWeightKg);
  const [weather, setWeather] = useState<EfficiencyWeather>(initialWeather);
  const [startSocPct, setStartSocPct] = useState(100);
  const [targetArrivalPct, setTargetArrivalPct] = useState(20);
  const [selectedNetworkId, setSelectedNetworkId] = useState("tesla-open");
  const [customRapidPence, setCustomRapidPence] = useState(
    UK_RAPID_CHARGER_AVERAGE_PENCE
  );
  const [usePublicAverage, setUsePublicAverage] = useState(false);

  // Post-Trip Feedback Form State
  const [showLogForm, setShowLogForm] = useState(false);
  const [logVehicleSlug, setLogVehicleSlug] = useState(vehicles[0]?.slug ?? "");
  const [logEfficiency, setLogEfficiency] = useState("");
  const [logSuccess, setLogSuccess] = useState(false);
  const [logError, setLogError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const didAutoHydrateRef = useRef(false);

  const fetchAndResolveRoute = async (fromVal: string, toVal: string) => {
    setRouteError(null);
    setIsRouting(true);
    try {
      const res = await fetch(
        `/api/route?from=${encodeURIComponent(fromVal.trim())}&to=${encodeURIComponent(toVal.trim())}`
      );
      const data = await res.json();

      if (!res.ok) {
        setRouteError(data.error ?? "Could not calculate route.");
        return;
      }

      const routePayload: ResolvedRouteData = data;
      setResolvedRoute(routePayload);
      setHasActivatedTrip(true);
      setSelectedHubId(null);
      setJourneyDistance(routePayload.distanceMiles);
      onRouteResolved?.(routePayload);
      notifyChange(
        routePayload.distanceMiles,
        scenario,
        towedWeightKg,
        weather,
        fromVal,
        toVal
      );
    } catch {
      setRouteError(
        "Network error calculating route. Open Custom Trip Settings below to enter mileage manually."
      );
    } finally {
      setIsRouting(false);
    }
  };

  // Auto-reconstruct map & route on page reload when `from` & `to` exist in URL
  useEffect(() => {
    if (didAutoHydrateRef.current) return;
    if (initialFrom.trim() && initialTo.trim()) {
      didAutoHydrateRef.current = true;
      fetchAndResolveRoute(initialFrom, initialTo);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isTowingScenario = scenario === "caravan" || scenario === "trailer";

  const selectedNetwork =
    UK_CHARGING_NETWORKS.find((n) => n.id === selectedNetworkId) ??
    UK_CHARGING_NETWORKS[0];

  const selectedHub =
    suggestedHubs.find((h) => h.id === selectedHubId) ?? null;

  const activeRapidPence =
    selectedNetwork.id === "custom"
      ? customRapidPence
      : selectedNetwork.ratePence;

  const activeNetworkLabel = selectedHub
    ? selectedHub.name
    : usePublicAverage
      ? "UK Rapid Average"
      : selectedNetwork.shortName;

  const rapidRateGbp = activeRapidPence / 100;
  const homeRateGbp = homeOffPeakRatePence / 100;

  const handleTogglePublicAverage = (checked: boolean) => {
    setUsePublicAverage(checked);
    setSelectedHubId(null);
    if (checked) {
      setSelectedNetworkId("custom");
      setCustomRapidPence(UK_RAPID_CHARGER_AVERAGE_PENCE);
    }
  };

  const handleSelectNetwork = (networkId: string) => {
    setSelectedNetworkId(networkId);
    setSelectedHubId(null);
    if (networkId !== "custom") {
      setUsePublicAverage(false);
    }
  };

  const handleSelectHubRate = (hub: RouteChargerHub) => {
    setSelectedHubId(hub.id);
    if (hub.estimatedRatePence !== null) {
      setSelectedNetworkId("custom");
      setUsePublicAverage(false);
      setCustomRapidPence(hub.estimatedRatePence);
    }
  };

  const notifyChange = (
    nextMiles: number,
    nextScenario: EfficiencyScenario,
    nextWeight: number,
    nextWeather: EfficiencyWeather,
    nextFrom = fromInput,
    nextTo = toInput
  ) => {
    onParamsChange?.({
      from: nextFrom.trim() || undefined,
      to: nextTo.trim() || undefined,
      miles: nextMiles,
      scenario: nextScenario,
      weight: nextWeight,
      weather: nextWeather,
    });
  };

  const handleCalculateRoadRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromInput.trim() || !toInput.trim()) {
      setRouteError("Please enter both a start and destination postcode or town.");
      return;
    }
    await fetchAndResolveRoute(fromInput, toInput);
  };

  const handleSwapLocations = () => {
    const prevFrom = fromInput;
    const prevTo = toInput;
    setFromInput(prevTo);
    setToInput(prevFrom);
  };

  const handleDistanceChange = (miles: number) => {
    setJourneyDistance(miles);
    setHasActivatedTrip(true);
    if (resolvedRoute && miles !== resolvedRoute.distanceMiles) {
      setResolvedRoute(null);
      setSuggestedHubs([]);
      setSelectedHubId(null);
      onRouteResolved?.(null);
    }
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
  const results: VehicleJourneyResult[] = vehicles
    .slice(0, 2)
    .map((vehicle, idx) => {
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
        const weatherMod = getWeatherMultiplier(
          weather,
          vehicle.heatPumpStandard
        );
        journeyEfficiency =
          Math.round(matchingScenarioLog.average * weatherMod * 100) / 100;
        dataSourceLabel = `Community ${matchingScenarioLog.label} (${matchingScenarioLog.sampleCount} ${matchingScenarioLog.sampleCount === 1 ? "log" : "logs"})`;
        isCommunitySourced = true;
      } else if (scenario !== "solo" || weather !== "mild") {
        const fallback = computeFallbackEfficiency(
          baseSoloEff,
          scenario,
          towedWeightKg,
          weather,
          vehicle.heatPumpStandard
        );
        journeyEfficiency = fallback.efficiency;
        dataSourceLabel = fallback.label;
        isCommunitySourced = false;
      }

      const effectiveRange = Math.max(
        1,
        batteryKwh > 0
          ? Math.round(journeyEfficiency * batteryKwh)
          : Math.round(
              (vehicle.rangeReal ?? 200) * (journeyEfficiency / listedEff)
            )
      );

      // Towing legality & plated limit check
      let towWarning: string | null = null;
      if (isTowingScenario) {
        if (!vehicle.towLimit || vehicle.towLimit <= 0) {
          towWarning = `${vehicle.make} ${vehicle.model} ${vehicle.variant} is not officially homologated for towing in the UK.`;
        } else if (towedWeightKg > vehicle.towLimit) {
          towWarning = `Exceeds ${vehicle.make} ${vehicle.model} ${vehicle.variant}'s plated ${vehicle.towLimit.toLocaleString()} kg braked tow limit by ${(towedWeightKg - vehicle.towLimit).toLocaleString()} kg.`;
        }
      }

      // Battery & stop calculations
      const usableStartPct = Math.max(0, startSocPct - targetArrivalPct);
      const firstLegMiles = effectiveRange * (usableStartPct / 100);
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

      const topUpKwh = Math.max(
        0,
        energyUsedKwh + reserveKwh - availableStartKwh
      );
      const homeConsumedKwh = Math.min(availableStartKwh, energyUsedKwh);

      const homeChargeCost = homeConsumedKwh * homeRateGbp;
      const rapidChargeCost = topUpKwh * rapidRateGbp;
      const totalJourneyCost = homeChargeCost + rapidChargeCost;

      const arrivalSocIfNoStop =
        batteryKwh > 0
          ? Math.max(0, startSocPct - (energyUsedKwh / batteryKwh) * 100)
          : Math.max(0, startSocPct - (journeyDistance / effectiveRange) * 100);

      const displayedArrivalPct = noStop ? arrivalSocIfNoStop : targetArrivalPct;

      // Use real 10–80% charging curve duration when available, falling back to 65% of peak kW
      let estimatedChargeMins: number | null = null;
      let usedRealChargeCurve = false;

      if (!noStop) {
        if (
          vehicle.charging10to80Mins &&
          vehicle.charging10to80Mins > 0 &&
          batteryKwh > 0
        ) {
          const kwhIn10to80Window = batteryKwh * 0.7;
          const sustainedAvgKw =
            kwhIn10to80Window / (vehicle.charging10to80Mins / 60);
          estimatedChargeMins = Math.max(
            6,
            Math.round((topUpKwh / sustainedAvgKw) * 60)
          );
          usedRealChargeCurve = true;
        } else if (vehicle.dcCharge && vehicle.dcCharge > 0) {
          estimatedChargeMins = Math.max(
            8,
            Math.round((topUpKwh / (vehicle.dcCharge * 0.65)) * 60)
          );
        }
      }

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
        firstLegMiles,
        displayedArrivalPct,
        energyUsedKwh,
        topUpKwh,
        homeChargeCost,
        rapidChargeCost,
        totalJourneyCost,
        estimatedChargeMins,
        usedRealChargeCurve,
      };
    });

  // Collect active towing warnings to show immediately below the weight slider
  const activeTowWarnings = results
    .filter((r) => Boolean(r.towWarning))
    .map((r) => ({
      slug: r.vehicle.slug,
      message: r.towWarning!,
    }));

  // Fetch real UK rapid chargers near the primary vehicle's first stop window
  const primaryResult = results[0];
  const needsStopWithRoute = Boolean(
    resolvedRoute?.geometry?.coordinates &&
      primaryResult &&
      !primaryResult.noStop &&
      primaryResult.firstLegMiles > 0
  );

  const idealStopMile = primaryResult
    ? Math.max(15, Math.round(primaryResult.firstLegMiles * 0.85))
    : null;

  useEffect(() => {
    if (
      !needsStopWithRoute ||
      !resolvedRoute?.geometry?.coordinates ||
      idealStopMile === null
    ) {
      setSuggestedHubs([]);
      setSelectedHubId(null);
      setTargetStopMile(null);
      return;
    }

    const fraction = idealStopMile / Math.max(1, resolvedRoute.distanceMiles);
    const point = interpolatePointAtFraction(
      resolvedRoute.geometry.coordinates,
      fraction
    );

    if (!point) return;

    let cancelled = false;
    setIsLoadingHubs(true);
    setTargetStopMile(idealStopMile);

    fetch(
      `/api/chargers?lat=${point.lat.toFixed(4)}&lng=${point.lng.toFixed(4)}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          const fetchedHubs: RouteChargerHub[] = Array.isArray(data.hubs)
            ? data.hubs
            : [];
          setSuggestedHubs(fetchedHubs);
          setSelectedHubId((prevId) =>
            prevId && fetchedHubs.some((h) => h.id === prevId) ? prevId : null
          );
        }
      })
      .catch(() => {
        if (!cancelled) setSuggestedHubs([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingHubs(false);
      });

    return () => {
      cancelled = true;
    };
  }, [needsStopWithRoute, resolvedRoute, idealStopMile]);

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
      setLogError(
        "Please enter a valid efficiency between 0.5 and 8.0 mi/kWh."
      );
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

  const activeWeatherShort =
    WEATHER_OPTIONS.find((w) => w.id === weather)?.shortLabel ?? "Mild";

  return (
    <div className="space-y-6">
      {/* Primary Step: Route & Load Setup */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-white">
              Plan Your UK Journey
            </h2>
            <p className="text-sm text-slate-400">
              Enter two UK postcodes or towns and select your load profile—we&apos;ll
              map the route and locate rapid chargers along your stop window.
            </p>
          </div>
          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
            Home start: {homeOffPeakRatePence}p/kWh ({homeTariffName})
          </span>
        </div>

        {/* UK Postcode / Town Route Lookup */}
        <form onSubmit={handleCalculateRoadRoute} className="mb-6">
          <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr_auto]">
            <input
              type="text"
              placeholder="Start postcode or town (e.g. M16 0RA)"
              value={fromInput}
              onChange={(e) => setFromInput(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />

            <button
              type="button"
              onClick={handleSwapLocations}
              title="Swap start and destination"
              className="flex h-11 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-slate-300 transition hover:border-cyan-500 hover:text-white"
            >
              ⇄
            </button>

            <input
              type="text"
              placeholder="Destination postcode or town (e.g. DT6 6AR)"
              value={toInput}
              onChange={(e) => setToInput(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />

            <button
              type="submit"
              disabled={isRouting}
              className="h-11 cursor-pointer rounded-xl bg-cyan-500 px-6 text-sm font-bold text-black transition hover:bg-cyan-400 disabled:opacity-50"
            >
              {isRouting ? "Mapping..." : "Calculate Route"}
            </button>
          </div>

          {routeError && (
            <p className="mt-2 text-xs font-medium text-red-400">
              {routeError}
            </p>
          )}
        </form>

        {/* Load & Aerodynamic Profile */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Load &amp; Aerodynamic Profile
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

        {/* Towed Weight Slider + Immediate Towing Compliance Alert */}
        {isTowingScenario && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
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

            {activeTowWarnings.length > 0 && (
              <div className="mt-3 space-y-2">
                {activeTowWarnings.map((w) => (
                  <div
                    key={w.slug}
                    className="rounded-xl border border-red-500/50 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200"
                  >
                    ⚠️ <strong>Towing Alert:</strong> {w.message}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Progressive Disclosure: Custom Trip & Tariff Settings */}
        <div className="mt-5 border-t border-slate-800/80 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !showCustomSettings;
                setShowCustomSettings(next);
                if (next) setHasActivatedTrip(true);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-500 hover:text-white"
            >
              <span>⚙️ Custom Trip &amp; Tariff Settings</span>
              <span className="text-slate-400">
                {showCustomSettings ? "▲" : "▼"}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              {hasActivatedTrip ? (
                <>
                  <span>{journeyDistance} mi</span>
                  <span>•</span>
                  <span>{activeWeatherShort}</span>
                  <span>•</span>
                  <span>
                    {startSocPct}% → {targetArrivalPct}% reserve
                  </span>
                  <span>•</span>
                  <span className="font-medium text-emerald-300">
                    {activeRapidPence}p/kWh ({activeNetworkLabel})
                  </span>
                </>
              ) : (
                <span>
                  Enter postcodes above or open settings to model custom mileage
                </span>
              )}
            </div>
          </div>

          {showCustomSettings && (
            <div className="mt-4 space-y-5 rounded-xl border border-slate-800 bg-slate-950/90 p-4">
              {/* Distance, Weather, Start SOC, Reserve */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-400">
                    Manual Distance (miles)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={1200}
                    step={5}
                    value={journeyDistance}
                    onChange={(e) =>
                      handleDistanceChange(Math.max(1, Number(e.target.value)))
                    }
                    className="h-10 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm font-semibold text-white"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {[100, 180, 250, 350].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleDistanceChange(preset)}
                        className={`cursor-pointer rounded px-2 py-0.5 text-[11px] transition ${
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
                    className="h-10 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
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
                    className="h-10 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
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
                    onChange={(e) =>
                      setTargetArrivalPct(Number(e.target.value))
                    }
                    className="h-10 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
                  >
                    <option value={10}>10% (Tight)</option>
                    <option value={15}>15% (Balanced)</option>
                    <option value={20}>20% (Recommended)</option>
                    <option value={25}>25% (Cautious)</option>
                    <option value={30}>30% (Remote site)</option>
                  </select>
                </div>
              </div>

              {/* Public Charging Network Overrides */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Override Public Rapid Charging Rate
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-emerald-300">
                    <input
                      type="checkbox"
                      checked={usePublicAverage}
                      onChange={(e) =>
                        handleTogglePublicAverage(e.target.checked)
                      }
                      className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-emerald-400"
                    />
                    <span>
                      Use UK public charger average (
                      {UK_RAPID_CHARGER_AVERAGE_PENCE}p/kWh)
                    </span>
                  </label>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  {UK_CHARGING_NETWORKS.map((net) => {
                    const active = selectedNetworkId === net.id;
                    return (
                      <button
                        key={net.id}
                        type="button"
                        onClick={() => handleSelectNetwork(net.id)}
                        className={`cursor-pointer rounded-xl border p-2.5 text-left transition ${
                          active
                            ? "border-emerald-400 bg-emerald-500/15 text-white"
                            : "border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700"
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
                        <div className="mt-0.5 text-xs font-semibold">
                          {net.id === "custom" && usePublicAverage
                            ? "UK Rapid Avg"
                            : net.shortName}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedNetworkId === "custom" && (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                    <div className="flex items-center gap-3">
                      <label className="text-xs text-slate-300">
                        {selectedHub
                          ? `${selectedHub.name} Est. Rate (p/kWh):`
                          : "Custom Rapid Rate (p/kWh):"}
                      </label>
                      <input
                        type="number"
                        min={10}
                        max={150}
                        value={customRapidPence}
                        onChange={(e) => {
                          const val = Math.max(1, Number(e.target.value));
                          setCustomRapidPence(val);
                          setSelectedHubId(null);
                          if (val !== UK_RAPID_CHARGER_AVERAGE_PENCE) {
                            setUsePublicAverage(false);
                          }
                        }}
                        className="h-8 w-20 rounded-lg border border-slate-700 bg-slate-950 px-2 text-sm font-semibold text-white"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Loading State while Auto-Hydrating Route from URL */}
      {isRouting && !resolvedRoute && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 text-center text-sm text-cyan-300">
          Mapping UK route and scanning rapid chargers...
        </div>
      )}

      {/* Interactive Route Map (Appears right below Route & Load once calculated) */}
      {resolvedRoute && (
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
            <span>
              📍 <strong>{resolvedRoute.origin.label}</strong> →{" "}
              <strong>{resolvedRoute.destination.label}</strong>
            </span>
            <span className="font-semibold text-emerald-300">
              {resolvedRoute.distanceMiles} road miles • ~
              {formatDuration(resolvedRoute.durationMinutes)} solo drive time
            </span>
          </div>

          <RouteMap
            route={resolvedRoute}
            hubs={suggestedHubs}
            selectedHubId={selectedHubId}
            onSelectHub={handleSelectHubRate}
          />
        </div>
      )}

      {/* Real UK Rapid Charger Suggestions Near First Stop Window */}
      {needsStopWithRoute && targetStopMile !== null && (
        <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/95 p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white">
                ⚡ Real UK Rapid Hubs Around Mile {targetStopMile}
              </h2>
              <p className="text-xs text-slate-400">
                50 kW+ DC rapid chargers near your first charge stop window —
                select a hub below (or click its map pin) to apply its rate.
              </p>
            </div>
            {isLoadingHubs && (
              <span className="text-xs font-medium text-cyan-300">
                Scanning UK rapid chargers...
              </span>
            )}
          </div>

          {!isLoadingHubs && suggestedHubs.length === 0 ? (
            <p className="text-xs text-slate-400">
              No 50 kW+ hubs returned within 8 miles of mile {targetStopMile}.
              Try checking Zapmap or Electroverse along your corridor.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {suggestedHubs.map((hub) => {
                const isHubSelected = selectedHubId === hub.id;
                return (
                  <div
                    key={hub.id}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                      isHubSelected
                        ? "border-emerald-400 bg-emerald-500/10"
                        : "border-slate-800 bg-slate-950/90"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-xs font-bold text-cyan-300">
                          {hub.maxPowerKw} kW DC
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {hub.distanceMiles} mi off-route
                        </span>
                      </div>

                      <div className="mt-2 line-clamp-1 text-sm font-bold text-white">
                        {hub.name}
                      </div>

                      <div className="mt-0.5 text-xs text-slate-400">
                        {hub.operator}
                        {hub.town ? ` • ${hub.town}` : ""}
                        {hub.postcode ? ` (${hub.postcode})` : ""}
                      </div>

                      {isTowingScenario && hub.caravanNote && (
                        <p className="mt-2 rounded bg-amber-500/10 px-2 py-1 text-[11px] text-amber-200">
                          🏕️ {hub.caravanNote}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2.5">
                      <span className="text-[11px] text-slate-500">
                        {hub.totalPoints} connector
                        {hub.totalPoints === 1 ? "" : "s"}
                      </span>

                      {hub.estimatedRatePence !== null && (
                        <button
                          type="button"
                          onClick={() => handleSelectHubRate(hub)}
                          className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-semibold transition ${
                            isHubSelected
                              ? "border-emerald-400 bg-emerald-500 text-black"
                              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                          }`}
                        >
                          {isHubSelected
                            ? `✓ Using ~${hub.estimatedRatePence}p/kWh`
                            : `Use ~${hub.estimatedRatePence}p/kWh`}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Journey Results Section (Shown once route is resolved or manual settings opened) */}
      {hasActivatedTrip && (!isRouting || resolvedRoute) && (
        <div className="rounded-2xl bg-gradient-to-r from-cyan-600/20 to-green-600/20 p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold text-white">
                Journey &amp; Charging Breakdown
              </h2>
              <p className="text-sm text-slate-300">
                {resolvedRoute
                  ? `${resolvedRoute.origin.label} → ${resolvedRoute.destination.label} (${journeyDistance} miles)`
                  : `${journeyDistance} miles`}{" "}
                • {SCENARIO_OPTIONS.find((s) => s.id === scenario)?.label}
                {isTowingScenario
                  ? ` (${towedWeightKg.toLocaleString()} kg)`
                  : ""}{" "}
                • Public rapid rate: {activeRapidPence}p/kWh (
                {activeNetworkLabel})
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
                      {res.vehicle.make} {res.vehicle.model}{" "}
                      {res.vehicle.variant}
                    </h3>
                    <div className="flex items-center gap-2">
                      {res.towWarning && (
                        <span className="rounded-full border border-red-500/40 bg-red-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-red-200">
                          ⚠️ Over Tow Limit
                        </span>
                      )}
                      {isWinner && (
                        <span className="rounded-full bg-amber-500/20 px-2.5 py-1 text-xs font-semibold text-amber-300">
                          Journey Winner
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>
                      Efficiency:{" "}
                      <strong>{res.journeyEfficiency.toFixed(2)} mi/kWh</strong>
                    </span>
                    <span>•</span>
                    <span
                      className={
                        res.isCommunitySourced
                          ? "text-emerald-300"
                          : "text-slate-400"
                      }
                    >
                      {res.dataSourceLabel}
                    </span>
                  </div>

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
                      <div className="text-xs text-slate-400">
                        Effective Range
                      </div>
                      <div className="mt-0.5 text-lg font-bold text-white">
                        {res.effectiveRange} mi
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">
                        Total Trip Cost
                      </div>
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
                      <span className="text-slate-400">
                        Total Energy Consumed
                      </span>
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
                            Public Rapid Top-Up ({res.topUpKwh.toFixed(0)} kWh @{" "}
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
                              ~{res.estimatedChargeMins} mins{" "}
                              {res.usedRealChargeCurve &&
                              res.vehicle.charging10to80Mins
                                ? `(${res.vehicle.charging10to80Mins}m 10–80% curve)`
                                : `(${res.vehicle.dcCharge} kW peak)`}
                            </span>
                          </li>
                        )}
                      </>
                    )}
                  </ul>

                  {isTowingScenario && (
                    <div className="mt-4 space-y-2">
                      <p className="rounded-lg bg-slate-950/70 p-2.5 text-xs text-slate-400">
                        💡 <strong>Towing Tip:</strong> Most UK motorway rapid
                        bays require unhitching a {towedWeightKg.toLocaleString()}{" "}
                        kg rig unless using a drive-through hub (e.g. select
                        Gridserve forecourts or Tesla V4 sites).
                      </p>

                      {res.vehicle.v2lCapable && (
                        <p className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-2.5 text-xs text-cyan-200">
                          ⚡ <strong>Off-Grid V2L Ready:</strong>{" "}
                          {res.vehicle.make} {res.vehicle.model} supports
                          Vehicle-to-Load (3-pin power), letting you run
                          caravan appliances or kettles at off-grid / CL sites
                          without electric hook-up.
                        </p>
                      )}
                    </div>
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
                      {SCENARIO_OPTIONS.find(
                        (s) => s.id === scenario
                      )?.label.toLowerCase()}{" "}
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
                      View Full Vehicle Specs &amp; Community Logs →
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
                    •{" "}
                    <strong className="text-slate-300">
                      {journeyDistance} miles
                    </strong>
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
      )}
    </div>
  );
}
