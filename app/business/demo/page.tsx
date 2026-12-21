import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import BusinessDemoClient from "@/app/business/demo/BusinessDemoClient";
import { mapVehiclesForBusinessDemo } from "@/app/lib/business/towVehicles";
import { getAllEfficiencySummaries } from "@/app/lib/efficiency";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "Interactive Fleet, Tow & BiK Demo | GridMiles Business",
  description:
    "Test tariff-blended UK fleet audits, 5-year HMRC EV BiK and Class 1A NIC projections with iframe embed previews, and live dealership towing checks.",
  alternates: {
    canonical: "https://www.gridmiles.co.uk/business/demo",
  },
  openGraph: {
    title: "Interactive Fleet, Tow & BiK Demo | GridMiles Business",
    description:
      "Interactive UK EV BiK calculator, embed studio, fleet TCO modeller, and showroom towing check.",
    url: "https://www.gridmiles.co.uk/business/demo",
    siteName: "GridMiles",
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GridMiles Business Audit Demo",
    description:
      "Model multi-year EV BiK, salary-sacrifice cashflow, fleet tariffs, and caravan towing stops.",
  },
};

async function DemoContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles", "efficiency");

  const [vehicles, summaries] = await Promise.all([
    getMappedVehicles(),
    getAllEfficiencySummaries(),
  ]);

  const towVehicles = mapVehiclesForBusinessDemo(vehicles, summaries);

  return <BusinessDemoClient vehicles={towVehicles} />;
}

export default function BusinessDemoPage() {
  return <DemoContent />;
}
