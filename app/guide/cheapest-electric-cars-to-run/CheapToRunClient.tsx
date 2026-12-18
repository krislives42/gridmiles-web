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

type CheapToRunClientProps = {
  vehicles: Vehicle[];
};

type TariffKey = "smart" | "standard" | "public";

const TARIFFS: Record<
  TariffKey,
  { label: string; pencePerKwh: number; description: string }
> = {
  smart: {
    label: "Smart EV Tariff (~6.5p/kWh)",
    pencePerKwh: 6.5,
    description:
      "Overnight off-peak home charging (e.g. Intelligent Octopus Go / E.ON Next Drive Smart)",
  },
  standard: {
    label: "Standard Home Cap (~26.3p/kWh)",
    pencePerKwh: 26.32,
    description: "Ofgem default standard variable electricity rate",
  },
  public: {
    label: "Public Rapid Charging (~79p/kWh)",
    pencePerKwh: 79,
    description: "UK motorway & hub rapid/ultra-rapid network average",
  },
};

const INITIAL_VISIBLE_COUNT = 10;
const ASSUMED_ANNUAL_MILES = 8000;

export default function CheapToRunClient({
  vehicles,
}: CheapToRunClientProps) {
  const [tariff, setTariff] = useState<TariffKey>("smart");
  const [underVedThreshold, setUnderVedThreshold] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const { selectedSlugs, selectedVehicles, toggleCompare, clearCompare } =
    useGuideCompare(vehicles);

  const activeTariff = TARIFFS[tariff];

  const efficientVehicles = vehicles
    .filter((vehicle) => {
      if (vehicle.efficiency === null || vehicle.efficiency <= 0) return false;
      if (underVedThreshold && (vehicle.price ?? 999999) > 50000) return false;
      return true;
    })
    .map((vehicle) => {
      const efficiency = vehicle.efficiency!;
      const pencePerMile = (activeTariff.pencePerKwh / efficiency) * 1.1;
      const annualCost = Math.round(
        (ASSUMED_ANNUAL_MILES * pencePerMile) / 100
      );

      return {
        ...vehicle,
        pencePerMile: pencePerMile.toFixed(1),
        annualCost,
      };
    })
    .sort((a, b) => (b.efficiency ?? 0) - (a.efficiency ?? 0));

  const hasMore = efficientVehicles.length > INITIAL_VISIBLE_COUNT;
  const hiddenCount = efficientVehicles.length - INITIAL_VISIBLE_COUNT;

  const handleTariffChange = (newTariff: TariffKey) => {
    setTariff(newTariff);
  };

  const handleVedToggle = (checked: boolean) => {
    setUnderVedThreshold(checked);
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
            Cheapest Electric Cars to Run in the UK
          </h1>

          <p className="max-w-3xl text-lg text-slate-300">
            Compare UK-market EVs ranked by real-world efficiency (mi/kWh),
            cost per mile and estimated annual charging spend across smart
            overnight tariffs, standard home rates and public rapid chargers.
          </p>
        </div>

        {/* Editorial Explainer Box */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="mb-3 text-lg font-bold text-white">
            What Makes an EV Cheap to Run in the UK?
          </h2>

          <div className="grid gap-4 text-sm leading-relaxed text-slate-300 md:grid-cols-3">
            <p>
              <strong className="text-white">
                Efficiency (mi/kWh) is king:
              </strong>{" "}
              Lightweight, aerodynamic EVs achieving 4.3–5.0 mi/kWh use up to
              35% less electricity per mile than large, heavy SUVs.
            </p>

            <p>
              <strong className="text-white">Tariffs multiply savings:</strong>{" "}
              Charging overnight at ~6.5p/kWh costs under 2p per mile—less than
              a tenth of the cost of relying solely on 79p/kWh rapid chargers.
            </p>

            <p>
              <strong className="text-white">Watch the £50k VED cliff:</strong>{" "}
              Zero-emission cars with a UK list price above £50,000 attract the
              Expensive Car Supplement from years 2 to 6, adding hundreds a year
              to tax.
            </p>
          </div>
        </section>

        {/* Filter & Tariff Bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label
                htmlFor="tariffSelect"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Electricity Tariff for Cost Estimate
              </label>

              <select
                id="tariffSelect"
                value={tariff}
                onChange={(e) =>
                  handleTariffChange(e.target.value as TariffKey)
                }
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="smart">{TARIFFS.smart.label}</option>
                <option value="standard">{TARIFFS.standard.label}</option>
                <option value="public">{TARIFFS.public.label}</option>
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-500/60">
              <input
                type="checkbox"
                checked={underVedThreshold}
                onChange={(e) => handleVedToggle(e.target.checked)}
                className="h-4 w-4 accent-cyan-400"
              />
              Under £50k (Avoid Luxury VED)
            </label>
          </div>

          <p className="text-sm text-slate-400">
            Showing{" "}
            <span className="font-semibold text-white">
              {showAll
                ? efficientVehicles.length
                : Math.min(INITIAL_VISIBLE_COUNT, efficientVehicles.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-white">
              {efficientVehicles.length}
            </span>{" "}
            EVs ranked by efficiency (est. based on{" "}
            {ASSUMED_ANNUAL_MILES.toLocaleString()} mi/yr)
          </p>
        </div>

        {/* Ranked Vehicle List */}
        <div className="grid gap-4">
          {efficientVehicles.map((vehicle, index) => {
            const isHidden = !showAll && index >= INITIAL_VISIBLE_COUNT;
            const isSelected = selectedSlugs.includes(vehicle.slug);

            return (
              <Link
                key={vehicle.slug}
                href={`/vehicles/${vehicle.slug}?source=guide-cheap-to-run`}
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

                        {(vehicle.efficiency ?? 0) >= 4.5 && (
                          <span className="whitespace-nowrap rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                            Ultra-Efficient
                          </span>
                        )}
                      </div>

                      <p className="mt-0.5 truncate text-sm text-slate-400">
                        {vehicle.variant}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">
                    <span className="w-[96px] whitespace-nowrap rounded-full bg-cyan-600 px-2.5 py-1 text-center text-xs font-semibold text-white">
                      {vehicle.efficiency} mi/kWh
                    </span>

                    <span className="w-[96px] whitespace-nowrap rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-center text-xs font-semibold text-emerald-300">
                      {vehicle.pencePerMile}p / mi
                    </span>

                    <span className="w-[88px] whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-center text-xs text-slate-200">
                      ~£{vehicle.annualCost}/yr
                    </span>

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
                : `View All ${efficientVehicles.length} Vehicles (+${hiddenCount} more) ↓`}
            </button>
          </div>
        )}

        {/* Next-Step Tools CTA */}
        <section className="mt-10 flex flex-col justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">
              Want to plug in your own mileage and live UK electricity tariff?
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Use the Cost Calculator for exact tariff comparisons, or check
              2026/27 4% BiK company car tax.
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
              Live EV Tariffs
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
