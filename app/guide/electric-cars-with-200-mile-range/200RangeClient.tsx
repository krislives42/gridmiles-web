import Link from "next/link";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { Vehicle } from "@/app/types/vehicle";

type RangeClientProps = {
  vehicles: Vehicle[];
};

export default function RangeClient({ vehicles }: RangeClientProps) {
  const longRangeVehicles = vehicles
    .filter((vehicle) => (vehicle.rangeReal ?? 0) >= 200)
    .sort((a, b) => (b.rangeReal ?? 0) - (a.rangeReal ?? 0));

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
            Electric Cars With Over 200 Miles Real-World Range
          </h1>

          <p className="text-slate-300 max-w-3xl text-lg">
            Looking for an electric vehicle capable of more than 200 miles of
            real-world driving? This guide compares {longRangeVehicles.length}{" "}
            UK-market EVs with strong range performance, helping you find the
            best option for commuting, family journeys and long-distance travel.
          </p>
        </div>

        <div className="grid gap-4">
          {longRangeVehicles.map((vehicle) => (
            <Link
              key={vehicle.slug}
              href={`/vehicles/${vehicle.slug}?source=guide-range`}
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
                  <span className="min-w-[160px] rounded-full bg-cyan-600 px-4 py-1 text-center text-sm font-semibold text-white">
                    {vehicle.rangeReal} Mile Range
                  </span>

                  {vehicle.batterySize && (
                    <span className="min-w-[110px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                      {vehicle.batterySize} kWh
                    </span>
                  )}

                  {vehicle.efficiency && (
                    <span className="min-w-[120px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                      {vehicle.efficiency} mi/kWh
                    </span>
                  )}

                  {vehicle.dcCharge && (
                    <span className="min-w-[110px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                      {vehicle.dcCharge} kW DC
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        <section className="mt-16 rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="text-2xl font-bold mb-4">
            What Does Real-World EV Range Mean?
          </h2>

          <div className="space-y-4 text-slate-300">
            <p>
              Manufacturer WLTP figures provide a useful comparison, but many
              drivers are more interested in how far an EV can travel in
              typical UK conditions. Real-world range takes into account more
              realistic driving scenarios and provides a better indication of
              everyday usability.
            </p>

            <p>
              Factors including weather, speed, terrain and driving style can
              all affect range. Choosing a vehicle with over 200 miles of
              real-world range can reduce charging stops and increase
              confidence during longer journeys.
            </p>

            <p>
              Compare vehicle efficiency, charging speeds and battery sizes
              alongside range to find the EV that best suits your needs.
            </p>
          </div>
        </section>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
