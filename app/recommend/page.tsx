import { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import RecommendClient from "./RecommendClient";
import { getMappedVehicles } from "@/app/lib/vehicles";
import {
  DEFAULT_MATCHER_INPUT,
  parseMatcherParams,
  scoreVehiclesForMatcher,
  serializeMatcherParams,
} from "@/app/lib/evMatcher";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function getCachedVehicles() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");
  return getMappedVehicles();
}

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const resolvedParams = await searchParams;
  const hasCustomQuery = Object.keys(resolvedParams).length > 0;

  if (!hasCustomQuery) {
    return {
      title: "Electric Car Finder | Find the Right EV for You | GridMiles",
      description:
        "Answer 5 real-world questions on budget, charging, winter range, boot space and towing to find your best UK electric car match.",
      alternates: {
        canonical: "https://www.gridmiles.co.uk/recommend",
      },
    };
  }

  const vehicles = await getCachedVehicles();
  const parsed = parseMatcherParams(resolvedParams);
  const topMatches = scoreVehiclesForMatcher(vehicles, parsed);
  const winner = topMatches[0];
  const serialized = serializeMatcherParams(parsed).toString();

  const title = winner
    ? `Best EV Match: ${winner.vehicle.make} ${winner.vehicle.model} (${winner.matchPercentage}% Fit) | GridMiles`
    : "Electric Car Finder | GridMiles";

  const description = winner
    ? `Matched against ${vehicles.length} UK EVs for up to £${parsed.maxPrice.toLocaleString()} (${parsed.buyingRoute === "salary-sacrifice" ? "Salary Sacrifice / 4% BiK" : parsed.buyingRoute === "used" ? "Approved Used" : "New / Lease"}).`
    : "Personalised UK electric vehicle recommendations based on real-world range, charging and towing.";

  return {
    title,
    description,
    alternates: {
      canonical: "https://www.gridmiles.co.uk/recommend",
    },
    openGraph: {
      title,
      description,
      images: [
        {
          url: `https://www.gridmiles.co.uk/api/og/recommend?${serialized}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`https://www.gridmiles.co.uk/api/og/recommend?${serialized}`],
    },
  };
}

async function RecommendWithParams({
  searchParams,
}: {
  searchParams: PageProps["searchParams"];
}) {
  const [vehicles, resolvedParams] = await Promise.all([
    getCachedVehicles(),
    searchParams,
  ]);

  const initialInput = parseMatcherParams(resolvedParams);
  const hasSharedParams = Object.keys(resolvedParams).length > 0;

  return (
    <RecommendClient
      vehicles={vehicles}
      initialInput={initialInput}
      startOnResults={hasSharedParams}
    />
  );
}

async function RecommendFallback() {
  const vehicles = await getCachedVehicles();
  return (
    <RecommendClient
      vehicles={vehicles}
      initialInput={DEFAULT_MATCHER_INPUT}
      startOnResults={false}
    />
  );
}

export default function Page({ searchParams }: PageProps) {
  return (
    <Suspense fallback={<RecommendFallback />}>
      <RecommendWithParams searchParams={searchParams} />
    </Suspense>
  );
}
