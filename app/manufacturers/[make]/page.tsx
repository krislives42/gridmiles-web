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

const averageRange = Math.round(
  manufacturerVehicles
    .filter(v => v.rangeReal)
    .reduce((sum, v) => sum + (v.rangeReal ?? 0), 0) /
  manufacturerVehicles.filter(v => v.rangeReal).length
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
const manufacturerDescriptions: Record<string, string> = {
  BMW:
    "BMW's electric vehicle range focuses on premium saloons, executive touring models and luxury SUVs. The current lineup combines strong performance, rapid charging capabilities and competitive real-world driving range.",

  Tesla:
    "Tesla remains one of the UK's most recognised EV brands, focusing on long-range efficiency, access to the Supercharger network and software-driven ownership experiences.",

  Kia:
    "Kia offers one of the UK's broadest EV lineups, ranging from compact crossovers through to large family SUVs. Known for strong value, fast charging and practical everyday usability.",

  BYD:
    "BYD combines competitive pricing with innovative Blade Battery technology and has rapidly expanded its UK electric vehicle range across multiple vehicle segments.",

  MercedesBenz:
    "Mercedes Benz electric vehicles blend luxury, comfort and advanced technology. The current EQ and electric model lineup includes everything from compact crossovers to premium executive saloons.",

  Hyundai:
    "Hyundai's EV range is recognised for advanced charging technology, efficient powertrains and practical family-focused vehicles."
};

const manufacturerDescription =
  manufacturerDescriptions[manufacturer] ??
  `${manufacturer} offers a growing range of electric vehicles across multiple segments, with options covering efficiency, range, charging performance and ownership costs.`;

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
<p className="text-slate-300 max-w-4xl leading-relaxed">
  {manufacturerDescription}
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
  label="Average Range"
  value={`${averageRange} mi`}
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
<section className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
  <h2 className="text-xl font-bold mb-4">
    Why Choose {manufacturer}?
  </h2>

  <p className="text-slate-300 leading-relaxed">
    Use GridMiles to compare every {manufacturer} electric vehicle by
    real-world range, efficiency, charging speeds, towing capability
    and ownership costs. Compare models side-by-side or explore
    detailed vehicle specifications to find the right EV for your needs.
  </p>
</section>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {manufacturerVehicles.map((vehicle) => (
            <Link
              key={vehicle.slug}
              href={`/vehicles/${vehicle.slug}?source=manufacturer`}
              className="group rounded-3xl border border-slate-700 bg-slate-900 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-cyan-500 hover:shadow-lg hover:shadow-cyan-950/20"
            >
              <p className="text-cyan-400 text-sm font-medium">
                {vehicle.make}
              </p>

              <h2 className="text-xl font-bold mt-2 transition-colors group-hover:text-cyan-400">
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