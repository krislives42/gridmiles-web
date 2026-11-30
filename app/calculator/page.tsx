"use client";

import { useState } from "react";
import { vehicles } from "@/app/data";
import { Vehicle } from "@/app/types/vehicle";
import { tariffs, TariffName } from "../lib/tariffs";
import TariffCard from "../components/TariffCard";
import Link from "next/link";
import SiteFooter from "../components/layouts/SiteFooter";

export default function CalculatorPage() {
const [selectedVehicleSlug, setSelectedVehicleSlug] =
  useState("tesla-model-y-rwd");

const [selectedTariff, setSelectedTariff] =
  useState<TariffName>("E.ON Next Drive");

const tariff = tariffs[selectedTariff];

  const [annualMiles, setAnnualMiles] = useState(12000);
  const [customDayRate, setCustomDayRate] =
  useState(31);

const [customNightRate, setCustomNightRate] =
  useState(7);

const dayRate =
  selectedTariff === "Custom"
    ? customDayRate
    : tariff.dayRate;

const nightRate =
  selectedTariff === "Custom"
    ? customNightRate
    : tariff.nightRate;
const [publicRate, setPublicRate] = useState(79);

const [homePercentage, setHomePercentage] = useState(90);
const [overnightPercentage, setOvernightPercentage] = useState(90);

  const vehicle = vehicles.find(
  (v) => v.slug === selectedVehicleSlug
);

if (!vehicle) {
  return null;
}


  const annualKWh =
  annualMiles / (vehicle.efficiency ?? 4);

const homeKWh =
  annualKWh * (homePercentage / 100);

const publicKWh =
  annualKWh - homeKWh;

const overnightKWh =
  homeKWh * (overnightPercentage / 100);

const daytimeKWh =
  homeKWh - overnightKWh;

const overnightCost =
  overnightKWh * (nightRate / 100);

const daytimeCost =
  daytimeKWh * (dayRate / 100);

const publicCost =
  publicKWh * (publicRate / 100);

const annualCost =
  overnightCost +
  daytimeCost +
  publicCost;

const costPerMile =
  annualCost / annualMiles;

const petrolEquivalent =
  ((annualMiles / 45) * 4.546) * 1.42;

const annualSaving =
  petrolEquivalent - annualCost;
const overnightShare =
  (homePercentage * overnightPercentage) / 100;

const daytimeShare =
  homePercentage - overnightShare;

const publicShare =
  100 - homePercentage;

const cheapestTariffEntry =
  Object.entries(tariffs)
    .filter(([name]) => name !== "Custom")
    .sort(([, a], [, b]) => a.nightRate - b.nightRate)[0];

const [cheapestTariffName, cheapestTariff] =
  cheapestTariffEntry;
const recommendedOvernightCost =
  overnightKWh *
  (cheapestTariff.nightRate / 100);

const recommendedDaytimeCost =
  daytimeKWh *
  (cheapestTariff.dayRate / 100);

const recommendedPublicCost =
  publicKWh *
  (publicRate / 100);

const recommendedAnnualCost =
  recommendedOvernightCost +
  recommendedDaytimeCost +
  recommendedPublicCost;

const tariffSaving = Math.max(
  0,
  annualCost - recommendedAnnualCost
);


  return (
    <main className="min-h-screen bg-slate-950 text-white">
        
      <div className="mx-auto max-w-5xl px-6 py-16">
        <Link
  href="/"
  className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
>
  ← Back to Home
</Link>
        {/* Header */}
        <div className="mb-12">
          <div className="mb-3 text-sm font-semibold tracking-widest text-cyan-400">
            GRIDMILES
          </div>

          <h1 className="mb-4 text-5xl font-bold">
            Know Exactly What Your EV Costs To Run
          </h1>

          <p className="max-w-2xl text-slate-400">
            Compare charging tariffs, estimate annual costs and discover
            how much you could save compared with petrol.
          </p>
        </div>

        {/* Calculator */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Vehicle */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Vehicle
              </label>

              <select
                value={selectedVehicleSlug}
                onChange={(e) =>
  setSelectedVehicleSlug(e.target.value)
}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
              >
                {vehicles.map((vehicle) => (
  <option
    key={vehicle.slug}
    value={vehicle.slug}
  >
    {vehicle.make} {vehicle.model} {vehicle.variant}
  </option>
))}
               
              </select>
<div className="mt-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
  <div className="text-sm text-slate-400">
    Vehicle Information
  </div>

  <div className="mt-2 grid grid-cols-5 gap-3 text-sm">
    <div>
      <div className="text-slate-500">
        Efficiency
      </div>

      <div>
        {vehicle.efficiency ?? "N/A"} mi/kWh
      </div>
    </div>

    <div>
      <div className="text-slate-500">
        Battery
      </div>

      <div>
        {vehicle.batterySize ?? "N/A"} kWh
      </div>
    </div>

    <div>
      <div className="text-slate-500">
        Range
      </div>

      <div>
        {vehicle.rangeReal ?? "N/A"} miles
      </div>
    </div>

    <div>
      <div className="text-slate-500">
        Towing
      </div>

      <div>
        {vehicle.towLimit !== null
  ? `${vehicle.towLimit}kg`
  : "N/A"}
      </div>
  </div>
      <div>
  <div className="text-slate-500">
    Power
  </div>

  <div>
    {vehicle.powerBhp ?? "N/A"} bhp
  </div>
</div>
  
  </div>

  <Link
    href={`/vehicles/${vehicle.slug}`}
    className="mt-4 inline-block text-cyan-400 text-sm hover:text-cyan-300"
  >
    View Full Vehicle Profile →
  </Link>
</div>

            </div>

            {/* Annual Mileage */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Annual Mileage
              </label>

              <input
                type="number"
                value={annualMiles}
                onChange={(e) =>
                  setAnnualMiles(Number(e.target.value))
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
              />
            </div>
            {/*Current tariff */}
<TariffCard
  selectedTariff={selectedTariff}
  setSelectedTariff={setSelectedTariff}
  customDayRate={customDayRate}
  setCustomDayRate={setCustomDayRate}
  customNightRate={customNightRate}
  setCustomNightRate={setCustomNightRate}
/>

            
            </div>

            {/* Public Rate */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Public Charging Rate (p/kWh)
              </label>

              <input
                type="number"
                value={publicRate}
                onChange={(e) =>
                  setPublicRate(Number(e.target.value))
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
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
              onChange={(e) =>
                setHomePercentage(Number(e.target.value))
              }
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
    onChange={(e) =>
      setOvernightPercentage(Number(e.target.value))
    }
    className="w-full"
  />

  <div className="mt-2 text-slate-400">
    {overnightPercentage}% overnight charging
  </div>
</div>
        

        {/* Results */}
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
  <div className="rounded-2xl border border-green-500/25 bg-green-500/10 p-6">
    <div className="text-sm text-green-300">
      Annual EV Cost
    </div>

    <div className="mt-2 text-4xl font-bold text-green-400">
      £{annualCost.toFixed(0)}
    </div>
  </div>

  <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-6">
    <div className="text-sm text-cyan-300">
      Cost Per Mile
    </div>

    <div className="mt-2 text-4xl font-bold text-cyan-400">
      {(costPerMile * 100).toFixed(1)}p
    </div>
  </div>

  <div className="rounded-2xl border border-orange-500/25 bg-orange-500/10 p-6">
    <div className="text-sm text-orange-300">
      Petrol Equivalent
    </div>

    <div className="mt-2 text-4xl font-bold text-orange-400">
      £{petrolEquivalent.toFixed(0)}
    </div>
  </div>

  <div className="rounded-2xl border border-purple-500/25 bg-purple-500/10 p-6">
    <div className="text-sm text-purple-300">
      Annual Saving
    </div>

    <div className="mt-2 text-4xl font-bold text-purple-400">
      £{annualSaving.toFixed(0)}
    </div>
  </div>
</div>

        {/* Secondary Results */}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
    <div className="text-sm text-slate-400">
      Home Charging Cost
    </div>

    <div className="mt-2 text-3xl font-bold">
      £{(overnightCost + daytimeCost).toFixed(0)}
    </div>
  </div>

  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
    <div className="text-sm text-slate-400">
      Public Charging Cost
    </div>

    <div className="mt-2 text-3xl font-bold">
      £{publicCost.toFixed(0)}
    </div>
  </div>
</div>
<div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
  <div className="text-sm text-slate-400">
    Charging Profile
  </div>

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

      <div className="text-xs text-slate-500">
        kWh
      </div>
    </div>
  </div>
</div>
        {/* Recommendation */}
        <div className="mt-8 rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-6">
          <div className="text-sm text-cyan-300">
            Recommended EV Tariff
          </div>

          <div className="mt-2 text-3xl font-bold text-cyan-400">
            {cheapestTariffName}
          </div>

          <div className="mt-2 text-slate-300">
            {cheapestTariff.nightRate}p/kWh
          </div>
{selectedTariff === cheapestTariffName ? (
  <div className="text-green-300">
    ✔ You're already on one of the most competitive EV tariffs available.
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
            Based on current UK EV tariffs, {cheapestTariffName} is one
            of the most competitive options for high-mileage EV
            drivers.
          </div>
        </div>
<SiteFooter />
        </div>
    </main>
  );
}