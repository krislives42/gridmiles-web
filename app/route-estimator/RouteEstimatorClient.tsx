"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Vehicle } from "@/app/types/vehicle";
import {
  EfficiencyScenario,
  EfficiencyWeather,
  VehicleEfficiencySummary,
} from "@/app/lib/efficiency";
import { tariffs } from "@/app/lib/tariffs";
import type { UserGarageProfile } from "@/app/actions/garage";
import RouteEstimator from "@/app/components/RouteEstimator";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";

type RouteEstimatorClientProps = {
  vehicles: Vehicle[];
  efficiencySummaries?: Record<string, VehicleEfficiencySummary>;
  initialGarage?: UserGarageProfile | null;
};

const VALID_SCENARIOS: EfficiencyScenario[] = [
  "solo",
  "caravan",
  "trailer",
  "roof_box",
];

const VALID_WEATHERS: EfficiencyWeather[] = ["mild", "cold", "wet_windy"];

const PREFERRED_TOW_SLUGS = [
  "kia-ev6-long-range-awd",
  "hyundai-ioniq-5-77kwh-awd",
  "tesla-model-y-long-range-awd",
];

function pickDefaultVehicle(
  sortedVehicles: Vehicle[],
  preferredSlug?: string
): Vehicle | undefined {
  if (preferredSlug) {
    const exact = sortedVehicles.find((v) => v.slug === preferredSlug);
    if (exact) return exact;
  }
  for (const slug of PREFERRED_TOW_SLUGS) {
    const match = sortedVehicles.find((v) => v.slug.startsWith(slug));
    if (match) return match;
  }
  return (
    sortedVehicles.find((v) => (v.towLimit ?? 0) >= 1500) ?? sortedVehicles[0]
  );
}

function RouteEstimatorInner({
  vehicles,
  efficiencySummaries = {},
  initialGarage = null,
}: RouteEstimatorClientProps) {
  const searchParams = useSearchParams();
  const paramVehicle = searchParams.get("vehicle");
  const paramFrom = searchParams.get("from") ?? "";
  const paramTo = searchParams.get("to") ?? "";
  const paramScenario = searchParams.get(
    "scenario"
  ) as EfficiencyScenario | null;
  const paramWeight = searchParams.get("weight");
  const paramMiles = searchParams.get("miles");
  const paramWeather = searchParams.get("weather") as EfficiencyWeather | null;

  const sortedVehicles = [...vehicles].sort((a, b) =>
    `${a.make} ${a.model} ${a.variant}`.localeCompare(
      `${b.make} ${b.model} ${b.variant}`
    )
  );

  const manufacturers = [...new Set(sortedVehicles.map((v) => v.make))].sort(
    (a, b) => a.localeCompare(b)
  );

  // Priority: 1) URL ?vehicle=  2) Saved Garage primaryVehicleSlug  3) Popular tow-rated EV
  const resolvedInitialSlug =
    paramVehicle ?? initialGarage?.primaryVehicleSlug ?? undefined;

  const initialVehicle = pickDefaultVehicle(sortedVehicles, resolvedInitialSlug);

  const [selectedMake, setSelectedMake] = useState(
    initialVehicle?.make ?? manufacturers[0] ?? ""
  );
  const [selectedSlug, setSelectedSlug] = useState(
    initialVehicle?.slug ?? ""
  );
  const [useCommunityData, setUseCommunityData] = useState(true);

  const initialScenario: EfficiencyScenario =
    paramScenario && VALID_SCENARIOS.includes(paramScenario)
      ? paramScenario
      : initialGarage?.defaultScenario &&
          VALID_SCENARIOS.includes(initialGarage.defaultScenario)
        ? initialGarage.defaultScenario
        : "solo";

  const initialWeather: EfficiencyWeather =
    paramWeather && VALID_WEATHERS.includes(paramWeather)
      ? paramWeather
      : "mild";

  const parsedMiles = paramMiles ? Number(paramMiles) : NaN;
  const initialDistance =
    Number.isFinite(parsedMiles) && parsedMiles >= 10 && parsedMiles <= 1200
      ? Math.round(parsedMiles)
      : 180;

  const parsedWeight = paramWeight ? Number(paramWeight) : NaN;
  const initialWeight =
    Number.isFinite(parsedWeight) && parsedWeight >= 0 && parsedWeight <= 3500
      ? Math.round(parsedWeight)
      : initialGarage &&
          initialGarage.towedWeightKg > 0 &&
          (initialScenario === "caravan" || initialScenario === "trailer")
        ? initialGarage.towedWeightKg
        : initialScenario === "caravan"
          ? 1450
          : initialScenario === "trailer"
            ? 750
            : 0;

  useEffect(() => {
    const match = pickDefaultVehicle(
      sortedVehicles,
      paramVehicle ?? initialGarage?.primaryVehicleSlug ?? undefined
    );
    if (match) {
      setSelectedMake(match.make);
      setSelectedSlug(match.slug);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramVehicle, initialGarage?.primaryVehicleSlug]);

  const activeVehicle =
    pickDefaultVehicle(sortedVehicles, selectedSlug) ?? sortedVehicles[0];

  if (!activeVehicle) {
    return null;
  }

  const displayModelYear = activeVehicle.year ?? new Date().getFullYear();

  const modelsForMake = sortedVehicles
    .filter((v) => v.make === selectedMake)
    .sort((a, b) =>
      `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
    );

  const syncUrlParams = (updates: {
    vehicle?: string;
    from?: string;
    to?: string;
    miles?: number;
    scenario?: EfficiencyScenario;
    weight?: number;
    weather?: EfficiencyWeather;
  }) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);

    if (updates.vehicle) url.searchParams.set("vehicle", updates.vehicle);

    if (updates.from !== undefined) {
      if (updates.from) url.searchParams.set("from", updates.from);
      else url.searchParams.delete("from");
    }

    if (updates.to !== undefined) {
      if (updates.to) url.searchParams.set("to", updates.to);
      else url.searchParams.delete("to");
    }

    if (updates.miles !== undefined)
      url.searchParams.set("miles", String(updates.miles));
    if (updates.scenario) url.searchParams.set("scenario", updates.scenario);

    if (updates.weight !== undefined) {
      if (updates.weight > 0) {
        url.searchParams.set("weight", String(updates.weight));
      } else {
        url.searchParams.delete("weight");
      }
    }

    if (updates.weather) url.searchParams.set("weather", updates.weather);

    window.history.replaceState(null, "", url.toString());
  };

  const handleMakeChange = (newMake: string) => {
    setSelectedMake(newMake);
    const firstModel = sortedVehicles
      .filter((v) => v.make === newMake)
      .sort((a, b) =>
        `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
      )[0];

    if (firstModel) {
      setSelectedSlug(firstModel.slug);
      syncUrlParams({ vehicle: firstModel.slug });
    }
  };

  const handleVehicleChange = (slug: string) => {
    setSelectedSlug(slug);
    syncUrlParams({ vehicle: slug });
  };

  const cheapestTariffEntry = Object.entries(tariffs)
    .filter(([name]) => name !== "Custom")
    .sort(([, a], [, b]) => a.nightRate - b.nightRate)[0];

  const [cheapestTariffName, cheapestTariff] = cheapestTariffEntry;

  let activeHomeTariffName: string = cheapestTariffName;
  let activeHomeRatePence: number = cheapestTariff.nightRate;

  if (initialGarage?.homeTariffId) {
    if (
      initialGarage.homeTariffId === "Custom" &&
      initialGarage.customHomePence !== null
    ) {
      activeHomeTariffName = "My Garage Custom Tariff";
      activeHomeRatePence = initialGarage.customHomePence;
    } else if (initialGarage.homeTariffId in tariffs) {
      const tariffKey = initialGarage.homeTariffId as keyof typeof tariffs;
      activeHomeTariffName = tariffKey;
      activeHomeRatePence = tariffs[tariffKey].nightRate;
    }
  }

  const summary = efficiencySummaries[activeVehicle.slug];
  const hasCommunityLogs = Boolean(summary && summary.validSubmissions > 0);
  const isUsingSavedGarage = Boolean(
    initialGarage &&
      !paramVehicle &&
      initialGarage.primaryVehicleSlug === activeVehicle.slug
  );

  return (
    <SiteLayout>
      <div className="space-y-10">
        {/* Header */}
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              UK EV Trip &amp; Towing Planner
            </span>
            {isUsingSavedGarage && (
              <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                🚙 Loaded from My Garage
                {initialGarage?.rigName ? ` • ${initialGarage.rigName}` : ""}
              </span>
            )}
          </div>
          <h1 className="mb-3 text-4xl font-bold sm:text-5xl">
            EV Route &amp; Caravan Towing Estimator
          </h1>
          <p className="max-w-3xl text-slate-400">
            Model real-world range, public rapid charging stops, and total trip
            costs across UK charging networks—including caravan weights,
            trailers, roof boxes, and winter weather.
          </p>
        </div>

        {/* Vehicle Picker Card */}
        <div className="rounded-2xl border border-cyan-500/40 bg-slate-900 p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-cyan-400">
              Select Your Electric Vehicle
            </span>

            <div className="flex flex-wrap items-center gap-4">
              {hasCommunityLogs && (
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-emerald-300">
                  <input
                    type="checkbox"
                    checked={useCommunityData}
                    onChange={(e) => setUseCommunityData(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-600 bg-slate-950"
                  />
                  <span>
                    Use community data ({summary?.validSubmissions} logs)
                  </span>
                </label>
              )}

              <Link
                href={`/compare?vehicle=${activeVehicle.slug}`}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500 hover:text-white"
              >
                Compare Against Another EV →
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs text-slate-400">
                Manufacturer
              </label>
              <select
                value={selectedMake}
                onChange={(e) => handleMakeChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
              >
                {manufacturers.map((make) => (
                  <option key={make} value={make}>
                    {make}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-slate-400">
                Model &amp; Variant
              </label>
              <select
                value={activeVehicle.slug}
                onChange={(e) => handleVehicleChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
              >
                {modelsForMake.map((vehicle) => (
                  <option key={vehicle.slug} value={vehicle.slug}>
                    {vehicle.model} {vehicle.variant}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-slate-800/80 pt-3.5 text-xs text-slate-400">
            <span className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 font-semibold text-cyan-300">
              MY {displayModelYear}
            </span>
            <span>•</span>
            <span>
              Battery:{" "}
              <strong className="text-slate-200">
                {activeVehicle.batterySize ?? "N/A"} kWh
              </strong>
            </span>
            <span>•</span>
            <span>
              Rapid DC:{" "}
              <strong className="text-slate-200">
                {activeVehicle.dcCharge ?? "N/A"} kW
                {activeVehicle.charging10to80Mins
                  ? ` (${activeVehicle.charging10to80Mins}m 10–80%)`
                  : ""}
              </strong>
            </span>
            <span>•</span>
            <span>
              Plated Tow Limit:{" "}
              <strong className="text-slate-200">
                {activeVehicle.towLimit
                  ? `${activeVehicle.towLimit.toLocaleString()} kg`
                  : "Not Rated"}
              </strong>
            </span>
            {activeVehicle.v2lCapable && (
              <>
                <span>•</span>
                <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 font-medium text-cyan-300">
                  ⚡ V2L Off-Grid Power
                </span>
              </>
            )}
            {activeVehicle.heatPumpStandard && (
              <>
                <span>•</span>
                <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-medium text-amber-300">
                  🌡️ Heat Pump Standard
                </span>
              </>
            )}
          </div>
        </div>

        {/* Shared Route & Towing Engine (Single-Vehicle Mode) */}
        <RouteEstimator
          key={`${activeVehicle.slug}-${initialScenario}-${initialWeight}-${activeHomeTariffName}`}
          vehicles={[activeVehicle]}
          catalogVehicles={vehicles}
          efficiencySummaries={efficiencySummaries}
          homeOffPeakRatePence={activeHomeRatePence}
          homeTariffName={activeHomeTariffName}
          useCommunityData={useCommunityData}
          initialFrom={paramFrom}
          initialTo={paramTo}
          initialDistance={initialDistance}
          initialScenario={initialScenario}
          initialTowedWeightKg={initialWeight}
          initialWeather={initialWeather}
          onParamsChange={(params) =>
            syncUrlParams({
              vehicle: activeVehicle.slug,
              from: params.from,
              to: params.to,
              miles: params.miles,
              scenario: params.scenario,
              weight: params.weight,
              weather: params.weather,
            })
          }
        />

        {/* Helpful Internal Links */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/guide/best-electric-cars-for-towing"
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-cyan-500/50"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Towing Guide
            </div>
            <div className="mt-1 text-lg font-bold text-white">
              Best Electric Cars for Towing in the UK →
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Compare braked towing capacities, noseweights, and real-world
              caravanning range across top UK EVs.
            </p>
          </Link>

          <Link
            href={`/calculator?vehicle=${activeVehicle.slug}`}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-emerald-500/50"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Annual Running Costs
            </div>
            <div className="mt-1 text-lg font-bold text-white">
              Calculate Home Charging Costs for {activeVehicle.make}{" "}
              {activeVehicle.model} →
            </div>
            <p className="mt-1 text-xs text-slate-400">
              See yearly savings on Intelligent Octopus Go, OVO Charge Anytime,
              and E.ON Next Drive.
            </p>
          </Link>
        </div>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}

export default function RouteEstimatorClient({
  vehicles,
  efficiencySummaries,
  initialGarage,
}: RouteEstimatorClientProps) {
  return (
    <Suspense fallback={null}>
      <RouteEstimatorInner
        vehicles={vehicles}
        efficiencySummaries={efficiencySummaries}
        initialGarage={initialGarage}
      />
    </Suspense>
  );
}
