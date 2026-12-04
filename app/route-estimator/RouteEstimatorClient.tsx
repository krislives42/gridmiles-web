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
import RouteEstimator from "@/app/components/RouteEstimator";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";

type RouteEstimatorClientProps = {
  vehicles: Vehicle[];
  efficiencySummaries?: Record<string, VehicleEfficiencySummary>;
};

const VALID_SCENARIOS: EfficiencyScenario[] = [
  "solo",
  "caravan",
  "trailer",
  "roof_box",
];

const VALID_WEATHERS: EfficiencyWeather[] = ["mild", "cold", "wet_windy"];

function RouteEstimatorInner({
  vehicles,
  efficiencySummaries = {},
}: RouteEstimatorClientProps) {
  const searchParams = useSearchParams();
  const paramVehicle = searchParams.get("vehicle");
  const paramScenario = searchParams.get("scenario") as EfficiencyScenario | null;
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

  const initialVehicle =
    sortedVehicles.find((v) => v.slug === paramVehicle) ?? sortedVehicles[0];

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
      : initialScenario === "caravan"
        ? 1450
        : initialScenario === "trailer"
          ? 750
          : 0;

  useEffect(() => {
    if (paramVehicle) {
      const match = sortedVehicles.find((v) => v.slug === paramVehicle);
      if (match) {
        setSelectedMake(match.make);
        setSelectedSlug(match.slug);
      }
    }
  }, [paramVehicle]);

  const activeVehicle =
    sortedVehicles.find((v) => v.slug === selectedSlug) ?? sortedVehicles[0];

  if (!activeVehicle) {
    return null;
  }

  const modelsForMake = sortedVehicles
    .filter((v) => v.make === selectedMake)
    .sort((a, b) =>
      `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
    );

  const syncUrlParams = (updates: {
    vehicle?: string;
    miles?: number;
    scenario?: EfficiencyScenario;
    weight?: number;
    weather?: EfficiencyWeather;
  }) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);

    if (updates.vehicle) url.searchParams.set("vehicle", updates.vehicle);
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

  const summary = efficiencySummaries[activeVehicle.slug];
  const hasCommunityLogs = Boolean(summary && summary.validSubmissions > 0);

  return (
    <SiteLayout>
      <div className="space-y-10">
        {/* Header */}
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
            <span>UK EV Trip & Towing Planner</span>
          </div>
          <h1 className="mb-3 text-4xl font-bold sm:text-5xl">
            EV Route & Caravan Towing Estimator
          </h1>
          <p className="max-w-3xl text-slate-400">
            Model real-world range, en-route rapid charging stops, and total
            trip costs across UK charging networks—including caravan weights,
            trailers, roof boxes, and winter weather.
          </p>
        </div>

        {/* Vehicle Picker Card */}
        <div className="rounded-2xl border border-cyan-500/40 bg-slate-900 p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-sm font-semibold text-cyan-400">
                Select Your Electric Vehicle
              </span>
              <p className="text-xs text-slate-400">
                Battery: {activeVehicle.batterySize ?? "N/A"} kWh • Max DC:{" "}
                {activeVehicle.dcCharge ?? "N/A"} kW • Plated Tow Limit:{" "}
                {activeVehicle.towLimit
                  ? `${activeVehicle.towLimit.toLocaleString()} kg`
                  : "Not Rated"}
              </p>
            </div>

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
                Model & Variant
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
        </div>

        {/* Shared Route & Towing Engine (Single-Vehicle Mode) */}
        <RouteEstimator
          key={activeVehicle.slug}
          vehicles={[activeVehicle]}
          efficiencySummaries={efficiencySummaries}
          homeOffPeakRatePence={cheapestTariff.nightRate}
          homeTariffName={cheapestTariffName}
          useCommunityData={useCommunityData}
          initialDistance={initialDistance}
          initialScenario={initialScenario}
          initialTowedWeightKg={initialWeight}
          initialWeather={initialWeather}
          onParamsChange={(params) =>
            syncUrlParams({
              vehicle: activeVehicle.slug,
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
}: RouteEstimatorClientProps) {
  return (
    <Suspense fallback={null}>
      <RouteEstimatorInner
        vehicles={vehicles}
        efficiencySummaries={efficiencySummaries}
      />
    </Suspense>
  );
}
