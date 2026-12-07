"use client";

import { useState } from "react";
import Link from "next/link";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { Vehicle } from "@/app/types/vehicle";

type BestTowingClientProps = {
  vehicles: Vehicle[];
};

const INITIAL_VISIBLE_COUNT = 10;

function getTowingTier(towLimit: number): {
  label: string;
  badgeClass: string;
} | null {
  if (towLimit >= 2000) {
    return {
      label: "Workhorse",
      badgeClass:
        "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    };
  }
  if (towLimit >= 1800) {
    return {
      label: "Serious",
      badgeClass: "border-cyan-500/40 bg-cyan-500/15 text-cyan-300",
    };
  }
  if (towLimit >= 1600) {
    return {
      label: "Strong",
      badgeClass: "border-sky-500/40 bg-sky-500/15 text-sky-300",
    };
  }
  if (towLimit >= 1500) {
    return {
      label: "Decent",
      badgeClass: "border-slate-600 bg-slate-800 text-slate-300",
    };
  }
  return null;
}

export default function BestTowingClient({ vehicles }: BestTowingClientProps) {
  const [towWeight, setTowWeight] = useState(1500);
  const [awdOnly, setAwdOnly] = useState(false);
  const [v2lOnly, setV2lOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const towingVehicles = vehicles
    .filter((vehicle) => {
      if ((vehicle.towLimit ?? 0) < towWeight) return false;
      if (awdOnly && vehicle.driveType !== "AWD") return false;
      if (v2lOnly && !vehicle.v2lCapable) return false;
      return true;
    })
    .map((vehicle) => {
      const baseRange = vehicle.rangeReal ?? 0;

      let towingFactor = 0.65;
      if (towWeight <= 750) towingFactor = 0.85;
      else if (towWeight <= 1000) towingFactor = 0.8;
      else if (towWeight <= 1500) towingFactor = 0.7;
      else if (towWeight <= 2000) towingFactor = 0.6;
      else towingFactor = 0.5;

      return {
        ...vehicle,
        estimatedTowingRange: Math.round(baseRange * towingFactor),
        tier: getTowingTier(vehicle.towLimit ?? 0),
      };
    })
    .sort((a, b) => b.estimatedTowingRange - a.estimatedTowingRange);

  const hasMore = towingVehicles.length > INITIAL_VISIBLE_COUNT;
  const hiddenCount = towingVehicles.length - INITIAL_VISIBLE_COUNT;

  const handleWeightChange = (newWeight: number) => {
    setTowWeight(newWeight);
    setShowAll(false);
  };

  const handleAwdToggle = (checked: boolean) => {
    setAwdOnly(checked);
    setShowAll(false);
  };

  const handleV2lToggle = (checked: boolean) => {
    setV2lOnly(checked);
    setShowAll(false);
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/guide"
            className="mb-4 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
          >
            ← Back to Guides
          </Link>

          <p className="text-sm font-medium uppercase tracking-wider text-cyan-400">
            EV Guides
          </p>

          <h1 className="mt-2 mb-4 text-4xl font-bold lg:text-5xl">
            Best Electric Cars for Towing in the UK
          </h1>

          <p className="max-w-3xl text-lg text-slate-300">
            Compare UK-market EVs rated for caravans, trailers and horseboxes—
            ranked by real-world towing range, braked towing capacity, drive
            type, V2L off-grid power and rapid charging speed.
          </p>
        </div>

        {/* Free Outfit Matcher Callout Banner */}
        <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-cyan-500/40 bg-cyan-950/25 p-5 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Free UK Caravan Outfit Checker
            </span>
            <h2 className="mt-0.5 text-lg font-bold text-white">
              Already own a {towWeight.toLocaleString()} kg caravan? Check 85%
              kerbweight stability &amp; exact range
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Test any EV against your caravan’s MTPLM with zero club logins or
              paywalls.
            </p>
          </div>

          <Link
            href={`/towing-matcher?weight=${towWeight}`}
            className="shrink-0 rounded-xl bg-cyan-500 px-5 py-3 text-center text-sm font-bold text-black transition hover:bg-cyan-400"
          >
            Open Outfit Matcher →
          </Link>
        </div>

        {/* Moved-up Editorial Explainer Box */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="mb-3 text-lg font-bold text-white">
            What Makes a Great Electric Tow Car?
          </h2>

          <div className="grid gap-4 text-sm leading-relaxed text-slate-300 md:grid-cols-3">
            <p>
              <strong className="text-white">Aerodynamics beat weight:</strong>{" "}
              A tall touring caravan typically cuts solo EV range by 35–45% at
              60 mph due to frontal wind drag, whereas a low flatbed trailer
              usually trims only 15–20%.
            </p>

            <p>
              <strong className="text-white">Rapid charging is crucial:</strong>{" "}
              With shorter legs between stops (often 110–150 miles), fast
              10–80% DC charging gets you hitched back up and moving quickly.
            </p>

            <p>
              <strong className="text-white">Match MTPLM &amp; V2L:</strong>{" "}
              Always check your caravan’s MTPLM against the car’s braked tow
              limit—and look for V2L 3-pin power for off-grid CL pitches.
            </p>
          </div>
        </section>

        {/* Filter Bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="towWeight"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Minimum Braked Tow Limit
              </label>

              <select
                id="towWeight"
                value={towWeight}
                onChange={(e) => handleWeightChange(Number(e.target.value))}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value={750}>750 kg+ (Light trailers)</option>
                <option value={1000}>1,000 kg+ (Small caravans)</option>
                <option value={1250}>1,250 kg+ (Lightweight caravans)</option>
                <option value={1500}>1,500 kg+ (Standard caravans)</option>
                <option value={1600}>1,600 kg+ (Family caravans)</option>
                <option value={1800}>1,800 kg+ (Large touring)</option>
                <option value={2000}>2,000 kg+ (Workhorse / twin-axle)</option>
                <option value={2500}>2,500 kg+ (Max-capacity)</option>
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-500/60">
              <input
                type="checkbox"
                checked={awdOnly}
                onChange={(e) => handleAwdToggle(e.target.checked)}
                className="h-4 w-4 accent-cyan-400"
              />
              AWD Only
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-500/60">
              <input
                type="checkbox"
                checked={v2lOnly}
                onChange={(e) => handleV2lToggle(e.target.checked)}
                className="h-4 w-4 accent-cyan-400"
              />
              ⚡ V2L Off-Grid Only
            </label>
          </div>

          <p className="text-sm text-slate-400">
            Showing{" "}
            <span className="font-semibold text-white">
              {showAll
                ? towingVehicles.length
                : Math.min(INITIAL_VISIBLE_COUNT, towingVehicles.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-white">
              {towingVehicles.length}
            </span>{" "}
            EVs rated for {towWeight.toLocaleString()} kg+
            {awdOnly ? " (AWD)" : ""}
            {v2lOnly ? " (V2L)" : ""}
          </p>
        </div>

        {/* Ranked Vehicle List (all rendered in DOM for SEO; overflow hidden via CSS) */}
        {towingVehicles.length > 0 ? (
          <div className="grid gap-4">
            {towingVehicles.map((vehicle, index) => {
              const isHidden = !showAll && index >= INITIAL_VISIBLE_COUNT;

              return (
                <Link
                  key={vehicle.slug}
                  href={`/vehicles/${vehicle.slug}?source=towing-guide`}
                  className={`group rounded-3xl border border-slate-700 bg-slate-900 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-cyan-500 hover:shadow-lg hover:shadow-cyan-950/20 ${
                    isHidden ? "hidden" : "block"
                  }`}
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="flex items-start gap-4">
                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-300">
                        #{index + 1}
                      </span>

                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="text-2xl font-bold transition-colors group-hover:text-cyan-400">
                            {vehicle.make} {vehicle.model}
                          </h2>

                          {vehicle.tier && (
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${vehicle.tier.badgeClass}`}
                            >
                              {vehicle.tier.label}
                            </span>
                          )}

                          {vehicle.v2lCapable && (
                            <span className="rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-0.5 text-xs font-medium text-cyan-300">
                              ⚡ V2L Ready
                            </span>
                          )}
                        </div>

                        <p className="text-slate-400">{vehicle.variant}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <span className="min-w-[185px] rounded-full bg-cyan-600 px-4 py-1 text-center text-sm font-semibold text-white">
                        ~{vehicle.estimatedTowingRange} mi Towing Range
                      </span>

                      <span className="min-w-[140px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm font-medium text-white">
                        {(vehicle.towLimit ?? 0).toLocaleString()} kg Tow Limit
                      </span>

                      {vehicle.driveType && (
                        <span className="min-w-[75px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                          {vehicle.driveType}
                        </span>
                      )}

                      {vehicle.dcCharge && (
                        <span className="min-w-[115px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                          {vehicle.dcCharge} kW
                          {vehicle.charging10to80Mins
                            ? ` (${vehicle.charging10to80Mins}m)`
                            : " DC"}
                        </span>
                      )}

                      {vehicle.efficiency && (
                        <span className="min-w-[115px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                          {vehicle.efficiency} mi/kWh
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-8 text-center">
            <h2 className="text-xl font-bold text-white">
              No EVs Match Those Towing Filters
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Try lowering the minimum tow weight or unchecking AWD / V2L filters.
            </p>
          </div>
        )}

        {/* View More / View Less Toggle */}
        {hasMore && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              aria-expanded={showAll}
              className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-cyan-400 transition hover:border-cyan-500 hover:bg-slate-800 hover:text-cyan-300"
            >
              {showAll
                ? "Show Top 10 Only ↑"
                : `View All ${towingVehicles.length} Vehicles (+${hiddenCount} more) ↓`}
            </button>
          </div>
        )}

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
