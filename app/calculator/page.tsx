import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import CalculatorClient from "./CalculatorClient";
import { getMappedVehicles } from "@/app/lib/vehicles";
import { getAllEfficiencySummaries } from "@/app/lib/efficiency";

export const metadata: Metadata = {
  title: "EV Charging Cost Calculator | GridMiles",
  description:
    "Calculate electric vehicle charging costs using real UK electricity tariffs, annual mileage and EV efficiency data. Compare charging plans and discover potential savings.",
  alternates: {
    canonical: "https://www.gridmiles.co.uk/calculator",
  },
};

async function CalculatorContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles", "efficiency");

  const [vehicles, efficiencySummaries] = await Promise.all([
    getMappedVehicles(),
    getAllEfficiencySummaries(),
  ]);

  return (
    <CalculatorClient
      vehicles={vehicles}
      efficiencySummaries={efficiencySummaries}
    />
  );
}

export default function Page() {
  return <CalculatorContent />;
}
