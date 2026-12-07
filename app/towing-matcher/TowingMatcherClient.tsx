"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import { Vehicle } from "@/app/types/vehicle";
import { VehicleEfficiencySummary } from "@/app/lib/efficiency";
import {
  estimateEvKerbWeightKg,
  evaluateCaravanOutfit,
  TowingExperienceLevel,
} from "@/app/lib/towingMatcher";

type TowingMatcherClientProps = {
  vehicles: Vehicle[];
  efficiencySummaries: Record<string, VehicleEfficiencySummary>;
  initialVehicleSlug?: string;
  initialCaravanWeight?: number;
};

const CARAVAN_PRESETS = [
  { label: "2-Berth Lightweight", weight: 1150 },
  { label: "4-Berth Single Axle", weight: 1450 },
  { label: "Large Single Axle", weight: 1600 },
  { label: "Twin-Axle Tourer", weight: 1850 },
];

export default function TowingMatcherClient({
  vehicles,
  efficiencySummaries,
  initialVehicleSlug,
  initialCaravanWeight,
}: TowingMatcherClientProps) {
  const sortedVehicles = useMemo(
    () =>
      [...vehicles].sort((a, b) =>
        `${a.make} ${a.model} ${a.variant}`.localeCompare(
          `${b.make} ${b.model} ${b.variant}`
        )
      ),
    [vehicles]
  );

  const defaultVehicle =
    sortedVehicles.find((v) => v.slug === initialVehicleSlug) ??
    sortedVehicles.find((v) => v.slug === "kia-ev6-gt-line-awd") ??
    sortedVehicles.find((v) => (v.towLimit ?? 0) >= 1500) ??
    sortedVehicles[0];

  const [selectedSlug, setSelectedSlug] = useState<string>(
    defaultVehicle?.slug ?? ""
  );
  const [caravanMtplmKg, setCaravanMtplmKg] = useState<number>(
    initialCaravanWeight ?? 1450
  );
  const [customKerbInput, setCustomKerbInput] = useState<string>("");
  const [experienceLevel, setExperienceLevel] =
    useState<TowingExperienceLevel>("novice-85");

  const selectedVehicle = useMemo(
    () => sortedVehicles.find((v) => v.slug === selectedSlug) ?? sortedVehicles[0],
    [sortedVehicles, selectedSlug]
  );

  const estimatedKerbKg = useMemo(
    () => (selectedVehicle ? estimateEvKerbWeightKg(selectedVehicle) : 2000),
    [selectedVehicle]
  );

  const parsedCustomKerb =
    customKerbInput.trim() !== "" && !Number.isNaN(Number(customKerbInput))
      ? Number(customKerbInput)
      : null;

  const matchResult = useMemo(() => {
    if (!selectedVehicle) return null;
    return evaluateCaravanOutfit({
      vehicle: selectedVehicle,
      caravanMtplmKg,
      customKerbWeightKg: parsedCustomKerb,
      experienceLevel,
      efficiencySummary: efficiencySummaries[selectedVehicle.slug],
    });
  }, [
    selectedVehicle,
    caravanMtplmKg,
    parsedCustomKerb,
    experienceLevel,
    efficiencySummaries,
  ]);

  // Top alternative EVs that can legally pull the chosen caravan MTPLM at <= 85% ratio
  const compatibleAlternatives = useMemo(() => {
    return sortedVehicles
      .filter((v) => v.slug !== selectedVehicle?.slug)
      .filter((v) => (v.towLimit ?? 0) >= caravanMtplmKg)
      .map((v) => {
        const res = evaluateCaravanOutfit({
          vehicle: v,
          caravanMtplmKg,
          experienceLevel: "novice-85",
          efficiencySummary: efficiencySummaries[v.slug],
        });
        return { vehicle: v, result: res };
      })
      .filter((item) => item.result.kerbWeightRatioPercent <= 85)
      .sort(
        (a, b) =>
          b.result.estimatedTowingRangeMiles -
          a.result.estimatedTowingRangeMiles
      )
      .slice(0, 6);
  }, [sortedVehicles, selectedVehicle, caravanMtplmKg, efficiencySummaries]);

  const handleVehicleChange = (slug: string) => {
    setSelectedSlug(slug);
    setCustomKerbInput("");
  };

  if (!selectedVehicle || !matchResult) {
    return null;
  }

  const bannerStyles = {
    "ideal-match":
      "border-emerald-500/50 bg-emerald-950/30 text-emerald-300",
    "experienced-only-85-to-100":
      experienceLevel === "experienced-100"
        ? "border-cyan-500/50 bg-cyan-950/30 text-cyan-300"
        : "border-amber-500/50 bg-amber-950/30 text-amber-300",
    "over-100-kerbweight":
      "border-amber-500/50 bg-amber-950/30 text-amber-300",
    "illegal-over-limit":
      "border-rose-500/50 bg-rose-950/30 text-rose-300",
    "not-rated": "border-rose-500/50 bg-rose-950/30 text-rose-300",
  }[matchResult.verdict];

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl space-y-10 pb-16">
        {/* Header */}
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
            <span>🏕️ 100% Free • No Club Login or Paywall</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
            UK EV Caravan Outfit Matcher
          </h1>
          <p className="mt-3 max-w-3xl text-lg text-slate-300">
            Check plated braked towing limits, UK 85% / 100% kerbweight
            stability ratios, real-world motorway towing range, and rapid
            charging cadence across {sortedVehicles.length} electric vehicles.
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Inputs */}
          <section className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900 p-6 lg:col-span-5">
            <h2 className="text-xl font-bold text-white">
              1. Configure Your Outfit
            </h2>

            {/* Tow Car Picker */}
            <div>
              <label
                htmlFor="outfitEvSelect"
                className="mb-1.5 block text-sm font-medium text-slate-300"
              >
                Electric Tow Car
              </label>
              <select
                id="outfitEvSelect"
                value={selectedSlug}
                onChange={(e) => handleVehicleChange(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
              >
                {sortedVehicles.map((v) => (
                  <option key={v.slug} value={v.slug}>
                    {v.make} {v.model} {v.variant} (
                    {v.towLimit ? `${v.towLimit.toLocaleString()} kg tow` : "No tow"})
                  </option>
                ))}
              </select>
            </div>

            {/* Caravan MTPLM Weight */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="caravanMtplmInput"
                  className="text-sm font-medium text-slate-300"
                >
                  Caravan MTPLM (Plated Max Weight)
                </label>
                <span className="text-sm font-bold text-cyan-400">
                  {caravanMtplmKg.toLocaleString()} kg
                </span>
              </div>

              <input
                id="caravanMtplmInput"
                type="range"
                min={750}
                max={2600}
                step={25}
                value={caravanMtplmKg}
                onChange={(e) => setCaravanMtplmKg(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {CARAVAN_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setCaravanMtplmKg(preset.weight)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs transition ${
                      caravanMtplmKg === preset.weight
                        ? "border-cyan-500 bg-cyan-500/20 font-semibold text-cyan-300"
                        : "border-slate-700 bg-slate-950 text-slate-400 hover:text-white"
                    }`}
                  >
                    {preset.label} ({preset.weight} kg)
                  </button>
                ))}
              </div>
            </div>

            {/* Towing Experience Level */}
            <div>
              <span className="mb-1.5 block text-sm font-medium text-slate-300">
                Towing Experience Guideline
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setExperienceLevel("novice-85")}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                    experienceLevel === "novice-85"
                      ? "border-cyan-500 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-700 bg-slate-950 text-slate-400 hover:text-white"
                  }`}
                >
                  <div className="font-bold">85% Guideline</div>
                  <div className="mt-0.5 text-[11px] opacity-80">
                    UK club standard for newcomers
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setExperienceLevel("experienced-100")}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                    experienceLevel === "experienced-100"
                      ? "border-cyan-500 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-700 bg-slate-950 text-slate-400 hover:text-white"
                  }`}
                >
                  <div className="font-bold">Up to 100% Ratio</div>
                  <div className="mt-0.5 text-[11px] opacity-80">
                    Experienced tower + stabiliser
                  </div>
                </button>
              </div>
            </div>

            {/* Optional Exact V5C Kerbweight Override */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <label
                htmlFor="kerbWeightOverride"
                className="mb-1 block text-xs font-medium text-slate-300"
              >
                Car Kerbweight Override (kg) — Optional
              </label>
              <input
                id="kerbWeightOverride"
                type="number"
                min={1000}
                max={3500}
                step={5}
                placeholder={`Est. ${estimatedKerbKg.toLocaleString()} kg from battery & body`}
                value={customKerbInput}
                onChange={(e) => setCustomKerbInput(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
              />
              <p className="mt-1.5 text-[11px] text-slate-500">
                Leave blank to use our battery-adjusted EV kerbweight estimate (
                {estimatedKerbKg.toLocaleString()} kg), or enter the exact Mass
                in Service from your V5C logbook.
              </p>
            </div>
          </section>

          {/* Right Verdict & EV Towing Telemetry */}
          <section className="space-y-6 lg:col-span-7">
            {/* Primary Verdict Banner */}
            <div className={`rounded-3xl border p-6 ${bannerStyles}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider">
                  UK Outfit Match Verdict
                </span>
                <span className="rounded-full bg-slate-950/60 px-3 py-1 text-xs font-semibold text-white">
                  {selectedVehicle.make} {selectedVehicle.model}{" "}
                  {selectedVehicle.variant}
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                {matchResult.verdictTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {matchResult.verdictSummary}
              </p>
            </div>

            {/* 4 Key Telemetry Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <div className="text-xs text-slate-400">Kerbweight Ratio</div>
                <div
                  className={`mt-1 text-2xl font-extrabold ${
                    matchResult.kerbWeightRatioPercent <= 85
                      ? "text-emerald-400"
                      : matchResult.kerbWeightRatioPercent <= 100
                        ? "text-amber-400"
                        : "text-rose-400"
                  }`}
                >
                  {matchResult.kerbWeightRatioPercent}%
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  85% cap: {matchResult.recommendedMaxMtplm85Kg.toLocaleString()}{" "}
                  kg
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <div className="text-xs text-slate-400">Plated Tow Limit</div>
                <div
                  className={`mt-1 text-2xl font-extrabold ${
                    matchResult.isLegalTowLimit
                      ? "text-white"
                      : "text-rose-400"
                  }`}
                >
                  {matchResult.platedTowLimitKg > 0
                    ? `${matchResult.platedTowLimitKg.toLocaleString()} kg`
                    : "0 kg"}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {matchResult.isLegalTowLimit
                    ? `${matchResult.towLimitMarginKg.toLocaleString()} kg legal margin`
                    : "Exceeds legal limit"}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <div className="text-xs text-slate-400">
                  Est. Towing Range
                </div>
                <div className="mt-1 text-2xl font-extrabold text-cyan-400">
                  {matchResult.estimatedTowingRangeMiles} mi
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {matchResult.towingEfficiencyMiPerKwh.toFixed(2)} mi/kWh (-
                  {matchResult.rangeDropPercent}% vs solo)
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <div className="text-xs text-slate-400">
                  10–80% Rapid Stop
                </div>
                <div className="mt-1 text-2xl font-extrabold text-white">
                  {matchResult.charge10to80Mins
                    ? `${matchResult.charge10to80Mins} min`
                    : "N/A"}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Adds ~{matchResult.milesAddedPer10to80Stop} towing mi
                </div>
              </div>
            </div>

            {/* EV Touring Readiness & Checklist */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-white">
                  EV Touring &amp; Pitch Readiness Breakdown
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {matchResult.driveType && (
                    <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200">
                      {matchResult.driveType}
                      {matchResult.torqueNm ? ` • ${matchResult.torqueNm} Nm` : ""}
                    </span>
                  )}
                  {matchResult.v2lCapable && (
                    <span className="rounded-full bg-cyan-500/15 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                      ⚡ V2L Off-Grid Power
                    </span>
                  )}
                  {matchResult.heatPumpStandard && (
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300">
                      🌡️ Heat Pump
                    </span>
                  )}
                </div>
              </div>

              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                {matchResult.checklistNotes.map((note) => (
                  <li key={note}>• {note}</li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-800 pt-5">
                <Link
                  href={`/route-estimator?vehicle=${selectedVehicle.slug}&scenario=caravan&weight=${caravanMtplmKg}`}
                  className="rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-bold text-black transition hover:bg-cyan-400"
                >
                  Plan Caravan Route &amp; Rapid Stops →
                </Link>
                <Link
                  href={`/vehicles/${selectedVehicle.slug}?source=towing-matcher`}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
                >
                  Full Vehicle Spec
                </Link>
                <Link
                  href={`/company-car-bik?vehicle=${selectedVehicle.slug}`}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
                >
                  Check 4% BiK &amp; TCO
                </Link>
              </div>
            </div>
          </section>
        </div>

        {/* Best 85%-Compliant Alternative EVs for This Caravan */}
        {compatibleAlternatives.length > 0 && (
          <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-white">
                Top EVs That Pass the 85% Guideline for a{" "}
                {caravanMtplmKg.toLocaleString()} kg Caravan
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Ranked by estimated real-world motorway towing range while
                staying within both plated tow limits and the 85% UK kerbweight
                ratio.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {compatibleAlternatives.map(({ vehicle, result }) => (
                <div
                  key={vehicle.slug}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950 p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-white">
                          {vehicle.make} {vehicle.model}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {vehicle.variant}
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                        {result.kerbWeightRatioPercent}% ratio
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800 pt-3 text-xs">
                      <div>
                        <span className="block text-slate-500">Tow Range</span>
                        <span className="font-bold text-cyan-400">
                          {result.estimatedTowingRangeMiles} mi
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-500">Tow Limit</span>
                        <span className="font-bold text-white">
                          {result.platedTowLimitKg.toLocaleString()} kg
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-500">10–80%</span>
                        <span className="font-bold text-white">
                          {vehicle.charging10to80Mins
                            ? `${vehicle.charging10to80Mins}m`
                            : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between pt-3 text-xs">
                    <button
                      type="button"
                      onClick={() => handleVehicleChange(vehicle.slug)}
                      className="cursor-pointer font-semibold text-cyan-400 hover:text-cyan-300"
                    >
                      Test This Outfit ↑
                    </button>
                    <Link
                      href={`/route-estimator?vehicle=${vehicle.slug}&scenario=caravan&weight=${caravanMtplmKg}`}
                      className="text-slate-400 hover:text-white"
                    >
                      Plan Route →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
