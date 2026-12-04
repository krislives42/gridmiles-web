import Link from "next/link";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { Vehicle } from "@/app/types/vehicle";

type CheapToRunClientProps = {
  vehicles: Vehicle[];
};

export default function CheapToRunClient({
  vehicles,
}: CheapToRunClientProps) {
  const efficientVehicles = vehicles
    .filter((vehicle) => vehicle.efficiency !== null)
    .sort((a, b) => (b.efficiency ?? 0) - (a.efficiency ?? 0));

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
            Cheapest Electric Cars to Run in the UK
          </h1>

          <p className="text-slate-300 max-w-3xl text-lg">
            Running costs are one of the biggest advantages of electric vehicle
            ownership. This guide ranks {efficientVehicles.length} EVs by
            efficiency to help identify models that can travel further using
            less energy, helping reduce charging costs over time.
          </p>
        </div>

        <div className="grid gap-4">
          {efficientVehicles.map((vehicle) => (
            <Link
              key={vehicle.slug}
              href={`/vehicles/${vehicle.slug}?source=guide-cheapest`}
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
                  <span className="min-w-[130px] rounded-full bg-cyan-600 px-4 py-1 text-center text-sm font-semibold text-white">
                    {vehicle.efficiency} mi/kWh
                  </span>

                  {vehicle.rangeReal && (
                    <span className="min-w-[110px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                      {vehicle.rangeReal} Mile Range
                    </span>
                  )}

                  {vehicle.batterySize && (
                    <span className="min-w-[110px] rounded-full bg-slate-800 px-3 py-1 text-center text-sm">
                      {vehicle.batterySize} kWh Battery
                    </span>
                  )}

                  {vehicle.price && (
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-sm">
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
            What Makes an EV Cheap to Run?
          </h2>

          <div className="space-y-4 text-slate-300">
            <p>
              EV running costs are largely influenced by efficiency. Vehicles
              that can travel further on each kilowatt hour of electricity
              generally cost less to charge and less to run per mile.
            </p>

            <p>
              Battery size, charging habits and electricity tariffs also affect
              total ownership costs. Drivers using off-peak home charging
              tariffs can often achieve significantly lower costs per mile than
              equivalent petrol or diesel vehicles.
            </p>

            <p>
              Comparing efficiency alongside range and battery size provides a
              more complete picture of which electric vehicles offer the best
              value in everyday use.
            </p>
          </div>
        </section>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
