import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import BackLink from "@/app/components/BackLink";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import {
  getVehicleBySlug,
  getMappedVehicles,
  mapVehicle,
  toManufacturerSlug,
} from "@/app/lib/vehicles";
import { Vehicle } from "@/app/types/vehicle";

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

    description: `Explore the ${vehicleName} including real-world range of ${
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
      description: `Real-world range, charging speeds, efficiency, towing capacity and specifications for the ${vehicleName}.`,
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

function buildVehicleJsonLd(vehicle: Vehicle) {
  const vehicleName =
    `${vehicle.make} ${vehicle.model} ${vehicle.variant}`.trim();

  return {
    "@context": "https://schema.org",
    "@type": "Car",
    name: vehicleName,
    brand: {
      "@type": "Brand",
      name: vehicle.make,
    },
    model: vehicle.model,
    vehicleConfiguration: vehicle.variant,
    fuelType: "Electricity",
    ...(vehicle.bodyType ? { bodyType: vehicle.bodyType } : {}),
    ...(vehicle.driveType ? { driveWheelConfiguration: vehicle.driveType } : {}),
    ...(vehicle.seats ? { seatingCapacity: vehicle.seats } : {}),
    ...(vehicle.year ? { modelDate: String(vehicle.year) } : {}),
    ...(vehicle.price
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "GBP",
            price: vehicle.price,
            availability: "https://schema.org/InStock",
            url: `https://gridmiles.co.uk/vehicles/${vehicle.slug}`,
          },
        }
      : {}),
  };
}

async function VehicleContent({
  slug,
  source,
}: {
  slug: string;
  source?: string;
}) {
  const dbVehicle = await getVehicleBySlug(slug);

  if (!dbVehicle) {
    notFound();
  }

  const vehicle = mapVehicle(dbVehicle);
  const manufacturerSlug = toManufacturerSlug(vehicle.make);

  const allVehicles = await getMappedVehicles();

  const similarVehicles = allVehicles
    .filter(
      (v) =>
        v.slug !== vehicle.slug &&
        v.bodyType === vehicle.bodyType &&
        Math.abs((v.price ?? 0) - (vehicle.price ?? 0)) < 15000
    )
    .slice(0, 3);

  const jsonLd = buildVehicleJsonLd(vehicle);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div>
                <h1 className="mb-4 text-4xl font-bold lg:text-5xl">
                  {vehicle.make} {vehicle.model} {vehicle.variant}
                </h1>

                <p>
                  <Link
                    href={`/manufacturers/${manufacturerSlug}`}
                    className="mb-4 inline-block text-cyan-400 hover:text-cyan-300"
                  >
                    View all {vehicle.make} vehicles →
                  </Link>
                </p>

                <div className="flex flex-wrap gap-3">
                  {vehicle.bodyType && <Badge>{vehicle.bodyType}</Badge>}
                  {vehicle.driveType && <Badge>{vehicle.driveType}</Badge>}
                  {vehicle.seats && <Badge>{vehicle.seats} Seats</Badge>}
                  {vehicle.year && <Badge>{vehicle.year}</Badge>}
                </div>
              </div>

              <div className="lg:text-right">
                <p className="text-sm text-slate-400">Starting From</p>

                <div className="text-4xl font-bold">
                  {formatPrice(vehicle.price)}
                </div>

                {vehicle.estimatedUsedPrice && (
                  <p className="mt-1 text-sm text-slate-400">
                    Used from £{vehicle.estimatedUsedPrice.toLocaleString()}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/calculator?vehicle=${vehicle.slug}`}
                className="rounded-xl bg-cyan-600 px-5 py-3 font-medium hover:bg-cyan-700"
              >
                Calculate Running Costs
              </Link>

              <Link
                href={`/compare?vehicle=${vehicle.slug}`}
                className="rounded-xl border border-slate-700 px-5 py-3 hover:bg-slate-800"
              >
                Add to Compare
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
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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

            <QuickFact label="Power" value={formatBhp(vehicle.powerBhp)} />
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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
                vehicle.towLimit ? `${vehicle.towLimit} kg` : "Not Rated"
              }
            />

            <QuickFact
              label="Boot Space"
              value={vehicle.bootSpace ? `${vehicle.bootSpace} L` : "N/A"}
            />

            <QuickFact
              label="Efficiency"
              value={
                vehicle.efficiency ? `${vehicle.efficiency} mi/kWh` : "N/A"
              }
            />
          </div>

          {/* Content */}
          <div className="grid gap-8 lg:grid-cols-3">
            <section>
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
                <h2 className="mb-4 text-xl font-bold">GridMiles Summary</h2>

                <p className="leading-relaxed text-slate-300">
                  The {vehicle.make} {vehicle.model} {vehicle.variant} delivers
                  an estimated {vehicle.rangeReal ?? "N/A"} miles of real-world
                  range from a {vehicle.batterySize ?? "N/A"} kWh battery pack.
                </p>

                <p className="mt-4 leading-relaxed text-slate-300">
                  Charging peaks at {vehicle.dcCharge ?? "N/A"} kW and the
                  powertrain produces {vehicle.powerBhp ?? "N/A"} bhp.
                </p>

                <p className="mt-4 leading-relaxed text-slate-300">
                  {vehicle.towLimit && vehicle.towLimit > 0
                    ? vehicle.bootSpace
                      ? `Practicality is supported by a towing capacity of ${vehicle.towLimit} kg and a boot capacity of ${vehicle.bootSpace} litres.`
                      : `Practicality is supported by a towing capacity of ${vehicle.towLimit} kg.`
                    : vehicle.bootSpace
                      ? `It offers ${vehicle.bootSpace} litres of boot space, with no official towing rating currently listed.`
                      : `No official towing capacity is currently available for this vehicle.`}
                </p>
              </div>
            </section>

            <section className="lg:col-span-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
                <h2 className="mb-6 text-xl font-bold">
                  Vehicle Specifications
                </h2>

                <SpecTable vehicle={vehicle} />
              </div>
            </section>
          </div>

          {similarVehicles.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-6 text-2xl font-bold">You Might Also Like</h2>

              <div className="grid gap-4 md:grid-cols-3">
                {similarVehicles.map((similar) => (
                  <Link
                    key={similar.slug}
                    href={`/vehicles/${similar.slug}`}
                    className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-cyan-500"
                  >
                    <p className="mb-2 text-sm font-medium text-cyan-400">
                      {similar.make}
                    </p>

                    <h3 className="mb-3 text-lg font-semibold">
                      {similar.model} {similar.variant}
                    </h3>

                    <div className="space-y-1 text-sm text-slate-400">
                      <p>{similar.rangeReal ?? "N/A"} mi range</p>
                      <p>{similar.powerBhp ?? "N/A"} bhp</p>
                      <p>
                        {similar.price
                          ? `£${similar.price.toLocaleString()}`
                          : "Price TBC"}
                      </p>
                    </div>

                    <div className="mt-4 text-sm text-cyan-400">
                      View Vehicle →
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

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

  return <VehicleContent slug={slug} source={source} />;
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
      <VehiclePageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-slate-800 px-3 py-1 text-sm">
      {children}
    </span>
  );
}

function QuickFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}

function SpecTable({ vehicle }: { vehicle: Vehicle }) {
  const specs = [
    ["Price", formatPrice(vehicle.price)],
    [
      "Estimated Used Price",
      vehicle.estimatedUsedPrice
        ? `£${vehicle.estimatedUsedPrice.toLocaleString()}`
        : "N/A",
    ],
    ["Body Type", vehicle.bodyType ?? "N/A"],
    ["Drive Type", vehicle.driveType ?? "N/A"],

    ["Battery Size", formatKwh(vehicle.batterySize)],
    ["WLTP Range", formatMiles(vehicle.rangeWltp)],
    ["Real Range", formatMiles(vehicle.rangeReal)],
    [
      "Efficiency",
      vehicle.efficiency ? `${vehicle.efficiency} mi/kWh` : "N/A",
    ],

    ["AC Charging", formatKw(vehicle.acCharge)],
    ["DC Charging", formatKw(vehicle.dcCharge)],

    ["Power", formatBhp(vehicle.powerBhp)],
    ["Torque", vehicle.torqueNm ? `${vehicle.torqueNm} Nm` : "N/A"],
    [
      "0-62 mph",
      vehicle.acceleration062 ? `${vehicle.acceleration062}s` : "N/A",
    ],

    ["Tow Limit", vehicle.towLimit ? `${vehicle.towLimit} kg` : "Not Rated"],
    ["Boot Space", vehicle.bootSpace ? `${vehicle.bootSpace} litres` : "N/A"],
    ["Seats", vehicle.seats?.toString() ?? "N/A"],

    [
      "Length",
      vehicle.vehicleLength ? `${vehicle.vehicleLength} mm` : "N/A",
    ],
    ["Width", vehicle.vehicleWidth ? `${vehicle.vehicleWidth} mm` : "N/A"],
    [
      "Height",
      vehicle.vehicleHeight ? `${vehicle.vehicleHeight} mm` : "N/A",
    ],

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
            <td className="py-3 text-slate-300">{label}</td>
            <td className="py-3 text-right font-medium">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function formatPrice(value: number | null) {
  return value ? `£${value.toLocaleString()}` : "N/A";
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
