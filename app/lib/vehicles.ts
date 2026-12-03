import "server-only";

import { cache } from "react";

import { publicSupabase } from "@/app/lib/supabase/public";
import { Vehicle } from "@/app/types/vehicle";

export function mapVehicle(vehicle: any): Vehicle {
  return {
    slug: vehicle.slug,

    make: vehicle.make,
    model: vehicle.model,
    variant: vehicle.variant,

    bodyType: vehicle.body_type,

    price: vehicle.price,
    estimatedUsedPrice:
      vehicle.estimated_used_price,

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

    acceleration062:
      vehicle.acceleration_062,

    vehicleLength:
      vehicle.vehicle_length,

    vehicleWidth:
      vehicle.vehicle_width,

    vehicleHeight:
      vehicle.vehicle_height,
  };
}

export const getVehicleBySlug = cache(
  async (slug: string) => {
    "use cache";

    const { data } = await publicSupabase
      .from("vehicles")
      .select("*")
      .eq("slug", slug)
      .single();

    return data;
  }
);

export const getAllVehicleSlugs = cache(
  async () => {
    "use cache";

    const { data } = await publicSupabase
      .from("vehicles")
      .select("slug");

    return data ?? [];
  }
);

export const getAllVehicles = cache(
  async () => {
    "use cache";

    const { data } = await publicSupabase
      .from("vehicles")
      .select("*");

    return data ?? [];
  }
);

export const getMappedVehicles = cache(
  async () => {
    "use cache";

    const vehicles = await getAllVehicles();

    return vehicles.map(mapVehicle);
  }
);