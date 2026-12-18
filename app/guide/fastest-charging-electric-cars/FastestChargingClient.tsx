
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

type FastestChargingClientProps = {
  vehicles: Vehicle[];
};

type SortMode = "10_to_80" | "peak_kw";

const INITIAL_VISIBLE_COUNT = 10;

export default function FastestChargingClient({
  vehicles,
}: FastestChargingClientProps) {
  const [minDcKw, setMinDcKw] = useState(150);
  const [sortBy, setSortBy] = useState<SortMode>("10_to_80");
  const [showAll, setShowAll] = useState(false);

  const { selectedSlugs, selectedVehicles, toggleCompare, clearCompare } =
    useGuideCompare(vehicles);

  const fastChargingVehicles = vehicles
    .filter((vehicle) => (vehicle.dcCharge ?? 0) >= minDcKw)
    .map((vehicle) => {
      const hasRealCurve = Boolean(
        vehicle.charging10to80Mins &&
          vehicle.charging10to80Mins > 0 &&
          vehicle.batterySize &&
          vehicle.batterySize > 0
      );

      const sustainedAvgKw = hasRealCurve
        ? ((vehicle.batterySize ?? 0) * 0.7) /
          ((vehicle.charging10to80Mins ?? 30) / 60)
        : (vehicle.dcCharge ?? 0) * 0.75;

      const kwhAdded15Min = sustainedAvgKw * 0.25;
      const estimatedMiles15Min = vehicle.efficiency
        ? Math.round(kwhAdded15Min * vehicle.efficiency)
        : null;

      return {
        ...vehicle,
        sustainedAvgKw: Math.round(sustainedAvgKw),
        estimatedMiles15Min,
      };
    })
    .sort((a, b) => {
      if (sortBy === "10_to_80") {
        const timeA = a.charging10to80Mins ?? 999;
        const timeB = b.charging10to80Mins ?? 999;
        if (timeA !== timeB) return timeA - timeB;
      }
      return (b.dcCharge ?? 0) - (a.dcCharge ?? 0);
    });

  const hasMore = fastChargingVehicles.length > INITIAL_VISIBLE_COUNT;
  const hiddenCount = fastChargingVehicles.length - INITIAL_VISIBLE_COUNT;

  const handleSpeedChange = (newSpeed: number) => {
    setMinDcKw(newSpeed);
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
            Fastest Charging Electric Cars in the UK
          </h1>

          <p className="max-w-3xl text-lg text-slate-300">
            Compare UK-market electric vehicles by real-world 10–80% rapid
            charge time, peak DC speed, battery capacity and efficiency to find
            EVs built for quick motorway top-ups.
          </p>
        </div>

        {/* Editorial Explainer Box */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="mb-3 text-lg font-bold text-white">
            Peak kW vs Real-World 10–80% Charging Speed
          </h2>

          <div className="grid gap-4 text-sm leading-relaxed text-slate-300 md:grid-cols-3">
            <p>
              <strong className="text-white">Peak DC speed (kW)</strong> is the
              maximum rate an EV can draw from a 150 kW–400 kW motorway hub
              under ideal battery temperature and low state of charge.
            </p>

            <p>
              <strong className="text-white">10–80% time matters most:</strong>{" "}
              800V architectures hold high power across the curve—completing a
              10–80% motorway stop in 17–21 minutes even when peak kW looks
              similar on paper.
            </p>

            <p>
              <strong className="text-white">Efficiency multiplies speed:</strong>{" "}
              an efficient EV achieving 4.0+ mi/kWh adds far more motorway miles
              per minute plugged in than a heavier SUV at the same kW rate.
            </p>
          </div>
        </section>

        {/* Filter & Sort Bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-wrap gap-4">
            <div>
              <label
                htmlFor="minDcKw"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Minimum Peak DC Speed
              </label>

              <select
                id="minDcKw"
                value={minDcKw}
                onChange={(e) => handleSpeedChange(Number(e.target.value))}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value={100}>100 kW+</option>
                <option value={150}>150 kW+</option>
                <option value={200}>200 kW+</option>
                <option value={250}>250 kW+</option>
                <option value={300}>300 kW+</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="sortBy"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Rank By
              </label>

              <select
                id="sortBy"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as SortMode);
                  setShowAll(false);
                }}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="10_to_80">Fastest 10–80% Time</option>
                <option value="peak_kw">Highest Peak DC (kW)</option>
              </select>
            </div>
          </div>

          <p className="text-sm text-slate-400">
            Showing{" "}
            <span className="font-semibold text-white">
              {showAll
                ? fastChargingVehicles.length
                : Math.min(INITIAL_VISIBLE_COUNT, fastChargingVehicles.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-white">
              {fastChargingVehicles.length}
            </span>{" "}
            EVs capable of {minDcKw} kW+ DC rapid charging
          </p>
        </div>

        {/* Ranked Vehicle List */}
        <div className="grid gap-4">
          {fastChargingVehicles.map((vehicle, index) => {
            const isHidden = !showAll && index >= INITIAL_VISIBLE_COUNT;
            const isSelected = selectedSlugs.includes(vehicle.slug);

            return (
              <Link
                key={vehicle.slug}
                href={`/vehicles/${vehicle.slug}?source=guide-charging`}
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
                    {vehicle.charging10to80Mins && (
                      <span className="w-[116px] whitespace-nowrap rounded-full bg-emerald-600 px-2.5 py-1 text-center text-xs font-semibold text-white">
                        ⚡ {vehicle.charging10to80Mins}m (10–80%)
                      </span>
                    )}

                    <span className="w-[100px] whitespace-nowrap rounded-full bg-cyan-600 px-2.5 py-1 text-center text-xs font-semibold text-white">
                      {vehicle.dcCharge} kW max
                    </span>

                    {vehicle.estimatedMiles15Min && (
                      <span className="w-[112px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        ~{vehicle.estimatedMiles15Min} mi / 15m
                      </span>
                    )}

                    {vehicle.rangeReal && (
                      <span className="w-[96px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {vehicle.rangeReal} mi range
                      </span>
                    )}

                    {vehicle.batterySize && (
                      <span className="w-[84px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                        {vehicle.batterySize} kWh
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
                : `View All ${fastChargingVehicles.length} Vehicles (+${hiddenCount} more) ↓`}
            </button>
          </div>
        )}

        {/* Next-Step Tools CTA */}
        <section className="mt-10 flex flex-col justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">
              Balancing rapid motorway stops with home tariff costs?
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Compare overnight smart tariffs against public rapid pricing in our
              Cost Calculator.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/calculator"
              className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              Open Cost Calculator →
            </Link>
            <Link
              href="/guide/ev-tariffs"
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              Compare EV Tariffs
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