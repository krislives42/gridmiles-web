import type { Metadata } from "next";
import BikGuideClient from "./BikGuideClient";

export const metadata: Metadata = {
  title:
    "UK Electric Car BiK Tax Rates & Salary Sacrifice Guide (2026–2031) | GridMiles",
  description:
    "Complete UK guide to electric company car Benefit-in-Kind (BiK) tax rates from 2026/27 (4%) to 2030/31 (10%) following the October 2026 Budget, PHEV changes, and how EV salary sacrifice compares to personal leasing.",
  keywords: [
    "EV BiK rates 2026 2027 2028 2029 2030 2031",
    "electric company car tax UK",
    "EV salary sacrifice guide UK",
    "benefit in kind calculator EV",
    "PHEV BiK 2028 18 percent",
  ],
  alternates: {
    canonical:
      "https://www.gridmiles.co.uk/guide/company-car-bik-salary-sacrifice",
  },
};

export default function BikGuidePage() {
  return <BikGuideClient />;
}
