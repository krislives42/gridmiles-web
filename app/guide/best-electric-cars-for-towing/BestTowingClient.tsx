"use client";

import { useState } from "react";
import Link from "next/link";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { Vehicle } from "@/app/types/vehicle";

type BestTowingClientProps = {
  vehicles: Vehicle[];
};

export default function BestTowingClient({ vehicles }: BestTowingClientProps) {
  const [towWeight, setTowWeight] = useState(1000);

  const towingVehicles = vehicles
    .filter((vehicle) => (vehicle.towLimit ?? 0) >= towWeight)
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
      };
    })
    .sort((a, b) => b.estimatedTowingRange - a.estimatedTowingRange);

  return (
    <SiteLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href="/guide"
            className="mb-4 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
          >
            ← Back to Guides
          </Link>

          <p className="text-cyan-400 text-sm font-medium uppercase tracking-wider">
            EV Guides
          </p>

          <h1 className="text-4xl lg:text-5xl font-bold mt-2 mb-4">
            Best Electric Cars for Towing in the UK
          </h1>

          <p className="text-slate-300 max-w-3xl text-lg">
            This guide ranks UK-market EVs by estimated towing range, towing
            capacity and efficiency to help identify vehicles suited to
            caravans, trailers and other towing duties.
          </p>
        </div>

        <div className="grid gap-4">
          <div className="mb-8">
            <label
              htmlFor="towWeight"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Caravan / Trailer Weight
            </label>

            <select
              id="towWeight"
              value={towWeight}
              onChange={(e) => setTowWeight(Number(e.target.value))}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value={1000}>1,000 kg+</option>
              <option value={1250}>1,250 kg+</option>
              <option value={1500}>1,500 kg+</option>
              <option value={1750}>1,750 kg+</option>
              <option value={2000}>2,000 kg+</option>
              <option value={2500}>2,500 kg+</option>
            </select>

            <p className="mt-2 text-sm italic text-slate-500">
              Showing {towingVehicles.length} electric vehicles capable of
              towing at least {towWeight.toLocaleString()} kg, ranked by
              estimated towing range, towing capacity and efficiency.
            </p>
          </div>

          {towingVehicles.map((vehicle) => (
            <Link
              key={vehicle.slug}
              href={`/vehicles/${vehicle.slug}?source=towing-guide`}
              className="group rounded-3xl border border-slate-700 bg-slate-900 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-cyan-500 hover:shadow-lg hover:shadow-cyan-950/20"
            >
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold transition-colors group-hover:text-cyan-400">
                    {vehicle.make} {vehicle.model}
                  </h2>

                  <p className="text-slate-400">{vehicle.variant}</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <span className="min-w-[185px] rounded-full bg-cyan-600 px-4 py-1 text-center text-sm font-semibold text-white">
                    {vehicle.estimatedTowingRange} Mile Towing Range
                  </span>

                  <span className="min-w-[135px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                    {(vehicle.towLimit ?? 0).toLocaleString()} kg Tow Limit
                  </span>

                  {vehicle.efficiency && (
                    <span className="min-w-[95px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                      {vehicle.efficiency} mi/kWh
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        <section className="mt-16 rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="text-2xl font-bold mb-4">
            What Makes a Good Electric Tow Car?
          </h2>

          <div className="space-y-4 text-slate-300">
            <p>
              Towing with an electric vehicle requires more than simply looking
              at the maximum tow rating. Real-world range, charging speed and
              vehicle efficiency all play an important role when towing a
              caravan or trailer.
            </p>

            <p>
              Many EVs can lose 30-50% of their normal driving range when
              towing, making battery size and rapid charging capability
              particularly important for longer journeys.
            </p>

            <p>
              GridMiles estimates towing range using vehicle efficiency, battery
              size and real-world driving range. Actual results will vary
              depending on trailer weight, weather, terrain and speed, but
              estimated towing range often provides a more useful comparison
              than tow limit alone.
            </p>
          </div>
        </section>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
