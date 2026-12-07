"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Vehicle } from "@/app/types/vehicle";
import { tariffs, TariffName } from "../lib/tariffs";
import TariffCard from "../components/TariffCard";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import {
  EfficiencyScenario,
  EfficiencyWeather,
  VehicleEfficiencySummary,
} from "@/app/lib/efficiency";
import { submitEfficiencyAction } from "@/app/actions/efficiency";
import { getUserGarageAction } from "@/app/actions/garage";

type CalculatorClientProps = {
  vehicles: Vehicle[];
  efficiencySummaries?: Record<string, VehicleEfficiencySummary>;
};

const SCENARIO_OPTIONS: { value: EfficiencyScenario; label: string }[] = [
  { value: "solo", label: "Solo Driving" },
  { value: "caravan", label: "Towing Caravan" },
  { value: "trailer", label: "Towing Trailer" },
  { value: "roof_box", label: "Roof Box / Rack" },
];

const WEATHER_OPTIONS: { value: EfficiencyWeather; label: string }[] = [
  { value: "mild", label: "Mild & Dry (12°C+)" },
  { value: "cold", label: "Cold / Winter (<7°C)" },
  { value: "wet_windy", label: "Wet & Windy" },
];

const MILEAGE_PRESETS = [6000, 9000, 12000, 18000];

const PUBLIC_RATE_PRESETS = [
  { label: "Tesla / Off-Peak", rate: 48 },
  { label: "Supermarket", rate: 65 },
  { label: "Motorway Rapid", rate: 79 },
];

function CalculatorInner({
  vehicles,
  efficiencySummaries = {},
}: CalculatorClientProps) {
  const searchParams = useSearchParams();
  const initialSlug = searchParams.get("vehicle");

  const defaultVehicle =
    vehicles.find((v) => v.slug === initialSlug) ??
    vehicles.find((v) => v.slug === "byd-dolphin-comfort") ??
    vehicles[0];

  const [selectedManufacturer, setSelectedManufacturer] = useState(
    defaultVehicle?.make ?? "BYD"
  );

  const [selectedVehicleSlug, setSelectedVehicleSlug] = useState(
    defaultVehicle?.slug ?? ""
  );

  const [garageApplied, setGarageApplied] = useState(false);

  useEffect(() => {
    if (!initialSlug) return;
    const matched = vehicles.find((v) => v.slug === initialSlug);
    if (matched) {
      setSelectedManufacturer(matched.make);
      setSelectedVehicleSlug(matched.slug);
    }
  }, [initialSlug, vehicles]);

  const vehicle =
    vehicles.find((v) => v.slug === selectedVehicleSlug) ?? defaultVehicle;

  const manufacturers = [...new Set(vehicles.map((v) => v.make))].sort();

  const manufacturerVehicles = vehicles
    .filter((v) => v.make === selectedManufacturer)
    .sort((a, b) =>
      `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
    );

  const updateUrlParam = (slug: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("vehicle", slug);
    window.history.replaceState(null, "", url.toString());
  };

  const handleManufacturerChange = (newMake: string) => {
    setSelectedManufacturer(newMake);
    const firstForMake = vehicles
      .filter((v) => v.make === newMake)
      .sort((a, b) =>
        `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
      )[0];

    if (firstForMake) {
      setSelectedVehicleSlug(firstForMake.slug);
      setUseCustomEfficiency(false);
      updateUrlParam(firstForMake.slug);
    }
  };

  const handleVehicleChange = (newSlug: string) => {
    setSelectedVehicleSlug(newSlug);
    setUseCustomEfficiency(false);
    updateUrlParam(newSlug);
  };

  const [annualMiles, setAnnualMiles] = useState("9000");
  const [publicRate, setPublicRate] = useState(79);
  const [homePercentage, setHomePercentage] = useState(90);
  const [overnightPercentage, setOvernightPercentage] = useState(90);

  const [selectedTariff, setSelectedTariff] =
    useState<TariffName>("E.ON Next Drive");
  const [customDayRate, setCustomDayRate] = useState(31);
  const [customNightRate, setCustomNightRate] = useState(7);

  // Custom efficiency & community contribution state
  const [useCustomEfficiency, setUseCustomEfficiency] = useState(false);
  const [customEfficiency, setCustomEfficiency] = useState("4");
  const [submitMeta, setSubmitMeta] = useState<{
    authenticated?: boolean;
    potentialPoints?: number;
  } | null>(null);
  const [scenario, setScenario] = useState<EfficiencyScenario>("solo");
  const [towedWeightKg, setTowedWeightKg] = useState("");
  const [weather, setWeather] = useState<EfficiencyWeather>("mild");
  const [distanceMiles, setDistanceMiles] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [efficiencyShared, setEfficiencyShared] = useState(false);

  // Hydrate saved user garage defaults on mount
  useEffect(() => {
    let active = true;

    getUserGarageAction().then(({ garage }) => {
      if (!active || !garage) return;

      if (!initialSlug && garage.primaryVehicleSlug) {
        const savedCar = vehicles.find(
          (v) => v.slug === garage.primaryVehicleSlug
        );
        if (savedCar) {
          setSelectedManufacturer(savedCar.make);
          setSelectedVehicleSlug(savedCar.slug);
        }
      }

      if (garage.homeTariffId) {
        const tariffKeys = Object.keys(tariffs) as TariffName[];
        const normalizedId = garage.homeTariffId
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");

        const matchedTariff = tariffKeys.find(
          (key) =>
            key === garage.homeTariffId ||
            key.toLowerCase().replace(/[^a-z0-9]/g, "") === normalizedId
        );

        if (matchedTariff) {
          setSelectedTariff(matchedTariff);
          if (
            matchedTariff === "Custom" &&
            garage.customHomePence !== null &&
            garage.customHomePence !== undefined
          ) {
            setCustomNightRate(garage.customHomePence);
          }
        }
      }

      if (garage.defaultScenario) {
        setScenario(garage.defaultScenario);
      }

      if (garage.towedWeightKg && garage.towedWeightKg > 0) {
        setTowedWeightKg(String(garage.towedWeightKg));
      }

      setGarageApplied(true);
    });

    return () => {
      active = false;
    };
  }, [initialSlug, vehicles]);

  useEffect(() => {
    setEfficiencyShared(false);
    setSubmitError(null);
  }, [
    selectedVehicleSlug,
    customEfficiency,
    scenario,
    towedWeightKg,
    weather,
    distanceMiles,
  ]);

  if (!vehicle) {
    return null;
  }

  const communitySummary = efficiencySummaries[vehicle.slug];
  const communityDisplayAvg =
    communitySummary?.soloAverage ?? communitySummary?.overallAverage ?? null;

  const tariff = tariffs[selectedTariff];

  const dayRate =
    selectedTariff === "Custom" ? customDayRate : tariff.dayRate;
  const nightRate =
    selectedTariff === "Custom" ? customNightRate : tariff.nightRate;

  const effectiveEfficiency = useCustomEfficiency
    ? Math.max(0.1, Number(customEfficiency) || 4)
    : (vehicle.efficiency ?? 4);

  const isTowingScenario = scenario === "caravan" || scenario === "trailer";

  const applyCommunityEfficiency = (avg: number) => {
    setUseCustomEfficiency(true);
    setCustomEfficiency(avg.toFixed(1));
  };

  const handleToggleCustomEfficiency = (checked: boolean) => {
    setUseCustomEfficiency(checked);
    if (checked) {
      const seedValue = communityDisplayAvg ?? vehicle.efficiency ?? 4;
      setCustomEfficiency(seedValue.toFixed(1));
    }
  };

  const submitEfficiency = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    const result = await submitEfficiencyAction({
      vehicleSlug: vehicle.slug,
      efficiency: effectiveEfficiency,
      scenario,
      towedWeightKg:
        isTowingScenario && towedWeightKg ? Number(towedWeightKg) : null,
      weather,
      distanceMiles: distanceMiles ? Number(distanceMiles) : null,
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error ?? "Unable to save efficiency data.");
      return;
    }

    setEfficiencyShared(true);
    setSubmitMeta({
      authenticated: result.authenticated,
      potentialPoints: result.potentialPoints,
    });
  };

  const miles = Math.max(0, Number(annualMiles) || 0);
  const annualKWh = miles / effectiveEfficiency;
  const homeKWh = annualKWh * (homePercentage / 100);
  const publicKWh = annualKWh - homeKWh;
  const overnightKWh = homeKWh * (overnightPercentage / 100);
  const daytimeKWh = homeKWh - overnightKWh;

  const overnightCost = overnightKWh * (nightRate / 100);
  const daytimeCost = daytimeKWh * (dayRate / 100);
  const publicCost = publicKWh * (publicRate / 100);
  const annualCost = overnightCost + daytimeCost + publicCost;
  const monthlyCost = annualCost / 12;

  const costPerMile = miles > 0 ? annualCost / miles : 0;
  const petrolEquivalent = (miles / 45) * 4.546 * 1.42;
  const annualSaving = petrolEquivalent - annualCost;

  const rankedTariffs = Object.entries(tariffs)
    .filter(([name]) => name !== "Custom")
    .map(([name, t]) => {
      const estAnnual =
        overnightKWh * (t.nightRate / 100) +
        daytimeKWh * (t.dayRate / 100) +
        publicKWh * (publicRate / 100);

      return {
        name: name as TariffName,
        tariff: t,
        estAnnual,
      };
    })
    .sort((a, b) => a.estAnnual - b.estAnnual);

  const bestTariff = rankedTariffs[0];
  const bestTariffName = bestTariff.name;
  const bestTariffData = bestTariff.tariff;
  const tariffSaving = Math.max(0, annualCost - bestTariff.estAnnual);

  const overnightShare = (homePercentage * overnightPercentage) / 100;
  const daytimeShare = homePercentage - overnightShare;
  const publicShare = 100 - homePercentage;

  return (
    <SiteLayout>
      <div className="space-y-12">
        <div className="mb-8">
          <h1 className="mb-4 text-5xl font-bold">
            Know Exactly What Your EV Costs To Run
          </h1>

          <p className="max-w-3xl text-slate-400">
            Compare UK EV charging tariffs against your real home and public
            charging split, estimate annual costs and see how much you could
            save compared with petrol.
          </p>
        </div>

        {/* Calculator */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
          <div className="grid items-start gap-8 lg:grid-cols-2">
            {/* Left Column: Vehicle Selection + Vehicle Baseline + Tariff Card */}
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Manufacturer
                  </label>
                  <select
                    value={selectedManufacturer}
                    onChange={(e) => handleManufacturerChange(e.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-white"
                  >
                    {manufacturers.map((make) => (
                      <option key={make} value={make}>
                        {make}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Model & Variant
                  </label>
                  <select
                    value={selectedVehicleSlug}
                    onChange={(e) => handleVehicleChange(e.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-white"
                  >
                    {manufacturerVehicles.map((v) => (
                      <option key={v.slug} value={v.slug}>
                        {v.model} {v.variant}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-300">
                      Vehicle Baseline
                    </span>
                    {garageApplied && (
                      <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                        🚙 Garage defaults loaded
                      </span>
                    )}
                  </div>

                  {communityDisplayAvg !== null && (
                    <button
                      type="button"
                      onClick={() =>
                        applyCommunityEfficiency(communityDisplayAvg)
                      }
                      className="cursor-pointer rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                    >
                      Community Real-World: {communityDisplayAvg.toFixed(2)}{" "}
                      mi/kWh ({communitySummary.validSubmissions}{" "}
                      {communitySummary.validSubmissions === 1 ? "log" : "logs"})
                      — Apply
                    </button>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-3 gap-3 text-sm sm:grid-cols-5">
                  <div>
                    <div className="text-slate-500">Efficiency</div>
                    <div className="font-medium">
                      {effectiveEfficiency.toFixed(1)} mi/kWh
                    </div>
                    {useCustomEfficiency && (
                      <span className="mt-1 inline-flex rounded-full bg-cyan-500/10 px-2 py-0.5 text-xs text-cyan-400">
                        Custom
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="text-slate-500">Battery</div>
                    <div className="font-medium">
                      {vehicle.batterySize ?? "N/A"} kWh
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-500">Range</div>
                    <div className="font-medium">
                      {vehicle.rangeReal ?? "N/A"} mi
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-500">Towing</div>
                    <div className="font-medium">
                      {vehicle.towLimit !== null
                        ? `${vehicle.towLimit}kg`
                        : "N/A"}
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-500">Power</div>
                    <div className="font-medium">
                      {vehicle.powerBhp ?? "N/A"} bhp
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-slate-900 p-4">
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={useCustomEfficiency}
                      onChange={(e) =>
                        handleToggleCustomEfficiency(e.target.checked)
                      }
                      className="h-4 w-4 rounded border-slate-600 bg-slate-900"
                    />
                    <span className="font-medium">
                      Use real-world / custom efficiency
                    </span>
                  </label>

                  {useCustomEfficiency && (
                    <div className="mt-4 space-y-4">
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          step="0.1"
                          min="0.5"
                          max="8.0"
                          value={customEfficiency}
                          onChange={(e) => setCustomEfficiency(e.target.value)}
                          className="w-28 rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
                        />
                        <span className="text-sm text-slate-400">mi/kWh</span>
                      </div>

                      <div className="border-t border-slate-800 pt-4">
                        {!efficiencyShared ? (
                          <div className="space-y-4">
                            <div>
                              <div className="font-medium">
                                Share this result with the GridMiles community?
                              </div>
                              <p className="mt-1 text-sm text-slate-400">
                                Tag your conditions so other UK drivers can see
                                realistic solo, winter and towing figures.
                              </p>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                              <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                  Driving Scenario
                                </label>
                                <select
                                  value={scenario}
                                  onChange={(e) =>
                                    setScenario(
                                      e.target.value as EfficiencyScenario
                                    )
                                  }
                                  className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                                >
                                  {SCENARIO_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                  Weather Conditions
                                </label>
                                <select
                                  value={weather}
                                  onChange={(e) =>
                                    setWeather(
                                      e.target.value as EfficiencyWeather
                                    )
                                  }
                                  className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                                >
                                  {WEATHER_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {isTowingScenario && (
                                <div>
                                  <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                    Towed Weight (kg, optional)
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    max="3500"
                                    placeholder="e.g. 1450"
                                    value={towedWeightKg}
                                    onChange={(e) =>
                                      setTowedWeightKg(e.target.value)
                                    }
                                    className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                                  />
                                </div>
                              )}

                              <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                  Sample Distance (miles, optional)
                                </label>
                                <input
                                  type="number"
                                  min="1"
                                  max="2000"
                                  placeholder="e.g. 120"
                                  value={distanceMiles}
                                  onChange={(e) =>
                                    setDistanceMiles(e.target.value)
                                  }
                                  className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                                />
                              </div>
                            </div>

                            {submitError && (
                              <p className="text-xs text-red-400">
                                {submitError}
                              </p>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <span className="text-xs text-slate-500">
                                Anonymous contribution — no personal data stored.
                              </span>

                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={submitEfficiency}
                                className="cursor-pointer rounded-xl bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition duration-200 hover:bg-cyan-500 hover:shadow-lg hover:shadow-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isSubmitting
                                  ? "Sharing..."
                                  : "Share My Efficiency"}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-medium text-amber-300">
                                ⏳ Submitted for Verification
                              </span>
                              {submitMeta?.authenticated &&
                                submitMeta.potentialPoints && (
                                  <span className="rounded-full border border-cyan-500/30 bg-cyan-500/15 px-2.5 py-0.5 text-xs font-semibold text-cyan-300">
                                    ⚡ +{submitMeta.potentialPoints} pts pending approval
                                  </span>
                                )}
                            </div>

                            <p className="mt-2 text-sm text-slate-300">
                              <strong>
                                {vehicle.make} {vehicle.model} {vehicle.variant}
                              </strong>{" "}
                              efficiency logged at{" "}
                              <strong>
                                {effectiveEfficiency.toFixed(1)} mi/kWh
                              </strong>{" "}
                              (
                              {
                                SCENARIO_OPTIONS.find(
                                  (s) => s.value === scenario
                                )?.label
                              }
                              {isTowingScenario && towedWeightKg
                                ? ` • ${towedWeightKg} kg`
                                : ""}
                              ).
                            </p>

                            <p className="mt-2 text-xs text-slate-400">
                              All community logs are reviewed before going live to
                              protect dataset accuracy.{" "}
                              {submitMeta?.authenticated ? (
                                <Link
                                  href="/account"
                                  className="text-cyan-400 underline hover:text-cyan-300"
                                >
                                  Track status in your Member Hub →
                                </Link>
                              ) : (
                                <Link
                                  href="/login?next=/calculator"
                                  className="text-cyan-400 underline hover:text-cyan-300"
                                >
                                  Sign in next time to earn GridMiles points →
                                </Link>
                              )}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                  <Link
                    href={`/vehicles/${vehicle.slug}`}
                    className="text-cyan-400 hover:text-cyan-300"
                  >
                    View Full Vehicle Profile →
                  </Link>
                  <Link
                    href={`/compare?vehicle=${vehicle.slug}`}
                    className="text-slate-400 hover:text-white"
                  >
                    Compare This EV →
                  </Link>
                </div>
              </div>

              {/* Tariff Selector nested cleanly beneath Vehicle Baseline */}
              <TariffCard
                selectedTariff={selectedTariff}
                setSelectedTariff={setSelectedTariff}
                customDayRate={customDayRate}
                setCustomDayRate={setCustomDayRate}
                customNightRate={customNightRate}
                setCustomNightRate={setCustomNightRate}
              />
            </div>

            {/* Right Column: Mileage, Public Rate & Charging Split Sliders */}
            <div className="space-y-6">
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-medium">Annual Mileage</label>
                  <div className="flex flex-wrap gap-1.5">
                    {MILEAGE_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAnnualMiles(String(preset))}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs transition ${
                          Number(annualMiles) === preset
                            ? "bg-cyan-600 text-white"
                            : "bg-slate-800 text-slate-400 hover:text-white"
                        }`}
                      >
                        {preset.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                <input
                  type="number"
                  min="0"
                  value={annualMiles}
                  onChange={(e) => setAnnualMiles(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-white"
                />
              </div>

              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-medium">
                    Public Charging Cost (p/kWh)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {PUBLIC_RATE_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setPublicRate(preset.rate)}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs transition ${
                          publicRate === preset.rate
                            ? "bg-cyan-600 text-white"
                            : "bg-slate-800 text-slate-400 hover:text-white"
                        }`}
                      >
                        {preset.label} ({preset.rate}p)
                      </button>
                    ))}
                  </div>
                </div>

                <input
                  type="number"
                  min="0"
                  value={publicRate}
                  onChange={(e) => setPublicRate(Number(e.target.value))}
                  className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-white"
                />
              </div>

              {/* Charging Mix Sliders Card */}
              <div className="space-y-6 rounded-xl border border-slate-800 bg-slate-950 p-5">
                <div className="text-sm font-medium text-slate-300">
                  Your Charging Mix
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-sm text-slate-300">
                      Percentage Charged At Home
                    </label>
                    <span className="text-sm font-semibold text-cyan-400">
                      {homePercentage}% Home / {100 - homePercentage}% Public
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={homePercentage}
                    onChange={(e) => setHomePercentage(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />

                  <div className="mt-1.5 flex justify-between text-xs text-slate-500">
                    <span>0% (Public only)</span>
                    <span>50/50 split</span>
                    <span>100% (Home only)</span>
                  </div>
                </div>

                <div
                  className={`border-t border-slate-800/80 pt-5 ${
                    homePercentage === 0 ? "opacity-50" : ""
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-sm text-slate-300">
                      Of Home Charging, How Much Is Overnight?
                    </label>
                    <span className="text-sm font-semibold text-amber-400">
                      {overnightPercentage}% Off-Peak
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="100"
                    disabled={homePercentage === 0}
                    value={overnightPercentage}
                    onChange={(e) =>
                      setOvernightPercentage(Number(e.target.value))
                    }
                    className="w-full accent-amber-500 disabled:cursor-not-allowed"
                  />

                  <div className="mt-1.5 flex justify-between text-xs text-slate-500">
                    <span>0% (All daytime)</span>
                    <span>50%</span>
                    <span>100% (Scheduled overnight)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Headline Results */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-green-500/25 bg-green-500/10 p-6">
            <div className="text-sm text-green-300">Annual EV Cost</div>
            <div className="mt-2 text-4xl font-bold text-green-400">
              £{annualCost.toFixed(0)}
            </div>
            <div className="mt-1 text-xs text-green-300/80">
              ~£{monthlyCost.toFixed(0)} / month
            </div>
          </div>

          <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-6">
            <div className="text-sm text-cyan-300">Cost Per Mile</div>
            <div className="mt-2 text-4xl font-bold text-cyan-400">
              {(costPerMile * 100).toFixed(1)}p
            </div>
            <div className="mt-1 text-xs text-cyan-300/80">
              vs ~14.3p/mi petrol
            </div>
          </div>

          <div className="rounded-2xl border border-orange-500/25 bg-orange-500/10 p-6">
            <div className="text-sm text-orange-300">Petrol Equivalent</div>
            <div className="mt-2 text-4xl font-bold text-orange-400">
              £{petrolEquivalent.toFixed(0)}
            </div>
            <div className="mt-1 text-xs text-orange-300/80">
              At 45 mpg & £1.42/L
            </div>
          </div>

          <div className="rounded-2xl border border-purple-500/25 bg-purple-500/10 p-6">
            <div className="text-sm text-purple-300">
              {annualSaving >= 0 ? "Annual Saving" : "Annual Difference"}
            </div>
            <div className="mt-2 text-4xl font-bold text-purple-400">
              {annualSaving >= 0
                ? `£${annualSaving.toFixed(0)}`
                : `-£${Math.abs(annualSaving).toFixed(0)}`}
            </div>
            <div className="mt-1 text-xs text-purple-300/80">
              {annualSaving >= 0
                ? `£${(annualSaving / 12).toFixed(0)}/mo saved vs petrol`
                : "Try shifting more charging off-peak"}
            </div>
          </div>
        </div>

        {/* Cost Split & Energy Profile */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="text-sm text-slate-400">Home Charging Cost</div>
            <div className="mt-2 text-3xl font-bold">
              £{(overnightCost + daytimeCost).toFixed(0)}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              £{overnightCost.toFixed(0)} overnight ({nightRate}p) + £
              {daytimeCost.toFixed(0)} daytime ({dayRate}p)
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="text-sm text-slate-400">Public Charging Cost</div>
            <div className="mt-2 text-3xl font-bold">
              £{publicCost.toFixed(0)}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {Math.round(publicKWh).toLocaleString()} kWh at {publicRate}p/kWh
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm text-slate-400">Energy Mix Breakdown</div>
            <div className="text-xs text-slate-500">
              {Math.round(annualKWh).toLocaleString()} kWh total annual energy
            </div>
          </div>

          {/* Visual Stacked Bar */}
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
            {overnightShare > 0 && (
              <div
                className="bg-cyan-400 transition-all"
                style={{ width: `${overnightShare}%` }}
                title={`Overnight: ${overnightShare.toFixed(0)}%`}
              />
            )}
            {daytimeShare > 0 && (
              <div
                className="bg-amber-400 transition-all"
                style={{ width: `${daytimeShare}%` }}
                title={`Daytime: ${daytimeShare.toFixed(0)}%`}
              />
            )}
            {publicShare > 0 && (
              <div
                className="bg-purple-400 transition-all"
                style={{ width: `${publicShare}%` }}
                title={`Public: ${publicShare.toFixed(0)}%`}
              />
            )}
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-4">
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Overnight Home
              </div>
              <div className="mt-1 text-3xl font-bold text-cyan-400">
                {overnightShare.toFixed(0)}%
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Daytime Home
              </div>
              <div className="mt-1 text-3xl font-bold text-amber-400">
                {daytimeShare.toFixed(0)}%
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Public Rapid
              </div>
              <div className="mt-1 text-3xl font-bold text-purple-400">
                {publicShare.toFixed(0)}%
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Annual Usage
              </div>
              <div className="mt-1 text-3xl font-bold text-white">
                {Math.round(annualKWh).toLocaleString()}
              </div>
              <div className="text-xs text-slate-500">kWh</div>
            </div>
          </div>
        </div>

        {/* Best Tariff Recommendation for This Exact Profile */}
        <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="text-sm text-cyan-300">
                Best UK Tariff For Your Charging Profile
              </div>

              <div className="mt-2 text-3xl font-bold text-cyan-400">
                {bestTariffName}
              </div>

              <div className="mt-1 text-slate-300">
                {bestTariffData.nightRate}p/kWh off-peak •{" "}
                {bestTariffData.dayRate}p/kWh daytime • Est. £
                {bestTariff.estAnnual.toFixed(0)}/yr total
              </div>

              <p className="mt-3 max-w-2xl text-sm text-slate-400">
                Calculated dynamically using your{" "}
                {overnightShare.toFixed(0)}% overnight /{" "}
                {daytimeShare.toFixed(0)}% daytime / {publicShare.toFixed(0)}%
                public charging split.
              </p>
            </div>

            <div className="lg:text-right">
              {selectedTariff === bestTariffName || tariffSaving < 1 ? (
                <div className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm font-medium text-green-300">
                  ✔ You&apos;re already on the lowest-cost tariff for this
                  charging mix.
                </div>
              ) : (
                <div>
                  <div className="text-4xl font-bold text-green-400">
                    Save £{tariffSaving.toFixed(0)}/yr
                  </div>
                  <div className="mt-1 text-xs text-green-300">
                    Compared with {selectedTariff}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTariff(bestTariffName)}
                    className="mt-3 cursor-pointer rounded-xl bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-500"
                  >
                    Switch Calculator to {bestTariffName}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Top 3 Tariffs Comparison Strip */}
          {rankedTariffs.length > 1 && (
            <div className="mt-6 border-t border-cyan-500/20 pt-5">
              <div className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">
                Top 3 Tariffs For Your Usage
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {rankedTariffs.slice(0, 3).map((item, idx) => {
                  const isCurrent = selectedTariff === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setSelectedTariff(item.name)}
                      className={`cursor-pointer rounded-xl border p-3.5 text-left transition ${
                        isCurrent
                          ? "border-cyan-400 bg-slate-900/90"
                          : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>#{idx + 1}</span>
                        <span>
                          {item.tariff.nightRate}p / {item.tariff.dayRate}p
                        </span>
                      </div>
                      <div className="mt-1 font-semibold text-white">
                        {item.name}
                      </div>
                      <div className="mt-1 text-sm font-bold text-emerald-400">
                        £{item.estAnnual.toFixed(0)}/yr
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}

export default function CalculatorClient({
  vehicles,
  efficiencySummaries,
}: CalculatorClientProps) {
  return (
    <Suspense fallback={null}>
      <CalculatorInner
        vehicles={vehicles}
        efficiencySummaries={efficiencySummaries}
      />
    </Suspense>
  );
}
