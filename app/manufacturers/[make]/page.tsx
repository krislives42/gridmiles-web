import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import { vehicles } from "@/app/data";

export function generateStaticParams() {
  return [...new Set(vehicles.map((v) => v.make.toLowerCase()))].map(
    (make) => ({
      make,
    })
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ make: string }>;
}): Promise<Metadata> {
  const { make } = await params;

  const manufacturer =
    vehicles.find(
      (v) => v.make.toLowerCase() === make
    )?.make ?? make;

  return {
    title: `${manufacturer} Electric Vehicles`,
    description: `Browse ${manufacturer} electric vehicles, compare range, charging performance, efficiency, towing capability and ownership costs.`,
  };
}

export default async function ManufacturerPage({
  params,
}: {
  params: Promise<{ make: string }>;
}) {
  const { make } = await params;

  const manufacturerVehicles = vehicles.filter(
    (v) => v.make.toLowerCase() === make
  );

  if (manufacturerVehicles.length === 0) {
    notFound();
  }

  const manufacturer = manufacturerVehicles[0].make;


const cheapestVehicle = manufacturerVehicles.reduce((prev, current) =>
  (current.price ?? Infinity) < (prev.price ?? Infinity)
    ? current
    : prev
);

const longestRangeVehicle = manufacturerVehicles.reduce((prev, current) =>
  (current.rangeReal ?? 0) > (prev.rangeReal ?? 0)
    ? current
    : prev
);

const highestTowVehicle = manufacturerVehicles.reduce((prev, current) =>
  (current.towLimit ?? 0) > (prev.towLimit ?? 0)
    ? current
    : prev
);

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">
        {label}
      </p>

      <p className="mt-2 text-2xl font-bold">
        {value}
      </p>
    </div>
  );
}

  return (
    <SiteLayout>
      <div className="space-y-8">
        <Link
  href="/vehicle-hub"
  className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
>
  ← Back to Vehicle Hub
</Link>
        <div >
<nav className="mb-8 text-sm text-slate-400">
  <Link href="/">Home</Link>
  {" / "}
  <Link href="/vehicle-hub">Vehicle Hub</Link>
  {" / "}
  <span>{manufacturer}</span>
</nav>
</div>
        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <h1 className="text-4xl font-bold mb-4">
            {manufacturer} Electric Vehicles
          </h1>

          <p className="text-slate-300 max-w-3xl">
  Browse all {manufacturer} electric vehicles currently tracked by GridMiles.
  Compare range, battery size, charging speeds, towing capacity
  and ownership costs across the {manufacturer} EV lineup.
</p>
        </section>
<section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
  <StatCard
    label="Vehicles"
    value={manufacturerVehicles.length.toString()}
  />

  <StatCard
    label="Starting From"
    value={`£${(cheapestVehicle.price ?? 0).toLocaleString()}`}
  />

  <StatCard
    label="Longest Range"
    value={`${longestRangeVehicle.rangeReal ?? 0} mi`}
  />

  <StatCard
    label="Highest Tow Limit"
    value={`${highestTowVehicle.towLimit ?? 0} kg`}
  />
</section>

<section className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
  <h2 className="text-xl font-bold mb-4">
    {manufacturer} Lineup Highlights
  </h2>

  <div className="space-y-2 text-slate-300">
    <p>
      🚗 Longest Range: {longestRangeVehicle.make} {longestRangeVehicle.model} {longestRangeVehicle.variant} ({longestRangeVehicle.rangeReal} mi)
      
    </p>

    <p>
      🏕️ Highest Tow Limit: {highestTowVehicle.make} {highestTowVehicle.model} {highestTowVehicle.variant} ({highestTowVehicle.towLimit} kg)
      
    </p>

    <p>
      💷 Entry Point: {cheapestVehicle.make} {cheapestVehicle.model} {cheapestVehicle.variant} (£{cheapestVehicle.price?.toLocaleString()})
      
    </p>
  </div>
</section>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {manufacturerVehicles.map((vehicle) => (
            <Link
              key={vehicle.slug}
              href={`/vehicles/${vehicle.slug}`}
              className="rounded-3xl border border-slate-800 bg-slate-900 p-6 hover:border-cyan-500 transition"
            >
              <p className="text-cyan-400 text-sm font-medium">
                {vehicle.make}
              </p>

              <h2 className="text-xl font-bold mt-2">
                {vehicle.model}
              </h2>

              <p className="text-slate-400">
                {vehicle.variant}
              </p>

              <div className="mt-4 space-y-2 text-sm text-slate-300">
                <div className="flex justify-between">
                  <span>Range</span>
                  <span>{vehicle.rangeReal ?? "N/A"} mi</span>
                </div>

                <div className="flex justify-between">
                  <span>Battery</span>
                  <span>{vehicle.batterySize ?? "N/A"} kWh</span>
                </div>

                <div className="flex justify-between">
                  <span>Price</span>
                  <span>
                    {vehicle.price
                      ? `£${vehicle.price.toLocaleString()}`
                      : "TBC"}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <SiteFooter />
    </SiteLayout>
  );
}