"use client";

import { useState } from "react";
import Link from "next/link";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import GuideCompareBar, {
  GuideCompareButton,
  useGuideCompare,
} from "@/app/components/guides/GuideCompareBar";
import {
  getEffectivePurchasePrice,
  getElectricCarGrantAmount,
} from "@/app/lib/ukTaxConstants";
import { Vehicle } from "@/app/types/vehicle";

type ElectricCarGrantClientProps = {
  vehicles: Vehicle[];
};

type BandFilter = "all" | "band1" | "band2";
type SortMode = "effective-price" | "range" | "value" | "efficiency";

const INITIAL_VISIBLE_COUNT = 10;

export default function ElectricCarGrantClient({
  vehicles,
}: ElectricCarGrantClientProps) {
  const [bandFilter, setBandFilter] = useState<BandFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("effective-price");
  const [showAll, setShowAll] = useState(false);

  const { selectedSlugs, selectedVehicles, toggleCompare, clearCompare } =
    useGuideCompare(vehicles);

  const grantVehicles = vehicles
    .filter((vehicle) => {
      if (!vehicle.electricCarGrantBand) return false;
      if (bandFilter !== "all" && vehicle.electricCarGrantBand !== bandFilter) {
        return false;
      }
      return true;
    })
    .map((vehicle) => {
      const discount = getElectricCarGrantAmount(vehicle.electricCarGrantBand);
      const effectivePrice =
        getEffectivePurchasePrice(
          vehicle.price,
          vehicle.electricCarGrantBand
        ) ?? vehicle.price;

      return {
        ...vehicle,
        discount,
        effectivePrice,
      };
    })
    .sort((a, b) => {
      if (sortMode === "range") {
        return (b.rangeReal ?? 0) - (a.rangeReal ?? 0);
      }
      if (sortMode === "efficiency") {
        return (b.efficiency ?? 0) - (a.efficiency ?? 0);
      }
      if (sortMode === "value") {
        const aRatio = (a.rangeReal ?? 0) / Math.max(a.effectivePrice ?? 1, 1);
        const bRatio = (b.rangeReal ?? 0) / Math.max(b.effectivePrice ?? 1, 1);
        return bRatio - aRatio;
      }
      return (a.effectivePrice ?? 999999) - (b.effectivePrice ?? 999999);
    });

  const hasMore = grantVehicles.length > INITIAL_VISIBLE_COUNT;
  const hiddenCount = grantVehicles.length - INITIAL_VISIBLE_COUNT;

  const handleBandChange = (band: BandFilter) => {
    setBandFilter(band);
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
            EV Grants &amp; Incentives
          </p>

          <h1 className="mt-2 mb-4 text-4xl font-bold lg:text-5xl">
            UK Electric Car Grant Eligible EVs (£3,750 &amp; £1,500 Off)
          </h1>

          <p className="max-w-3xl text-lg text-slate-300">
            Compare new zero-emission cars approved for the UK Government’s
            Electric Car Grant (ECG)—automatically discounted at the dealership
            with no buyer paperwork required.
          </p>
        </div>

        {/* Editorial Explainer Box */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="mb-3 text-lg font-bold text-white">
            How the UK Electric Car Grant Works
          </h2>

          <div className="grid gap-4 text-sm leading-relaxed text-slate-300 md:grid-cols-3">
            <p>
              <strong className="text-white">Band 1 (£3,750 off):</strong>{" "}
              Awarded to approved new EVs meeting the highest manufacturing and
              battery sustainability standards, priced at £37,000 or less before
              the grant.
            </p>

            <p>
              <strong className="text-white">Band 2 (£1,500 off):</strong>{" "}
              Applies to approved new zero-emission cars priced at or below
              £37,000 RRP (including VAT and mandatory delivery fees) that meet
              core environmental criteria.
            </p>

            <p>
              <strong className="text-white">Applied automatically:</strong>{" "}
              You don’t fill out any forms—the dealer deducts the £3,750 or
              £1,500 grant directly from the purchase price on new UK
              registrations (used EVs are excluded).
            </p>
          </div>
        </section>

        {/* Filter & Sort Bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => handleBandChange("all")}
                className={chipClass(bandFilter === "all")}
              >
                All Grant-Eligible EVs (
                {vehicles.filter((v) => v.electricCarGrantBand).length})
              </button>

              <button
                type="button"
                onClick={() => handleBandChange("band1")}
                className={chipClass(bandFilter === "band1")}
              >
                Band 1 — £3,750 Discount
              </button>

              <button
                type="button"
                onClick={() => handleBandChange("band2")}
                className={chipClass(bandFilter === "band2")}
              >
                Band 2 — £1,500 Discount
              </button>
            </div>

            <p className="text-sm text-slate-400">
              Showing{" "}
              <span className="font-semibold text-white">
                {showAll
                  ? grantVehicles.length
                  : Math.min(INITIAL_VISIBLE_COUNT, grantVehicles.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-white">
                {grantVehicles.length}
              </span>{" "}
              approved Electric Car Grant vehicles
            </p>
          </div>

          <div className="shrink-0">
            <label
              htmlFor="grantSort"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
            >
              Sort By
            </label>
            <select
              id="grantSort"
              value={sortMode}
              onChange={(e) => handleSortChange(e.target.value as SortMode)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value="effective-price">Lowest Price After Grant</option>
              <option value="range">Longest Real-World Range</option>
              <option value="value">Best Range per £1,000 (Post-Grant)</option>
              <option value="efficiency">Highest Efficiency (mi/kWh)</option>
            </select>
          </div>
        </div>

        {/* Ranked Vehicle List */}
        {grantVehicles.length > 0 ? (
          <div className="grid gap-4">
            {grantVehicles.map((vehicle, index) => {
              const isHidden = !showAll && index >= INITIAL_VISIBLE_COUNT;
              const isSelected = selectedSlugs.includes(vehicle.slug);
              const isBand1 = vehicle.electricCarGrantBand === "band1";

              return (
                <Link
                  key={vehicle.slug}
                  href={`/vehicles/${vehicle.slug}?source=guide-grant`}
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

                          <span
                            className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                              isBand1
                                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                : "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                            }`}
                          >
                            {isBand1 ? "Band 1: -£3,750" : "Band 2: -£1,500"}
                          </span>
                        </div>

                        <p className="mt-0.5 truncate text-sm text-slate-400">
                          {vehicle.variant}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">
                      {vehicle.effectivePrice !== null && (
                        <span className="w-[140px] whitespace-nowrap rounded-full bg-emerald-600 px-3 py-1 text-center text-xs font-semibold text-white">
                          £{vehicle.effectivePrice.toLocaleString()} after grant
                        </span>
                      )}

                      {vehicle.price !== null && (
                        <span className="w-[88px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs text-slate-400 line-through">
                          £{vehicle.price.toLocaleString()}
                        </span>
                      )}

                      {vehicle.rangeReal && (
                        <span className="w-[96px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                          {vehicle.rangeReal} mi range
                        </span>
                      )}

                      {vehicle.efficiency && (
                        <span className="w-[92px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs">
                          {vehicle.efficiency} mi/kWh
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
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
            <h2 className="text-xl font-bold text-white">
              No Grant-Tagged Vehicles Found Yet
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Tag eligible trims with{" "}
              <code className="text-cyan-400">electric_car_grant_band</code> (
              <code>"band1"</code> or <code>"band2"</code>) in the Admin JSON
              Importer to populate this guide.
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
                : `View All ${grantVehicles.length} Vehicles (+${hiddenCount} more) ↓`}
            </button>
          </div>
        )}

        {/* Next-Step Tools CTA */}
        <section className="mt-10 flex flex-col justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">
              Stack the car grant with up to £500 off a home charger
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              If you rent, live in a flat, or use a cross-pavement gully, see
              how much faster your EV pays back with the Cost Calculator.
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
              href="/guide/ev-charging-without-a-driveway"
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              £500 Charger Grant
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
