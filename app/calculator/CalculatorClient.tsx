"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Vehicle } from "@/app/types/vehicle";
import { tariffs, TariffName } from "../lib/tariffs";
import TariffCard from "../components/TariffCard";
import SiteFooter from "../components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { supabase } from "@/app/lib/supabase";

type CalculatorClientProps = {
  vehicles: Vehicle[];
};

function CalculatorInner({ vehicles }: CalculatorClientProps) {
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

  // Sync if URL query parameter changes after mount (e.g. client-side navigation)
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

  const handleManufacturerChange = (newMake: string) => {
    setSelectedManufacturer(newMake);
    const firstForMake = vehicles
      .filter((v) => v.make === newMake)
      .sort((a, b) =>
        `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
      )[0];

    if (firstForMake) {
      setSelectedVehicleSlug(firstForMake.slug);
      updateUrlParam(firstForMake.slug);
    }
  };

  const handleVehicleChange = (newSlug: string) => {
    setSelectedVehicleSlug(newSlug);
    updateUrlParam(newSlug);
  };

  const updateUrlParam = (slug: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("vehicle", slug);
    window.history.replaceState(null, "", url.toString());
  };

  const [annualMiles, setAnnualMiles] = useState("9000");
  const [publicRate, setPublicRate] = useState(79);
  const [homePercentage, setHomePercentage] = useState(90);
  const [overnightPercentage, setOvernightPercentage] = useState(90);

  const [selectedTariff, setSelectedTariff] =
    useState<TariffName>("E.ON Next Drive");
  const [customDayRate, setCustomDayRate] = useState(31);
  const [customNightRate, setCustomNightRate] = useState(7);

  const [useCustomEfficiency, setUseCustomEfficiency] = useState(false);
  const [customEfficiency, setCustomEfficiency] = useState("4");
  const [efficiencyShared, setEfficiencyShared] = useState(false);

  useEffect(() => {
    setEfficiencyShared(false);
  }, [selectedVehicleSlug, customEfficiency]);

  if (!vehicle) {
    return null;
  }

  const tariff = tariffs[selectedTariff];

  const dayRate =
    selectedTariff === "Custom" ? customDayRate : tariff.dayRate;
  const nightRate =
    selectedTariff === "Custom" ? customNightRate : tariff.nightRate;

  const effectiveEfficiency = useCustomEfficiency
    ? Math.max(0.1, Number(customEfficiency) || 4)
    : (vehicle.efficiency ?? 4);

  const submitEfficiency = async () => {
    const { error } = await supabase.from("efficiency_submissions").insert([
      {
        vehicle_slug: vehicle.slug,
        efficiency: effectiveEfficiency,
        share_enabled: true,
      },
    ]);

    if (!error) {
      setEfficiencyShared(true);
    }
  };

  const miles = Number(annualMiles) || 0;
  const annualKWh = miles / effectiveEfficiency;
  const homeKWh = annualKWh * (homePercentage / 100);
  const publicKWh = annualKWh - homeKWh;
  const overnightKWh = homeKWh * (overnightPercentage / 100);
  const daytimeKWh = homeKWh - overnightKWh;

  const overnightCost = overnightKWh * (nightRate / 100);
  const daytimeCost = daytimeKWh * (dayRate / 100);
  const publicCost = publicKWh * (publicRate / 100);
  const annualCost = overnightCost + daytimeCost + publicCost;

  const costPerMile = miles > 0 ? annualCost / miles : 0;
  const petrolEquivalent = (miles / 45) * 4.546 * 1.42;
  const annualSaving = petrolEquivalent - annualCost;

  const cheapestTariffEntry = Object.entries(tariffs)
    .filter(([name]) => name !== "Custom")
    .sort(([, a], [, b]) => a.nightRate - b.nightRate)[0];

  const [cheapestTariffName, cheapestTariff] = cheapestTariffEntry;

  const recommendedOvernightCost =
    overnightKWh * (cheapestTariff.nightRate / 100);
  const recommendedDaytimeCost = daytimeKWh * (cheapestTariff.dayRate / 100);
  const recommendedPublicCost = publicKWh * (publicRate / 100);
  const recommendedAnnualCost =
    recommendedOvernightCost + recommendedDaytimeCost + recommendedPublicCost;

  const tariffSaving = Math.max(0, annualCost - recommendedAnnualCost);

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
            Compare charging tariffs, estimate annual costs and discover how
            much you could save compared with petrol.
          </p>
        </div>

        {/* Calculator */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Vehicle */}
            <div className="space-y-4">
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
                <label className="mb-2 block text-sm font-medium">Model</label>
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

              <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="text-sm text-slate-400">
                  Vehicle Information
                </div>

                <div className="mt-2 grid grid-cols-5 gap-3 text-sm">
                  <div>
                    <div className="text-slate-500">Efficiency</div>
                    <div>{effectiveEfficiency.toFixed(1)} mi/kWh</div>
                    {useCustomEfficiency && (
                      <span className="inline-flex rounded-full bg-cyan-500/10 px-2 py-1 text-xs text-cyan-400">
                        Custom
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="text-slate-500">Battery</div>
                    <div>{vehicle.batterySize ?? "N/A"} kWh</div>
                  </div>

                  <div>
                    <div className="text-slate-500">Range</div>
                    <div>{vehicle.rangeReal ?? "N/A"} miles</div>
                  </div>

                  <div>
                    <div className="text-slate-500">Towing</div>
                    <div>
                      {vehicle.towLimit !== null
                        ? `${vehicle.towLimit}kg`
                        : "N/A"}
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-500">Power</div>
                    <div>{vehicle.powerBhp ?? "N/A"} bhp</div>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-slate-900 p-4">
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-slate-900 p-4">
                    <input
                      type="checkbox"
                      checked={useCustomEfficiency}
                      onChange={(e) => setUseCustomEfficiency(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-600 bg-slate-900"
                    />
                    <span>Use custom efficiency</span>
                  </label>

                  {useCustomEfficiency && (
                    <div className="mt-3">
                      <div className="mt-3 flex items-center gap-3">
                        <input
                          type="number"
                          step="0.1"
                          value={customEfficiency}
                          onChange={(e) => setCustomEfficiency(e.target.value)}
                          className="w-24 rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
                        />
                        <span className="text-sm text-slate-400">mi/kWh</span>
                      </div>

                      <div className="mt-4 border-t border-slate-800 pt-4">
                        {!efficiencyShared ? (
                          <>
                            <div className="font-medium">
                              Share this result with the GridMiles community?
                            </div>

                            <p className="mt-2 text-sm text-slate-400">
                              Help build a real-world database of EV efficiency,
                              including motorway, winter and towing
                              performance.
                            </p>

                            <p className="mt-2 text-xs text-slate-500">
                              No personal information is stored.
                            </p>

                            <button
                              onClick={submitEfficiency}
                              className="mt-4 cursor-pointer rounded-xl bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition duration-200 hover:bg-cyan-500 hover:shadow-lg hover:shadow-cyan-500/20"
                            >
                              Share My Efficiency
                            </button>
                          </>
                        ) : (
                          <div className="rounded-xl border border-green-500/25 bg-green-500/10 p-4">
                            <div className="font-medium text-green-400">
                              ✅ Thank you for contributing
                            </div>

                            <p className="mt-2 text-sm text-slate-300">
                              <strong>
                                {vehicle.make} {vehicle.model} {vehicle.variant}
                              </strong>{" "}
                              efficiency recorded at{" "}
                              <strong>
                                {effectiveEfficiency.toFixed(1)} mi/kWh
                              </strong>
                              .
                            </p>

                            <p className="mt-2 text-sm text-slate-400">
                              Your contribution has been added to the GridMiles
                              community dataset.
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
            </div>

            {/* Annual Mileage + Public Rate + Tariffs */}
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Annual Mileage
                </label>

                <input
                  type="number"
                  value={annualMiles}
                  onChange={(e) => setAnnualMiles(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Public Charging Cost (p/kWh)
                </label>

                <input
                  type="number"
                  value={publicRate}
                  onChange={(e) => setPublicRate(Number(e.target.value))}
                  className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-white"
                />
              </div>

              <TariffCard
                selectedTariff={selectedTariff}
                setSelectedTariff={setSelectedTariff}
                customDayRate={customDayRate}
                setCustomDayRate={setCustomDayRate}
                customNightRate={customNightRate}
                setCustomNightRate={setCustomNightRate}
              />
            </div>
          </div>

          {/* Home Charging Slider */}
          <div className="mt-8">
            <label className="mb-3 block text-sm font-medium">
              Percentage Charged At Home
            </label>

            <input
              type="range"
              min="0"
              max="100"
              value={homePercentage}
              onChange={(e) => setHomePercentage(Number(e.target.value))}
              className="w-full"
            />

            <div className="mt-2 text-slate-400">
              {homePercentage}% charged at home
            </div>
          </div>

          <div className="mt-8">
            <label className="mb-3 block text-sm font-medium">
              Of Home Charging, How Much Is Overnight?
            </label>

            <input
              type="range"
              min="0"
              max="100"
              value={overnightPercentage}
              onChange={(e) => setOvernightPercentage(Number(e.target.value))}
              className="w-full"
            />

            <div className="mt-2 text-slate-400">
              {overnightPercentage}% overnight charging
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-green-500/25 bg-green-500/10 p-6">
            <div className="text-sm text-green-300">Annual EV Cost</div>
            <div className="mt-2 text-4xl font-bold text-green-400">
              £{annualCost.toFixed(0)}
            </div>
          </div>

          <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-6">
            <div className="text-sm text-cyan-300">Cost Per Mile</div>
            <div className="mt-2 text-4xl font-bold text-cyan-400">
              {(costPerMile * 100).toFixed(1)}p
            </div>
          </div>

          <div className="rounded-2xl border border-orange-500/25 bg-orange-500/10 p-6">
            <div className="text-sm text-orange-300">Petrol Equivalent</div>
            <div className="mt-2 text-4xl font-bold text-orange-400">
              £{petrolEquivalent.toFixed(0)}
            </div>
          </div>

          <div className="rounded-2xl border border-purple-500/25 bg-purple-500/10 p-6">
            <div className="text-sm text-purple-300">Annual Saving</div>
            <div className="mt-2 text-4xl font-bold text-purple-400">
              £{annualSaving.toFixed(0)}
            </div>
          </div>
        </div>

        {/* Secondary Results */}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="text-sm text-slate-400">Home Charging Cost</div>
            <div className="mt-2 text-3xl font-bold">
              £{(overnightCost + daytimeCost).toFixed(0)}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="text-sm text-slate-400">Public Charging Cost</div>
            <div className="mt-2 text-3xl font-bold">
              £{publicCost.toFixed(0)}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="text-sm text-slate-400">Charging Profile</div>

          <div className="mt-4 grid gap-4 md:grid-cols-4">
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Overnight
              </div>
              <div className="mt-1 text-3xl font-bold text-cyan-400">
                {overnightShare.toFixed(0)}%
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Daytime
              </div>
              <div className="mt-1 text-3xl font-bold text-amber-400">
                {daytimeShare.toFixed(0)}%
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Public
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
                {Math.round(annualKWh)}
              </div>
              <div className="text-xs text-slate-500">kWh</div>
            </div>
          </div>
        </div>

        {/* Recommendation */}
        <div className="mt-8 rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-6">
          <div className="text-sm text-cyan-300">Recommended EV Tariff</div>

          <div className="mt-2 text-3xl font-bold text-cyan-400">
            {cheapestTariffName}
          </div>

          <div className="mt-2 text-slate-300">
            {cheapestTariff.nightRate}p/kWh
          </div>

          {selectedTariff === cheapestTariffName ? (
            <div className="text-green-300">
              ✔ You're already on one of the most competitive EV tariffs
              available.
            </div>
          ) : (
            <>
              <div className="mt-4 text-5xl font-bold text-green-400">
                £{tariffSaving.toFixed(0)}
              </div>

              <div className="text-sm text-green-300">
                Potential Saving Per Year
              </div>
            </>
          )}

          <div className="mt-4 text-sm text-slate-400">
            Based on current UK EV tariffs, {cheapestTariffName} is one of the
            most competitive options for high-mileage EV drivers.
          </div>
        </div>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}

export default function CalculatorClient({ vehicles }: CalculatorClientProps) {
  return (
    <Suspense fallback={null}>
      <CalculatorInner vehicles={vehicles} />
    </Suspense>
  );
}
