import type { Metadata } from "next";
import CalculatorClient from "./CalculatorClient";

export const metadata: Metadata = {
  title: "EV Charging Cost Calculator",

  description:
    "Calculate electric vehicle charging costs using real UK electricity tariffs, annual mileage and EV efficiency data. Compare charging plans and discover potential savings.",
};

export default function Page() {
  return <CalculatorClient />;
}