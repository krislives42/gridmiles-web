"use client";

import { useState } from "react";
import { vehicles } from "../lib/vehicles";
import { tariffs } from "../lib/tariffs";
import Link from "next/link";
import SiteFooter from "../components/layouts/SiteFooter";

export default function ComparePage() {
  const vehicleNames = Object.keys(vehicles);

  const [vehicleA, setVehicleA] = useState(vehicleNames[0]);
  const [vehicleB, setVehicleB] = useState(
    vehicleNames[1] || vehicleNames[0]
  );

  const dataA = vehicles[vehicleA as keyof typeof vehicles];
  const dataB = vehicles[vehicleB as keyof typeof vehicles];

  const rangeA = dataA.range;
  const rangeB = dataB.range;
  const cheapestTariffEntry = Object.entries(tariffs)
  .filter(([name]) => name !== "Custom")
  .sort(([, a], [, b]) => a.nightRate - b.nightRate)[0];
  const [, cheapestTariff] = cheapestTariffEntry;

  const offPeakRate = cheapestTariff.nightRate / 100;
  const fullChargeCostA = dataA.battery * offPeakRate;
  const fullChargeCostB = dataB.battery * offPeakRate;

  const costPerMileA = fullChargeCostA / rangeA;
  const costPerMileB = fullChargeCostB / rangeB;

  const winner = rangeA >= rangeB ? vehicleA : vehicleB;
  
  const [cheapestTariffName] = cheapestTariffEntry;

  const [journeyDistance, setJourneyDistance] =
  useState(200);

  const [towing, setTowing] = useState(false);

const towingFactor = towing ? 0.6 : 1;

const effectiveRangeA = Math.round(rangeA * towingFactor);
const effectiveRangeB = Math.round(rangeB * towingFactor);

const batteryUsedPctA =
  (journeyDistance / effectiveRangeA) * 100;

const batteryUsedPctB =
  (journeyDistance / effectiveRangeB) * 100;

const arrivalPctA = Math.max(
  0,
  100 - batteryUsedPctA
);

const arrivalPctB = Math.max(
  0,
  100 - batteryUsedPctB
);

const noStopA =
  journeyDistance <= effectiveRangeA;

const noStopB =
  journeyDistance <= effectiveRangeB;

const stopCountA = Math.max(
  0,
  Math.ceil(journeyDistance / effectiveRangeA) - 1
);

const stopCountB = Math.max(
  0,
  Math.ceil(journeyDistance / effectiveRangeB) - 1
);

const journeyCostA =
  (journeyDistance / dataA.efficiency) *
  offPeakRate;

const journeyCostB =
  (journeyDistance / dataB.efficiency) *
  offPeakRate;
  
  const rapidRate = 0.79;

  const excessMilesA = Math.max(
  0,
  journeyDistance - effectiveRangeA
);

const excessMilesB = Math.max(
  0,
  journeyDistance - effectiveRangeB
);
const recommendedChargePctA = 60;
const recommendedChargePctB = 60;

const topUpKwhA =
  stopCountA > 0
    ? dataA.battery * (recommendedChargePctA / 100)
    : 0;
const topUpKwhB =
  stopCountB > 0
    ? dataB.battery * (recommendedChargePctB / 100)
    : 0;
const rapidChargeCostB =
  topUpKwhB * rapidRate;
  const rapidChargeCostA =
  topUpKwhA * rapidRate;

  const recommendedChargePct = 70;

  const topUpAmount =
  dataA.battery * 0.6;
// Vehicle A





const chargingStopCostA =
  topUpKwhA * rapidRate;

const totalJourneyCostA =
  journeyCostA + chargingStopCostA;

// Vehicle B





const chargingStopCostB =
  topUpKwhB * rapidRate;

const totalJourneyCostB =
  journeyCostB + chargingStopCostB;

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <Link
  href="/"
  className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
>
  ← Back to Home
</Link>
        <div className="mb-10">
          <h1 className="mb-2 text-4xl font-bold">
            Compare Electric Vehicles
          </h1>

          <p className="text-slate-400">
            Compare battery size, efficiency, costs and range.
          </p>
        </div>

        {/* Vehicle Selectors */}
        <div className="mb-10 grid gap-6 md:grid-cols-2">

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <label className="mb-2 block text-sm text-slate-400">
              Vehicle 1
            </label>

            <select
              value={vehicleA}
              onChange={(e) => setVehicleA(e.target.value)}
              className="w-full rounded-lg bg-slate-800 p-3"
            >
              {vehicleNames.map((vehicle) => (
                <option key={vehicle} value={vehicle}>
                  {vehicle}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <label className="mb-2 block text-sm text-slate-400">
              Vehicle 2
            </label>

            <select
              value={vehicleB}
              onChange={(e) => setVehicleB(e.target.value)}
              className="w-full rounded-lg bg-slate-800 p-3"
            >
              {vehicleNames.map((vehicle) => (
                <option key={vehicle} value={vehicle}>
                  {vehicle}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Vehicle Summary Cards */}
        <div className="mb-10 grid gap-6 md:grid-cols-2">

          <div className="rounded-2xl border border-cyan-500 bg-slate-900 p-6">
            <h2 className="mb-2 text-2xl font-bold">
              {vehicleA}
            </h2>

            <p className="text-slate-400">
              {dataA.vehicleType}
            </p>
          </div>

          <div className="rounded-2xl border border-green-500 bg-slate-900 p-6">
            <h2 className="mb-2 text-2xl font-bold">
              {vehicleB}
            </h2>

            <p className="text-slate-400">
              {dataB.vehicleType}
            </p>
          </div>

        </div>
        <div className="mb-6 rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-4">


  <div className="text-sm text-cyan-200">
    Calculations based on <strong>{cheapestTariffName} </strong>
    at {cheapestTariff.nightRate}p/kWh.
  </div>
  </div>

        {/* Comparison Table */}
        <div className="mb-10 overflow-x-auto rounded-2xl bg-slate-900">

          <div className="min-w-[700px]">

            <div className="grid grid-cols-3 bg-slate-800 font-semibold">
              <div className="p-4">Metric</div>
              <div className="p-4">{vehicleA}</div>
              <div className="p-4">{vehicleB}</div>
            </div>

            <div className="grid grid-cols-3 border-t border-slate-800">
              <div className="p-4">Battery</div>

              <div
                className={`p-4 ${
                  dataA.battery >= dataB.battery ? "text-green-400" : ""
                }`}
              >
                {dataA.battery} kWh
              </div>

              <div
                className={`p-4 ${
                  dataB.battery > dataA.battery ? "text-green-400" : ""
                }`}
              >
                {dataB.battery} kWh
              </div>
            </div>

            <div className="grid grid-cols-3 border-t border-slate-800">
              <div className="p-4">Efficiency</div>

              <div
                className={`p-4 ${
                  dataA.efficiency >= dataB.efficiency ? "text-green-400" : ""
                }`}
              >
                {dataA.efficiency} mi/kWh
              </div>

              <div
                className={`p-4 ${
                  dataB.efficiency > dataA.efficiency ? "text-green-400" : ""
                }`}
              >
                {dataB.efficiency} mi/kWh
              </div>
            </div>

            <div className="grid grid-cols-3 border-t border-slate-800">
              <div className="p-4">Range</div>

              <div
                className={`p-4 ${
                  rangeA >= rangeB ? "text-green-400" : ""
                }`}
              >
                {rangeA} miles
              </div>

              <div
                className={`p-4 ${
                  rangeB > rangeA ? "text-green-400" : ""
                }`}
              >
                {rangeB} miles
              </div>
            </div>

            <div className="grid grid-cols-3 border-t border-slate-800">
              <div className="p-4">Full Charge Cost</div>

              <div className="p-4">
                £{fullChargeCostA.toFixed(2)}
              </div>

              <div className="p-4">
                £{fullChargeCostB.toFixed(2)}
              </div>
            </div>

            <div className="grid grid-cols-3 border-t border-slate-800">
              <div className="p-4">Cost Per Mile</div>

              <div
                className={`p-4 ${
                  costPerMileA <= costPerMileB ? "text-green-400" : ""
                }`}
              >
                {(costPerMileA * 100).toFixed(2)}p
              </div>

              <div
                className={`p-4 ${
                  costPerMileB < costPerMileA ? "text-green-400" : ""
                }`}
              >
                {(costPerMileB * 100).toFixed(2)}p
              </div>
            </div>

          </div>

        </div>

        {/* Example Journey */}

<div className="mb-6">

  <label className="mb-2 block text-sm text-slate-400">
    Journey Distance
  </label>

  <select
    value={journeyDistance}
    onChange={(e) =>
      setJourneyDistance(Number(e.target.value))
    }
    className="rounded-lg bg-slate-800 p-3"
  >
    <option value={50}>50 miles</option>
    <option value={100}>100 miles</option>
    <option value={200}>200 miles</option>
    <option value={300}>300 miles</option>
    <option value={400}>400 miles</option>
    <option value={500}>500 miles</option>
  </select>

  <div className="mt-4 flex items-center gap-3">

    <input
      type="checkbox"
      id="towing"
      checked={towing}
      onChange={(e) => setTowing(e.target.checked)}
      className="h-4 w-4"
    />

    <label htmlFor="towing">
      Caravan / Trailer Towing
    </label>

  </div>

</div>

<div className="mb-10 rounded-2xl bg-gradient-to-r from-cyan-600/20 to-green-600/20 p-8">

  <h2 className="mb-2 text-2xl font-bold">
    Example {journeyDistance} Mile Journey
  </h2>

  <p className="mb-6 text-sm text-slate-400">
    {towing
      ? "🏕️ Towing mode active (estimated 40% range reduction)"
      : "🚗 Normal driving conditions"}
  </p>

  <div className="grid gap-6 md:grid-cols-2">

    {/* Vehicle A */}
<ul className="space-y-3 text-slate-300">

  <li>
    {noStopA
      ? "✅ Can complete journey without charging"
      : `⚡ ${stopCountA} charging stop${stopCountA > 1 ? "s" : ""} required`}
  </li>

  <li>
    🔋 Arrive with {arrivalPctA.toFixed(0)}%
  </li>

  <li>
    📏 Effective range {effectiveRangeA} miles
  </li>

  {!noStopA && (
    <>
      <li>
        🔌 Suggested rapid charge:
        {" "}
        {recommendedChargePctA}%
      </li>

      <li>
        ⚡ Top-up amount:
        {" "}
        {topUpKwhA.toFixed(0)} kWh
      </li>

      <li>
        💷 Rapid charging:
        £{chargingStopCostA.toFixed(2)}
      </li>
    </>
  )}

  <li>
    💷 Total journey cost:
    £{totalJourneyCostA.toFixed(2)}
  </li>

</ul>

    {/* Vehicle B */}
<ul className="space-y-3 text-slate-300">

  <li>
    {noStopB
      ? "✅ Can complete journey without charging"
      : `⚡ ${stopCountB} charging stop${stopCountB > 1 ? "s" : ""} required`}
  </li>

  <li>
    🔋 Arrive with {arrivalPctB.toFixed(0)}%
  </li>

  <li>
    📏 Effective range {effectiveRangeB} miles
  </li>

  {!noStopB && (
    <>
      <li>
        🔌 Suggested rapid charge:
        {" "}
        {recommendedChargePctB}%
      </li>

      <li>
        ⚡ Top-up amount:
        {" "}
        {topUpKwhB.toFixed(0)} kWh
      </li>

      <li>
        💷 Rapid charging:
        £{chargingStopCostB.toFixed(2)}
      </li>
    </>
  )}

  <li>
    💷 Total journey cost:
    £{totalJourneyCostB.toFixed(2)}
  </li>

</ul>

        {/* Winner */}
        <div className="rounded-2xl border border-green-500 bg-green-500/10 p-8 text-center">

          <div className="mb-2 text-xl text-green-400">
            Long Distance Winner
          </div>

          <h2 className="mb-2 text-4xl font-bold">
            {winner}
          </h2>

          <p className="text-slate-300">
            Based on overall range and long-distance usability.
          </p>

        </div>
<div className="mt-6 text-center">

  <Link
    href="/recommend"
    className="inline-flex items-center rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-black transition hover:bg-cyan-400"
  >
    Not sure what to choose? Get a recommendation →
  </Link>

</div>
      </div>
      </div>
<SiteFooter />
      </div>
    </main>
  );
}