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
  return {
    slug: vehicle.slug,

    make: vehicle.make,
    model: vehicle.model,
    variant: vehicle.variant,

    bodyType: vehicle.body_type,

    price: vehicle.price,
    estimatedUsedPrice: vehicle.estimated_used_price,

    batterySize: vehicle.battery_size,

    rangeWltp: vehicle.range_wltp,
    rangeReal: vehicle.range_real,

    efficiency: vehicle.efficiency,

    acCharge: vehicle.ac_charge,
    dcCharge: vehicle.dc_charge,

    powerBhp: vehicle.power_bhp,
    torqueNm: vehicle.torque_nm,

    driveType: vehicle.drive_type,

    towLimit: vehicle.tow_limit,

    bootSpace: vehicle.boot_space,

    seats: vehicle.seats,

    year: vehicle.year,

    acceleration062: vehicle.acceleration_062,

    vehicleLength: vehicle.vehicle_length,
    vehicleWidth: vehicle.vehicle_width,
    vehicleHeight: vehicle.vehicle_height,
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
