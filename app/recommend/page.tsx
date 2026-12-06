import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import RecommendClient from "./RecommendClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "Electric Car Finder | Find the Right EV for You | GridMiles",
  description:
    "Find the best electric vehicle for your budget, mileage and lifestyle. Get personalised EV recommendations based on range requirements, charging habits and ownership preferences.",
  alternates: {
    canonical: "https://www.gridmiles.co.uk/recommend",
  },
};

async function RecommendContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();

  return <RecommendClient vehicles={vehicles} />;
}

export default function Page() {
  return <RecommendContent />;
}
