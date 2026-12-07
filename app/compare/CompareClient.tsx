"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Vehicle } from "@/app/types/vehicle";
import { tariffs } from "../lib/tariffs";
import {
  getEffectivePurchasePrice,
  getElectricCarGrantAmount,
} from "@/app/lib/ukTaxConstants";
import { buildCuratedComparePairs } from "@/app/lib/comparePairs";
import SiteFooter from "../components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { VehicleEfficiencySummary } from "@/app/lib/efficiency";
import RouteEstimator from "@/app/components/RouteEstimator";

type CompareClientProps = {
  vehicles: Vehicle[];
  efficiencySummaries?: Record<string, VehicleEfficiencySummary>;
};

function formatInsuranceComparison(v: Vehicle): {
  label: string;
  score: number | null;
} {
  if (v.vehicleRiskRating !== null) {
    return {
      label: `VRR ${v.vehicleRiskRating} / 99`,
      score: v.vehicleRiskRating,
    };
  }
  if (v.insuranceGroup !== null) {
    return {
      label: `Group ${v.insuranceGroup} / 50`,
      score: v.insuranceGroup * 2,
    };
  }
  return { label: "N/A", score: null };
}

function CompareInner({
  vehicles,
  efficiencySummaries = {},
}: CompareClientProps) {
  const searchParams = useSearchParams();
  const paramVehicleA = searchParams.get("vehicle");
  const paramVehicleB = searchParams.get("vs");

  const sortedVehicles = [...vehicles].sort((a, b) =>
    `${a.make} ${a.model} ${a.variant}`.localeCompare(
      `${b.make} ${b.model} ${b.variant}`
    )
  );

  const manufacturers = [...new Set(sortedVehicles.map((v) => v.make))].sort(
    (a, b) => a.localeCompare(b)
  );

  const initialA =
    sortedVehicles.find((v) => v.slug === paramVehicleA) ?? sortedVehicles[0];

  const initialB =
    sortedVehicles.find((v) => v.slug === paramVehicleB) ??
    sortedVehicles.find((v) => v.slug !== initialA?.slug) ??
    sortedVehicles[0];

  const [makeA, setMakeA] = useState(initialA?.make ?? manufacturers[0] ?? "");
  const [vehicleA, setVehicleA] = useState(initialA?.slug ?? "");

  const [makeB, setMakeB] = useState(initialB?.make ?? manufacturers[0] ?? "");
  const [vehicleB, setVehicleB] = useState(initialB?.slug ?? "");

  useEffect(() => {
    if (paramVehicleA) {
      const matchA = sortedVehicles.find((v) => v.slug === paramVehicleA);
      if (matchA) {
        setMakeA(matchA.make);
        setVehicleA(matchA.slug);
      }
    }
    if (paramVehicleB) {
      const matchB = sortedVehicles.find((v) => v.slug === paramVehicleB);
      if (matchB) {
        setMakeB(matchB.make);
        setVehicleB(matchB.slug);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramVehicleA, paramVehicleB]);

  const updateUrlParams = (slugA: string, slugB: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("vehicle", slugA);
    url.searchParams.set("vs", slugB);
    window.history.replaceState(null, "", url.toString());
  };

  const modelsForA = sortedVehicles
    .filter((v) => v.make === makeA)
    .sort((a, b) =>
      `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
    );

  const modelsForB = sortedVehicles
    .filter((v) => v.make === makeB)
    .sort((a, b) =>
      `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
    );

  const handleMakeChangeA = (newMake: string) => {
    setMakeA(newMake);
    const firstModel = sortedVehicles
      .filter((v) => v.make === newMake)
      .sort((a, b) =>
        `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
      )[0];

    if (firstModel) {
      setVehicleA(firstModel.slug);
      updateUrlParams(firstModel.slug, vehicleB);
    }
  };

  const handleMakeChangeB = (newMake: string) => {
    setMakeB(newMake);
    const firstModel = sortedVehicles
      .filter((v) => v.make === newMake)
      .sort((a, b) =>
        `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
      )[0];

    if (firstModel) {
      setVehicleB(firstModel.slug);
      updateUrlParams(vehicleA, firstModel.slug);
    }
  };

  const handleSelectA = (slug: string) => {
    setVehicleA(slug);
    updateUrlParams(slug, vehicleB);
  };

  const handleSelectB = (slug: string) => {
    setVehicleB(slug);
    updateUrlParams(vehicleA, slug);
  };

  const handleSwapVehicles = () => {
    const prevMakeA = makeA;
    const prevSlugA = vehicleA;
    setMakeA(makeB);
    setVehicleA(vehicleB);
    setMakeB(prevMakeA);
    setVehicleB(prevSlugA);
    updateUrlParams(vehicleB, prevSlugA);
  };

  const [useCommunityData, setUseCommunityData] = useState(true);
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);

  const dataA =
    sortedVehicles.find((v) => v.slug === vehicleA) ?? sortedVehicles[0];
  const dataB =
    sortedVehicles.find((v) => v.slug === vehicleB) ??
    sortedVehicles[1] ??
    sortedVehicles[0];

  if (!dataA || !dataB) {
    return null;
  }

  const isSameVehicle = dataA.slug === dataB.slug;

  const summaryA = efficiencySummaries[dataA.slug];
  const summaryB = efficiencySummaries[dataB.slug];

  const communitySoloA =
    summaryA && summaryA.validSubmissions > 0
      ? (summaryA.soloAverage ?? summaryA.overallAverage)
      : null;
  const communitySoloB =
    summaryB && summaryB.validSubmissions > 0
      ? (summaryB.soloAverage ?? summaryB.overallAverage)
      : null;

  const batteryA = dataA.batterySize ?? 0;
  const batteryB = dataB.batterySize ?? 0;

  const baseRangeA = dataA.rangeReal ?? 0;
  const baseRangeB = dataB.rangeReal ?? 0;

  const listedEfficiencyA = dataA.efficiency ?? 4;
  const listedEfficiencyB = dataB.efficiency ?? 4;

  const cheapestTariffEntry = Object.entries(tariffs)
    .filter(([name]) => name !== "Custom")
    .sort(([, a], [, b]) => a.nightRate - b.nightRate)[0];

  const [cheapestTariffName, cheapestTariff] = cheapestTariffEntry;
  const offPeakRate = cheapestTariff.nightRate / 100;

  const fullChargeCostA = batteryA * offPeakRate;
  const fullChargeCostB = batteryB * offPeakRate;

  const displayRangeA =
    useCommunityData && communitySoloA !== null && batteryA > 0
      ? Math.round(communitySoloA * batteryA)
      : baseRangeA;

  const displayRangeB =
    useCommunityData && communitySoloB !== null && batteryB > 0
      ? Math.round(communitySoloB * batteryB)
      : baseRangeB;

  const costPerMileA = displayRangeA > 0 ? fullChargeCostA / displayRangeA : 0;
  const costPerMileB = displayRangeB > 0 ? fullChargeCostB / displayRangeB : 0;

  const eitherHasCommunityData =
    communitySoloA !== null || communitySoloB !== null;

  const grantA = getElectricCarGrantAmount(dataA.electricCarGrantBand);
  const grantB = getElectricCarGrantAmount(dataB.electricCarGrantBand);
  const effectivePriceA = getEffectivePurchasePrice(
    dataA.price,
    dataA.electricCarGrantBand
  );
  const effectivePriceB = getEffectivePurchasePrice(
    dataB.price,
    dataB.electricCarGrantBand
  );

  const insuranceA = formatInsuranceComparison(dataA);
  const insuranceB = formatInsuranceComparison(dataB);

  const popularComparePairs = buildCuratedComparePairs(vehicles, 12);

  const comparisonRows = [
    {
      key: "price",
      label: "Effective Price (UK)",
      subLabel:
        grantA > 0 || grantB > 0
          ? "Includes GOV.UK Electric Car Grant where eligible"
          : undefined,
      valA: effectivePriceA
        ? grantA > 0
          ? `£${effectivePriceA.toLocaleString()} (incl. £${grantA.toLocaleString()} grant)`
          : `£${effectivePriceA.toLocaleString()}`
        : "N/A",
      valB: effectivePriceB
        ? grantB > 0
          ? `£${effectivePriceB.toLocaleString()} (incl. £${grantB.toLocaleString()} grant)`
          : `£${effectivePriceB.toLocaleString()}`
        : "N/A",
      winA:
        Boolean(effectivePriceA && effectivePriceB) &&
        (effectivePriceA ?? 0) < (effectivePriceB ?? 0),
      winB:
        Boolean(effectivePriceA && effectivePriceB) &&
        (effectivePriceB ?? 0) < (effectivePriceA ?? 0),
    },
    {
      key: "battery",
      label: "Battery Size",
      valA: `${batteryA} kWh`,
      valB: `${batteryB} kWh`,
      winA: batteryA > batteryB,
      winB: batteryB > batteryA,
    },
    {
      key: "listedEff",
      label: "Listed Efficiency",
      valA: `${listedEfficiencyA} mi/kWh`,
      valB: `${listedEfficiencyB} mi/kWh`,
      winA: listedEfficiencyA > listedEfficiencyB,
      winB: listedEfficiencyB > listedEfficiencyA,
    },
    {
      key: "communityEff",
      label: "Community Real-World",
      highlightRow: true,
      valA:
        communitySoloA !== null
          ? `${communitySoloA.toFixed(2)} mi/kWh (${summaryA.validSubmissions} ${summaryA.validSubmissions === 1 ? "log" : "logs"})`
          : "No logs yet",
      valB:
        communitySoloB !== null
          ? `${communitySoloB.toFixed(2)} mi/kWh (${summaryB.validSubmissions} ${summaryB.validSubmissions === 1 ? "log" : "logs"})`
          : "No logs yet",
      winA:
        communitySoloA !== null &&
        (communitySoloB === null || communitySoloA > communitySoloB),
      winB:
        communitySoloB !== null &&
        (communitySoloA === null || communitySoloB > communitySoloA),
      mutedA: communitySoloA === null,
      mutedB: communitySoloB === null,
    },
    {
      key: "range",
      label: "Real-World Range",
      subLabel:
        useCommunityData && eitherHasCommunityData
          ? "Adjusted where logs exist"
          : undefined,
      valA: `${displayRangeA} miles`,
      valB: `${displayRangeB} miles`,
      winA: displayRangeA > displayRangeB,
      winB: displayRangeB > displayRangeA,
    },
    {
      key: "dcCharge",
      label: "Peak DC Charge Speed",
      valA: dataA.dcCharge ? `${dataA.dcCharge} kW` : "N/A",
      valB: dataB.dcCharge ? `${dataB.dcCharge} kW` : "N/A",
      winA: (dataA.dcCharge ?? 0) > (dataB.dcCharge ?? 0),
      winB: (dataB.dcCharge ?? 0) > (dataA.dcCharge ?? 0),
    },
    {
      key: "charge10to80",
      label: "Rapid Charge (10–80%)",
      subLabel: "Lower time means shorter motorway stops",
      valA: dataA.charging10to80Mins ? `${dataA.charging10to80Mins} mins` : "N/A",
      valB: dataB.charging10to80Mins ? `${dataB.charging10to80Mins} mins` : "N/A",
      winA:
        Boolean(dataA.charging10to80Mins && dataB.charging10to80Mins) &&
        (dataA.charging10to80Mins ?? 999) < (dataB.charging10to80Mins ?? 999),
      winB:
        Boolean(dataA.charging10to80Mins && dataB.charging10to80Mins) &&
        (dataB.charging10to80Mins ?? 999) < (dataA.charging10to80Mins ?? 999),
    },
    {
      key: "heatPump",
      label: "Heat Pump",
      subLabel: "Protects winter range in cold UK weather",
      valA: dataA.heatPumpStandard ? "Standard" : "Optional / None",
      valB: dataB.heatPumpStandard ? "Standard" : "Optional / None",
      winA: dataA.heatPumpStandard && !dataB.heatPumpStandard,
      winB: dataB.heatPumpStandard && !dataA.heatPumpStandard,
    },
    {
      key: "v2l",
      label: "Vehicle-to-Load (V2L)",
      subLabel: "3-pin power output for camping & emergencies",
      valA: dataA.v2lCapable ? "Supported" : "No",
      valB: dataB.v2lCapable ? "Supported" : "No",
      winA: dataA.v2lCapable && !dataB.v2lCapable,
      winB: dataB.v2lCapable && !dataA.v2lCapable,
    },
    {
      key: "accel",
      label: "0–62 mph",
      valA: dataA.acceleration062 ? `${dataA.acceleration062}s` : "N/A",
      valB: dataB.acceleration062 ? `${dataB.acceleration062}s` : "N/A",
      winA:
        Boolean(dataA.acceleration062 && dataB.acceleration062) &&
        (dataA.acceleration062 ?? 99) < (dataB.acceleration062 ?? 99),
      winB:
        Boolean(dataA.acceleration062 && dataB.acceleration062) &&
        (dataB.acceleration062 ?? 99) < (dataA.acceleration062 ?? 99),
    },
    {
      key: "towLimit",
      label: "Tow Limit",
      valA: dataA.towLimit ? `${dataA.towLimit.toLocaleString()} kg` : "Not Rated",
      valB: dataB.towLimit ? `${dataB.towLimit.toLocaleString()} kg` : "Not Rated",
      winA: (dataA.towLimit ?? 0) > (dataB.towLimit ?? 0),
      winB: (dataB.towLimit ?? 0) > (dataA.towLimit ?? 0),
    },
    {
      key: "bootSpace",
      label: "Boot Space",
      valA: dataA.bootSpace ? `${dataA.bootSpace} L` : "N/A",
      valB: dataB.bootSpace ? `${dataB.bootSpace} L` : "N/A",
      winA: (dataA.bootSpace ?? 0) > (dataB.bootSpace ?? 0),
      winB: (dataB.bootSpace ?? 0) > (dataA.bootSpace ?? 0),
    },
    {
      key: "insurance",
      label: "Insurance Rating",
      subLabel: "Lower Thatcham VRR / group reduces premiums",
      valA: insuranceA.label,
      valB: insuranceB.label,
      winA:
        insuranceA.score !== null &&
        insuranceB.score !== null &&
        insuranceA.score < insuranceB.score,
      winB:
        insuranceA.score !== null &&
        insuranceB.score !== null &&
        insuranceB.score < insuranceA.score,
    },
    {
      key: "fullCharge",
      label: "Full Charge Cost",
      valA: `£${fullChargeCostA.toFixed(2)}`,
      valB: `£${fullChargeCostB.toFixed(2)}`,
      winA: fullChargeCostA < fullChargeCostB,
      winB: fullChargeCostB < fullChargeCostA,
    },
    {
      key: "costPerMile",
      label: "Cost Per Mile",
      valA: `${(costPerMileA * 100).toFixed(2)}p`,
      valB: `${(costPerMileB * 100).toFixed(2)}p`,
      winA: costPerMileA < costPerMileB,
      winB: costPerMileB < costPerMileA,
    },
  ];

  const visibleRows = showDifferencesOnly
    ? comparisonRows.filter((row) => row.valA !== row.valB)
    : comparisonRows;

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

        {/* Vehicle Selectors with Manufacturer Filter + Swap */}
        <div className="mb-6">
          <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
            {/* Vehicle 1 Picker */}
            <div className="rounded-2xl border border-cyan-500/40 bg-slate-900 p-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-cyan-400">
                  Vehicle 1
                </span>
                <span className="text-xs text-slate-500">
                  {modelsForA.length}{" "}
                  {modelsForA.length === 1 ? "variant" : "variants"}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-slate-400">
                    Manufacturer
                  </label>
                  <select
                    value={makeA}
                    onChange={(e) => handleMakeChangeA(e.target.value)}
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
                    value={dataA.slug}
                    onChange={(e) => handleSelectA(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                  >
                    {modelsForA.map((vehicle) => (
                      <option key={vehicle.slug} value={vehicle.slug}>
                        {vehicle.model} {vehicle.variant}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Swap Button */}
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={handleSwapVehicles}
                title="Swap Vehicle 1 and Vehicle 2"
                className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 text-sm font-medium text-slate-300 transition hover:border-cyan-500 hover:text-white"
              >
                <span>⇄</span>
                <span className="lg:hidden">Swap Vehicles</span>
              </button>
            </div>

            {/* Vehicle 2 Picker */}
            <div className="rounded-2xl border border-green-500/40 bg-slate-900 p-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-green-400">
                  Vehicle 2
                </span>
                <span className="text-xs text-slate-500">
                  {modelsForB.length}{" "}
                  {modelsForB.length === 1 ? "variant" : "variants"}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-slate-400">
                    Manufacturer
                  </label>
                  <select
                    value={makeB}
                    onChange={(e) => handleMakeChangeB(e.target.value)}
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
                    value={dataB.slug}
                    onChange={(e) => handleSelectB(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                  >
                    {modelsForB.map((vehicle) => (
                      <option key={vehicle.slug} value={vehicle.slug}>
                        {vehicle.model} {vehicle.variant}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {isSameVehicle && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
              You currently have the same vehicle selected on both sides — pick
              a different model or variant to compare differences.
            </div>
          )}
        </div>

        {/* Vehicle Summary Cards */}
        <div className="mb-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-cyan-500 bg-slate-900 p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="mb-2 text-2xl font-bold">
                  {dataA.make} {dataA.model} {dataA.variant}
                </h2>
                <p className="text-slate-400">
                  {[dataA.bodyType, dataA.driveType, dataA.year]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {dataA.v2lCapable && (
                  <span className="rounded-full bg-cyan-500/15 px-2.5 py-1 text-xs font-medium text-cyan-300">
                    ⚡ V2L
                  </span>
                )}
                {dataA.heatPumpStandard && (
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-300">
                    🌡️ Heat Pump
                  </span>
                )}
                {communitySoloA !== null && (
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                    Community: {communitySoloA.toFixed(2)} mi/kWh
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <Link
                href={`/vehicles/${dataA.slug}?source=compare`}
                className="text-cyan-400 hover:text-cyan-300"
              >
                Vehicle Profile →
              </Link>
              <Link
                href={`/route-estimator?vehicle=${dataA.slug}`}
                className="text-slate-400 hover:text-white"
              >
                Route & Tow Planner →
              </Link>
              <Link
                href={`/calculator?vehicle=${dataA.slug}`}
                className="text-slate-400 hover:text-white"
              >
                Running Costs →
              </Link>
              <Link
                href={`/company-car-bik?vehicle=${dataA.slug}`}
                className="text-slate-400 hover:text-white"
              >
                Company Car BiK →
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-green-500 bg-slate-900 p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="mb-2 text-2xl font-bold">
                  {dataB.make} {dataB.model} {dataB.variant}
                </h2>
                <p className="text-slate-400">
                  {[dataB.bodyType, dataB.driveType, dataB.year]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {dataB.v2lCapable && (
                  <span className="rounded-full bg-cyan-500/15 px-2.5 py-1 text-xs font-medium text-cyan-300">
                    ⚡ V2L
                  </span>
                )}
                {dataB.heatPumpStandard && (
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-300">
                    🌡️ Heat Pump
                  </span>
                )}
                {communitySoloB !== null && (
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                    Community: {communitySoloB.toFixed(2)} mi/kWh
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <Link
                href={`/vehicles/${dataB.slug}?source=compare`}
                className="text-green-400 hover:text-green-300"
              >
                Vehicle Profile →
              </Link>
              <Link
                href={`/route-estimator?vehicle=${dataB.slug}`}
                className="text-slate-400 hover:text-white"
              >
                Route & Tow Planner →
              </Link>
              <Link
                href={`/calculator?vehicle=${dataB.slug}`}
                className="text-slate-400 hover:text-white"
              >
                Running Costs →
              </Link>
              <Link
                href={`/company-car-bik?vehicle=${dataB.slug}`}
                className="text-slate-400 hover:text-white"
              >
                Company Car BiK →
              </Link>
            </div>
          </div>
        </div>

        {/* Controls Bar: Tariff + Community Toggle + Differences Filter */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-4">
          <div className="text-sm text-cyan-200">
            Calculations based on <strong>{cheapestTariffName}</strong> at{" "}
            {cheapestTariff.nightRate}p/kWh Off Peak rate
            {useCommunityData && eitherHasCommunityData
              ? " using verified community efficiency where available."
              : "."}
          </div>

          <div className="flex flex-wrap items-center gap-5">
            {eitherHasCommunityData && (
              <label className="flex cursor-pointer items-center gap-2 text-sm text-emerald-300">
                <input
                  type="checkbox"
                  checked={useCommunityData}
                  onChange={(e) => setUseCommunityData(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900"
                />
                <span>Use community data</span>
              </label>
            )}

            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={showDifferencesOnly}
                onChange={(e) => setShowDifferencesOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 bg-slate-900"
              />
              <span>Show differences only</span>
            </label>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="mb-10 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
          <div className="min-w-[700px]">
            <div className="sticky top-0 z-10 grid grid-cols-3 bg-slate-800 font-semibold">
              <div className="p-4">Metric</div>
              <div className="p-4 text-cyan-400">
                {dataA.make} {dataA.model} {dataA.variant}
              </div>
              <div className="p-4 text-green-400">
                {dataB.make} {dataB.model} {dataB.variant}
              </div>
            </div>

            {visibleRows.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                No specification differences found between these two selections.
              </div>
            ) : (
              visibleRows.map((row) => (
                <div
                  key={row.key}
                  className={`grid grid-cols-3 border-t border-slate-800 ${
                    row.highlightRow ? "bg-slate-950/50" : ""
                  }`}
                >
                  <div
                    className={`p-4 ${
                      row.highlightRow ? "text-emerald-300" : ""
                    }`}
                  >
                    {row.label}
                    {row.subLabel && (
                      <span className="block text-xs text-slate-500">
                        {row.subLabel}
                      </span>
                    )}
                  </div>

                  <div
                    className={`p-4 ${
                      row.winA
                        ? "font-medium text-green-400"
                        : row.mutedA
                          ? "text-xs text-slate-500"
                          : ""
                    }`}
                  >
                    {row.valA}
                  </div>

                  <div
                    className={`p-4 ${
                      row.winB
                        ? "font-medium text-green-400"
                        : row.mutedB
                          ? "text-xs text-slate-500"
                          : ""
                    }`}
                  >
                    {row.valB}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upgraded Dual-Vehicle Route, Towing & Rapid Network Engine */}
        <RouteEstimator
          vehicles={[dataA, dataB]}
          efficiencySummaries={efficiencySummaries}
          homeOffPeakRatePence={cheapestTariff.nightRate}
          homeTariffName={cheapestTariffName}
          useCommunityData={useCommunityData}
          initialDistance={200}
        />

        {/* Crawlable Popular 2026 UK EV Comparisons Hub */}
        {popularComparePairs.length > 0 && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-white">
                Popular 2026 UK EV Comparisons
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Direct head-to-head breakdowns covering 4% Company Car BiK tax,
                GOV.UK Electric Car Grant pricing, real-world efficiency and
                caravan towing limits.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {popularComparePairs.map((pair) => (
                <Link
                  key={pair.slug}
                  href={`/compare/${pair.slug}`}
                  className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 text-sm transition hover:border-cyan-500/60"
                >
                  <div className="font-semibold text-white">{pair.titleA}</div>
                  <div className="my-0.5 text-xs text-slate-500">vs</div>
                  <div className="font-semibold text-cyan-400">
                    {pair.titleB}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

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

export default function CompareClient({
  vehicles,
  efficiencySummaries,
}: CompareClientProps) {
  return (
    <Suspense fallback={null}>
      <CompareInner
        vehicles={vehicles}
        efficiencySummaries={efficiencySummaries}
      />
    </Suspense>
  );
}
