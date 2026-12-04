import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import CalculatorClient from "./CalculatorClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "EV Charging Cost Calculator | GridMiles",
  description:
    "Calculate electric vehicle charging costs using real UK electricity tariffs, annual mileage and EV efficiency data. Compare charging plans and discover potential savings.",
  alternates: {
    canonical: "https://gridmiles.co.uk/calculator",
  },
};

async function CalculatorContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();

  return <CalculatorClient vehicles={vehicles} />;
}

export default function Page() {
  return <CalculatorContent />;
}
