import "server-only";

import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";

import { publicSupabase } from "@/app/lib/supabase/public";

export type EfficiencyScenario = "solo" | "caravan" | "trailer" | "roof_box";
export type EfficiencyWeather = "mild" | "cold" | "wet_windy";

export interface EfficiencySubmissionRow {
  id: number;
  vehicle_slug: string;
  efficiency: number;
  scenario: EfficiencyScenario;
  towed_weight_kg: number | null;
  weather: EfficiencyWeather;
  distance_miles: number | null;
  created_at: string;
}

export interface ScenarioBreakdown {
  scenario: EfficiencyScenario;
  label: string;
  average: number;
  sampleCount: number;
  avgTowedWeightKg: number | null;
}

export interface WeatherBreakdown {
  weather: EfficiencyWeather;
  label: string;
  average: number;
  sampleCount: number;
}

export interface VehicleEfficiencySummary {
  
  vehicleSlug: string;
  overallAverage: number | null;
  soloAverage: number | null;
  totalSubmissions: number;
  validSubmissions: number;
  outliersFiltered: number;
  minEfficiency: number | null;
  maxEfficiency: number | null;
  byScenario: ScenarioBreakdown[];
  byWeather: WeatherBreakdown[];
  lastSubmittedAt: string | null;
}

const SCENARIO_LABELS: Record<EfficiencyScenario, string> = {
  solo: "Solo Driving",
  caravan: "Towing Caravan",
  trailer: "Towing Trailer",
  roof_box: "Roof Box / Bike Rack",
};

const WEATHER_LABELS: Record<EfficiencyWeather, string> = {
  mild: "Mild & Dry (12°C+)",
  cold: "Cold / Winter (<7°C)",
  wet_windy: "Wet & Windy",
};

const HARD_MIN_EFFICIENCY = 0.6;
const HARD_MAX_EFFICIENCY = 6.5;

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

function filterOutliers(rows: EfficiencySubmissionRow[]): {
  clean: EfficiencySubmissionRow[];
  removedCount: number;
} {
  const plausible = rows.filter(
    (r) =>
      Number.isFinite(r.efficiency) &&
      r.efficiency >= HARD_MIN_EFFICIENCY &&
      r.efficiency <= HARD_MAX_EFFICIENCY
  );

  if (plausible.length < 5) {
    return {
      clean: plausible,
      removedCount: rows.length - plausible.length,
    };
  }

  const sorted = [...plausible].sort((a, b) => a.efficiency - b.efficiency);
  const q1Index = Math.floor(sorted.length * 0.25);
  const q3Index = Math.floor(sorted.length * 0.75);

  const q1 = sorted[q1Index].efficiency;
  const q3 = sorted[q3Index].efficiency;
  const iqr = q3 - q1;

  const effectiveIqr = Math.max(iqr, 0.4);
  const lowerFence = q1 - 1.5 * effectiveIqr;
  const upperFence = q3 + 1.5 * effectiveIqr;

  const clean = plausible.filter(
    (r) => r.efficiency >= lowerFence && r.efficiency <= upperFence
  );

  return {
    clean,
    removedCount: rows.length - clean.length,
  };
}

function aggregateVehicleRows(
  vehicleSlug: string,
  rows: EfficiencySubmissionRow[]
): VehicleEfficiencySummary {
  if (rows.length === 0) {
    return {
      vehicleSlug,
      overallAverage: null,
      soloAverage: null,
      totalSubmissions: 0,
      validSubmissions: 0,
      outliersFiltered: 0,
      minEfficiency: null,
      maxEfficiency: null,
      byScenario: [],
      byWeather: [],
      lastSubmittedAt: null,
    };
  }

  const { clean, removedCount } = filterOutliers(rows);

  if (clean.length === 0) {
    return {
      vehicleSlug,
      overallAverage: null,
      soloAverage: null,
      totalSubmissions: rows.length,
      validSubmissions: 0,
      outliersFiltered: removedCount,
      minEfficiency: null,
      maxEfficiency: null,
      byScenario: [],
      byWeather: [],
      lastSubmittedAt: rows[0]?.created_at ?? null,
    };
  }

  const sum = clean.reduce((acc, r) => acc + r.efficiency, 0);
  const overallAverage = roundTo2(sum / clean.length);

  const efficiencies = clean.map((r) => r.efficiency);
  const minEfficiency = roundTo2(Math.min(...efficiencies));
  const maxEfficiency = roundTo2(Math.max(...efficiencies));

  const scenarios: EfficiencyScenario[] = [
    "solo",
    "caravan",
    "trailer",
    "roof_box",
  ];

  const byScenario: ScenarioBreakdown[] = scenarios
    .map((scenario) => {
      const matching = clean.filter((r) => r.scenario === scenario);
      if (matching.length === 0) return null;

      const avg = roundTo2(
        matching.reduce((acc, r) => acc + r.efficiency, 0) / matching.length
      );

      const weights = matching
        .map((r) => r.towed_weight_kg)
        .filter((w): w is number => typeof w === "number" && w > 0);

      const avgTowedWeightKg =
        weights.length > 0
          ? Math.round(weights.reduce((a, b) => a + b, 0) / weights.length)
          : null;

      return {
        scenario,
        label: SCENARIO_LABELS[scenario],
        average: avg,
        sampleCount: matching.length,
        avgTowedWeightKg,
      };
    })
    .filter((item): item is ScenarioBreakdown => item !== null);

  const soloEntry = byScenario.find((s) => s.scenario === "solo");

  const weathers: EfficiencyWeather[] = ["mild", "cold", "wet_windy"];
  const byWeather: WeatherBreakdown[] = weathers
    .map((weather) => {
      const matching = clean.filter((r) => r.weather === weather);
      if (matching.length === 0) return null;

      const avg = roundTo2(
        matching.reduce((acc, r) => acc + r.efficiency, 0) / matching.length
      );

      return {
        weather,
        label: WEATHER_LABELS[weather],
        average: avg,
        sampleCount: matching.length,
      };
    })
    .filter((item): item is WeatherBreakdown => item !== null);

  const sortedByDate = [...rows].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return {
    vehicleSlug,
    overallAverage,
    soloAverage: soloEntry ? soloEntry.average : null,
    totalSubmissions: rows.length,
    validSubmissions: clean.length,
    outliersFiltered: removedCount,
    minEfficiency,
    maxEfficiency,
    byScenario,
    byWeather,
    lastSubmittedAt: sortedByDate[0]?.created_at ?? null,
  };
}

export const getVehicleEfficiencySummary = cache(
  async (slug: string): Promise<VehicleEfficiencySummary> => {
    "use cache";
    
    cacheLife("hours");
    cacheTag("efficiency", `efficiency:${slug}`);

    const { data, error } = await publicSupabase
      .from("efficiency_submissions")
      .select(
        "id, vehicle_slug, efficiency, scenario, towed_weight_kg, weather, distance_miles, created_at"
      )
      .eq("vehicle_slug", slug)
      .eq("share_enabled", true)
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error || !data) {
      return aggregateVehicleRows(slug, []);
    }

    const normalizedRows: EfficiencySubmissionRow[] = data.map((row) => ({
      id: Number(row.id),
      vehicle_slug: String(row.vehicle_slug),
      efficiency: Number(row.efficiency),
      scenario: (row.scenario as EfficiencyScenario) || "solo",
      towed_weight_kg:
        row.towed_weight_kg !== null ? Number(row.towed_weight_kg) : null,
      weather: (row.weather as EfficiencyWeather) || "mild",
      distance_miles:
        row.distance_miles !== null ? Number(row.distance_miles) : null,
      created_at: String(row.created_at),
    }));

    return aggregateVehicleRows(slug, normalizedRows);
  }
);

export const getAllEfficiencySummaries = cache(
  async (): Promise<Record<string, VehicleEfficiencySummary>> => {
    "use cache";
    cacheLife("hours");
    cacheTag("efficiency");

    const { data, error } = await publicSupabase
      .from("efficiency_submissions")
      .select(
        "id, vehicle_slug, efficiency, scenario, towed_weight_kg, weather, distance_miles, created_at"
      )
      .eq("share_enabled", true)
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error || !data) {
      return {};
    }

    const grouped = new Map<string, EfficiencySubmissionRow[]>();

    for (const row of data) {
      const slug = String(row.vehicle_slug);
      const list = grouped.get(slug) ?? [];
      list.push({
        id: Number(row.id),
        vehicle_slug: slug,
        efficiency: Number(row.efficiency),
        scenario: (row.scenario as EfficiencyScenario) || "solo",
        towed_weight_kg:
          row.towed_weight_kg !== null ? Number(row.towed_weight_kg) : null,
        weather: (row.weather as EfficiencyWeather) || "mild",
        distance_miles:
          row.distance_miles !== null ? Number(row.distance_miles) : null,
        created_at: String(row.created_at),
      });
      grouped.set(slug, list);
    }

    const result: Record<string, VehicleEfficiencySummary> = {};
    for (const [slug, rows] of grouped.entries()) {
      result[slug] = aggregateVehicleRows(slug, rows);
    }

    return result;
  }
);
