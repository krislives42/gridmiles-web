import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { Suspense } from "react";

import TowingMatcherClient from "./TowingMatcherClient";
import { getMappedVehicles } from "@/app/lib/vehicles";
import { getAllEfficiencySummaries } from "@/app/lib/efficiency";

export const metadata: Metadata = {
  title:
    "Free UK EV Caravan Outfit Matcher & Towing Calculator (85% Ratio + Range) | GridMiles",
  description:
    "Check if your electric car can legally and safely tow your caravan. Free UK outfit matcher covering plated braked tow limits, 85% kerbweight ratio, real-world towing range and V2L off-grid readiness.",
  keywords: [
    "EV caravan outfit matcher",
    "electric car towing calculator UK",
    "85 percent caravan rule EV",
    "caravan tow car match free",
    "electric car towing range calculator",
    "GridMiles towing matcher",
  ],
  openGraph: {
    title:
      "Free UK EV Caravan Outfit Matcher & Towing Calculator | GridMiles",
    description:
      "Check plated braked tow limits, 85% kerbweight stability ratio, real-world caravan range and rapid charging stop cadence across 276 UK EVs — 100% free.",
    url: "https://www.gridmiles.co.uk/towing-matcher",
    siteName: "GridMiles",
    locale: "en_GB",
    type: "website",
  },
  alternates: {
    canonical: "https://www.gridmiles.co.uk/towing-matcher",
  },
};

async function TowingMatcherContent({
  searchParams,
}: {
  searchParams: Promise<{ vehicle?: string; weight?: string }>;
}) {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles", "efficiency");

  const [vehicles, efficiencySummaries, resolvedParams] = await Promise.all([
    getMappedVehicles(),
    getAllEfficiencySummaries(),
    searchParams,
  ]);

  const parsedWeight = resolvedParams.weight
    ? Number(resolvedParams.weight)
    : undefined;

  return (
    <TowingMatcherClient
      vehicles={vehicles}
      efficiencySummaries={efficiencySummaries}
      initialVehicleSlug={resolvedParams.vehicle}
      initialCaravanWeight={
        parsedWeight && !Number.isNaN(parsedWeight) ? parsedWeight : undefined
      }
    />
  );
}

export default function TowingMatcherPage({
  searchParams,
}: {
  searchParams: Promise<{ vehicle?: string; weight?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <TowingMatcherContent searchParams={searchParams} />
    </Suspense>
  );
}
