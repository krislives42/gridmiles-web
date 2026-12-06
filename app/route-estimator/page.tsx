import { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import RouteEstimatorClient from "./RouteEstimatorClient";
import { getMappedVehicles } from "@/app/lib/vehicles";
import { getAllEfficiencySummaries } from "@/app/lib/efficiency";
import { getUserGarageAction } from "@/app/actions/garage";

export const metadata: Metadata = {
  title:
    "EV Route & Caravan Towing Estimator UK | Rapid Charging Costs | GridMiles",
  description:
    "Plan UK EV journeys and caravan or trailer towing trips. Calculate rapid charging stops, arrival battery, and real-world costs across Tesla Supercharger, Gridserve, Sainsbury's, and InstaVolt.",
  keywords: [
    "EV towing range calculator UK",
    "electric car caravan range estimator",
    "EV route cost calculator UK",
    "Tesla Supercharger open to all cost",
    "Gridserve rapid charging cost",
    "EV journey planner towing",
    "GridMiles route estimator",
  ],
  openGraph: {
    title:
      "EV Route & Caravan Towing Estimator UK | Rapid Charging Costs | GridMiles",
    description:
      "Calculate real-world EV range, rapid charging stops, and trip costs for solo driving, roof boxes, trailers, and touring caravans across UK charging networks.",
    url: "https://www.gridmiles.co.uk/route-estimator",
    siteName: "GridMiles",
    locale: "en_GB",
    type: "website",
  },
  alternates: {
    canonical: "https://www.gridmiles.co.uk/route-estimator",
  },
};

async function getCachedEstimatorData() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles", "efficiency");

  const [vehicles, efficiencySummaries] = await Promise.all([
    getMappedVehicles(),
    getAllEfficiencySummaries(),
  ]);

  return { vehicles, efficiencySummaries };
}

async function DynamicEstimatorWrapper({
  vehicles,
  efficiencySummaries,
}: Awaited<ReturnType<typeof getCachedEstimatorData>>) {
  const { garage } = await getUserGarageAction();

  return (
    <RouteEstimatorClient
      vehicles={vehicles}
      efficiencySummaries={efficiencySummaries}
      initialGarage={garage}
    />
  );
}

export default async function RouteEstimatorPage() {
  const { vehicles, efficiencySummaries } = await getCachedEstimatorData();

  return (
    <Suspense
      fallback={
        <RouteEstimatorClient
          vehicles={vehicles}
          efficiencySummaries={efficiencySummaries}
          initialGarage={null}
        />
      }
    >
      <DynamicEstimatorWrapper
        vehicles={vehicles}
        efficiencySummaries={efficiencySummaries}
      />
    </Suspense>
  );
}
