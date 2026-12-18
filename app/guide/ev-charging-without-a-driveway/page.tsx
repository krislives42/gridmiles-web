import type { Metadata } from "next";
import NoDrivewayClient from "./NoDrivewayClient";

export const metadata: Metadata = {
  title:
    "EV Home Charging Without a Driveway (UK Guide 2026): £500 Grant & New Rules | GridMiles",
  description:
    "How to charge an EV at home without a driveway in the UK. Covers the 21 October 2026 permitted development rules, the £500 OZEV cross-pavement gully grant, renters and flat owners.",
  keywords: [
    "EV charging without a driveway UK",
    "cross pavement EV charging gully",
    "£500 EV chargepoint grant on-street parking",
    "charging EV at home no driveway 2026",
    "permitted development EV charger pavement channel",
  ],
  alternates: {
    canonical: "https://www.gridmiles.co.uk/guide/ev-charging-without-a-driveway",
  },
};

export default function NoDrivewayGuidePage() {
  return <NoDrivewayClient />;
}
