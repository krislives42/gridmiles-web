import "server-only";

import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";

import { publicSupabase } from "@/app/lib/supabase/public";
import { Vehicle } from "@/app/types/vehicle";

export function toManufacturerSlug(make: string): string {
  return make
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function mapVehicle(vehicle: any): Vehicle {
  const rawGrant =
    vehicle.electric_car_grant_band ?? vehicle.electricCarGrantBand ?? null;
  const electricCarGrantBand =
    rawGrant === "band1" || rawGrant === "band2" ? rawGrant : null;

  return {
    slug: vehicle.slug,

    make: vehicle.make,
    model: vehicle.model,
    variant: vehicle.variant,

    bodyType: vehicle.body_type ?? vehicle.bodyType ?? null,

    price: vehicle.price ?? null,
    estimatedUsedPrice:
      vehicle.estimated_used_price ?? vehicle.estimatedUsedPrice ?? null,
    electricCarGrantBand,

    batterySize: vehicle.battery_size ?? vehicle.batterySize ?? null,

    rangeWltp: vehicle.range_wltp ?? vehicle.rangeWltp ?? null,
    rangeReal: vehicle.range_real ?? vehicle.rangeReal ?? null,

    efficiency: vehicle.efficiency ?? null,

    acCharge: vehicle.ac_charge ?? vehicle.acCharge ?? null,
    dcCharge: vehicle.dc_charge ?? vehicle.dcCharge ?? null,
    charging10to80Mins:
      vehicle.charging_10_to_80_mins ?? vehicle.charging10to80Mins ?? null,

    powerBhp: vehicle.power_bhp ?? vehicle.powerBhp ?? null,
    torqueNm: vehicle.torque_nm ?? vehicle.torqueNm ?? null,

    driveType: vehicle.drive_type ?? vehicle.driveType ?? null,

    towLimit: vehicle.tow_limit ?? vehicle.towLimit ?? null,
    v2lCapable: Boolean(vehicle.v2l_capable ?? vehicle.v2lCapable ?? false),
    heatPumpStandard: Boolean(
      vehicle.heat_pump_standard ?? vehicle.heatPumpStandard ?? false
    ),

    bootSpace: vehicle.boot_space ?? vehicle.bootSpace ?? null,
    seats: vehicle.seats ?? null,

    insuranceGroup:
      vehicle.insurance_group ?? vehicle.insuranceGroup ?? null,
    vehicleRiskRating:
      vehicle.vehicle_risk_rating ?? vehicle.vehicleRiskRating ?? null,

    year: vehicle.year ?? null,
    acceleration062:
      vehicle.acceleration_062 ?? vehicle.acceleration062 ?? null,

    vehicleLength: vehicle.vehicle_length ?? vehicle.vehicleLength ?? null,
    vehicleWidth: vehicle.vehicle_width ?? vehicle.vehicleWidth ?? null,
    vehicleHeight: vehicle.vehicle_height ?? vehicle.vehicleHeight ?? null,
  };
}


export const getVehicleBySlug = cache(async (slug: string) => {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles", `vehicle:${slug}`);

  const { data } = await publicSupabase
    .from("vehicles")
    .select("*")
    .eq("slug", slug)
    .single();

  return data;
});

export const getAllVehicleSlugs = cache(async () => {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const { data } = await publicSupabase
    .from("vehicles")
    .select("slug");

  return data ?? [];
});

export const getAllManufacturers = cache(async () => {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const { data } = await publicSupabase
    .from("vehicles")
    .select("make");

  const uniqueMakes = [
    ...new Set(
      (data ?? [])
        .map((row) => row.make?.trim())
        .filter((make): make is string => Boolean(make))
    ),
  ].sort((a, b) => a.localeCompare(b));

  return uniqueMakes.map((make) => ({
    name: make,
    slug: toManufacturerSlug(make),
  }));
});

export const getAllVehicles = cache(async () => {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const { data } = await publicSupabase
    .from("vehicles")
    .select("*");

  return data ?? [];
});

export const getMappedVehicles = cache(async () => {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getAllVehicles();

  return vehicles.map(mapVehicle);
});
