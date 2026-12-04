"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Vehicle } from "@/app/types/vehicle";
import { tariffs } from "../lib/tariffs";
import SiteFooter from "../components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";

type CompareClientProps = {
  vehicles: Vehicle[];
};

function CompareInner({ vehicles }: CompareClientProps) {
  const searchParams = useSearchParams();
  const paramVehicleA = searchParams.get("vehicle");
  const paramVehicleB = searchParams.get("vs");

  const sortedVehicles = [...vehicles].sort((a, b) =>
    `${a.make} ${a.model} ${a.variant}`.localeCompare(
      `${b.make} ${b.model} ${b.variant}`
    )
  );

  const initialA =
    sortedVehicles.find((v) => v.slug === paramVehicleA) ?? sortedVehicles[0];

  const initialB =
    sortedVehicles.find((v) => v.slug === paramVehicleB) ??
    sortedVehicles.find((v) => v.slug !== initialA?.slug) ??
    sortedVehicles[0];

  const [vehicleA, setVehicleA] = useState(initialA?.slug ?? "");
  const [vehicleB, setVehicleB] = useState(initialB?.slug ?? "");

  useEffect(() => {
    if (paramVehicleA) {
      const matchA = sortedVehicles.find((v) => v.slug === paramVehicleA);
      if (matchA) setVehicleA(matchA.slug);
    }
    if (paramVehicleB) {
      const matchB = sortedVehicles.find((v) => v.slug === paramVehicleB);
      if (matchB) setVehicleB(matchB.slug);
    }
  }, [paramVehicleA, paramVehicleB]);

  const updateUrlParams = (slugA: string, slugB: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("vehicle", slugA);
    url.searchParams.set("vs", slugB);
    window.history.replaceState(null, "", url.toString());
  };

  const handleSelectA = (slug: string) => {
    setVehicleA(slug);
    updateUrlParams(slug, vehicleB);
  };

  const handleSelectB = (slug: string) => {
    setVehicleB(slug);
    updateUrlParams(vehicleA, slug);
  };

  const [journeyDistance, setJourneyDistance] = useState(200);
  const [towing, setTowing] = useState(false);
  const [targetArrivalPct, setTargetArrivalPct] = useState(20);

  const dataA =
    sortedVehicles.find((v) => v.slug === vehicleA) ?? sortedVehicles[0];
  const dataB =
    sortedVehicles.find((v) => v.slug === vehicleB) ??
    sortedVehicles[1] ??
    sortedVehicles[0];

  if (!dataA || !dataB) {
    return null;
  }

  const batteryA = dataA.batterySize ?? 0;
  const batteryB = dataB.batterySize ?? 0;

  const rangeA = dataA.rangeReal ?? 0;
  const rangeB = dataB.rangeReal ?? 0;

  const efficiencyA = dataA.efficiency ?? 4;
  const efficiencyB = dataB.efficiency ?? 4;

  const cheapestTariffEntry = Object.entries(tariffs)
    .filter(([name]) => name !== "Custom")
    .sort(([, a], [, b]) => a.nightRate - b.nightRate)[0];

  const [cheapestTariffName, cheapestTariff] = cheapestTariffEntry;
  const offPeakRate = cheapestTariff.nightRate / 100;

  const fullChargeCostA = batteryA * offPeakRate;
  const fullChargeCostB = batteryB * offPeakRate;

  const costPerMileA = rangeA > 0 ? fullChargeCostA / rangeA : 0;
  const costPerMileB = rangeB > 0 ? fullChargeCostB / rangeB : 0;

  const towingFactor = towing ? 0.6 : 1;
  const rapidRate = 0.79;

  const effectiveRangeA = Math.max(1, Math.round(rangeA * towingFactor));
  const effectiveRangeB = Math.max(1, Math.round(rangeB * towingFactor));

  const comfortableRangeA = Math.max(
    1,
    Math.round(effectiveRangeA * ((100 - targetArrivalPct) / 100))
  );
  const comfortableRangeB = Math.max(
    1,
    Math.round(effectiveRangeB * ((100 - targetArrivalPct) / 100))
  );

  const batteryUsedPctA = (journeyDistance / effectiveRangeA) * 100;
  const batteryUsedPctB = (journeyDistance / effectiveRangeB) * 100;

  const arrivalPctA = Math.max(0, 100 - batteryUsedPctA);
  const arrivalPctB = Math.max(0, 100 - batteryUsedPctB);

  const stopCountA = Math.max(
    0,
    Math.ceil(journeyDistance / comfortableRangeA) - 1
  );
  const stopCountB = Math.max(
    0,
    Math.ceil(journeyDistance / comfortableRangeB) - 1
  );

  const noStopA = stopCountA === 0;
  const noStopB = stopCountB === 0;

  const requiredBatteryPctA =
    (journeyDistance / effectiveRangeA) * 100 + targetArrivalPct;
  const requiredBatteryPctB =
    (journeyDistance / effectiveRangeB) * 100 + targetArrivalPct;

  const energyNeededPctA = Math.max(0, requiredBatteryPctA - 100);
  const energyNeededPctB = Math.max(0, requiredBatteryPctB - 100);

  const topUpKwhA = batteryA * (energyNeededPctA / 100);
  const topUpKwhB = batteryB * (energyNeededPctB / 100);

  const chargingStopCostA = topUpKwhA * rapidRate;
  const chargingStopCostB = topUpKwhB * rapidRate;

  const journeyCostA = (journeyDistance / efficiencyA) * offPeakRate;
  const journeyCostB = (journeyDistance / efficiencyB) * offPeakRate;

  const totalJourneyCostA = journeyCostA + chargingStopCostA;
  const totalJourneyCostB = journeyCostB + chargingStopCostB;

  const displayedArrivalPctA = noStopA ? arrivalPctA : targetArrivalPct;
  const displayedArrivalPctB = noStopB ? arrivalPctB : targetArrivalPct;

  const bothCanComfortablyCompleteJourney =
    comfortableRangeA > journeyDistance && comfortableRangeB > journeyDistance;

  let scoreA = 0;
  let scoreB = 0;

  if (stopCountA < stopCountB) scoreA += 5;
  if (stopCountB < stopCountA) scoreB += 5;

  if (totalJourneyCostA < totalJourneyCostB) scoreA += 3;
  if (totalJourneyCostB < totalJourneyCostA) scoreB += 3;

  if (!bothCanComfortablyCompleteJourney) {
    if (effectiveRangeA > effectiveRangeB) scoreA += 2;
    if (effectiveRangeB > effectiveRangeA) scoreB += 2;
  }

  if (arrivalPctA > arrivalPctB) scoreA += 1;
  if (arrivalPctB > arrivalPctA) scoreB += 1;

  const journeyWinner = scoreA > scoreB ? dataA : dataB;
  const energyUsedA = journeyDistance / efficiencyA;
  const energyUsedB = journeyDistance / efficiencyB;
  const scoreDifference = Math.abs(scoreA - scoreB);
  const isDraw = scoreDifference <= 1;

  return (
    <SiteLayout>
      <div className="space-y-12">
        <div className="mb-8">
          <h1 className="mb-4 text-5xl font-bold">
            Compare Electric Vehicles Side-by-Side
          </h1>

          <p className="max-w-3xl text-slate-400">
            Compare range, efficiency, charging performance, towing capability
            and estimated running costs.
          </p>
        </div>

        {/* Vehicle Selectors */}
        <div className="mb-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <label className="mb-2 block text-sm text-slate-400">
              Vehicle 1
            </label>

            <select
              value={dataA.slug}
              onChange={(e) => handleSelectA(e.target.value)}
              className="w-full rounded-lg bg-slate-800 p-3"
            >
              {sortedVehicles.map((vehicle) => (
                <option key={vehicle.slug} value={vehicle.slug}>
                  {vehicle.make} {vehicle.model} {vehicle.variant}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <label className="mb-2 block text-sm text-slate-400">
              Vehicle 2
            </label>

            <select
              value={dataB.slug}
              onChange={(e) => handleSelectB(e.target.value)}
              className="w-full rounded-lg bg-slate-800 p-3"
            >
              {sortedVehicles.map((vehicle) => (
                <option key={vehicle.slug} value={vehicle.slug}>
                  {vehicle.make} {vehicle.model} {vehicle.variant}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Vehicle Summary Cards */}
        <div className="mb-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-cyan-500 bg-slate-900 p-6">
            <h2 className="mb-2 text-2xl font-bold">
              {dataA.make} {dataA.model} {dataA.variant}
            </h2>

            <p className="text-slate-400">{dataA.bodyType}</p>

            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <Link
                href={`/vehicles/${dataA.slug}?source=compare`}
                className="text-cyan-400 hover:text-cyan-300"
              >
                Vehicle Profile →
              </Link>
              <Link
                href={`/calculator?vehicle=${dataA.slug}`}
                className="text-slate-400 hover:text-white"
              >
                Running Costs →
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-green-500 bg-slate-900 p-6">
            <h2 className="mb-2 text-2xl font-bold">
              {dataB.make} {dataB.model} {dataB.variant}
            </h2>

            <p className="text-slate-400">{dataB.bodyType}</p>

            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <Link
                href={`/vehicles/${dataB.slug}?source=compare`}
                className="text-green-400 hover:text-green-300"
              >
                Vehicle Profile →
              </Link>
              <Link
                href={`/calculator?vehicle=${dataB.slug}`}
                className="text-slate-400 hover:text-white"
              >
                Running Costs →
              </Link>
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-4">
          <div className="text-sm text-cyan-200">
            Calculations based on <strong>{cheapestTariffName} </strong>
            at {cheapestTariff.nightRate}p/kWh Off Peak rate.
          </div>
        </div>

        {/* Comparison Table */}
        <div className="mb-10 overflow-x-auto rounded-2xl bg-slate-900">
          <div className="min-w-[700px]">
            <div className="grid grid-cols-3 bg-slate-800 font-semibold">
              <div className="p-4">Metric</div>
              <div className="p-4 text-cyan-400">
                {dataA.make} {dataA.model}
              </div>
              <div className="p-4 text-green-400">
                {dataB.make} {dataB.model}
              </div>
            </div>

            <div className="grid grid-cols-3 border-t border-slate-800">
              <div className="p-4">Battery</div>

              <div
                className={`p-4 ${
                  batteryA >= batteryB ? "text-green-400" : ""
                }`}
              >
                {batteryA} kWh
              </div>

              <div
                className={`p-4 ${
                  batteryB > batteryA ? "text-green-400" : ""
                }`}
              >
                {batteryB} kWh
              </div>
            </div>

            <div className="grid grid-cols-3 border-t border-slate-800">
              <div className="p-4">Efficiency</div>

              <div
                className={`p-4 ${
                  efficiencyA >= efficiencyB ? "text-green-400" : ""
                }`}
              >
                {efficiencyA} mi/kWh
              </div>

              <div
                className={`p-4 ${
                  efficiencyB > efficiencyA ? "text-green-400" : ""
                }`}
              >
                {efficiencyB} mi/kWh
              </div>
            </div>

            <div className="grid grid-cols-3 border-t border-slate-800">
              <div className="p-4">Range</div>

              <div
                className={`p-4 ${rangeA >= rangeB ? "text-green-400" : ""}`}
              >
                {rangeA} miles
              </div>

              <div
                className={`p-4 ${rangeB > rangeA ? "text-green-400" : ""}`}
              >
                {rangeB} miles
              </div>
            </div>

            <div className="grid grid-cols-3 border-t border-slate-800">
              <div className="p-4">Full Charge Cost</div>

              <div
                className={`p-4 ${
                  fullChargeCostA <= fullChargeCostB ? "text-green-400" : ""
                }`}
              >
                £{fullChargeCostA.toFixed(2)}
              </div>

              <div
                className={`p-4 ${
                  fullChargeCostB <= fullChargeCostA ? "text-green-400" : ""
                }`}
              >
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

        {/* Journey Settings */}
        <div className="mb-6 grid gap-6 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm text-slate-400">
              Journey Distance
            </label>

            <select
              value={journeyDistance}
              onChange={(e) => setJourneyDistance(Number(e.target.value))}
              className="w-full rounded-lg bg-slate-800 p-3"
            >
              <option value={50}>50 miles</option>
              <option value={100}>100 miles</option>
              <option value={200}>200 miles</option>
              <option value={300}>300 miles</option>
              <option value={400}>400 miles</option>
              <option value={500}>500 miles</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-400">
              Arrival Reserve
            </label>

            <select
              value={targetArrivalPct}
              onChange={(e) => setTargetArrivalPct(Number(e.target.value))}
              className="w-full rounded-lg bg-slate-800 p-3"
            >
              <option value={10}>10%</option>
              <option value={15}>15%</option>
              <option value={20}>20%</option>
              <option value={25}>25%</option>
              <option value={30}>30%</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-400">
              Journey Conditions
            </label>

            <label className="flex h-[50px] cursor-pointer items-center gap-3 rounded-lg bg-slate-800 px-4">
              <input
                type="checkbox"
                checked={towing}
                onChange={(e) => setTowing(e.target.checked)}
                className="h-4 w-4"
              />

              <span>Caravan / Trailer Towing</span>
            </label>
          </div>
        </div>

        <div className="mb-10 rounded-2xl bg-gradient-to-r from-cyan-600/20 to-green-600/20 p-8">
          <h2 className="mb-2 text-2xl font-bold">Journey Analysis</h2>

          <p className="mb-6 text-sm text-slate-400">
            {towing
              ? `🏕️ Towing mode • Start SOC 100% • Target arrival reserve ${targetArrivalPct}% • Destination charging unavailable`
              : `🚗 Normal driving • Start SOC 100% • Target arrival reserve ${targetArrivalPct}% • Destination charging unavailable`}
          </p>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Vehicle A */}
            <div
              className={`rounded-2xl bg-slate-900/50 p-5 border ${
                !isDraw && journeyWinner.slug === dataA.slug
                  ? "border-amber-400 shadow-lg shadow-amber-500/20"
                  : "border-cyan-500"
              }`}
            >
              <div className="mb-4 text-lg font-semibold text-cyan-400">
                {dataA.make} {dataA.model} {dataA.variant}{" "}
                {!isDraw && journeyWinner.slug === dataA.slug && (
                  <span className="ml-2 rounded-full bg-amber-500/20 px-2 py-1 text-xs text-amber-300">
                    Journey Winner
                  </span>
                )}
              </div>

              <ul className="space-y-3 text-slate-300">
                <li>
                  {noStopA
                    ? `✅ Can complete journey while maintaining a ${targetArrivalPct}% reserve`
                    : `⚡ ${stopCountA} charging stop${stopCountA > 1 ? "s" : ""} required`}
                </li>

                <li>
                  🔋 Estimated arrival battery: {displayedArrivalPctA.toFixed(0)}
                  %
                </li>

                <li>⚡ Energy used: {energyUsedA.toFixed(1)} kWh</li>

                <li>📏 Effective range {effectiveRangeA} miles</li>

                {!noStopA && (
                  <>
                    <li>⚡ Top-up amount: {topUpKwhA.toFixed(0)} kWh</li>

                    <li>
                      💷 Rapid charging: £{chargingStopCostA.toFixed(2)}
                    </li>
                  </>
                )}

                <li>
                  💷 Total journey cost: £{totalJourneyCostA.toFixed(2)}
                </li>
              </ul>
            </div>

            {/* Vehicle B */}
            <div
              className={`rounded-2xl bg-slate-900/50 p-5 border ${
                !isDraw && journeyWinner.slug === dataB.slug
                  ? "border-amber-400 shadow-lg shadow-amber-500/20"
                  : "border-cyan-500"
              }`}
            >
              <div className="mb-4 text-lg font-semibold text-cyan-400">
                {dataB.make} {dataB.model} {dataB.variant}{" "}
                {!isDraw && journeyWinner.slug === dataB.slug && (
                  <span className="ml-2 rounded-full bg-amber-500/20 px-2 py-1 text-xs text-amber-300">
                    Journey Winner
                  </span>
                )}
              </div>

              <ul className="space-y-3 text-slate-300">
                <li>
                  {noStopB
                    ? `✅ Can complete journey while maintaining a ${targetArrivalPct}% reserve`
                    : `⚡ ${stopCountB} charging stop${stopCountB > 1 ? "s" : ""} required`}
                </li>

                <li>
                  🔋 Estimated arrival battery: {displayedArrivalPctB.toFixed(0)}
                  %
                </li>

                <li>⚡ Energy used: {energyUsedB.toFixed(1)} kWh</li>

                <li>📏 Effective range {effectiveRangeB} miles</li>

                {!noStopB && (
                  <>
                    <li>⚡ Top-up amount: {topUpKwhB.toFixed(0)} kWh</li>

                    <li>
                      💷 Rapid charging: £{chargingStopCostB.toFixed(2)}
                    </li>
                  </>
                )}

                <li>
                  💷 Total journey cost: £{totalJourneyCostB.toFixed(2)}
                </li>
              </ul>
            </div>
          </div>

          {/* Winner */}
          {isDraw ? (
            <div className="mt-6">
              <div className="rounded-2xl border border-amber-500 bg-amber-500/10 p-8 text-center">
                <div className="mb-2 text-xl text-amber-400">
                  🏁 Too Close To Call
                </div>

                <h2 className="mb-3 text-3xl font-bold">
                  Both Vehicles Are Well Suited To This Journey
                </h2>

                <p className="mb-4 text-slate-300">
                  For this journey configuration, neither vehicle has a
                  meaningful advantage.
                </p>

                <div className="flex flex-wrap justify-center gap-2 text-sm">
                  <span className="rounded-full bg-slate-800 px-3 py-1">
                    Similar Journey Cost
                  </span>

                  <span className="rounded-full bg-slate-800 px-3 py-1">
                    Similar Charging Requirements
                  </span>

                  <span className="rounded-full bg-slate-800 px-3 py-1">
                    Similar Journey Performance
                  </span>
                </div>

                <div className="mt-6 text-slate-400">
                  Consider other ownership factors such as practicality, towing
                  capability, boot space, efficiency and price.
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6">
              <div className="rounded-2xl border border-green-500 bg-green-500/10 p-8 text-center">
                <div className="mb-2 text-xl text-green-400">
                  Best Vehicle For This Journey
                </div>

                <h2 className="mb-2 text-3xl font-bold">
                  {journeyWinner.make} {journeyWinner.model}{" "}
                  {journeyWinner.variant}
                </h2>

                <p className="mb-4 text-slate-300">
                  Based on charging stops, journey cost, effective range and
                  arrival battery.
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
                  {stopCountA !== stopCountB && (
                    <span className="rounded-full bg-slate-800 px-3 py-1">
                      Fewer Stops
                    </span>
                  )}

                  {totalJourneyCostA !== totalJourneyCostB && (
                    <span className="rounded-full bg-slate-800 px-3 py-1">
                      Lower Cost
                    </span>
                  )}

                  {effectiveRangeA !== effectiveRangeB && (
                    <span className="rounded-full bg-slate-800 px-3 py-1">
                      Greater Range
                    </span>
                  )}
                </div>

                <div className="mt-4 flex justify-center gap-6 text-sm text-slate-400">
                  <span>{journeyWinner.rangeReal} mi range</span>
                  <span>{journeyWinner.efficiency} mi/kWh</span>
                  <span>{journeyWinner.bodyType}</span>
                </div>

                <Link
                  href={`/vehicles/${journeyWinner.slug}?source=compare`}
                  className="mt-5 inline-block text-cyan-400 hover:text-cyan-300"
                >
                  View Vehicle Profile →
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/recommend"
            className="inline-flex items-center rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-black transition hover:bg-cyan-400"
          >
            Not sure what to choose? Get a recommendation →
          </Link>
        </div>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}

export default function CompareClient({ vehicles }: CompareClientProps) {
  return (
    <Suspense fallback={null}>
      <CompareInner vehicles={vehicles} />
    </Suspense>
  );
}
