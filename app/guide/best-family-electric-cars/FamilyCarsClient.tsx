"use client";

import { useState } from "react";
import Link from "next/link";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { Vehicle } from "@/app/types/vehicle";

type FamilyCarsClientProps = {
  vehicles: Vehicle[];
};

export default function FamilyCarsClient({ vehicles }: FamilyCarsClientProps) {
  const [filterMode, setFilterMode] = useState<"all-family" | "7-seat" | "big-boot">(
    "all-family"
  );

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
      // Prioritise 6/7-seaters first in "all-family", then sort by boot space & range
      if (filterMode === "all-family") {
        const aMultiSeat = (a.seats ?? 0) >= 6 ? 1 : 0;
        const bMultiSeat = (b.seats ?? 0) >= 6 ? 1 : 0;
        if (bMultiSeat !== aMultiSeat) return bMultiSeat - aMultiSeat;
      }

      const bootDiff = (b.bootSpace ?? 0) - (a.bootSpace ?? 0);
      if (bootDiff !== 0) return bootDiff;

      return (b.rangeReal ?? 0) - (a.rangeReal ?? 0);
    });

  const chipClass = (active: boolean) =>
    active
      ? "rounded-full bg-cyan-600 px-4 py-2 text-sm font-medium text-white cursor-pointer transition hover:bg-cyan-500"
      : "rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300 cursor-pointer transition hover:border-cyan-500 hover:text-cyan-400";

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
            Best 7-Seat & Family Electric Cars in the UK
          </h1>

          <p className="text-slate-300 max-w-3xl text-lg">
            Looking for an electric car with space for kids, pushchairs,
            luggage or three rows of seats? Compare UK-market 6 and 7-seat EVs
            alongside spacious family SUVs and estates with 500+ litres of boot
            space.
          </p>
        </div>

        <div className="mb-8">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setFilterMode("all-family")}
              className={chipClass(filterMode === "all-family")}
            >
              All Family EVs (6/7 Seats & 500L+ Boot)
            </button>

            <button
              onClick={() => setFilterMode("7-seat")}
              className={chipClass(filterMode === "7-seat")}
            >
              6 & 7-Seater EVs Only
            </button>

            <button
              onClick={() => setFilterMode("big-boot")}
              className={chipClass(filterMode === "big-boot")}
            >
              Large Boot (500L+)
            </button>
          </div>

          <p className="mt-3 text-sm italic text-slate-500">
            Showing {familyVehicles.length} practical family electric vehicles.
          </p>
        </div>

        <div className="grid gap-4">
          {familyVehicles.map((vehicle) => (
            <Link
              key={vehicle.slug}
              href={`/vehicles/${vehicle.slug}?source=guide-family`}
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
                  {vehicle.seats && (
                    <span className="min-w-[110px] rounded-full bg-cyan-600 px-4 py-1 text-center text-sm font-semibold text-white">
                      {vehicle.seats} Seats
                    </span>
                  )}

                  {vehicle.bootSpace && (
                    <span className="min-w-[125px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                      {vehicle.bootSpace} L Boot
                    </span>
                  )}

                  {vehicle.rangeReal && (
                    <span className="min-w-[125px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                      {vehicle.rangeReal} mi Range
                    </span>
                  )}

                  {vehicle.price && (
                    <span className="min-w-[110px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                      £{vehicle.price.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        <section className="mt-16 rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="text-2xl font-bold mb-4">
            Choosing a Practical Family Electric Car
          </h2>

          <div className="space-y-4 text-slate-300">
            <p>
              Dedicated electric platforms often offer flat cabin floors and
              generous wheelbase proportions, freeing up extra legroom and
              storage compared to traditional petrol or diesel family cars.
            </p>

            <p>
              If you regularly carry six or seven passengers, check boot volume
              with the third row raised as well as real-world motorway range
              and rapid charging speed for family holidays.
            </p>

            <p>
              For five-person households, electric SUVs and estates with over
              500 litres of luggage capacity comfortably swallow prams, luggage
              and weekly shops without needing a full-size seven-seater.
            </p>
          </div>
        </section>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
