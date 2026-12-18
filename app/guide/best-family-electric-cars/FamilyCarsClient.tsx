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

type FamilyCarsClientProps = {
  vehicles: Vehicle[];
};

type FilterMode = "all-family" | "7-seat" | "big-boot";
type SortMode = "space" | "boot" | "range" | "price";

const INITIAL_VISIBLE_COUNT = 10;

export default function FamilyCarsClient({ vehicles }: FamilyCarsClientProps) {
  const [filterMode, setFilterMode] = useState<FilterMode>("all-family");
  const [sortMode, setSortMode] = useState<SortMode>("space");
  const [showAll, setShowAll] = useState(false);

  const { selectedSlugs, selectedVehicles, toggleCompare, clearCompare } =
    useGuideCompare(vehicles);

  const familyVehicles = vehicles
    .filter((vehicle) => {
      const isSevenSeater = (vehicle.seats ?? 0) >= 6;
      const hasLargeBoot =
        (vehicle.seats ?? 5) >= 5 && (vehicle.bootSpace ?? 0) >= 500;

      if (filterMode === "7-seat") return isSevenSeater;
      if (filterMode === "big-boot") return hasLargeBoot;
      return isSevenSeater || hasLargeBoot;
    })
    .sort((a, b) => {
      if (sortMode === "boot") {
        return (b.bootSpace ?? 0) - (a.bootSpace ?? 0);
      }
      if (sortMode === "range") {
        return (b.rangeReal ?? 0) - (a.rangeReal ?? 0);
      }
      if (sortMode === "price") {
        return (a.price ?? 999999) - (b.price ?? 999999);
      }

      if (filterMode === "all-family") {
        const aMultiSeat = (a.seats ?? 0) >= 6 ? 1 : 0;
        const bMultiSeat = (b.seats ?? 0) >= 6 ? 1 : 0;
        if (bMultiSeat !== aMultiSeat) return bMultiSeat - aMultiSeat;
      }

      const bootDiff = (b.bootSpace ?? 0) - (a.bootSpace ?? 0);
      if (bootDiff !== 0) return bootDiff;

      return (b.rangeReal ?? 0) - (a.rangeReal ?? 0);
    });

  const hasMore = familyVehicles.length > INITIAL_VISIBLE_COUNT;
  const hiddenCount = familyVehicles.length - INITIAL_VISIBLE_COUNT;

  const handleFilterChange = (mode: FilterMode) => {
    setFilterMode(mode);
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
            Best 7-Seat &amp; Family Electric Cars in the UK
          </h1>

          <p className="max-w-3xl text-lg text-slate-300">
            Compare UK-market 6 and 7-seat EVs alongside spacious family SUVs
            and estates with 500+ litres of boot space—ranked by cabin capacity,
            luggage volume, real-world range and pricing.
          </p>
        </div>

        {/* Editorial Explainer Box */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="mb-3 text-lg font-bold text-white">
            Choosing a Practical Family Electric Car
          </h2>

          <div className="grid gap-4 text-sm leading-relaxed text-slate-300 md:grid-cols-3">
            <p>
              <strong className="text-white">Flat floors free up space:</strong>{" "}
              Dedicated EV platforms remove the central transmission tunnel,
              giving middle-seat passengers flat footwells and wider ISOFIX
              access.
            </p>

            <p>
              <strong className="text-white">Check third-row boot depth:</strong>{" "}
              If you regularly carry six or seven people, look closely at
              luggage space behind row three—and prioritise fast DC charging for
              family holidays.
            </p>

            <p>
              <strong className="text-white">Estates vs big SUVs:</strong>{" "}
              Five-seat electric estates and mid-size SUVs with 500L+ boots
              swallow prams, dogs and suitcases without the extra weight or
              running cost of a 7-seater.
            </p>
          </div>
        </section>

        {/* Filter & Sort Bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => handleFilterChange("all-family")}
                className={chipClass(filterMode === "all-family")}
              >
                All Family EVs (6/7 Seats &amp; 500L+ Boot)
              </button>

              <button
                type="button"
                onClick={() => handleFilterChange("7-seat")}
                className={chipClass(filterMode === "7-seat")}
              >
                6 &amp; 7-Seater EVs Only
              </button>

              <button
                type="button"
                onClick={() => handleFilterChange("big-boot")}
                className={chipClass(filterMode === "big-boot")}
              >
                Large Boot (500L+)
              </button>
            </div>

            <p className="text-sm text-slate-400">
              Showing{" "}
              <span className="font-semibold text-white">
                {showAll
                  ? familyVehicles.length
                  : Math.min(INITIAL_VISIBLE_COUNT, familyVehicles.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-white">
                {familyVehicles.length}
              </span>{" "}
              practical family electric vehicles
            </p>
          </div>

          <div className="shrink-0">
            <label
              htmlFor="familySort"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
            >
              Sort By
            </label>
            <select
              id="familySort"
              value={sortMode}
              onChange={(e) => handleSortChange(e.target.value as SortMode)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value="space">Seats &amp; Boot Space</option>
              <option value="boot">Largest Boot Volume (L)</option>
              <option value="range">Longest Real-World Range</option>
              <option value="price">Lowest UK Price (£)</option>
            </select>
          </div>
        </div>

        {/* Ranked Vehicle List */}
        <div className="grid gap-4">
          {familyVehicles.map((vehicle, index) => {
            const isHidden = !showAll && index >= INITIAL_VISIBLE_COUNT;
            const isSelected = selectedSlugs.includes(vehicle.slug);
            const isMultiSeat = (vehicle.seats ?? 0) >= 6;

            return (
              <Link
                key={vehicle.slug}
                href={`/vehicles/${vehicle.slug}?source=guide-family`}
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

                        {isMultiSeat && (
                          <span className="whitespace-nowrap rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                            {vehicle.seats}-Seater
                          </span>
                        )}
                      </div>

                      <p className="mt-0.5 truncate text-sm text-slate-400">
                        {vehicle.variant}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">
                    {vehicle.seats && (
                      <span className="w-[78px] whitespace-nowrap rounded-full bg-cyan-600 px-2.5 py-1 text-center text-xs font-semibold text-white">
                        {vehicle.seats} seats
                      </span>
                    )}

                    {vehicle.bootSpace && (
                      <span className="w-[92px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {vehicle.bootSpace} L boot
                      </span>
                    )}

                    {vehicle.bodyType && (
                      <span className="w-[82px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {vehicle.bodyType}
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
                : `View All ${familyVehicles.length} Vehicles (+${hiddenCount} more) ↓`}
            </button>
          </div>
        )}

        {/* Next-Step Tools CTA */}
        <section className="mt-10 flex flex-col justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">
              Need help narrowing down the right family EV?
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Try our interactive EV Matcher or check which family cars can also
              tow a touring caravan safely.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/recommend"
              className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              Find My EV →
            </Link>
            <Link
              href="/guide/best-electric-cars-for-towing"
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              Best Towing EVs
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
