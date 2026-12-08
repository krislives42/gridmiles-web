import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import WinterRangeChargeCard from "@/app/components/vehicles/WinterRangeChargeCard";

import BackLink from "@/app/components/BackLink";
import GrantPriceBlock from "@/app/components/vehicles/GrantPriceBlock";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import {
  UK_TAX_CONSTANTS_2026_27,
  getEffectivePurchasePrice,
  getElectricCarGrantAmount,
} from "@/app/lib/ukTaxConstants";
import {
  getVehicleBySlug,
  getMappedVehicles,
  mapVehicle,
  toManufacturerSlug,
} from "@/app/lib/vehicles";
import {
  getVehicleEfficiencySummary,
  VehicleEfficiencySummary,
} from "@/app/lib/efficiency";
import {
  estimateEvKerbWeightKg,
  evaluateCaravanOutfit,
} from "@/app/lib/towingMatcher";
import { buildCuratedComparePairs } from "@/app/lib/comparePairs";
import { Vehicle } from "@/app/types/vehicle";

const BENCHMARK_CARAVAN_MTPLM_KG = 1450;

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

  const grantDiscount = getElectricCarGrantAmount(vehicle.electricCarGrantBand);
  const grantSnippet =
    grantDiscount > 0
      ? ` Eligible for the £${grantDiscount.toLocaleString()} UK Electric Car Grant.`
      : "";

  return {
    title: `${vehicleName} Review, Range & Charging Data | GridMiles`,

    description: `Explore the ${vehicleName} including real-world range of ${
      vehicle.rangeReal ?? "N/A"
    } miles, a ${
      vehicle.batterySize ?? "N/A"
    } kWh battery, charging performance, efficiency, towing capacity and detailed specifications.${grantSnippet}`,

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
      url: `https://www.gridmiles.co.uk/vehicles/${vehicle.slug}`,
      siteName: "GridMiles",
      locale: "en_GB",
      type: "article",
    },

    alternates: {
      canonical: `https://www.gridmiles.co.uk/vehicles/${vehicle.slug}`,
    },
  };
}

function buildVehicleJsonLd(vehicle: Vehicle) {
  const vehicleName =
    `${vehicle.make} ${vehicle.model} ${vehicle.variant}`.trim();
  const effectivePrice = getEffectivePurchasePrice(
    vehicle.price,
    vehicle.electricCarGrantBand
  );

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
    ...(effectivePrice
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "GBP",
            price: effectivePrice,
            availability: "https://schema.org/InStock",
            url: `https://www.gridmiles.co.uk/vehicles/${vehicle.slug}`,
          },
        }
      : {}),
  };
}

function formatInsuranceDisplay(vehicle: Vehicle): string {
  if (vehicle.vehicleRiskRating !== null) {
    return `VRR ${vehicle.vehicleRiskRating} / 99`;
  }
  if (vehicle.insuranceGroup !== null) {
    return `Group ${vehicle.insuranceGroup} / 50`;
  }
  return "N/A";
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

  const [allVehicles, efficiencySummary] = await Promise.all([
    getMappedVehicles(),
    getVehicleEfficiencySummary(slug),
  ]);

  const vehicleBySlug = new Map(allVehicles.map((v) => [v.slug, v]));

  // Pull curated head-to-head comparison pairs involving this vehicle
  const allComparePairs = buildCuratedComparePairs(allVehicles, 300);
  const headToHeadComparisons = allComparePairs
    .filter((pair) => pair.slugA === vehicle.slug || pair.slugB === vehicle.slug)
    .map((pair) => {
      const rivalSlug = pair.slugA === vehicle.slug ? pair.slugB : pair.slugA;
      const rival = vehicleBySlug.get(rivalSlug);
      return rival ? { pair, rival } : null;
    })
    .filter(
      (item): item is { pair: (typeof allComparePairs)[number]; rival: Vehicle } =>
        item !== null
    )
    .slice(0, 4);

  const similarVehicles = allVehicles
    .filter(
      (v) =>
        v.slug !== vehicle.slug &&
        v.bodyType === vehicle.bodyType &&
        Math.abs((v.price ?? 0) - (vehicle.price ?? 0)) < 15000
    )
    .slice(0, 3);

  const jsonLd = buildVehicleJsonLd(vehicle);
  const grantDiscount = getElectricCarGrantAmount(vehicle.electricCarGrantBand);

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

                <div className="flex flex-wrap gap-2.5">
                  {vehicle.bodyType && <Badge>{vehicle.bodyType}</Badge>}
                  {vehicle.driveType && <Badge>{vehicle.driveType}</Badge>}
                  {vehicle.seats && <Badge>{vehicle.seats} Seats</Badge>}
                  {vehicle.year && <Badge>{vehicle.year}</Badge>}
                  {vehicle.v2lCapable && (
                    <span className="rounded-full border border-cyan-500/40 bg-cyan-500/15 px-3 py-1 text-sm font-medium text-cyan-300">
                      ⚡ V2L Power Output
                    </span>
                  )}
                  {vehicle.heatPumpStandard && (
                    <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-sm font-medium text-amber-300">
                      🌡️ Heat Pump Standard
                    </span>
                  )}
                </div>
              </div>

              <div className="lg:text-right">
                <p className="mb-1 text-sm text-slate-400">
                  {grantDiscount > 0
                    ? "Effective Price After Grant"
                    : "Starting From"}
                </p>

                <div className="flex flex-col lg:items-end">
                  <GrantPriceBlock
                    price={vehicle.price}
                    grantBand={vehicle.electricCarGrantBand}
                  />
                </div>

                {vehicle.estimatedUsedPrice && (
                  <p className="mt-2 text-sm text-slate-400">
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
                href={`/towing-matcher?vehicle=${vehicle.slug}`}
                className="rounded-xl border border-slate-700 px-5 py-3 hover:bg-slate-800"
              >
                Check Caravan Match
              </Link>

              <Link
                href={`/route-estimator?vehicle=${vehicle.slug}`}
                className="rounded-xl border border-slate-700 px-5 py-3 hover:bg-slate-800"
              >
                Plan Towing / Road Trip
              </Link>

              <Link
                href={`/company-car-bik?vehicle=${vehicle.slug}`}
                className="rounded-xl border border-slate-700 px-5 py-3 hover:bg-slate-800"
              >
                Company Car BiK
              </Link>

              <Link
                href={`/compare?vehicle=${vehicle.slug}`}
                className="rounded-xl border border-slate-700 px-5 py-3 hover:bg-slate-800"
              >
                Add to Compare
              </Link>

              {grantDiscount > 0 && (
                <Link
                  href="/guide/electric-car-grant-eligible-evs"
                  className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-3 text-emerald-300 hover:bg-emerald-500/20"
                >
                  View All Grant-Eligible EVs →
                </Link>
              )}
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
              subtext={
                vehicle.charging10to80Mins
                  ? `${vehicle.charging10to80Mins} mins (10–80%)`
                  : undefined
              }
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

          {/* Interactive UK Weather Range & 10–80% Charge Curve */}
          <WinterRangeChargeCard
            vehicle={vehicle}
            efficiencySummary={efficiencySummary}
          />

          {/* EV Caravan & Towing Readiness */}
          <CaravanTowingReadinessSection
            vehicle={vehicle}
            efficiencySummary={efficiencySummary}
          />


          {/* Community Real-World Efficiency */}
          <CommunityEfficiencySection
            vehicle={vehicle}
            summary={efficiencySummary}
          />

          {/* Content */}
          <div className="grid gap-8 lg:grid-cols-3">
            <section>
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
                <h2 className="mb-4 text-xl font-bold">GridMiles Summary</h2>

                <p className="leading-relaxed text-slate-300">
                  The {vehicle.make} {vehicle.model} {vehicle.variant} delivers
                  an estimated {vehicle.rangeReal ?? "N/A"} miles of real-world
                  range from a {vehicle.batterySize ?? "N/A"} kWh battery pack
                  {vehicle.heatPumpStandard
                    ? ", aided in cold UK weather by a standard-fit heat pump."
                    : "."}
                </p>

                <p className="mt-4 leading-relaxed text-slate-300">
                  Charging peaks at {vehicle.dcCharge ?? "N/A"} kW
                  {vehicle.charging10to80Mins
                    ? ` (10–80% in around ${vehicle.charging10to80Mins} minutes)`
                    : ""}{" "}
                  and the powertrain produces {vehicle.powerBhp ?? "N/A"} bhp.
                </p>

                <p className="mt-4 leading-relaxed text-slate-300">
                  {vehicle.towLimit && vehicle.towLimit > 0
                    ? vehicle.bootSpace
                      ? `Practicality is supported by a towing capacity of ${vehicle.towLimit} kg and a boot capacity of ${vehicle.bootSpace} litres.`
                      : `Practicality is supported by a towing capacity of ${vehicle.towLimit} kg.`
                    : vehicle.bootSpace
                      ? `It offers ${vehicle.bootSpace} litres of boot space, with no official towing rating currently listed.`
                      : `No official towing capacity is currently available for this vehicle.`}
                  {vehicle.v2lCapable
                    ? " Vehicle-to-Load (V2L) is also supported for powering 3-pin appliances on campsites or off-grid."
                    : ""}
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

          {/* Head-to-Head Programmatic Comparison Cross-Links */}
          {headToHeadComparisons.length > 0 && (
            <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6 lg:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Head-to-Head {vehicle.make} {vehicle.model} Comparisons
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Side-by-side UK range, 4% Company Car BiK tax, charging
                    speeds and caravan towing limits against key rivals.
                  </p>
                </div>

                <Link
                  href={`/compare?vehicle=${vehicle.slug}`}
                  className="text-sm font-medium text-cyan-400 hover:text-cyan-300"
                >
                  Custom Comparison Tool →
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {headToHeadComparisons.map(({ pair, rival }) => {
                  const rivalBik40 = rival.price
                    ? Math.round(
                        (rival.price *
                          UK_TAX_CONSTANTS_2026_27.bikRateCurrent *
                          0.4) /
                          12
                      )
                    : null;

                  return (
                    <Link
                      key={pair.slug}
                      href={`/compare/${pair.slug}`}
                      className="group rounded-2xl border border-slate-800 bg-slate-950/90 p-5 transition hover:border-cyan-500/60"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold uppercase tracking-wider text-cyan-400">
                          {vehicle.model} vs {rival.make}
                        </span>
                        <span>2026 UK Spec Match</span>
                      </div>

                      <h3 className="mt-1.5 text-base font-bold text-white group-hover:text-cyan-300">
                        {vehicle.make} {vehicle.model} {vehicle.variant} vs{" "}
                        {rival.make} {rival.model} {rival.variant}
                      </h3>

                      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400">
                        <span>
                          Rival Range:{" "}
                          <strong className="text-slate-200">
                            {rival.rangeReal ?? rival.rangeWltp ?? "N/A"} mi
                          </strong>
                        </span>
                        <span>•</span>
                        <span>
                          Tow:{" "}
                          <strong className="text-slate-200">
                            {rival.towLimit
                              ? `${rival.towLimit.toLocaleString()} kg`
                              : "None"}
                          </strong>
                        </span>
                        {rivalBik40 !== null && (
                          <>
                            <span>•</span>
                            <span>
                              40% BiK:{" "}
                              <strong className="text-emerald-400">
                                £{rivalBik40}/mo
                              </strong>
                            </span>
                          </>
                        )}
                      </div>

                      <div className="mt-3 text-xs font-semibold text-cyan-400">
                        Compare Side-by-Side →
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {similarVehicles.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-6 text-2xl font-bold">You Might Also Like</h2>

              <div className="grid gap-4 md:grid-cols-3">
                {similarVehicles.map((similar) => {
                  const similarEffectivePrice = getEffectivePurchasePrice(
                    similar.price,
                    similar.electricCarGrantBand
                  );

                  return (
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
                          {similarEffectivePrice
                            ? `£${similarEffectivePrice.toLocaleString()}${
                                similar.electricCarGrantBand
                                  ? " (incl. UK grant)"
                                  : ""
                              }`
                            : "Price TBC"}
                        </p>
                      </div>

                      <div className="mt-4 text-sm text-cyan-400">
                        View Vehicle →
                      </div>
                    </Link>
                  );
                })}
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

function CaravanTowingReadinessSection({
  vehicle,
  efficiencySummary,
}: {
  vehicle: Vehicle;
  efficiencySummary: VehicleEfficiencySummary;
}) {
  const isTowRated = Boolean(vehicle.towLimit && vehicle.towLimit > 0);
  const estKerbWeightKg = estimateEvKerbWeightKg(vehicle);
  const recommended85Kg = Math.round(estKerbWeightKg * 0.85);

  const benchmarkMatch = evaluateCaravanOutfit({
    vehicle,
    caravanMtplmKg: BENCHMARK_CARAVAN_MTPLM_KG,
    experienceLevel: "novice-85",
    efficiencySummary,
  });

  const statusBadge = !isTowRated
    ? {
        label: "Not Type-Approved for Towing",
        classes:
          "border-rose-500/30 bg-rose-500/10 text-rose-300",
      }
    : benchmarkMatch.isLegalTowLimit
      ? {
          label: `Rated up to ${benchmarkMatch.platedTowLimitKg.toLocaleString()} kg`,
          classes:
            "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
        }
      : {
          label: `Max ${benchmarkMatch.platedTowLimitKg.toLocaleString()} kg (Light / Folding Caravans)`,
          classes:
            "border-amber-500/30 bg-amber-500/10 text-amber-300",
        };

  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-white">
              EV Caravan &amp; Towing Readiness
            </h2>
            <span
              className={`rounded-full border px-3 py-0.5 text-xs font-medium ${statusBadge.classes}`}
            >
              {statusBadge.label}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            UK braked tow rating, 85% kerbweight stability guideline, off-grid
            V2L pitch power, and real-world motorway range benchmarked with a{" "}
            {BENCHMARK_CARAVAN_MTPLM_KG.toLocaleString()} kg touring caravan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href={`/towing-matcher?vehicle=${vehicle.slug}`}
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-700"
          >
            Match Your Caravan →
          </Link>
        </div>
      </div>

      {!isTowRated ? (
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-dashed border-slate-800 bg-slate-950/60 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-slate-200">
              No UK braked towing capacity listed for the {vehicle.make}{" "}
              {vehicle.model} {vehicle.variant}.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Fitting a towbar to pull a caravan or trailer on UK roads is not
              permitted unless homologated on the vehicle&apos;s VIN plate.
            </p>
          </div>

          <Link
            href="/guide/best-electric-cars-for-towing"
            className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-cyan-300 hover:bg-slate-800"
          >
            Browse Tow-Rated EVs →
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* 1. Plated Tow Limit */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-xs uppercase tracking-wide text-slate-400">
                Plated Braked Limit
              </div>
              <div className="mt-1 text-2xl font-bold text-white">
                {benchmarkMatch.platedTowLimitKg.toLocaleString()} kg
              </div>
              <div className="mt-1 text-xs text-slate-400">
                {benchmarkMatch.isLegalTowLimit
                  ? `+${benchmarkMatch.towLimitMarginKg.toLocaleString()} kg margin on 1,450 kg van`
                  : `${Math.abs(benchmarkMatch.towLimitMarginKg).toLocaleString()} kg under 1,450 kg benchmark`}
              </div>
            </div>

            {/* 2. Estimated Kerbweight & 85% Guideline */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-xs uppercase tracking-wide text-slate-400">
                85% Novice Guideline
              </div>
              <div className="mt-1 text-2xl font-bold text-cyan-400">
                {recommended85Kg.toLocaleString()} kg
              </div>
              <div className="mt-1 text-xs text-slate-400">
                Based on ~{estKerbWeightKg.toLocaleString()} kg est. kerbweight
              </div>
            </div>

            {/* 3. Motorway Towing Range (1,450 kg) */}
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
              <div className="text-xs uppercase tracking-wide text-emerald-300">
                Est. Towing Range (1,450 kg)
              </div>
              <div className="mt-1 text-2xl font-bold text-emerald-400">
                ~{benchmarkMatch.estimatedTowingRangeMiles} mi
              </div>
              <div className="mt-1 text-xs text-slate-300">
                {benchmarkMatch.towingEfficiencyMiPerKwh.toFixed(2)} mi/kWh •{" "}
                {benchmarkMatch.isCommunityTowingData
                  ? `${benchmarkMatch.caravanSampleCount} driver log${benchmarkMatch.caravanSampleCount === 1 ? "" : "s"}`
                  : `-${benchmarkMatch.rangeDropPercent}% vs solo`}
              </div>
            </div>

            {/* 4. V2L & Pitch Readiness */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-xs uppercase tracking-wide text-slate-400">
                Off-Grid V2L &amp; Grip
              </div>
              <div className="mt-1 text-2xl font-bold text-white">
                {vehicle.v2lCapable ? "V2L Ready" : "No V2L"}
              </div>
              <div className="mt-1 text-xs text-slate-400">
                {vehicle.driveType ? `${vehicle.driveType} traction` : "2WD"}
                {vehicle.torqueNm ? ` • ${vehicle.torqueNm} Nm` : ""}
              </div>
            </div>
          </div>

          {/* Bottom summary strip & deep links */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-800/90 bg-slate-950/70 px-5 py-3.5 text-xs text-slate-300 sm:flex-row sm:items-center">
            <p>
              <strong className="text-white">1,450 kg Outfit Check:</strong>{" "}
              {benchmarkMatch.verdictSummary} Rapid 10–80% stops add roughly{" "}
              <strong className="text-cyan-300">
                +{benchmarkMatch.milesAddedPer10to80Stop} towing miles
              </strong>
              {benchmarkMatch.charge10to80Mins
                ? ` in ~${benchmarkMatch.charge10to80Mins} mins.`
                : "."}
            </p>

            <div className="flex shrink-0 items-center gap-3">
              <Link
                href={`/towing-matcher?vehicle=${vehicle.slug}`}
                className="font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Enter Your Caravan MTPLM &amp; V5C Weight →
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function CommunityEfficiencySection({
  vehicle,
  summary,
}: {
  vehicle: Vehicle;
  summary: VehicleEfficiencySummary;
}) {
  const hasData =
    summary.validSubmissions > 0 && summary.overallAverage !== null;

  const primaryAvg = summary.soloAverage ?? summary.overallAverage;
  const estimatedCommunityRange =
    primaryAvg && vehicle.batterySize
      ? Math.round(primaryAvg * vehicle.batterySize)
      : null;

  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold">
              Community Real-World Efficiency
            </h2>
            {hasData && (
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-medium text-emerald-300">
                {summary.validSubmissions}{" "}
                {summary.validSubmissions === 1 ? "driver log" : "driver logs"}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Crowdsourced UK mi/kWh data across solo driving, winter weather and
            towing loads.
          </p>
        </div>

        <Link
          href={`/calculator?vehicle=${vehicle.slug}`}
          className="inline-flex shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-sm font-medium text-cyan-300 transition hover:bg-cyan-500/20"
        >
          Log Your Efficiency →
        </Link>
      </div>

      {!hasData ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-800 bg-slate-950/60 p-6 text-center">
          <p className="text-sm text-slate-300">
            No community efficiency logs recorded for the{" "}
            <span className="font-medium text-white">
              {vehicle.make} {vehicle.model} {vehicle.variant}
            </span>{" "}
            yet.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Drive one? Share your solo, winter or caravan towing mi/kWh in the
            calculator to start the dataset.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {/* Headline metrics */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
              <div className="text-xs uppercase tracking-wide text-emerald-300">
                {summary.soloAverage !== null
                  ? "Community Solo Average"
                  : "Community Average"}
              </div>
              <div className="mt-1 text-3xl font-bold text-emerald-400">
                {primaryAvg?.toFixed(2)} mi/kWh
              </div>
              {vehicle.efficiency && primaryAvg && (
                <div className="mt-1 text-xs text-slate-400">
                  vs {vehicle.efficiency} mi/kWh listed baseline
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-xs uppercase tracking-wide text-slate-400">
                Implied Real-World Range
              </div>
              <div className="mt-1 text-3xl font-bold text-white">
                {estimatedCommunityRange
                  ? `${estimatedCommunityRange} mi`
                  : "N/A"}
              </div>
              {vehicle.batterySize && (
                <div className="mt-1 text-xs text-slate-500">
                  Based on {vehicle.batterySize} kWh battery
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-xs uppercase tracking-wide text-slate-400">
                Reported Spread
              </div>
              <div className="mt-1 text-3xl font-bold text-cyan-400">
                {summary.minEfficiency?.toFixed(1)} –{" "}
                {summary.maxEfficiency?.toFixed(1)}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                mi/kWh (min – max)
              </div>
            </div>
          </div>

          {/* Scenario & Weather Breakdowns */}
          <div className="grid gap-6 lg:grid-cols-2">
            {summary.byScenario.length > 0 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
                <h3 className="text-sm font-semibold text-slate-200">
                  By Driving & Towing Scenario
                </h3>
                <div className="mt-3 divide-y divide-slate-800/80">
                  {summary.byScenario.map((item) => (
                    <div
                      key={item.scenario}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <div>
                        <span className="font-medium text-slate-200">
                          {item.label}
                        </span>
                        <span className="ml-2 text-xs text-slate-500">
                          ({item.sampleCount}{" "}
                          {item.sampleCount === 1 ? "log" : "logs"}
                          {item.avgTowedWeightKg
                            ? ` • avg ${item.avgTowedWeightKg} kg`
                            : ""}
                          )
                        </span>
                      </div>
                      <span className="font-semibold text-cyan-400">
                        {item.average.toFixed(2)} mi/kWh
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {summary.byWeather.length > 0 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
                <h3 className="text-sm font-semibold text-slate-200">
                  By UK Weather Conditions
                </h3>
                <div className="mt-3 divide-y divide-slate-800/80">
                  {summary.byWeather.map((item) => (
                    <div
                      key={item.weather}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <div>
                        <span className="font-medium text-slate-200">
                          {item.label}
                        </span>
                        <span className="ml-2 text-xs text-slate-500">
                          ({item.sampleCount}{" "}
                          {item.sampleCount === 1 ? "log" : "logs"})
                        </span>
                      </div>
                      <span className="font-semibold text-emerald-400">
                        {item.average.toFixed(2)} mi/kWh
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-slate-800 px-3 py-1 text-sm">
      {children}
    </span>
  );
}

function QuickFact({
  label,
  value,
  subtext,
}: {
  label: string;
  value: string;
  subtext?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      {subtext && <p className="mt-1 text-xs text-cyan-400">{subtext}</p>}
    </div>
  );
}

function SpecTable({ vehicle }: { vehicle: Vehicle }) {
  const grantDiscount = getElectricCarGrantAmount(vehicle.electricCarGrantBand);
  const effectivePrice = getEffectivePurchasePrice(
    vehicle.price,
    vehicle.electricCarGrantBand
  );

  const specs = [
    ["List Price (RRP)", formatPrice(vehicle.price)],
    ...(grantDiscount > 0 && effectivePrice !== null
      ? [
          [
            `UK Electric Car Grant (${
              vehicle.electricCarGrantBand === "band1" ? "Band 1" : "Band 2"
            })`,
            `-£${grantDiscount.toLocaleString()}`,
          ],
          ["Effective Price After Grant", `£${effectivePrice.toLocaleString()}`],
        ]
      : []),
    [
      "Estimated Used Price",
      vehicle.estimatedUsedPrice
        ? `£${vehicle.estimatedUsedPrice.toLocaleString()}`
        : "N/A",
    ],
    ["Insurance Rating", formatInsuranceDisplay(vehicle)],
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
    ["DC Charging (Peak)", formatKw(vehicle.dcCharge)],
    [
      "Rapid Charge (10–80%)",
      vehicle.charging10to80Mins ? `${vehicle.charging10to80Mins} mins` : "N/A",
    ],

    ["Vehicle-to-Load (V2L)", vehicle.v2lCapable ? "Supported" : "No"],
    [
      "Heat Pump",
      vehicle.heatPumpStandard ? "Standard" : "Optional / Not Fitted",
    ],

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
