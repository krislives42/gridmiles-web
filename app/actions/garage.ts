"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/app/lib/supabase/server";
import type { EfficiencyScenario } from "@/app/lib/efficiency";

export interface UserGarageProfile {
  primaryVehicleSlug: string | null;
  secondaryVehicleSlug: string | null;
  homeTariffId: string;
  customHomePence: number | null;
  defaultScenario: EfficiencyScenario;
  towedWeightKg: number;
  rigName: string | null;
}

export async function getUserGarageAction(): Promise<{
  userEmail: string | null;
  garage: UserGarageProfile | null;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { userEmail: null, garage: null };
  }

  const { data } = await supabase
    .from("user_garages")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!data) {
    return {
      userEmail: user.email ?? null,
      garage: null,
    };
  }

  return {
    userEmail: user.email ?? null,
    garage: {
      primaryVehicleSlug: data.primary_vehicle_slug ?? null,
      secondaryVehicleSlug: data.secondary_vehicle_slug ?? null,
      homeTariffId: data.home_tariff_id ?? "eon-next-drive",
      customHomePence:
        data.custom_home_pence !== null ? Number(data.custom_home_pence) : null,
      defaultScenario: (data.default_scenario as EfficiencyScenario) ?? "solo",
      towedWeightKg: Number(data.towed_weight_kg ?? 0),
      rigName: data.rig_name ?? null,
    },
  };
}

export async function saveUserGarageAction(
  profile: UserGarageProfile
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Please sign in to save your Garage." };
  }

  const { error } = await supabase.from("user_garages").upsert(
    {
      user_id: user.id,
      primary_vehicle_slug: profile.primaryVehicleSlug,
      secondary_vehicle_slug: profile.secondaryVehicleSlug,
      home_tariff_id: profile.homeTariffId,
      custom_home_pence: profile.customHomePence,
      default_scenario: profile.defaultScenario,
      towed_weight_kg: profile.towedWeightKg,
      rig_name: profile.rigName?.trim() || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/route-estimator");
  return { ok: true };
}
import { getMappedVehicles } from "@/app/lib/vehicles";

export interface GarageVehicleOption {
  slug: string;
  make: string;
  model: string;
  variant: string;
}

export async function getGarageVehiclesAction(): Promise<
  GarageVehicleOption[]
> {
  const vehicles = await getMappedVehicles();
  return vehicles
    .map((v) => ({
      slug: v.slug,
      make: v.make,
      model: v.model,
      variant: v.variant ?? "",
    }))
    .sort((a, b) =>
      `${a.make} ${a.model} ${a.variant}`.localeCompare(
        `${b.make} ${b.model} ${b.variant}`
      )
    );
}
