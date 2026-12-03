import type { Metadata } from "next";
import Link from "next/link";

import { notFound } from "next/navigation";
import { Suspense } from "react";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";

import { getMappedVehicles } from "@/app/lib/vehicles";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ make: string }>;
}): Promise<Metadata> {
  const { make } = await params;

  const vehicles = await getMappedVehicles();

const manufacturer =
  vehicles.find(
    (v) => v.make.toLowerCase() === make
  )?.make ?? make;

  return {
    title: `${manufacturer} Electric Vehicles`,
    description: `Browse ${manufacturer} electric vehicles, compare range, charging performance, efficiency, towing capability and ownership costs.`,
  };
}

async function ManufacturerPageContent({
  params,
}: {
  params: Promise<{ make: string }>;
}) {
  const { make } = await params;

  const vehicles = await getMappedVehicles();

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
  Audi:
    "Audi's electric vehicle range includes premium SUVs, executive saloons and high-performance EVs. Models such as the Q4 e-tron, Q6 e-tron, A6 e-tron and e-tron GT combine advanced technology, premium interiors, strong charging performance and competitive real-world driving range.",

  BMW:
    "BMW's electric vehicle range includes premium hatchbacks, executive saloons and luxury SUVs. Popular models such as the i4, i5, iX1 and iX blend strong performance, fast charging capabilities, premium interiors and impressive long-distance driving comfort.",

  BYD:
    "BYD combines competitive pricing with innovative Blade Battery technology and a rapidly growing UK lineup. Models such as the Dolphin, Atto 3, Seal and Sealion 7 offer strong equipment levels, efficient powertrains and excellent value for money.",

  Citroen:
    "Citroen's electric vehicle range focuses on affordability, comfort and everyday practicality. Models including the e-C3, e-C4 and e-C4 X offer efficient electric driving with family-friendly pricing and low running costs.",

  Cupra:
    "Cupra's electric cars combine sporty styling with strong performance and modern technology. The Born and Tavascan offer engaging driving dynamics, rapid charging capabilities and competitive real-world range.",

  Dacia:
    "Dacia focuses on affordable electric motoring with simple, practical vehicles designed to minimise ownership costs. The Spring remains one of the UK's most affordable new electric cars.",

  DS:
    "DS Automobiles brings premium French design and comfort to the electric vehicle market. Models such as the DS 3 E-TENSE and DS 4 combine distinctive styling, efficient powertrains and premium interior finishes.",

  Fiat:
    "Fiat's electric vehicle range centres around stylish urban transport. The Fiat 500e offers compact dimensions, efficient operation and low running costs, making it a popular choice for city drivers.",

  Ford:
    "Ford's electric lineup includes family SUVs, performance-focused crossovers and commercial vehicles. Models such as the Explorer EV, Capri EV and Mustang Mach-E combine practicality, modern technology and competitive driving range.",

  Genesis:
    "Genesis electric vehicles focus on luxury, advanced technology and refinement. Models including the GV60, Electrified GV70 and Electrified G80 provide premium alternatives to established German manufacturers.",

  Honda:
    "Honda's electric vehicle lineup is currently led by the e:Ny1, a practical family SUV designed to deliver efficient everyday electric driving with Honda's reputation for reliability and quality.",

  Hyundai:
    "Hyundai's EV range is recognised for advanced charging technology, efficient powertrains and practical family-focused vehicles. Popular models such as the Kona Electric, Ioniq 5 and Ioniq 6 offer excellent efficiency and rapid charging performance.",

  Jeep:
    "Jeep brings rugged styling and SUV heritage to the EV market. Models such as the Avenger Electric focus on compact practicality while maintaining Jeep's distinctive design identity.",

  Kia:
    "Kia offers one of the UK's broadest EV lineups, ranging from compact crossovers to large seven-seat SUVs. Models including the EV3, EV6 and EV9 are known for excellent value, ultra-fast charging and strong real-world range.",

  Leapmotor:
    "Leapmotor is a rapidly growing EV manufacturer focused on delivering high levels of technology and equipment at competitive prices. Vehicles such as the C10 aim to provide practical, affordable family electric transport.",

  Lexus:
    "Lexus electric vehicles focus on refinement, comfort and premium ownership experiences. Models such as the RZ combine distinctive styling, advanced driver assistance systems and high-quality interiors.",

  Mazda:
    "Mazda's electric vehicle lineup focuses on premium design, comfort and driver engagement. Models including the MX-30 and Mazda6e offer an alternative approach to mainstream electric vehicles.",

  MercedesBenz:
    "Mercedes-Benz electric vehicles blend luxury, comfort and advanced technology. The lineup includes the EQA, EQB, EQE, EQS and electric G-Class, offering premium interiors, strong refinement and excellent long-distance capability.",

  MG:
    "MG has become one of the UK's fastest-growing EV brands by combining competitive pricing with practical family vehicles. Models such as the MG4, MG5, ZS EV and IM range offer strong value and impressive equipment levels.",

  Mini:
    "Mini's electric range combines iconic design with zero-emission driving. Models including the Cooper Electric and Aceman bring compact dimensions, distinctive styling and urban-friendly efficiency.",

  Nissan:
    "Nissan played a pioneering role in electric vehicle adoption with the Leaf and continues to expand its EV portfolio with models such as the Ariya, focusing on practicality, efficiency and everyday usability.",

  Peugeot:
    "Peugeot offers a wide range of electric hatchbacks, crossovers and family vehicles. Models including the E-208, E-2008, E-3008 and E-5008 combine modern styling, practicality and competitive range figures.",

  Polestar:
    "Polestar focuses exclusively on premium electric vehicles that combine Scandinavian design, advanced technology and strong performance. The Polestar 2, 3 and 4 offer distinctive alternatives to traditional premium brands.",

  Porsche:
    "Porsche electric vehicles deliver high performance, premium craftsmanship and advanced charging technology. Models such as the Taycan and Macan Electric offer sports car dynamics alongside everyday usability.",

  Renault:
    "Renault's electric vehicle lineup combines affordability, efficiency and innovative design. Models such as the Megane E-Tech, Scenic E-Tech and Renault 5 are aimed at a broad range of UK drivers.",

  Skoda:
    "Skoda's electric range focuses on practicality, efficiency and family usability. Models including the Elroq, Enyaq and Enyaq Coupe provide generous interior space and strong real-world driving range.",

  Tesla:
    "Tesla remains one of the UK's most recognised EV brands, offering long-range electric vehicles with industry-leading efficiency, access to the Supercharger network and advanced software features. The Model 3 and Model Y continue to be among the UK's most popular electric cars.",

  Toyota:
    "Toyota's growing electric vehicle range includes practical SUVs and family-focused models. Vehicles such as the bZ4X emphasise reliability, comfort and everyday usability.",

  Vauxhall:
    "Vauxhall offers electric versions of many of its most popular vehicles, helping drivers transition from petrol and diesel power. Models such as the Corsa Electric, Astra Electric, Mokka Electric and Grandland Electric combine familiar practicality with lower running costs.",

  Volkswagen:
    "Volkswagen's ID. range spans compact hatchbacks, family SUVs and larger people carriers. Models such as the ID.3, ID.4, ID.5, ID.7 and ID. Buzz offer practicality, comfort and broad appeal for UK drivers.",

  Volvo:
    "Volvo's electric vehicles focus on safety, Scandinavian design and premium family transport. Models including the EX30, EX40, EC40, EX90 and ES90 combine advanced technology with strong efficiency and everyday usability.",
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

                {vehicle.estimatedUsedPrice && (
    <div className="flex justify-between text-slate-400">
      <span>Used from</span>
      <span>£{(vehicle.estimatedUsedPrice)}</span>
    </div>
  )}
              </div>
            </Link>
          ))}
        </div>
      </div>

      <SiteFooter />
    </SiteLayout>
  );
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