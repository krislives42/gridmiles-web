import type { Metadata } from "next";
import CompareClient from "./CompareClient";

export const metadata: Metadata = {
  title: "EV Comparison Tool | Compare Electric Cars Side-by-Side",

  description:
    "Compare electric vehicles side-by-side including range, efficiency, battery size, charging speeds, towing capability, running costs and real-world ownership data.",
};

export default function Page() {
  return <CompareClient />;
}