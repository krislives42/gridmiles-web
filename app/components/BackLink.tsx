"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

type Props = {
  make: string;
  model: string;
  source?: string;
};

export default function BackLink({
  make,
  model,
  source,
}: Props) {
 
  const sourceMap = {
    compare: {
      href: "/compare",
      label: "Compare EVs",
    },
    recommend: {
      href: "/recommend",
      label: "Find My EV",
    },
    "vehicle-hub": {
      href: "/vehicle-hub",
      label: "Vehicle Hub",
    },
    "guide-towing": {
      href: "/guide/best-electric-cars-for-towing",
      label: "Best EVs for Towing",
    },
    "guide-range": {
      href: "/guide/electric-cars-with-200-mile-range",
      label: "200+ Mile Range EVs",
    },
    "guide-cheapest": {
      href: "/guide/cheapest-electric-cars-to-run",
      label: "Cheapest EVs to Run",
    },
    manufacturer: {
  href: `/manufacturers/${make.toLowerCase()}`,
  label: make,
},
  } as const;

  const sourceInfo =
    source && sourceMap[source as keyof typeof sourceMap]
      ? sourceMap[source as keyof typeof sourceMap]
      : {
          href: "/vehicle-hub",
          label: "Vehicle Hub",
        };

  return (
    <div className="space-y-3">
      <Link
        href={sourceInfo.href}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition"
      >
        ← Back to {sourceInfo.label}
      </Link>

      <div className="text-sm text-slate-400">
        <Link href="/" className="hover:text-cyan-400">
          Home
        </Link>

        {" / "}

        <Link
          href={sourceInfo.href}
          className="hover:text-cyan-400"
        >
          {sourceInfo.label}
        </Link>

        {" / "}

        <Link
          href={`/manufacturers/${make.toLowerCase()}`}
          className="text-cyan-400 hover:underline"
        >
          {make}
        </Link>

        {" / "}

        <span>{model}</span>
      </div>
    </div>
  );
}