import type { Metadata } from "next";
import CheapToRunClient from "./CheapToRunClient";

export const metadata: Metadata = {
  title: "Cheapest Electric Cars to Run in the UK | GridMiles",
  description:
    "Compare the cheapest electric cars to run in the UK. Explore efficiency, battery size, range and charging data to find the most economical EV.",
};

export default function Page() {
  return <CheapToRunClient />;
}