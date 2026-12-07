import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import { getMappedVehicles } from "@/app/lib/vehicles";
import { getAllEfficiencySummaries } from "@/app/lib/efficiency";
import { tariffs } from "@/app/lib/tariffs";
import {
  UK_TAX_CONSTANTS_2026_27,
  getEffectivePurchasePrice,
  getElectricCarGrantAmount,
} from "@/app/lib/ukTaxConstants";
import {
  buildCuratedComparePairs,
  formatVehicleName,
} from "@/app/lib/comparePairs";
import { Vehicle } from "@/app/types/vehicle";

type PageProps = {
  params: Promise<{ slug: string }>;
};

function parseCompareSlug(rawSlug: string): {
  slugA: string;
  slugB: string;
} | null {
  const parts = rawSlug.split("-vs-");
  if (parts.length !== 2 || !parts[0] || !parts[1] || parts[0] === parts[1]) {
    return null;
  }
  return { slugA: parts[0], slugB: parts[1] };
}

function formatInsurance(v: Vehicle): { label: string; score: number | null } {
  if (v.vehicleRiskRating !== null) {
    return { label: `VRR ${v.vehicleRiskRating} / 99`, score: v.vehicleRiskRating };
  }
  if (v.insuranceGroup !== null) {
    return { label: `Group ${v.insuranceGroup} / 50`, score: v.insuranceGroup * 2 };
  }
  return { label: "N/A", score: null };
}

function calcMonthlyBik(p11dPrice: number | null, taxBracket: 0.2 | 0.4): number | null {
  if (!p11dPrice) return null;
  const taxableBenefit = p11dPrice * UK_TAX_CONSTANTS_2026_27.bikRateCurrent;
  return (taxableBenefit * taxBracket) / 12;
}

export async function generateStaticParams() {
  const vehicles = await getMappedVehicles();
  const pairs = buildCuratedComparePairs(vehicles, 250);
  return pairs.map((pair) => ({ slug: pair.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const parsed = parseCompareSlug(slug);
  if (!parsed) {
    return { title: "EV Comparison Not Found | GridMiles" };
  }

  const vehicles = await getMappedVehicles();
  const vA = vehicles.find((v) => v.slug === parsed.slugA);
  const vB = vehicles.find((v) => v.slug === parsed.slugB);

  if (!vA || !vB) {
    return { title: "EV Comparison Not Found | GridMiles" };
  }

  const nameA = formatVehicleName(vA);
  const nameB = formatVehicleName(vB);
  const canonicalUrl = `https://www.gridmiles.co.uk/compare/${slug}`;

  const title = `${nameA} vs ${nameB} (2026 UK Comparison) | Range, BiK Tax & Towing | GridMiles`;
  const description = `Side-by-side UK comparison of the ${nameA} (${vA.rangeReal ?? vA.rangeWltp ?? "N/A"} mi range, ${vA.towLimit ? `${vA.towLimit}kg tow` : "unbraked"}) vs ${nameB} (${vB.rangeReal ?? vB.rangeWltp ?? "N/A"} mi range, ${vB.towLimit ? `${vB.towLimit}kg tow` : "unbraked"}). Compare real-world efficiency, 4% BiK tax, charging speed and running costs.`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "GridMiles",
      locale: "en_GB",
      type: "article",
    },
  };
}

async function ComparisonPairContent({
  slug,
  slugA,
  slugB,
}: {
  slug: string;
  slugA: string;
  slugB: string;
}) {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles", "efficiency");

  const [vehicles, efficiencySummaries] = await Promise.all([
    getMappedVehicles(),
    getAllEfficiencySummaries(),
  ]);

  const dataA = vehicles.find((v) => v.slug === slugA);
  const dataB = vehicles.find((v) => v.slug === slugB);

  if (!dataA || !dataB) {
    notFound();
  }

  const nameA = formatVehicleName(dataA);
  const nameB = formatVehicleName(dataB);

  const summaryA = efficiencySummaries[dataA.slug];
  const summaryB = efficiencySummaries[dataB.slug];

  const communitySoloA =
    summaryA && summaryA.validSubmissions > 0
      ? (summaryA.soloAverage ?? summaryA.overallAverage)
      : null;
  const communitySoloB =
    summaryB && summaryB.validSubmissions > 0
      ? (summaryB.soloAverage ?? summaryB.overallAverage)
      : null;

  const cheapestTariffEntry = Object.entries(tariffs)
    .filter(([name]) => name !== "Custom")
    .sort(([, a], [, b]) => a.nightRate - b.nightRate)[0];

  const [cheapestTariffName, cheapestTariff] = cheapestTariffEntry;
  const offPeakRate = cheapestTariff.nightRate / 100;

  const batteryA = dataA.batterySize ?? 0;
  const batteryB = dataB.batterySize ?? 0;

  const effA = communitySoloA ?? dataA.efficiency ?? 4;
  const effB = communitySoloB ?? dataB.efficiency ?? 4;

  const rangeA =
    communitySoloA !== null && batteryA > 0
      ? Math.round(communitySoloA * batteryA)
      : (dataA.rangeReal ?? dataA.rangeWltp ?? 0);
  const rangeB =
    communitySoloB !== null && batteryB > 0
      ? Math.round(communitySoloB * batteryB)
      : (dataB.rangeReal ?? dataB.rangeWltp ?? 0);

  const fullChargeA = batteryA * offPeakRate;
  const fullChargeB = batteryB * offPeakRate;

  const costPerMileA = rangeA > 0 ? fullChargeA / rangeA : 0;
  const costPerMileB = rangeB > 0 ? fullChargeB / rangeB : 0;

  const grantA = getElectricCarGrantAmount(dataA.electricCarGrantBand);
  const grantB = getElectricCarGrantAmount(dataB.electricCarGrantBand);
  const effectivePriceA = getEffectivePurchasePrice(
    dataA.price,
    dataA.electricCarGrantBand
  );
  const effectivePriceB = getEffectivePurchasePrice(
    dataB.price,
    dataB.electricCarGrantBand
  );

  const bik20A = calcMonthlyBik(dataA.price, 0.2);
  const bik20B = calcMonthlyBik(dataB.price, 0.2);
  const bik40A = calcMonthlyBik(dataA.price, 0.4);
  const bik40B = calcMonthlyBik(dataB.price, 0.4);

  const ecsAppliesA =
    (dataA.price ?? 0) > UK_TAX_CONSTANTS_2026_27.expensiveCarSupplementThreshold;
  const ecsAppliesB =
    (dataB.price ?? 0) > UK_TAX_CONSTANTS_2026_27.expensiveCarSupplementThreshold;

  const insuranceA = formatInsurance(dataA);
  const insuranceB = formatInsurance(dataB);

  const rows = [
    {
      label: "Effective Purchase Price (UK)",
      sub: "After GOV.UK Electric Car Grant where eligible",
      valA: effectivePriceA
        ? grantA > 0
          ? `£${effectivePriceA.toLocaleString()} (incl. £${grantA.toLocaleString()} grant)`
          : `£${effectivePriceA.toLocaleString()}`
        : "N/A",
      valB: effectivePriceB
        ? grantB > 0
          ? `£${effectivePriceB.toLocaleString()} (incl. £${grantB.toLocaleString()} grant)`
          : `£${effectivePriceB.toLocaleString()}`
        : "N/A",
      winA:
        Boolean(effectivePriceA && effectivePriceB) &&
        (effectivePriceA ?? 0) < (effectivePriceB ?? 0),
      winB:
        Boolean(effectivePriceA && effectivePriceB) &&
        (effectivePriceB ?? 0) < (effectivePriceA ?? 0),
    },
    {
      label: "2026/27 Company Car BiK (4%)",
      sub: "Monthly net tax (20% / 40% taxpayer)",
      valA:
        bik20A !== null && bik40A !== null
          ? `£${bik20A.toFixed(0)}/mo (20%) • £${bik40A.toFixed(0)}/mo (40%)`
          : "N/A",
      valB:
        bik20B !== null && bik40B !== null
          ? `£${bik20B.toFixed(0)}/mo (20%) • £${bik40B.toFixed(0)}/mo (40%)`
          : "N/A",
      winA: Boolean(bik40A && bik40B) && (bik40A ?? 0) < (bik40B ?? 0),
      winB: Boolean(bik40A && bik40B) && (bik40B ?? 0) < (bik40A ?? 0),
    },
    {
      label: "Annual VED Road Tax (Years 2–6)",
      sub: `£${UK_TAX_CONSTANTS_2026_27.vedStandardAnnual}/yr standard + £${UK_TAX_CONSTANTS_2026_27.expensiveCarSupplementAnnual}/yr supplement over £50k`,
      valA: dataA.price
        ? ecsAppliesA
          ? `£${UK_TAX_CONSTANTS_2026_27.vedStandardAnnual + UK_TAX_CONSTANTS_2026_27.expensiveCarSupplementAnnual}/yr (incl. ECS)`
          : `£${UK_TAX_CONSTANTS_2026_27.vedStandardAnnual}/yr (Exempt from ECS)`
        : "N/A",
      valB: dataB.price
        ? ecsAppliesB
          ? `£${UK_TAX_CONSTANTS_2026_27.vedStandardAnnual + UK_TAX_CONSTANTS_2026_27.expensiveCarSupplementAnnual}/yr (incl. ECS)`
          : `£${UK_TAX_CONSTANTS_2026_27.vedStandardAnnual}/yr (Exempt from ECS)`
        : "N/A",
      winA: Boolean(dataA.price && dataB.price) && !ecsAppliesA && ecsAppliesB,
      winB: Boolean(dataA.price && dataB.price) && !ecsAppliesB && ecsAppliesA,
    },
    {
      label: "Usable Battery Capacity",
      valA: batteryA ? `${batteryA} kWh` : "N/A",
      valB: batteryB ? `${batteryB} kWh` : "N/A",
      winA: batteryA > batteryB,
      winB: batteryB > batteryA,
    },
    {
      label: "Real-World Range",
      sub:
        communitySoloA !== null || communitySoloB !== null
          ? "Adjusted using verified GridMiles driver logs where available"
          : "Estimated UK real-world mixed driving range",
      valA: rangeA ? `${rangeA} miles` : "N/A",
      valB: rangeB ? `${rangeB} miles` : "N/A",
      winA: rangeA > rangeB,
      winB: rangeB > rangeA,
    },
    {
      label: "Official WLTP Range",
      valA: dataA.rangeWltp ? `${dataA.rangeWltp} miles` : "N/A",
      valB: dataB.rangeWltp ? `${dataB.rangeWltp} miles` : "N/A",
      winA: (dataA.rangeWltp ?? 0) > (dataB.rangeWltp ?? 0),
      winB: (dataB.rangeWltp ?? 0) > (dataA.rangeWltp ?? 0),
    },
    {
      label: "Verified Community Efficiency",
      highlight: true,
      valA:
        communitySoloA !== null
          ? `${communitySoloA.toFixed(2)} mi/kWh (${summaryA.validSubmissions} ${summaryA.validSubmissions === 1 ? "log" : "logs"})`
          : `No logs yet (DB: ${effA.toFixed(1)} mi/kWh)`,
      valB:
        communitySoloB !== null
          ? `${communitySoloB.toFixed(2)} mi/kWh (${summaryB.validSubmissions} ${summaryB.validSubmissions === 1 ? "log" : "logs"})`
          : `No logs yet (DB: ${effB.toFixed(1)} mi/kWh)`,
      winA:
        communitySoloA !== null &&
        (communitySoloB === null || communitySoloA > communitySoloB),
      winB:
        communitySoloB !== null &&
        (communitySoloA === null || communitySoloB > communitySoloA),
    },
    {
      label: "Home Charging Cost Per Mile",
      sub: `Based on ${cheapestTariffName} (${cheapestTariff.nightRate}p/kWh off-peak)`,
      valA: costPerMileA > 0 ? `${(costPerMileA * 100).toFixed(2)}p / mi` : "N/A",
      valB: costPerMileB > 0 ? `${(costPerMileB * 100).toFixed(2)}p / mi` : "N/A",
      winA: costPerMileA > 0 && costPerMileB > 0 && costPerMileA < costPerMileB,
      winB: costPerMileA > 0 && costPerMileB > 0 && costPerMileB < costPerMileA,
    },
    {
      label: "Peak DC Rapid Charge",
      valA: dataA.dcCharge ? `${dataA.dcCharge} kW` : "N/A",
      valB: dataB.dcCharge ? `${dataB.dcCharge} kW` : "N/A",
      winA: (dataA.dcCharge ?? 0) > (dataB.dcCharge ?? 0),
      winB: (dataB.dcCharge ?? 0) > (dataA.dcCharge ?? 0),
    },
    {
      label: "Rapid Charge Time (10–80%)",
      valA: dataA.charging10to80Mins ? `${dataA.charging10to80Mins} mins` : "N/A",
      valB: dataB.charging10to80Mins ? `${dataB.charging10to80Mins} mins` : "N/A",
      winA:
        Boolean(dataA.charging10to80Mins && dataB.charging10to80Mins) &&
        (dataA.charging10to80Mins ?? 999) < (dataB.charging10to80Mins ?? 999),
      winB:
        Boolean(dataA.charging10to80Mins && dataB.charging10to80Mins) &&
        (dataB.charging10to80Mins ?? 999) < (dataA.charging10to80Mins ?? 999),
    },
    {
      label: "Max Braked Towing Capacity",
      sub: "Crucial for touring caravans & trailers",
      valA: dataA.towLimit ? `${dataA.towLimit.toLocaleString()} kg` : "Not Rated",
      valB: dataB.towLimit ? `${dataB.towLimit.toLocaleString()} kg` : "Not Rated",
      winA: (dataA.towLimit ?? 0) > (dataB.towLimit ?? 0),
      winB: (dataB.towLimit ?? 0) > (dataA.towLimit ?? 0),
    },
    {
      label: "Heat Pump",
      valA: dataA.heatPumpStandard ? "Standard" : "Optional / None",
      valB: dataB.heatPumpStandard ? "Standard" : "Optional / None",
      winA: dataA.heatPumpStandard && !dataB.heatPumpStandard,
      winB: dataB.heatPumpStandard && !dataA.heatPumpStandard,
    },
    {
      label: "Vehicle-to-Load (V2L)",
      valA: dataA.v2lCapable ? "Supported" : "No",
      valB: dataB.v2lCapable ? "Supported" : "No",
      winA: dataA.v2lCapable && !dataB.v2lCapable,
      winB: dataB.v2lCapable && !dataA.v2lCapable,
    },
    {
      label: "Power & Drivetrain",
      valA: [dataA.powerBhp ? `${dataA.powerBhp} bhp` : null, dataA.driveType]
        .filter(Boolean)
        .join(" • ") || "N/A",
      valB: [dataB.powerBhp ? `${dataB.powerBhp} bhp` : null, dataB.driveType]
        .filter(Boolean)
        .join(" • ") || "N/A",
      winA: (dataA.powerBhp ?? 0) > (dataB.powerBhp ?? 0),
      winB: (dataB.powerBhp ?? 0) > (dataA.powerBhp ?? 0),
    },
    {
      label: "0–62 mph Acceleration",
      valA: dataA.acceleration062 ? `${dataA.acceleration062}s` : "N/A",
      valB: dataB.acceleration062 ? `${dataB.acceleration062}s` : "N/A",
      winA:
        Boolean(dataA.acceleration062 && dataB.acceleration062) &&
        (dataA.acceleration062 ?? 99) < (dataB.acceleration062 ?? 99),
      winB:
        Boolean(dataA.acceleration062 && dataB.acceleration062) &&
        (dataB.acceleration062 ?? 99) < (dataA.acceleration062 ?? 99),
    },
    {
      label: "Boot Space",
      valA: dataA.bootSpace ? `${dataA.bootSpace} L` : "N/A",
      valB: dataB.bootSpace ? `${dataB.bootSpace} L` : "N/A",
      winA: (dataA.bootSpace ?? 0) > (dataB.bootSpace ?? 0),
      winB: (dataB.bootSpace ?? 0) > (dataA.bootSpace ?? 0),
    },
    {
      label: "UK Insurance Rating",
      valA: insuranceA.label,
      valB: insuranceB.label,
      winA:
        insuranceA.score !== null &&
        insuranceB.score !== null &&
        insuranceA.score < insuranceB.score,
      winB:
        insuranceA.score !== null &&
        insuranceB.score !== null &&
        insuranceB.score < insuranceA.score,
    },
  ];

  // Related comparisons for internal SEO linking
  const allPairs = buildCuratedComparePairs(vehicles, 300);
  const relatedPairs = allPairs
    .filter(
      (p) =>
        p.slug !== slug &&
        (p.slugA === dataA.slug ||
          p.slugB === dataA.slug ||
          p.slugA === dataB.slug ||
          p.slugB === dataB.slug)
    )
    .slice(0, 6);

  // Structured FAQ schema for rich search snippets
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `Which has more range: ${nameA} or ${nameB}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `The ${nameA} delivers an estimated ${rangeA} miles of real-world UK driving range (${dataA.rangeWltp ?? "N/A"} miles WLTP) from its ${batteryA} kWh battery, compared with ${rangeB} miles real-world (${dataB.rangeWltp ?? "N/A"} miles WLTP) for the ${nameB}.`,
        },
      },
      {
        "@type": "Question",
        name: `How do the ${nameA} and ${nameB} compare for towing a caravan?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `The ${nameA} has a maximum braked towing limit of ${dataA.towLimit ? `${dataA.towLimit.toLocaleString()} kg` : "0 kg (not rated)"}, while the ${nameB} is rated to tow up to ${dataB.towLimit ? `${dataB.towLimit.toLocaleString()} kg` : "0 kg (not rated)"}.`,
        },
      },
      {
        "@type": "Question",
        name: `What is the 2026/27 Company Car BiK tax on the ${nameA} vs ${nameB}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `At the 2026/27 4% EV Benefit-in-Kind rate, a 40% higher-rate taxpayer pays roughly ${bik40A ? `£${bik40A.toFixed(0)}/month` : "N/A"} for the ${nameA} versus ${bik40B ? `£${bik40B.toFixed(0)}/month` : "N/A"} for the ${nameB}.`,
        },
      },
    ],
  };

  return (
    <SiteLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="space-y-10">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-white">
            Home
          </Link>
          <span>/</span>
          <Link href="/compare" className="hover:text-white">
            Compare EVs
          </Link>
          <span>/</span>
          <span className="text-slate-200">
            {nameA} vs {nameB}
          </span>
        </nav>

        {/* Hero Header */}
        <div className="space-y-4">
          <span className="inline-flex rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
            2026 UK Head-to-Head EV Comparison
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {nameA} <span className="text-slate-500">vs</span> {nameB}
          </h1>
          <p className="max-w-3xl text-base text-slate-400">
            Comparing real-world UK driving range, 2026/27 4% Company Car BiK
            tax, GOV.UK Electric Car Grant eligibility, DC rapid charging
            speeds, and caravan towing limits.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={`/compare?vehicle=${dataA.slug}&vs=${dataB.slug}`}
              className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500"
            >
              Open Interactive Comparison &amp; Route Planner →
            </Link>
            <Link
              href="/compare"
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
            >
              Compare Different EVs
            </Link>
          </div>
        </div>

        {/* Side-by-Side Vehicle Overview Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-cyan-500/50 bg-slate-900 p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Contender 1
            </div>
            <h2 className="mt-1 text-2xl font-bold text-white">{nameA}</h2>
            <p className="mt-1 text-sm text-slate-400">
              {[dataA.bodyType, dataA.driveType, dataA.year]
                .filter(Boolean)
                .join(" • ")}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-center">
              <div>
                <div className="text-[11px] text-slate-500">Real Range</div>
                <div className="mt-0.5 font-bold text-white">{rangeA} mi</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Tow Limit</div>
                <div className="mt-0.5 font-bold text-white">
                  {dataA.towLimit ? `${dataA.towLimit} kg` : "None"}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">40% BiK</div>
                <div className="mt-0.5 font-bold text-cyan-400">
                  {bik40A ? `£${bik40A.toFixed(0)}/mo` : "N/A"}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium">
              <Link
                href={`/vehicles/${dataA.slug}`}
                className="text-cyan-400 hover:text-cyan-300"
              >
                Full {dataA.model} Specs →
              </Link>
              <Link
                href={`/calculator?vehicle=${dataA.slug}`}
                className="text-slate-400 hover:text-white"
              >
                Running Cost Calculator →
              </Link>
              <Link
                href={`/company-car-bik?vehicle=${dataA.slug}`}
                className="text-slate-400 hover:text-white"
              >
                BiK Tax Breakdown →
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/50 bg-slate-900 p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Contender 2
            </div>
            <h2 className="mt-1 text-2xl font-bold text-white">{nameB}</h2>
            <p className="mt-1 text-sm text-slate-400">
              {[dataB.bodyType, dataB.driveType, dataB.year]
                .filter(Boolean)
                .join(" • ")}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-center">
              <div>
                <div className="text-[11px] text-slate-500">Real Range</div>
                <div className="mt-0.5 font-bold text-white">{rangeB} mi</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Tow Limit</div>
                <div className="mt-0.5 font-bold text-white">
                  {dataB.towLimit ? `${dataB.towLimit} kg` : "None"}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">40% BiK</div>
                <div className="mt-0.5 font-bold text-emerald-400">
                  {bik40B ? `£${bik40B.toFixed(0)}/mo` : "N/A"}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium">
              <Link
                href={`/vehicles/${dataB.slug}`}
                className="text-emerald-400 hover:text-emerald-300"
              >
                Full {dataB.model} Specs →
              </Link>
              <Link
                href={`/calculator?vehicle=${dataB.slug}`}
                className="text-slate-400 hover:text-white"
              >
                Running Cost Calculator →
              </Link>
              <Link
                href={`/company-car-bik?vehicle=${dataB.slug}`}
                className="text-slate-400 hover:text-white"
              >
                BiK Tax Breakdown →
              </Link>
            </div>
          </div>
        </div>

        {/* Full Specification & Tax Comparison Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/80 text-xs uppercase tracking-wider text-slate-300">
                <th className="p-4">Specification / Cost Metric</th>
                <th className="p-4 text-cyan-400">{nameA}</th>
                <th className="p-4 text-emerald-400">{nameB}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {rows.map((row) => (
                <tr
                  key={row.label}
                  className={row.highlight ? "bg-slate-950/60" : ""}
                >
                  <td className="p-4">
                    <div
                      className={`font-medium ${
                        row.highlight ? "text-emerald-300" : "text-slate-200"
                      }`}
                    >
                      {row.label}
                    </div>
                    {row.sub && (
                      <div className="mt-0.5 text-xs text-slate-500">
                        {row.sub}
                      </div>
                    )}
                  </td>
                  <td
                    className={`p-4 ${
                      row.winA
                        ? "font-semibold text-emerald-400"
                        : "text-slate-300"
                    }`}
                  >
                    {row.valA}
                  </td>
                  <td
                    className={`p-4 ${
                      row.winB
                        ? "font-semibold text-emerald-400"
                        : "text-slate-300"
                    }`}
                  >
                    {row.valB}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Crawl-Friendly Key Takeaways / FAQ Section */}
        <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-bold text-white">
            Key Buying &amp; Ownership Takeaways
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <h3 className="text-sm font-semibold text-cyan-300">
                Range &amp; Efficiency
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                The {nameA} achieves ~{rangeA} miles in mixed UK conditions (
                {effA.toFixed(1)} mi/kWh), while the {nameB} delivers ~{rangeB}{" "}
                miles ({effB.toFixed(1)} mi/kWh).
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <h3 className="text-sm font-semibold text-amber-300">
                Caravan &amp; Trailer Towing
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {dataA.towLimit || dataB.towLimit
                  ? `${nameA} is rated up to ${dataA.towLimit ? `${dataA.towLimit.toLocaleString()} kg` : "0 kg"} braked, compared to ${dataB.towLimit ? `${dataB.towLimit.toLocaleString()} kg` : "0 kg"} for the ${nameB}.`
                  : "Neither variant is homologated for braked caravan towing in the UK."}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <h3 className="text-sm font-semibold text-emerald-300">
                2026/27 Salary Sacrifice &amp; BiK
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Under the 2026/27 4% EV BiK band, higher-rate (40%) company car
                drivers pay{" "}
                {bik40A ? `£${bik40A.toFixed(0)}/mo` : "N/A"} for the{" "}
                {dataA.model} versus{" "}
                {bik40B ? `£${bik40B.toFixed(0)}/mo` : "N/A"} for the{" "}
                {dataB.model}.
              </p>
            </div>
          </div>
        </section>

        {/* Related Comparisons Internal Linking */}
        {relatedPairs.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">
              Related EV Comparisons
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPairs.map((pair) => (
                <Link
                  key={pair.slug}
                  href={`/compare/${pair.slug}`}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm transition hover:border-cyan-500/50 hover:bg-slate-900/80"
                >
                  <div className="font-medium text-white">{pair.titleA}</div>
                  <div className="my-0.5 text-xs text-slate-500">vs</div>
                  <div className="font-medium text-cyan-400">{pair.titleB}</div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}

export default async function ComparePairPage({ params }: PageProps) {
  const { slug } = await params;
  const parsed = parseCompareSlug(slug);

  if (!parsed) {
    notFound();
  }

  return (
    <ComparisonPairContent
      slug={slug}
      slugA={parsed.slugA}
      slugB={parsed.slugB}
    />
  );
}
