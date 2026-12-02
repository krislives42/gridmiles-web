import type { Metadata } from "next";
import RecommendClient from "./RecommendClient";

export const metadata: Metadata = {
  title: "Electric Car Finder | Find the Right EV for You",

  description:
    "Find the best electric vehicle for your budget, mileage and lifestyle. Get personalised EV recommendations based on range requirements, charging habits and ownership preferences.",
};

export default function Page() {
  return <RecommendClient />;
}