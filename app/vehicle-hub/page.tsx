import type { Metadata } from "next";
import VehicleHubClient from "./VehicleHubClient";

export const metadata: Metadata = {
  title: "Electric Vehicle Database & Research Hub | GridMiles",
  description:
    "Browse electric vehicles from leading manufacturers. Compare range, battery size, efficiency, charging speeds, towing capacity and ownership costs using independent UK-focused data.",
};

export default function Page() {
  return <VehicleHubClient />;
}