import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import {
  getMappedVehicles,
  toManufacturerSlug,
} from "@/app/lib/vehicles";

const manufacturerDescriptions: Record<string, string> = {
  audi: "Audi's electric vehicle range includes premium SUVs, executive saloons and high-performance EVs. Models such as the Q4 e-tron, Q6 e-tron, A6 e-tron and e-tron GT combine advanced technology, premium interiors, strong charging performance and competitive real-world driving range.",
  bmw: "BMW's electric vehicle range includes premium hatchbacks, executive saloons and luxury SUVs. Popular models such as the i4, i5, iX1 and iX blend strong performance, fast charging capabilities, premium interiors and impressive long-distance driving comfort.",
  byd: "BYD combines competitive pricing with innovative Blade Battery technology and a rapidly growing UK lineup. Models such as the Dolphin, Atto 3, Seal and Sealion 7 offer strong equipment levels, efficient powertrains and excellent value for money.",
  citroen: "Citroen's electric vehicle range focuses on affordability, comfort and everyday practicality. Models including the e-C3, e-C4 and e-C4 X offer efficient electric driving with family-friendly pricing and low running costs.",
  cupra: "Cupra's electric cars combine sporty styling with strong performance and modern technology. The Born and Tavascan offer engaging driving dynamics, rapid charging capabilities and competitive real-world range.",
  dacia: "Dacia focuses on affordable electric motoring with simple, practical vehicles designed to minimise ownership costs. The Spring remains one of the UK's most affordable new electric cars.",
  ds: "DS Automobiles brings premium French design and comfort to the electric vehicle market. Models such as the DS 3 E-TENSE and DS 4 combine distinctive styling, efficient powertrains and premium interior finishes.",
  fiat: "Fiat's electric vehicle range centres around stylish urban transport. The Fiat 500e offers compact dimensions, efficient operation and low running costs, making it a popular choice for city drivers.",
  ford: "Ford's electric lineup includes family SUVs, performance-focused crossovers and commercial vehicles. Models such as the Explorer EV, Capri EV and Mustang Mach-E combine practicality, modern technology and competitive driving range.",
  genesis: "Genesis electric vehicles focus on luxury, advanced technology and refinement. Models including the GV60, Electrified GV70 and Electrified G80 provide premium alternatives to established German manufacturers.",
  honda: "Honda's electric vehicle lineup is currently led by the e:Ny1, a practical family SUV designed to deliver efficient everyday electric driving with Honda's reputation for reliability and quality.",
  hyundai: "Hyundai's EV range is recognised for advanced charging technology, efficient powertrains and practical family-focused vehicles. Popular models such as the Kona Electric, Ioniq 5 and Ioniq 6 offer excellent efficiency and rapid charging performance.",
  jeep: "Jeep brings rugged styling and SUV heritage to the EV market. Models such as the Avenger Electric focus on compact practicality while maintaining Jeep's distinctive design identity.",
  kia: "Kia offers one of the UK's broadest EV lineups, ranging from compact crossovers to large seven-seat SUVs. Models including the EV3, EV6 and EV9 are known for excellent value, ultra-fast charging and strong real-world range.",
  leapmotor: "Leapmotor is a rapidly growing EV manufacturer focused on delivering high levels of technology and equipment at competitive prices. Vehicles such as the C10 aim to provide practical, affordable family electric transport.",
  lexus: "Lexus electric vehicles focus on refinement, comfort and premium ownership experiences. Models such as the RZ combine distinctive styling, advanced driver assistance systems and high-quality interiors.",
  mazda: "Mazda's electric vehicle lineup focuses on premium design, comfort and driver engagement. Models including the MX-30 and Mazda6e offer an alternative approach to mainstream electric vehicles.",
  "mercedes-benz": "Mercedes-Benz electric vehicles blend luxury, comfort and advanced technology. The lineup includes the EQA, EQB, EQE, EQS and electric G-Class, offering premium interiors, strong refinement and excellent long-distance capability.",
  mercedesbenz: "Mercedes-Benz electric vehicles blend luxury, comfort and advanced technology. The lineup includes the EQA, EQB, EQE, EQS and electric G-Class, offering premium interiors, strong refinement and excellent long-distance capability.",
  mg: "MG has become one of the UK's fastest-growing EV brands by combining competitive pricing with practical family vehicles. Models such as the MG4, MG5, ZS EV and IM range offer strong value and impressive equipment levels.",
  mini: "Mini's electric range combines iconic design with zero-emission driving. Models including the Cooper Electric and Aceman bring compact dimensions, distinctive styling and urban-friendly efficiency.",
  nissan: "Nissan played a pioneering role in electric vehicle adoption with the Leaf and continues to expand its EV portfolio with models such as the Ariya, focusing on practicality, efficiency and everyday usability.",
  peugeot: "Peugeot offers a wide range of electric hatchbacks, crossovers and family vehicles. Models including the E-208, E-2008, E-3008 and E-5008 combine modern styling, practicality and competitive range figures.",
  polestar: "Polestar focuses exclusively on premium electric vehicles that combine Scandinavian design, advanced technology and strong performance. The Polestar 2, 3 and 4 offer distinctive alternatives to traditional premium brands.",
  porsche: "Porsche electric vehicles deliver high performance, premium craftsmanship and advanced charging technology. Models such as the Taycan and Macan Electric offer sports car dynamics alongside everyday usability.",
  renault: "Renault's electric vehicle lineup combines affordability, efficiency and innovative design. Models such as the Megane E-Tech, Scenic E-Tech and Renault 5 are aimed at a broad range of UK drivers.",
  skoda: "Skoda's electric range focuses on practicality, efficiency and family usability. Models including the Elroq, Enyaq and Enyaq Coupe provide generous interior space and strong real-world driving range.",
  tesla: "Tesla remains one of the UK's most recognised EV brands, offering long-range electric vehicles with industry-leading efficiency, access to the Supercharger network and advanced software features. The Model 3 and Model Y continue to be among the UK's most popular electric cars.",
  toyota: "Toyota's growing electric vehicle range includes practical SUVs and family-focused models. Vehicles such as the bZ4X emphasise reliability, comfort and everyday usability.",
  vauxhall: "Vauxhall offers electric versions of many of its most popular vehicles, helping drivers transition from petrol and diesel power. Models such as the Corsa Electric, Astra Electric, Mokka Electric and Grandland Electric combine familiar practicality with lower running costs.",
  volkswagen: "Volkswagen's ID. range spans compact hatchbacks, family SUVs and larger people carriers. Models such as the ID.3, ID.4, ID.5, ID.7 and ID. Buzz offer practicality, comfort and broad appeal for UK drivers.",
  volvo: "Volvo's electric vehicles focus on safety, Scandinavian design and premium family transport. Models including the EX30, EX40, EC40, EX90 and ES90 combine advanced technology with strong efficiency and everyday usability.",
};

async function getCachedVehiclesForMake(normalisedMake: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();
  return vehicles
    .filter((v) => toManufacturerSlug(v.make) === normalisedMake)
    .sort((a, b) =>
      `${a.model} ${a.variant}`.localeCompare(`${b.model} ${b.variant}`)
    );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ make: string }>;
}): Promise<Metadata> {
  const { make } = await params;
  const normalisedMake = toManufacturerSlug(decodeURIComponent(make));

  const manufacturerVehicles = await getCachedVehiclesForMake(normalisedMake);

  const manufacturer = manufacturerVehicles[0]?.make ?? make;
  const canonicalSlug = toManufacturerSlug(manufacturer);

  return {
    title: `${manufacturer} Electric Vehicles — Range, Specs & Prices | GridMiles`,
    description: `Browse ${manufacturer} electric vehicles in the UK. Compare real-world range, battery size, charging performance, efficiency, towing capacity and ownership costs.`,
    openGraph: {
      title: `${manufacturer} Electric Vehicles | GridMiles`,
      description: `Compare every ${manufacturer} electric vehicle by real-world range, charging speeds, towing capacity and UK pricing.`,
      url: `https://www.gridmiles.co.uk/manufacturers/${canonicalSlug}`,
      siteName: "GridMiles",
      locale: "en_GB",
      type: "website",
    },
    alternates: {
      canonical: `https://www.gridmiles.co.uk/manufacturers/${canonicalSlug}`,
    },
  };
}

async function CachedManufacturerView({
  normalisedMake,
}: {
  normalisedMake: string;
}) {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const manufacturerVehicles = await getCachedVehiclesForMake(normalisedMake);

  if (manufacturerVehicles.length === 0) {
    notFound();
  }

  const manufacturer = manufacturerVehicles[0].make;
  const manufacturerSlug = toManufacturerSlug(manufacturer);

  const pricedVehicles = manufacturerVehicles.filter(
    (v) => v.price !== null && v.price > 0
  );
  const cheapestVehicle =
    pricedVehicles.length > 0
      ? pricedVehicles.reduce((prev, current) =>
          (current.price ?? Infinity) < (prev.price ?? Infinity)
            ? current
            : prev
        )
      : null;

  const rangedVehicles = manufacturerVehicles.filter(
    (v) => v.rangeReal !== null && v.rangeReal > 0
  );
  const longestRangeVehicle =
    rangedVehicles.length > 0
      ? rangedVehicles.reduce((prev, current) =>
          (current.rangeReal ?? 0) > (prev.rangeReal ?? 0) ? current : prev
        )
      : null;

  const averageRange =
    rangedVehicles.length > 0
      ? Math.round(
          rangedVehicles.reduce((sum, v) => sum + (v.rangeReal ?? 0), 0) /
            rangedVehicles.length
        )
      : null;

  const towingVehicles = manufacturerVehicles.filter(
    (v) => v.towLimit !== null && v.towLimit > 0
  );
  const highestTowVehicle =
    towingVehicles.length > 0
      ? towingVehicles.reduce((prev, current) =>
          (current.towLimit ?? 0) > (prev.towLimit ?? 0) ? current : prev
        )
      : null;

  const manufacturerDescription =
    manufacturerDescriptions[manufacturerSlug] ??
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

        <div>
          <nav className="mb-8 text-sm text-slate-400">
            <Link href="/" className="hover:text-cyan-400">
              Home
            </Link>
            {" / "}
            <Link href="/vehicle-hub" className="hover:text-cyan-400">
              Vehicle Hub
            </Link>
            {" / "}
            <span>{manufacturer}</span>
          </nav>
        </div>

        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <h1 className="mb-4 text-4xl font-bold">
            {manufacturer} Electric Vehicles
          </h1>
          <p className="max-w-4xl leading-relaxed text-slate-300">
            {manufacturerDescription}
          </p>
        </section>

        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Vehicles"
            value={manufacturerVehicles.length.toString()}
          />

          <StatCard
            label="Starting From"
            value={
              cheapestVehicle?.price
                ? `£${cheapestVehicle.price.toLocaleString()}`
                : "TBC"
            }
          />

          <StatCard
            label="Longest Range"
            value={
              longestRangeVehicle?.rangeReal
                ? `${longestRangeVehicle.rangeReal} mi`
                : "N/A"
            }
          />

          <StatCard
            label="Average Range"
            value={averageRange !== null ? `${averageRange} mi` : "N/A"}
          />
        </section>

        {(longestRangeVehicle || highestTowVehicle || cheapestVehicle) && (
          <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="mb-4 text-xl font-bold">
              {manufacturer} Lineup Highlights
            </h2>

            <div className="space-y-2 text-slate-300">
              {longestRangeVehicle && (
                <p>
                  🚗 Longest Range:{" "}
                  <Link
                    href={`/vehicles/${longestRangeVehicle.slug}?source=manufacturer`}
                    className="text-cyan-400 hover:underline"
                  >
                    {longestRangeVehicle.make} {longestRangeVehicle.model}{" "}
                    {longestRangeVehicle.variant}
                  </Link>{" "}
                  ({longestRangeVehicle.rangeReal} mi)
                </p>
              )}

              {highestTowVehicle && (
                <p>
                  🏕️ Highest Tow Limit:{" "}
                  <Link
                    href={`/vehicles/${highestTowVehicle.slug}?source=manufacturer`}
                    className="text-cyan-400 hover:underline"
                  >
                    {highestTowVehicle.make} {highestTowVehicle.model}{" "}
                    {highestTowVehicle.variant}
                  </Link>{" "}
                  ({highestTowVehicle.towLimit} kg)
                </p>
              )}

              {cheapestVehicle?.price && (
                <p>
                  💷 Entry Point:{" "}
                  <Link
                    href={`/vehicles/${cheapestVehicle.slug}?source=manufacturer`}
                    className="text-cyan-400 hover:underline"
                  >
                    {cheapestVehicle.make} {cheapestVehicle.model}{" "}
                    {cheapestVehicle.variant}
                  </Link>{" "}
                  (£{cheapestVehicle.price.toLocaleString()})
                </p>
              )}
            </div>
          </section>
        )}

        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-xl font-bold">
            Why Choose {manufacturer}?
          </h2>

          <p className="leading-relaxed text-slate-300">
            Use GridMiles to compare every {manufacturer} electric vehicle by
            real-world range, efficiency, charging speeds, towing capability
            and ownership costs. Compare models side-by-side or explore
            detailed vehicle specifications to find the right EV for your needs.
          </p>
        </section>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {manufacturerVehicles.map((vehicle) => (
            <div
              key={vehicle.slug}
              className="flex flex-col justify-between rounded-3xl border border-slate-700 bg-slate-900 p-6 transition-all duration-200 hover:border-cyan-500"
            >
              <div>
                <p className="text-sm font-medium text-cyan-400">
                  {vehicle.make}
                </p>

                <Link
                  href={`/vehicles/${vehicle.slug}?source=manufacturer`}
                  className="group"
                >
                  <h2 className="mt-2 text-xl font-bold transition-colors group-hover:text-cyan-400">
                    {vehicle.model}
                  </h2>
                  <p className="text-slate-400">{vehicle.variant}</p>
                </Link>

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

                  {vehicle.estimatedUsedPrice && (
                    <div className="flex justify-between text-slate-400">
                      <span>Used from</span>
                      <span>
                        £{vehicle.estimatedUsedPrice.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Deep-Link Actions */}
              <div className="mt-6 border-t border-slate-800 pt-4">
                <div className="flex items-center justify-between text-sm">
                  <Link
                    href={`/vehicles/${vehicle.slug}?source=manufacturer`}
                    className="font-medium text-cyan-400 hover:text-cyan-300"
                  >
                    View Profile →
                  </Link>

                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <Link
                      href={`/calculator?vehicle=${vehicle.slug}`}
                      className="hover:text-white"
                    >
                      Costs
                    </Link>
                    <span>•</span>
                    <Link
                      href={`/compare?vehicle=${vehicle.slug}`}
                      className="hover:text-white"
                    >
                      Compare
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <SiteFooter />
    </SiteLayout>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{label}</p>

      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}

async function ManufacturerPageContent({
  params,
}: {
  params: Promise<{ make: string }>;
}) {
  const { make } = await params;
  const normalisedMake = toManufacturerSlug(decodeURIComponent(make));

  return <CachedManufacturerView normalisedMake={normalisedMake} />;
}

export default function ManufacturerPage({
  params,
}: {
  params: Promise<{ make: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <ManufacturerPageContent params={params} />
    </Suspense>
  );
}
