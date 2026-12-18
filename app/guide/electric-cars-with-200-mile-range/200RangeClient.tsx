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

type RangeClientProps = {
  vehicles: Vehicle[];
};

const INITIAL_VISIBLE_COUNT = 10;

export default function RangeClient({ vehicles }: RangeClientProps) {
  const [minRange, setMinRange] = useState(200);
  const [showAll, setShowAll] = useState(false);

  const { selectedSlugs, selectedVehicles, toggleCompare, clearCompare } =
    useGuideCompare(vehicles);

  const longRangeVehicles = vehicles
    .filter((vehicle) => (vehicle.rangeReal ?? 0) >= minRange)
    .sort((a, b) => (b.rangeReal ?? 0) - (a.rangeReal ?? 0));

  const hasMore = longRangeVehicles.length > INITIAL_VISIBLE_COUNT;
  const hiddenCount = longRangeVehicles.length - INITIAL_VISIBLE_COUNT;

  const handleRangeChange = (newRange: number) => {
    setMinRange(newRange);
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
            EV Guides
          </p>

          <h1 className="mt-2 mb-4 text-4xl font-bold lg:text-5xl">
            Electric Cars With Over 200 Miles Real-World Range
          </h1>

          <p className="max-w-3xl text-lg text-slate-300">
            Looking for an electric vehicle capable of more than 200 miles of
            real-world driving? Compare UK-market EVs by realistic range,
            battery capacity, efficiency and rapid charging speed to find the
            best fit for commuting and long motorway runs.
          </p>
        </div>

        {/* Editorial Explainer Box */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="mb-3 text-lg font-bold text-white">
            What Does Real-World EV Range Mean?
          </h2>

          <div className="grid gap-4 text-sm leading-relaxed text-slate-300 md:grid-cols-3">
            <p>
              <strong className="text-white">WLTP vs UK roads:</strong>{" "}
              Official WLTP figures are lab-tested benchmarks, whereas
              real-world range reflects mixed UK urban, A-road and 70 mph
              motorway driving.
            </p>

            <p>
              <strong className="text-white">Weather &amp; speed matter:</strong>{" "}
              Cold winter temperatures, cabin heating, hills and sustained
              motorway speeds trim range, making 200+ real-world miles a sweet
              spot for everyday confidence.
            </p>

            <p>
              <strong className="text-white">Balance range with speed:</strong>{" "}
              Pairing strong efficiency (mi/kWh) with fast DC charging often
              gets you across the UK faster than hauling an oversized battery.
            </p>
          </div>
        </section>

        {/* Filter Bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <label
              htmlFor="minRange"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Minimum Real-World Range
            </label>

            <select
              id="minRange"
              value={minRange}
              onChange={(e) => handleRangeChange(Number(e.target.value))}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value={200}>200+ miles</option>
              <option value={250}>250+ miles</option>
              <option value={300}>300+ miles</option>
              <option value={350}>350+ miles</option>
            </select>
          </div>

          <p className="text-sm text-slate-400">
            Showing{" "}
            <span className="font-semibold text-white">
              {showAll
                ? longRangeVehicles.length
                : Math.min(INITIAL_VISIBLE_COUNT, longRangeVehicles.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-white">
              {longRangeVehicles.length}
            </span>{" "}
            EVs with {minRange}+ miles real-world range
          </p>
        </div>

        {/* Ranked Vehicle List */}
        <div className="grid gap-4">
          {longRangeVehicles.map((vehicle, index) => {
            const isHidden = !showAll && index >= INITIAL_VISIBLE_COUNT;
            const isSelected = selectedSlugs.includes(vehicle.slug);

            return (
              <Link
                key={vehicle.slug}
                href={`/vehicles/${vehicle.slug}?source=guide-range`}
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
                      <h2 className="text-xl font-bold leading-tight transition-colors group-hover:text-cyan-400">
                        {vehicle.make} {vehicle.model}
                      </h2>

                      <p className="mt-0.5 truncate text-sm text-slate-400">
                        {vehicle.variant}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">
                    <span className="w-[116px] whitespace-nowrap rounded-full bg-cyan-600 px-3 py-1 text-center text-xs font-semibold text-white">
                      {vehicle.rangeReal} mi range
                    </span>

                    {vehicle.batterySize && (
                      <span className="w-[90px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {vehicle.batterySize} kWh
                      </span>
                    )}

                    {vehicle.efficiency && (
                      <span className="w-[96px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {vehicle.efficiency} mi/kWh
                      </span>
                    )}

                    {vehicle.dcCharge && (
                      <span className="w-[90px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {vehicle.dcCharge} kW DC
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
                : `View All ${longRangeVehicles.length} Vehicles (+${hiddenCount} more) ↓`}
            </button>
          </div>
        )}

        {/* Next-Step Tools CTA */}
        <section className="mt-10 flex flex-col justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">
              Planning a long motorway run or towing a caravan?
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Check how your shortlist holds up at 60 mph with a tourer hitched
              or model your annual tariff costs.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/guide/best-electric-cars-for-towing"
              className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              Towing Range Guide →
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
