import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { Suspense } from "react";

import CompanyCarBikClient from "./CompanyCarBikClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title:
    "UK EV Company Car, Salary Sacrifice & 4-Year Ownership Calculator | GridMiles",
  description:
    "Calculate your exact UK Benefit-in-Kind (BiK) company car tax (2026/27–2029/30) and compare Salary Sacrifice net pay against buying new or 2-year-old used EVs.",
  alternates: {
    canonical: "https://www.gridmiles.co.uk/company-car-bik",
  },
};

async function CompanyCarBikContent({
  searchParams,
}: {
  searchParams: Promise<{ vehicle?: string }>;
}) {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const [vehicles, resolvedParams] = await Promise.all([
    getMappedVehicles(),
    searchParams,
  ]);

  return (
    <CompanyCarBikClient
      vehicles={vehicles}
      initialVehicleSlug={resolvedParams.vehicle}
    />
  );
}

export default function CompanyCarBikPage({
  searchParams,
}: {
  searchParams: Promise<{ vehicle?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <CompanyCarBikContent searchParams={searchParams} />
    </Suspense>
  );
}
