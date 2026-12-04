import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { Suspense } from "react";

import CompanyCarBikClient from "./CompanyCarBikClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title:
    "UK EV Company Car & Salary Sacrifice BiK Calculator (2026/27–2029/30) | GridMiles",
  description:
    "Calculate your exact UK Benefit-in-Kind (BiK) company car tax and net salary sacrifice take-home cost for any electric car using official 4% (2026/27) to 9% (2029/30) HMRC rates.",
  alternates: {
    canonical: "https://gridmiles.co.uk/company-car-bik",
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
