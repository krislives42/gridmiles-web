import type { Metadata } from "next";
import RangeClient from "./200RangeClient";

export const metadata: Metadata = {
  title: "Electric Cars With Over 200 Miles Range | GridMiles",
  description:
    "Compare electric cars with 200+ miles of real-world range. Explore battery sizes, efficiency, charging speeds and ownership costs.",
};

export default function Page() {
  return <RangeClient />;
}