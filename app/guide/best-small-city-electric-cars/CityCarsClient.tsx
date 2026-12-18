"use client";

import { useState } from "react";
import Link from "next/link";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import GuideCompareBar, {
  GuideCompareButton,
  useGuideCompare,
} from "@/app/components/guides/GuideCompareBar";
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

  const { selectedSlugs, selectedVehicles, toggleCompare, clearCompare } =
    useGuideCompare(vehicles);

  const cityVehicles = vehicles
    .filter((vehicle) => {
      const lengthMm = vehicle.vehicleLength;
      const isHatch = vehicle.bodyType === "Hatchback";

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
      <div className="mx-auto max-w-7xl px-4 py-8 pb-28">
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
            Best Small &amp; City Electric Cars in the UK
          </h1>

          <p className="max-w-3xl text-lg text-slate-300">
            Compare nimble, easy-to-park UK electric cars built for town
            driving, tight residential streets and low running costs—ranked by
            efficiency, exterior length, real-world range and price.
          </p>
        </div>

        {/* Editorial Explainer Box */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="mb-3 text-lg font-bold text-white">
            Why Small EVs Excel in UK Towns &amp; Cities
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
                Ultra-Compact &amp; Superminis (Under 4.10m)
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

        {/* Ranked Vehicle List */}
        <div className="grid gap-4">
          {cityVehicles.map((vehicle, index) => {
            const isHidden = !showAll && index >= INITIAL_VISIBLE_COUNT;
            const isSelected = selectedSlugs.includes(vehicle.slug);
            const lengthMeters = vehicle.vehicleLength
              ? (vehicle.vehicleLength / 1000).toFixed(2)
              : null;

            return (
              <Link
                key={vehicle.slug}
                href={`/vehicles/${vehicle.slug}?source=guide-city`}
                className={`group rounded-3xl border p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-cyan-950/20 ${
                  isSelected
                    ? "border-cyan-400 bg-cyan-950/20"
                    : "border-slate-700 bg-slate-900 hover:border-cyan-500"
                } ${isHidden ? "hidden" : "block"}`}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-300">
                      #{index + 1}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-bold leading-tight transition-colors group-hover:text-cyan-400">
                          {vehicle.make} {vehicle.model}
                        </h2>

                        {vehicle.vehicleLength !== null &&
                          vehicle.vehicleLength <= 4100 && (
                            <span className="whitespace-nowrap rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                              Supermini
                            </span>
                          )}
                      </div>

                      <p className="mt-0.5 truncate text-sm text-slate-400">
                        {vehicle.variant}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">
                    {vehicle.efficiency && (
                      <span className="w-[96px] whitespace-nowrap rounded-full bg-cyan-600 px-2.5 py-1 text-center text-xs font-semibold text-white">
                        {vehicle.efficiency} mi/kWh
                      </span>
                    )}

                    {lengthMeters && (
                      <span className="w-[92px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {lengthMeters}m long
                      </span>
                    )}

                    {vehicle.rangeReal && (
                      <span className="w-[96px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {vehicle.rangeReal} mi range
                      </span>
                    )}

                    {vehicle.price && (
                      <span className="w-[88px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs font-medium text-white">
                        £{vehicle.price.toLocaleString()}
                      </span>
                    )}

                    {vehicle.estimatedUsedPrice && (
                      <span className="w-[106px] whitespace-nowrap rounded-full border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-center text-xs text-slate-300">
                        Used ~£{vehicle.estimatedUsedPrice.toLocaleString()}
                      </span>
                    )}

                    <GuideCompareButton
                      isSelected={isSelected}
                      onToggle={(e: React.MouseEvent<HTMLButtonElement>) =>
                        toggleCompare(e, vehicle.slug)
                      }
                    />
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

        {/* Next-Step Tools CTA */}
        <section className="mt-10 flex flex-col justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">
              Live in a flat or terraced house without a driveway?
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              See how cross-pavement gullies, the £500 OZEV grant and smart
              tariffs work for compact city EVs.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/guide/ev-charging-without-a-driveway"
              className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              No-Driveway Guide →
            </Link>
            <Link
              href="/calculator"
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              Cost Calculator
            </Link>
          </div>
        </section>

        <SiteFooter />
      </div>

      <GuideCompareBar
        selectedVehicles={selectedVehicles}
        onClear={clearCompare}
      />
    </SiteLayout>
  );
}
