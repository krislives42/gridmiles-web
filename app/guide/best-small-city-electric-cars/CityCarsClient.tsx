"use client";

import { useState } from "react";
import Link from "next/link";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { Vehicle } from "@/app/types/vehicle";

type CityCarsClientProps = {
  vehicles: Vehicle[];
};

type SizeFilter = "all-compact" | "supermini" | "hatchback";
type SortMode = "efficiency" | "length" | "price" | "range";

const INITIAL_VISIBLE_COUNT = 10;

export default function CityCarsClient({ vehicles }: CityCarsClientProps) {
  const [sizeFilter, setSizeFilter] = useState<SizeFilter>("all-compact");
  const [sortMode, setSortMode] = useState<SortMode>("efficiency");
  const [showAll, setShowAll] = useState(false);

  const cityVehicles = vehicles
    .filter((vehicle) => {
      const lengthMm = vehicle.vehicleLength;
      const isHatch = vehicle.bodyType === "Hatchback";

      // Exclude large SUVs/estates/saloons over 4.45m; keep compact hatchbacks & small crossovers <= 4.35m
      const isCompactFootprint =
        (lengthMm !== null && lengthMm <= 4350) ||
        (isHatch && (lengthMm === null || lengthMm <= 4420));

      if (!isCompactFootprint) return false;

      if (sizeFilter === "supermini") {
        return lengthMm !== null && lengthMm <= 4100;
      }
      if (sizeFilter === "hatchback") {
        return isHatch;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortMode === "length") {
        return (a.vehicleLength ?? 9999) - (b.vehicleLength ?? 9999);
      }
      if (sortMode === "price") {
        return (a.price ?? 999999) - (b.price ?? 999999);
      }
      if (sortMode === "range") {
        return (b.rangeReal ?? 0) - (a.rangeReal ?? 0);
      }
      // Default: highest efficiency (mi/kWh), then lowest price
      const effDiff = (b.efficiency ?? 0) - (a.efficiency ?? 0);
      if (effDiff !== 0) return effDiff;
      return (a.price ?? 999999) - (b.price ?? 999999);
    });

  const hasMore = cityVehicles.length > INITIAL_VISIBLE_COUNT;
  const hiddenCount = cityVehicles.length - INITIAL_VISIBLE_COUNT;

  const handleFilterChange = (mode: SizeFilter) => {
    setSizeFilter(mode);
    setShowAll(false);
  };

  const handleSortChange = (mode: SortMode) => {
    setSortMode(mode);
    setShowAll(false);
  };

  const chipClass = (active: boolean) =>
    active
      ? "cursor-pointer rounded-full bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-500"
      : "cursor-pointer rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-500 hover:text-cyan-400";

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
            Best Small & City Electric Cars in the UK
          </h1>

          <p className="max-w-3xl text-lg text-slate-300">
            Compare nimble, easy-to-park UK electric cars built for town
            driving, tight residential streets and low running costs—ranked by
            efficiency, exterior length, real-world range and price.
          </p>
        </div>

        {/* Moved-up Editorial Explainer Box */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="mb-3 text-lg font-bold text-white">
            Why Small EVs Excel in UK Towns & Cities
          </h2>

          <div className="grid gap-4 text-sm leading-relaxed text-slate-300 md:grid-cols-3">
            <p>
              <strong className="text-white">Built for UK parking bays:</strong>{" "}
              Standard UK supermarket and multi-storey bays measure 4.8m ×
              2.4m. Compact EVs under 4.35m leave generous room to open doors
              and manoeuvre in tight streets.
            </p>

            <p>
              <strong className="text-white">Peak urban efficiency:</strong>{" "}
              Regenerative braking recovers energy in stop-start traffic, while
              lighter kerb weights help city EVs regularly beat their official
              efficiency ratings around town.
            </p>

            <p>
              <strong className="text-white">Smaller batteries cost less:</strong>{" "}
              If you drive under 40 miles a day, a 40–55 kWh battery keeps the
              purchase price low and refills overnight on a standard 7 kW home
              wallbox in 6–8 hours.
            </p>
          </div>
        </section>

        {/* Filter & Sort Bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => handleFilterChange("all-compact")}
                className={chipClass(sizeFilter === "all-compact")}
              >
                All Compact EVs (Under 4.35m)
              </button>

              <button
                type="button"
                onClick={() => handleFilterChange("supermini")}
                className={chipClass(sizeFilter === "supermini")}
              >
                Ultra-Compact & Superminis (Under 4.10m)
              </button>

              <button
                type="button"
                onClick={() => handleFilterChange("hatchback")}
                className={chipClass(sizeFilter === "hatchback")}
              >
                Hatchbacks Only
              </button>
            </div>

            <p className="text-sm text-slate-400">
              Showing{" "}
              <span className="font-semibold text-white">
                {showAll
                  ? cityVehicles.length
                  : Math.min(INITIAL_VISIBLE_COUNT, cityVehicles.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-white">
                {cityVehicles.length}
              </span>{" "}
              compact city-friendly electric cars
            </p>
          </div>

          <div className="shrink-0">
            <label
              htmlFor="citySort"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
            >
              Sort By
            </label>
            <select
              id="citySort"
              value={sortMode}
              onChange={(e) => handleSortChange(e.target.value as SortMode)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value="efficiency">Highest Efficiency (mi/kWh)</option>
              <option value="length">Shortest Length (Easiest Parking)</option>
              <option value="price">Lowest New Price (£)</option>
              <option value="range">Longest Real-World Range</option>
            </select>
          </div>
        </div>

        {/* Ranked Vehicle List (all rendered in DOM for SEO; overflow hidden via CSS) */}
        <div className="grid gap-4">
          {cityVehicles.map((vehicle, index) => {
            const isHidden = !showAll && index >= INITIAL_VISIBLE_COUNT;
            const lengthMeters = vehicle.vehicleLength
              ? (vehicle.vehicleLength / 1000).toFixed(2)
              : null;

            return (
              <Link
                key={vehicle.slug}
                href={`/vehicles/${vehicle.slug}?source=guide-city`}
                className={`group rounded-3xl border border-slate-700 bg-slate-900 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-cyan-500 hover:shadow-lg hover:shadow-cyan-950/20 ${
                  isHidden ? "hidden" : "block"
                }`}
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-300">
                      #{index + 1}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-2xl font-bold transition-colors group-hover:text-cyan-400">
                          {vehicle.make} {vehicle.model}
                        </h2>

                        {vehicle.vehicleLength !== null &&
                          vehicle.vehicleLength <= 4100 && (
                            <span className="shrink-0 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                              City Supermini
                            </span>
                          )}
                      </div>

                      <p className="truncate text-slate-400">
                        {vehicle.variant}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 lg:shrink-0 lg:flex-nowrap lg:justify-end">
                    {vehicle.efficiency && (
                      <span className="min-w-[115px] whitespace-nowrap rounded-full bg-cyan-600 px-3.5 py-1 text-center text-sm font-semibold text-white">
                        {vehicle.efficiency} mi/kWh
                      </span>
                    )}

                    {lengthMeters && (
                      <span className="min-w-[105px] whitespace-nowrap rounded-full bg-slate-800 px-3.5 py-1 text-center text-sm">
                        {lengthMeters}m Long
                      </span>
                    )}

                    {vehicle.rangeReal && (
                      <span className="min-w-[115px] whitespace-nowrap rounded-full bg-slate-800 px-3.5 py-1 text-center text-sm">
                        {vehicle.rangeReal} mi Range
                      </span>
                    )}

                    {vehicle.price && (
                      <span className="min-w-[100px] whitespace-nowrap rounded-full bg-slate-800 px-3.5 py-1 text-center text-sm">
                        £{vehicle.price.toLocaleString()}
                      </span>
                    )}

                    {vehicle.estimatedUsedPrice && (
                      <span className="min-w-[125px] whitespace-nowrap rounded-full border border-slate-700 bg-slate-800/70 px-3.5 py-1 text-center text-sm text-slate-300">
                        Used ~£{vehicle.estimatedUsedPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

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
                : `View All ${cityVehicles.length} Vehicles (+${hiddenCount} more) ↓`}
            </button>
          </div>
        )}

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
