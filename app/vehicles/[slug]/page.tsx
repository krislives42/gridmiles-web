import type { Metadata } from "next";

import Link from "next/link";
import { notFound } from "next/navigation";
import BackLink from "@/app/components/BackLink";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import {
  getVehicleBySlug,
  getAllVehicleSlugs,
  getMappedVehicles,
  mapVehicle,
} from "@/app/lib/vehicles";

import { Vehicle } from "@/app/types/vehicle";

import { Suspense } from "react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const dbVehicle = await getVehicleBySlug(slug);

  if (!dbVehicle) {
    return {};
  }

  const vehicle = mapVehicle(dbVehicle);

  const vehicleName =
    `${vehicle.make} ${vehicle.model} ${vehicle.variant}`.trim();

  return {
    title: `${vehicleName} Review, Range & Charging Data | GridMiles`,

    description:
      `Explore the ${vehicleName} including real-world range of ${
        vehicle.rangeReal ?? "N/A"
      } miles, a ${
        vehicle.batterySize ?? "N/A"
      } kWh battery, charging performance, efficiency, towing capacity and detailed specifications.`,

    keywords: [
      vehicle.make,
      vehicle.model,
      vehicleName,
      `${vehicleName} range`,
      `${vehicleName} charging`,
      `${vehicleName} specifications`,
      `${vehicleName} review`,
      `${vehicleName} towing`,
      "electric vehicle",
      "EV comparison",
      "EV ownership",
      "GridMiles",
    ],

    openGraph: {
      title: `${vehicleName} Review, Range & Charging Data | GridMiles`,
      description:
        `Real-world range, charging speeds, efficiency, towing capacity and specifications for the ${vehicleName}.`,
      url: `https://gridmiles.co.uk/vehicles/${vehicle.slug}`,
      siteName: "GridMiles",
      locale: "en_GB",
      type: "article",
    },

    alternates: {
      canonical: `https://gridmiles.co.uk/vehicles/${vehicle.slug}`,
    },
  };
}


async function VehicleContent({
  slug,
  source,
}: {
  slug: string;
  source?: string;
}) {
  "use cache";


  const dbVehicle =
  await getVehicleBySlug(slug);

if (!dbVehicle) {
  notFound();
}

const vehicle = mapVehicle(dbVehicle);

const allVehicles =
  await getMappedVehicles();

const similarVehicles = allVehicles
  .filter(
    (v) =>
      v.slug !== vehicle.slug &&
      v.bodyType === vehicle.bodyType &&
Math.abs((v.price ?? 0) - (vehicle.price ?? 0)) < 15000
  )
  .slice(0, 3);
  return (
    <>
      <SiteLayout>
        <div className="space-y-8">
         <div>
 <BackLink
  make={vehicle.make}
  model={vehicle.model}
  source={source}
/>
</div>

          {/* Hero */}

          <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div>

                <h1 className="text-4xl lg:text-5xl font-bold mb-4">
  {vehicle.make} {vehicle.model} {vehicle.variant}
</h1>
<p>
<Link
  href={`/manufacturers/${vehicle.make.toLowerCase()}`}
  className="inline-block mb-4 text-cyan-400 hover:text-cyan-300"
>
  View all {vehicle.make} vehicles →
</Link>
</p>
                <div className="flex flex-wrap gap-3">
                  <Badge>{vehicle.bodyType}</Badge>
                  <Badge>{vehicle.driveType}</Badge>
                  <Badge>{vehicle.seats} Seats</Badge>

                  {vehicle.year && (
                    <Badge>{vehicle.year}</Badge>
                  )}
                </div>
              </div>

              <div className="lg:text-right">
                <p className="text-slate-400 text-sm">
                  Starting From
                </p>

                <div className="text-4xl font-bold">
                  {formatPrice(vehicle.price)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-8">
              <Link
                href="/compare"
                className="rounded-xl bg-cyan-600 px-5 py-3 font-medium hover:bg-cyan-700"
              >
                Compare Vehicles
              </Link>

              <Link
                href="/recommend"
                className="rounded-xl border border-slate-700 px-5 py-3 hover:bg-slate-800"
              >
                Find Similar EVs
              </Link>
            </div>
          </section>

          {/* Quick Facts */}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickFact
              label="Real Range"
              value={formatMiles(vehicle.rangeReal)}
            />

            <QuickFact
              label="Battery"
              value={formatKwh(vehicle.batterySize)}
            />

            <QuickFact
              label="Fast Charge"
              value={formatKw(vehicle.dcCharge)}
            />

            <QuickFact
              label="Power"
              value={formatBhp(vehicle.powerBhp)}
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickFact
              label="0-62 mph"
              value={
                vehicle.acceleration062
                  ? `${vehicle.acceleration062}s`
                  : "N/A"
              }
            />

            <QuickFact
              label="Tow Limit"
              value={
                vehicle.towLimit
                  ? `${vehicle.towLimit} kg`
                  : "Not Rated"
              }
            />

            <QuickFact
              label="Boot Space"
              value={
                vehicle.bootSpace
                  ? `${vehicle.bootSpace} L`
                  : "N/A"
              }
            />

            <QuickFact
              label="Efficiency"
              value={
                vehicle.efficiency
                  ? `${vehicle.efficiency} mi/kWh`
                  : "N/A"
              }
            />
          </div>

          {/* Content */}

          <div className="grid lg:grid-cols-3 gap-8">
            <section>
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
                <h2 className="text-xl font-bold mb-4">
                  GridMiles Summary
                </h2>

                <p className="text-slate-300 leading-relaxed">
                  The {vehicle.make} {vehicle.model}{" "}
                  {vehicle.variant} delivers an estimated{" "}
                  {vehicle.rangeReal ?? "N/A"} miles of
                  real-world range from a{" "}
                  {vehicle.batterySize ?? "N/A"} kWh battery
                  pack.
                </p>

                <p className="text-slate-300 leading-relaxed mt-4">
                  Charging peaks at{" "}
                  {vehicle.dcCharge ?? "N/A"} kW and the
                  powertrain produces{" "}
                  {vehicle.powerBhp ?? "N/A"} bhp.
                </p>

                <p className="text-slate-300 leading-relaxed mt-4">
  {vehicle.towLimit && vehicle.towLimit > 0
    ? `Practicality is supported by a towing capacity of ${vehicle.towLimit} kg and a boot capacity of ${vehicle.bootSpace} litres.`
    : `No official towing capacity is currently available for this vehicle.`}
</p>
              </div>
            </section>

            <section className="lg:col-span-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
                <h2 className="text-xl font-bold mb-6">
                  Vehicle Specifications
                </h2>

                <SpecTable vehicle={vehicle} />
              </div>
            </section>
          </div>
        </div>
{similarVehicles.length > 0 && (
  <section className="mt-10">
    <h2 className="text-2xl font-bold mb-6">
      You Might Also Like
    </h2>

    <div className="grid md:grid-cols-3 gap-4">
      {similarVehicles.map((similar) => (
        <Link
          key={similar.slug}
          href={`/vehicles/${similar.slug}`}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-5 hover:border-cyan-500 transition"
        >
          <p className="text-cyan-400 text-sm font-medium mb-2">
            {similar.make}
          </p>

          <h3 className="text-lg font-semibold mb-3">
            {similar.model} {similar.variant}
          </h3>

          <div className="space-y-1 text-sm text-slate-400">
            <p>
              {similar.rangeReal ?? "N/A"} mi range
            </p>

            <p>
              {similar.powerBhp ?? "N/A"} bhp
            </p>

            <p>
              {similar.price
                ? `£${similar.price.toLocaleString()}`
                : "Price TBC"}
            </p>
          </div>

          <div className="mt-4 text-cyan-400 text-sm">
            View Vehicle →
          </div>
        </Link>
      ))}
    </div>
  </section>
)}
        <SiteFooter />
      </SiteLayout>

      
    </>
  );
}
async function VehiclePageContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ source?: string }>;
}) {
  const { slug } = await params;
  const { source } = await searchParams;

  return (
    <VehicleContent
      slug={slug}
      source={source}
    />
  );
}

export default function VehiclePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ source?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <VehiclePageContent
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}

function Badge({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <span className="rounded-full bg-slate-800 px-3 py-1 text-sm">
      {children}
    </span>
  );
}

function QuickFact({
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

      <p className="text-2xl font-bold mt-2">
        {value}
      </p>
    </div>
  );
}

function SpecTable({
  vehicle,
}: {
  vehicle: Vehicle;
}) {
  const specs = [
    ["Price", formatPrice(vehicle.price)],
    ["Estimated Used Price", vehicle.estimatedUsedPrice
    ? `£${vehicle.estimatedUsedPrice.toLocaleString()}`
    : "N/A",
],
    ["Body Type", vehicle.bodyType ?? "N/A"],
    ["Drive Type", vehicle.driveType ?? "N/A"],

    ["Battery Size", formatKwh(vehicle.batterySize)],
    ["WLTP Range", formatMiles(vehicle.rangeWltp)],
    ["Real Range", formatMiles(vehicle.rangeReal)],
    ["Efficiency", vehicle.efficiency ? `${vehicle.efficiency} mi/kWh` : "N/A"],

    ["AC Charging", formatKw(vehicle.acCharge)],
    ["DC Charging", formatKw(vehicle.dcCharge)],

    ["Power", formatBhp(vehicle.powerBhp)],
    ["Torque", vehicle.torqueNm ? `${vehicle.torqueNm} Nm` : "N/A"],
    ["0-62 mph", vehicle.acceleration062 ? `${vehicle.acceleration062}s` : "N/A"],

    ["Tow Limit", vehicle.towLimit ? `${vehicle.towLimit} kg` : "Not Rated"],
    ["Boot Space", vehicle.bootSpace ? `${vehicle.bootSpace} litres` : "N/A"],
    ["Seats", vehicle.seats?.toString() ?? "N/A"],

    ["Length", vehicle.vehicleLength ? `${vehicle.vehicleLength} mm` : "N/A"],
    ["Width", vehicle.vehicleWidth ? `${vehicle.vehicleWidth} mm` : "N/A"],
    ["Height", vehicle.vehicleHeight ? `${vehicle.vehicleHeight} mm` : "N/A"],

    ["Model Year", vehicle.year?.toString() ?? "N/A"],
  ];

  return (
    <table className="w-full">
      <tbody>
        {specs.map(([label, value]) => (
          <tr
            key={label}
            className="border-b border-slate-800 last:border-b-0"
          >
            <td className="py-3 text-slate-300">
              {label}
            </td>

            <td className="py-3 text-right font-medium">
              {value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function formatPrice(value: number | null) {
  return value
    ? `£${value.toLocaleString()}`
    : "N/A";
}

function formatMiles(value: number | null) {
  return value ? `${value} mi` : "N/A";
}

function formatKw(value: number | null) {
  return value ? `${value} kW` : "N/A";
}

function formatKwh(value: number | null) {
  return value ? `${value} kWh` : "N/A";
}

function formatBhp(value: number | null) {
  return value ? `${value} bhp` : "N/A";
}