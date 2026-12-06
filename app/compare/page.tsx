import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import CompareClient from "./CompareClient";
import { getMappedVehicles } from "@/app/lib/vehicles";
import { getAllEfficiencySummaries } from "@/app/lib/efficiency";

export const metadata: Metadata = {
  title: "EV Comparison Tool | Compare Electric Cars Side-by-Side | GridMiles",
  description:
    "Compare electric vehicles side-by-side including range, efficiency, battery size, charging speeds, towing capability, running costs and real-world ownership data.",
  keywords: [
    "EV comparison tool",
    "compare electric cars",
    "electric vehicle comparison",
    "Tesla comparison",
    "EV range comparison",
    "EV charging comparison",
    "EV towing comparison",
    "best electric car",
    "GridMiles compare",
  ],
  openGraph: {
    title: "EV Comparison Tool | Compare Electric Cars Side-by-Side | GridMiles",
    description:
      "Compare electric vehicles side-by-side including range, efficiency, battery size, charging speeds, towing capability and real-world ownership costs.",
    url: "https://www.gridmiles.co.uk/compare",
    siteName: "GridMiles",
    locale: "en_GB",
    type: "website",
  },
  alternates: {
    canonical: "https://www.gridmiles.co.uk/compare",
  },
};

async function CompareContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles", "efficiency");

  const [vehicles, efficiencySummaries] = await Promise.all([
    getMappedVehicles(),
    getAllEfficiencySummaries(),
  ]);

  return (
    <CompareClient
      vehicles={vehicles}
      efficiencySummaries={efficiencySummaries}
    />
  );
}

export default function Page() {
  return <CompareContent />;
}
