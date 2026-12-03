import type { Metadata } from "next";
import CalculatorClient from "./CalculatorClient";

import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "EV Charging Cost Calculator",
  description:
    "Calculate electric vehicle charging costs using real UK electricity tariffs, annual mileage and EV efficiency data. Compare charging plans and discover potential savings.",
};

export default async function Page() {
  const vehicles = await getMappedVehicles();

  return (
    <CalculatorClient
      vehicles={vehicles}
    />
  );
}