"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";

export interface TariffRow {
  id: string;
  slug: string;
  name: string;
  supplier: string;
  unit_rate_offpeak: number | null;
  unit_rate_peak: number;
  standing_charge: number;
  offpeak_window: string | null;
  official_url: string;
  affiliate_enabled?: boolean;
}

type SortKey = "offpeak" | "peak" | "standing" | "annual";

const MILEAGE_PRESETS = [6000, 9000, 12000, 18000];
const ASSUMED_EFFICIENCY = 4.0; // mi/kWh

export default function EvTariffsClient({ tariffs }: { tariffs: TariffRow[] }) {
  const [annualMiles, setAnnualMiles] = useState(9000);
  const [sortBy, setSortBy] = useState<SortKey>("offpeak");

  const annualKWh = annualMiles / ASSUMED_EFFICIENCY;
  const hasAnyAffiliate = tariffs.some((t) => Boolean(t.affiliate_enabled));

  const sortedTariffs = useMemo(() => {
    return [...tariffs].sort((a, b) => {
      const aOff = a.unit_rate_offpeak ?? a.unit_rate_peak;
      const bOff = b.unit_rate_offpeak ?? b.unit_rate_peak;

      switch (sortBy) {
        case "peak":
          return a.unit_rate_peak - b.unit_rate_peak;
        case "standing":
          return a.standing_charge - b.standing_charge;
        case "annual":
          return annualKWh * (aOff / 100) - annualKWh * (bOff / 100);
        case "offpeak":
        default:
          return aOff - bOff;
      }
    });
  }, [tariffs, sortBy, annualKWh]);

  return (
    <SiteLayout>
      <div className="mx-auto max-w-5xl space-y-10">
        <div>
          <Link
            href="/guide"
            className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
          >
            ← Back to Guides
          </Link>

          <div className="mb-3 text-sm font-semibold tracking-widest text-cyan-400">
            UK EV TARIFF GUIDE
          </div>
          <h1 className="mb-4 text-4xl font-bold sm:text-5xl">
            Best UK EV Electricity Tariffs Compared
          </h1>
          <p className="max-w-3xl text-slate-400">
            Compare live UK smart EV tariffs by off-peak night rate, daytime
            peak rate, and daily standing charge. Select any tariff below to
            model your exact car, mileage, and household electricity usage.
          </p>
        </div>

        {/* Interactive Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Annual Mileage:
            </span>
            {MILEAGE_PRESETS.map((miles) => (
              <button
                key={miles}
                type="button"
                onClick={() => setAnnualMiles(miles)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  annualMiles === miles
                    ? "bg-cyan-600 text-white"
                    : "bg-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {miles.toLocaleString()} mi
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Sort by:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="h-9 rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-white"
            >
              <option value="offpeak">Lowest off-peak rate</option>
              <option value="peak">Lowest daytime rate</option>
              <option value="standing">Lowest standing charge</option>
              <option value="annual">Lowest est. annual cost</option>
            </select>
          </div>
        </div>

        {/* Tariff Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-4 font-medium">Tariff</th>
                  <th className="px-5 py-4 font-medium">Off-Peak</th>
                  <th className="px-5 py-4 font-medium">Peak / Day</th>
                  <th className="px-5 py-4 font-medium">Standing</th>
                  <th className="px-5 py-4 font-medium">
                    Est. {(annualMiles / 1000).toFixed(0)}k mi/yr*
                  </th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {sortedTariffs.map((tariff, idx) => {
                  const offPeak =
                    tariff.unit_rate_offpeak ?? tariff.unit_rate_peak;
                  const estAnnual = Math.round(annualKWh * (offPeak / 100));

                  return (
                    <tr
                      key={tariff.slug}
                      className="transition hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">
                            {tariff.name}
                          </span>
                          {idx === 0 && (
                            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                              #1 {sortBy === "offpeak" ? "off-peak" : "match"}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400">
                          {tariff.supplier}
                          {tariff.offpeak_window
                            ? ` • ${tariff.offpeak_window}`
                            : ""}
                        </div>
                      </td>

                      <td className="px-5 py-4 font-semibold text-cyan-400">
                        {offPeak}p/kWh
                      </td>

                      <td className="px-5 py-4 text-slate-300">
                        {tariff.unit_rate_peak}p/kWh
                      </td>

                      <td className="px-5 py-4 text-slate-300">
                        {tariff.standing_charge}p/day
                      </td>

                      <td className="px-5 py-4 font-semibold text-emerald-400">
                        ~£{estAnnual}/yr
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <Link
                            href={`/calculator/tariff/${tariff.slug}`}
                            className="rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-cyan-500"
                          >
                            Model this tariff
                          </Link>
                          <a
                            href={`/api/go/${tariff.slug}?src=guide_ev_tariffs`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-medium text-slate-400 transition hover:text-white"
                          >
                            View →
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-800 bg-slate-950/40 px-5 py-3 text-xs text-slate-500">
            *Estimate assumes {annualMiles.toLocaleString()} miles/year at{" "}
            {ASSUMED_EFFICIENCY.toFixed(1)} mi/kWh (
            {Math.round(annualKWh).toLocaleString()} kWh) charged 100%
            overnight. Does not include non-EV household usage or standing
            charges.
            {hasAnyAffiliate && (
              <span className="ml-2 text-slate-400">
                Some &ldquo;View →&rdquo; links may earn GridMiles a commission
                at no extra cost to you. Rankings are strictly sorted by price.
              </span>
            )}
          </div>
        </div>

        {/* CTA to Dual-Mode Calculator */}
        <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-white">
                Already have a renewal quote in your inbox?
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Switch our calculator to{" "}
                <strong className="text-white">
                  Tariff Renewal / Existing EV
                </strong>{" "}
                mode and include your non-EV household usage to see whether to
                stay or switch.
              </p>
            </div>
            <Link
              href="/calculator"
              className="shrink-0 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-cyan-400"
            >
              Open Cost Calculator →
            </Link>
          </div>
        </div>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
