"use client";

import { useState } from "react";
import Link from "next/link";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { Vehicle } from "@/app/types/vehicle";

type FastestChargingClientProps = {
  vehicles: Vehicle[];
};

export default function FastestChargingClient({
  vehicles,
}: FastestChargingClientProps) {
  const [minDcKw, setMinDcKw] = useState(150);

  const fastChargingVehicles = vehicles
    .filter((vehicle) => (vehicle.dcCharge ?? 0) >= minDcKw)
    .map((vehicle) => {
      // Conservative average charging power (~75% of peak kW over a 15-min rapid top-up)
      const averageKw = (vehicle.dcCharge ?? 0) * 0.75;
      const kwhAdded15Min = averageKw * 0.25;
      const estimatedMiles15Min = vehicle.efficiency
        ? Math.round(kwhAdded15Min * vehicle.efficiency)
        : null;

      return {
        ...vehicle,
        estimatedMiles15Min,
      };
    })
    .sort((a, b) => (b.dcCharge ?? 0) - (a.dcCharge ?? 0));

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
            Fastest Charging Electric Cars in the UK
          </h1>

          <p className="text-slate-300 max-w-3xl text-lg">
            Compare UK-market electric vehicles by peak DC rapid charging
            speed, battery capacity and efficiency to find EVs built for quick
            motorway top-ups and effortless long-distance travel.
          </p>
        </div>

        <div className="grid gap-4">
          <div className="mb-8">
            <label
              htmlFor="minDcKw"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Minimum Peak DC Charging Speed
            </label>

            <select
              id="minDcKw"
              value={minDcKw}
              onChange={(e) => setMinDcKw(Number(e.target.value))}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value={100}>100 kW+</option>
              <option value={150}>150 kW+</option>
              <option value={200}>200 kW+</option>
              <option value={250}>250 kW+</option>
              <option value={300}>300 kW+</option>
            </select>

            <p className="mt-2 text-sm italic text-slate-500">
              Showing {fastChargingVehicles.length} electric vehicles capable of
              at least {minDcKw} kW DC rapid charging, ranked by peak charging
              speed.
            </p>
          </div>

          {fastChargingVehicles.map((vehicle) => (
            <Link
              key={vehicle.slug}
              href={`/vehicles/${vehicle.slug}?source=guide-charging`}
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
                  <span className="min-w-[140px] rounded-full bg-cyan-600 px-4 py-1 text-center text-sm font-semibold text-white">
                    {vehicle.dcCharge} kW Max DC
                  </span>

                  {vehicle.estimatedMiles15Min && (
                    <span className="min-w-[175px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                      ~{vehicle.estimatedMiles15Min} mi in 15 mins
                    </span>
                  )}

                  {vehicle.rangeReal && (
                    <span className="min-w-[125px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                      {vehicle.rangeReal} mi Range
                    </span>
                  )}

                  {vehicle.batterySize && (
                    <span className="min-w-[105px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                      {vehicle.batterySize} kWh
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        <section className="mt-16 rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="text-2xl font-bold mb-4">
            Peak kW vs Real-World Charging Speed
          </h2>

          <div className="space-y-4 text-slate-300">
            <p>
              Peak DC charging speed (measured in kW) indicates the maximum
              rate at which an EV can accept power from an ultra-rapid charger,
              such as 150 kW, 300 kW or 350 kW hubs across the UK motorway
              network.
            </p>

            <p>
              In real-world use, charging speed follows a charging curve—peaking
              when the battery is low and tapering as it fills past 80%.
              Vehicles with 800V architectures or strong thermal management
              often sustain higher average speeds throughout a stop.
            </p>

            <p>
              Combining high charging speeds with strong efficiency means more
              miles added per minute plugged in, reducing total journey time on
              long trips.
            </p>
          </div>
        </section>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
