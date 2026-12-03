
import type { Metadata } from "next";
import BestTowingClient from "./BestTowingClient";

export const metadata: Metadata = {
  title: "Best Electric Cars for Towing in the UK | GridMiles",
  description:
    "Compare the best electric cars for towing caravans, trailers and horseboxes. Ranked by towing capacity, real-world range and efficiency.",
};

export default function Page() {
  return <BestTowingClient />;
}