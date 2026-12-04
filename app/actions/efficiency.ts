"use server";

import { revalidateTag } from "next/cache";
import { publicSupabase } from "@/app/lib/supabase/public";
import type {
  EfficiencyScenario,
  EfficiencyWeather,
} from "@/app/lib/efficiency";

export interface SubmitEfficiencyInput {
  vehicleSlug: string;
  efficiency: number;
  scenario: EfficiencyScenario;
  towedWeightKg?: number | null;
  weather: EfficiencyWeather;
  distanceMiles?: number | null;
}

export interface SubmitEfficiencyResult {
  ok: boolean;
  error?: string;
}

const VALID_SCENARIOS: EfficiencyScenario[] = [
  "solo",
  "caravan",
  "trailer",
  "roof_box",
];

const VALID_WEATHERS: EfficiencyWeather[] = ["mild", "cold", "wet_windy"];

export async function submitEfficiencyAction(
  input: SubmitEfficiencyInput
): Promise<SubmitEfficiencyResult> {
  const vehicleSlug = input.vehicleSlug?.trim();
  const efficiency = Number(input.efficiency);

  if (!vehicleSlug) {
    return { ok: false, error: "Please select a valid vehicle." };
  }

  if (!Number.isFinite(efficiency) || efficiency < 0.5 || efficiency > 8.0) {
    return {
      ok: false,
      error: "Efficiency must be between 0.5 and 8.0 mi/kWh.",
    };
  }

  if (!VALID_SCENARIOS.includes(input.scenario)) {
    return { ok: false, error: "Please select a valid driving scenario." };
  }

  if (!VALID_WEATHERS.includes(input.weather)) {
    return { ok: false, error: "Please select valid weather conditions." };
  }

  const isTowing =
    input.scenario === "caravan" || input.scenario === "trailer";

  let towedWeightKg: number | null = null;
  if (
    isTowing &&
    input.towedWeightKg !== undefined &&
    input.towedWeightKg !== null &&
    String(input.towedWeightKg).trim() !== ""
  ) {
    const parsedWeight = Math.round(Number(input.towedWeightKg));
    if (
      !Number.isFinite(parsedWeight) ||
      parsedWeight < 0 ||
      parsedWeight > 3500
    ) {
      return {
        ok: false,
        error: "Towed weight must be between 0 and 3,500 kg.",
      };
    }
    towedWeightKg = parsedWeight;
  }

  let distanceMiles: number | null = null;
  if (
    input.distanceMiles !== undefined &&
    input.distanceMiles !== null &&
    String(input.distanceMiles).trim() !== ""
  ) {
    const parsedDistance = Math.round(Number(input.distanceMiles));
    if (
      !Number.isFinite(parsedDistance) ||
      parsedDistance < 1 ||
      parsedDistance > 2000
    ) {
      return {
        ok: false,
        error: "Trip distance must be between 1 and 2,000 miles.",
      };
    }
    distanceMiles = parsedDistance;
  }

  const { error } = await publicSupabase.from("efficiency_submissions").insert([
    {
      vehicle_slug: vehicleSlug,
      efficiency: Math.round(efficiency * 100) / 100,
      scenario: input.scenario,
      towed_weight_kg: towedWeightKg,
      weather: input.weather,
      distance_miles: distanceMiles,
      share_enabled: true,
    },
  ]);

  if (error) {
    return {
      ok: false,
      error: "Could not save your efficiency figure right now. Please try again.",
    };
  }

  revalidateTag("efficiency", "max");
  revalidateTag(`efficiency:${vehicleSlug}`, "max");

  return { ok: true };
}
