
"use client";

import type React from "react";
import { useState } from "react";
import Link from "next/link";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import GuideCompareBar, {
  GuideCompareButton,
  useGuideCompare,
} from "@/app/components/guides/GuideCompareBar";
import { Vehicle } from "@/app/types/vehicle";

type Under50kClientProps = {
  vehicles: Vehicle[];
};

type SortMode = "range" | "value" | "efficiency" | "charging" | "boot";

const INITIAL_VISIBLE_COUNT = 10;

export default function Under50kClient({ vehicles }: Under50kClientProps) {
  const [bodyType, setBodyType] = useState<string>("Any");
  const [sortMode, setSortMode] = useState<SortMode>("range");
  const [showAll, setShowAll] = useState(false);

  const { selectedSlugs, selectedVehicles, toggleCompare, clearCompare } =
    useGuideCompare(vehicles);

  const availableBodyTypes = [
    "Any",
    ...new Set(
      vehicles
        .filter((v) => v.price !== null && v.price > 0 && v.price <= 50000)
        .map((v) => v.bodyType)
        .filter((b): b is NonNullable<Vehicle["bodyType"]> => Boolean(b))
    ),
  ];

  const eligibleVehicles = vehicles
    .filter((vehicle) => {
      if (
        vehicle.price === null ||
        vehicle.price <= 0 ||
        vehicle.price > 50000
      ) {
        return false;
      }
      if (bodyType !== "Any" && vehicle.bodyType !== bodyType) return false;
      return true;
    })
    .map((vehicle) => {
      const headroom = 50000 - (vehicle.price ?? 50000);
      return {
        ...vehicle,
        headroom,
      };
    })
    .sort((a, b) => {
      if (sortMode === "value") {
        const aRatio = (a.rangeReal ?? 0) / Math.max(a.price ?? 1, 1);
        const bRatio = (b.rangeReal ?? 0) / Math.max(b.price ?? 1, 1);
        return bRatio - aRatio;
      }
      if (sortMode === "efficiency") {
        return (b.efficiency ?? 0) - (a.efficiency ?? 0);
      }
      if (sortMode === "charging") {
        return (b.dcCharge ?? 0) - (a.dcCharge ?? 0);
      }
      if (sortMode === "boot") {
        return (b.bootSpace ?? 0) - (a.bootSpace ?? 0);
      }
      return (b.rangeReal ?? 0) - (a.rangeReal ?? 0);
    });

  const hasMore = eligibleVehicles.length > INITIAL_VISIBLE_COUNT;
  const hiddenCount = eligibleVehicles.length - INITIAL_VISIBLE_COUNT;

  const handleBodyChange = (type: string) => {
    setBodyType(type);
    setShowAll(false);
  };

  const handleSortChange = (mode: SortMode) => {
    setSortMode(mode);
    setShowAll(false);
  };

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
            EV Tax &amp; Buying Guides
          </p>

          <h1 className="mt-2 mb-4 text-4xl font-bold lg:text-5xl">
            Best Electric Cars Under £50,000 (Avoid Luxury Car Tax)
          </h1>

          <p className="max-w-3xl text-lg text-slate-300">
            Zero-emission cars priced at £50,000 or less avoid the UK’s
            £440/year Expensive Car Supplement—saving £2,200 in road tax over
            five years. Compare {eligibleVehicles.length} qualifying EVs ranked
            by real-world range, value, efficiency and charging speed.
          </p>
        </div>

        {/* Editorial Explainer Box */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="mb-3 text-lg font-bold text-white">
            How the £50,000 EV Luxury Car Supplement Works (2026/27)
          </h2>

          <div className="grid gap-4 text-sm leading-relaxed text-slate-300 md:grid-cols-3">
            <p>
              <strong className="text-white">Save £2,200 over 5 years:</strong>{" "}
              EVs with a list price over £50,000 pay an extra £440/year on top
              of the £200 standard VED rate (£640/yr total) from years 2 to 6
              after registration.
            </p>

            <p>
              <strong className="text-white">Watch factory options:</strong>{" "}
              HMRC tests the official P11D list price at first registration,
              including metallic paint and option packs—not dealer discounts.
              Check headroom under £50k carefully.
            </p>

            <p>
              <strong className="text-white">£50,000 exact is exempt:</strong>{" "}
              The threshold must be exceeded—a car with an official list price
              of £50,000 or below pays only the standard £200/year VED rate.
            </p>
          </div>
        </section>

        {/* Filter & Sort Bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label
                htmlFor="bodyTypeFilter"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Body Style
              </label>

              <select
                id="bodyTypeFilter"
                value={bodyType}
                onChange={(e) => handleBodyChange(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
              >
                {availableBodyTypes.map((type) => (
                  <option key={type} value={type}>
                    {type === "Any" ? "All Body Styles" : type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sortUnder50k"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Rank By
              </label>

              <select
                id="sortUnder50k"
                value={sortMode}
                onChange={(e) => handleSortChange(e.target.value as SortMode)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="range">Longest Real-World Range</option>
                <option value="value">Best Range per £1,000</option>
                <option value="efficiency">Highest Efficiency (mi/kWh)</option>
                <option value="charging">Fastest DC Charging (kW)</option>
                <option value="boot">Largest Boot Space (L)</option>
              </select>
            </div>
          </div>

          <p className="text-sm text-slate-400">
            Showing{" "}
            <span className="font-semibold text-white">
              {showAll
                ? eligibleVehicles.length
                : Math.min(INITIAL_VISIBLE_COUNT, eligibleVehicles.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-white">
              {eligibleVehicles.length}
            </span>{" "}
            EVs priced at £50,000 or less
          </p>
        </div>

        {/* Ranked Vehicle List */}
        <div className="grid gap-4">
          {eligibleVehicles.map((vehicle, index) => {
            const isHidden = !showAll && index >= INITIAL_VISIBLE_COUNT;
            const isSelected = selectedSlugs.includes(vehicle.slug);
            const tightHeadroom = vehicle.headroom <= 1500;

            return (
              <Link
                key={vehicle.slug}
                href={`/vehicles/${vehicle.slug}?source=guide-under-50k`}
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

                        {tightHeadroom ? (
                          <span className="whitespace-nowrap rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                            £{vehicle.headroom.toLocaleString()} headroom
                          </span>
                        ) : (
                          <span className="whitespace-nowrap rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                            VED Exempt
                          </span>
                        )}
                      </div>

                      <p className="mt-0.5 truncate text-sm text-slate-400">
                        {vehicle.variant}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">
                    <span className="w-[92px] whitespace-nowrap rounded-full bg-cyan-600 px-2.5 py-1 text-center text-xs font-semibold text-white">
                      £{(vehicle.price ?? 0).toLocaleString()}
                    </span>

                    {vehicle.rangeReal && (
                      <span className="w-[96px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {vehicle.rangeReal} mi range
                      </span>
                    )}

                    {vehicle.dcCharge && (
                      <span className="w-[90px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {vehicle.dcCharge} kW DC
                      </span>
                    )}

                    {vehicle.efficiency && (
                      <span className="w-[96px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {vehicle.efficiency} mi/kWh
                      </span>
                    )}

                    {vehicle.bootSpace && (
                      <span className="w-[88px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {vehicle.bootSpace} L boot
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
                : `View All ${eligibleVehicles.length} Vehicles (+${hiddenCount} more) ↓`}
            </button>
          </div>
        )}

        {/* Next-Step Tools CTA */}
        <section className="mt-10 flex flex-col justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">
              Running one of these as a company car or salary sacrifice EV?
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Check 2026/27 4% BiK rates, the 2030/31 10% schedule, or compare
              Electric Car Grant discounts.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/company-car-bik"
              className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              BiK Calculator →
            </Link>
            <Link
              href="/guide/electric-car-grant-eligible-evs"
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              Grant-Eligible EVs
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
