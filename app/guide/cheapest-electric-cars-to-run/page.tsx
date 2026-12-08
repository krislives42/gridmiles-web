import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import CheapToRunClient from "./CheapToRunClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

async function getCachedVehicles() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");
  return getMappedVehicles();
}

export async function generateMetadata(): Promise<Metadata> {
  const vehicles = await getCachedVehicles();

  const topEfficient = vehicles
    .filter((v) => v.efficiency !== null && v.efficiency > 0)
    .sort((a, b) => (b.efficiency ?? 0) - (a.efficiency ?? 0))[0];

  const lowestPencePerMile = topEfficient?.efficiency
    ? ((6.5 / topEfficient.efficiency) * 1.1).toFixed(1)
    : "1.4";

  const title = `Cheapest Electric Cars to Run in the UK (2026): From ${lowestPencePerMile}p/Mile | GridMiles`;
  const description = `Compare ${vehicles.length} UK electric cars ranked by real-world mi/kWh efficiency, cost per mile (from ${lowestPencePerMile}p/mi on a 6.5p/kWh smart tariff), annual charging spend and £50k VED tax thresholds.`;

  return {
    title,
    description,
    alternates: {
      canonical:
        "https://www.gridmiles.co.uk/guide/cheapest-electric-cars-to-run",
    },
    openGraph: {
      title,
      description,
      url: "https://www.gridmiles.co.uk/guide/cheapest-electric-cars-to-run",
      siteName: "GridMiles",
      locale: "en_GB",
      type: "article",
    },
  };
}

export default async function Page() {
  const vehicles = await getCachedVehicles();

  return <CheapToRunClient vehicles={vehicles} />;
}
